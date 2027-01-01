from app.db import AsyncSession
from app.db.crud.host import get_hosts
from app.db.crud.host_preference import get_host_preferences, get_inbound_tags_of_groups, replace_host_preferences
from app.db.models import ProxyHost
from app.models.admin import AdminDetails
from app.models.host_preference import MyHost, MyHostsUpdate
from app.operation import BaseOperation
from app.operation.permissions import get_allowed_group_ids
from app.subscription.config_cache import clear_sub_config_cache
from app.subscription.host_preferences import clear_host_preferences_cache
from app.utils.logger import get_logger

logger = get_logger("host-preference-operation")


class HostPreferenceOperation(BaseOperation):
    async def _admin_id(self, admin: AdminDetails) -> int:
        if admin.id is None:
            await self.raise_error("Host personalization needs an admin account stored in the database", 400)
        return admin.id

    async def _visible_hosts(self, db: AsyncSession, admin: AdminDetails) -> list[ProxyHost]:
        """Master hosts this admin may personalize, in master order."""
        hosts = await get_hosts(db)
        if admin.is_owner:
            return hosts
        hosts = [host for host in hosts if not host.is_disabled and host.inbound_tag]
        if (group_ids := get_allowed_group_ids(admin)) is not None:
            tags = await get_inbound_tags_of_groups(db, group_ids)
            hosts = [host for host in hosts if host.inbound_tag in tags]
        return hosts

    async def get_my_hosts(self, db: AsyncSession, admin: AdminDetails) -> list[MyHost]:
        admin_id = await self._admin_id(admin)
        hosts = await self._visible_hosts(db, admin)
        preferences = await get_host_preferences(db, admin_id)

        def position(host: ProxyHost):
            preference = preferences.get(host.id)
            return (0, preference[1]) if preference and preference[1] is not None else (1, 0)

        return [
            MyHost(
                id=host.id,
                original_name=host.remark,
                display_name=preferences.get(host.id, (None, None))[0],
                inbound_tag=host.inbound_tag,
                is_disabled=bool(host.is_disabled),
            )
            for host in sorted(hosts, key=position)
        ]

    async def save_my_hosts(self, db: AsyncSession, payload: MyHostsUpdate, admin: AdminDetails) -> list[MyHost]:
        admin_id = await self._admin_id(admin)
        visible = [host.id for host in await self._visible_hosts(db, admin)]
        if unknown := {host.id for host in payload.hosts} - set(visible):
            # One answer for "missing" and "not yours", so ids cannot be probed.
            await self.raise_error(f"Host not found: {', '.join(map(str, sorted(unknown)))}", 404)

        # Positions are stored only when the order differs from the master order, so that an admin
        # who only renames keeps following the master panel's ordering.
        sent = [host.id for host in payload.hosts]
        keeps_master_order = sent == [host_id for host_id in visible if host_id in set(sent)]
        entries = []
        for index, host in enumerate(payload.hosts):
            position = None if keeps_master_order else index
            if host.display_name is not None or position is not None:
                entries.append((host.id, host.display_name, position))

        await replace_host_preferences(db, admin_id, entries)
        self._invalidate()
        logger.info(f'Admin "{admin.username}" updated their host names and order')
        return await self.get_my_hosts(db, admin)

    async def reset_my_hosts(self, db: AsyncSession, admin: AdminDetails) -> None:
        await replace_host_preferences(db, await self._admin_id(admin), [])
        self._invalidate()

    @staticmethod
    def _invalidate() -> None:
        clear_host_preferences_cache()
        clear_sub_config_cache()
