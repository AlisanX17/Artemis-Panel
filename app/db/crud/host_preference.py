from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import AdminHostPreference, ProxyInbound, inbounds_groups_association


async def get_host_preferences(db: AsyncSession, admin_id: int) -> dict[int, tuple[str | None, int | None]]:
    """``{host_id: (display_name, position)}`` for one admin."""
    rows = await db.execute(
        select(AdminHostPreference.host_id, AdminHostPreference.display_name, AdminHostPreference.position).where(
            AdminHostPreference.admin_id == admin_id
        )
    )
    return {host_id: (name, position) for host_id, name, position in rows.all()}


async def replace_host_preferences(
    db: AsyncSession, admin_id: int, entries: list[tuple[int, str | None, int | None]]
) -> None:
    await db.execute(delete(AdminHostPreference).where(AdminHostPreference.admin_id == admin_id))
    db.add_all(
        AdminHostPreference(admin_id=admin_id, host_id=host_id, display_name=name, position=position)
        for host_id, name, position in entries
    )
    await db.commit()


async def delete_preferences_for_hosts(db: AsyncSession, host_ids: list[int]) -> None:
    """Explicit cleanup: SQLite does not enforce ON DELETE CASCADE and can reuse a freed id. No commit."""
    await db.execute(delete(AdminHostPreference).where(AdminHostPreference.host_id.in_(host_ids)))


async def delete_preferences_for_admins(db: AsyncSession, admin_ids: list[int]) -> None:
    """Same as above, for deleted admins. No commit."""
    await db.execute(delete(AdminHostPreference).where(AdminHostPreference.admin_id.in_(admin_ids)))


async def get_inbound_tags_of_groups(db: AsyncSession, group_ids: list[int]) -> set[str]:
    rows = await db.execute(
        select(ProxyInbound.tag)
        .join(inbounds_groups_association, inbounds_groups_association.c.inbound_id == ProxyInbound.id)
        .where(inbounds_groups_association.c.group_id.in_(group_ids))
    )
    return set(rows.scalars().all())
