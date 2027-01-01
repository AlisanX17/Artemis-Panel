import asyncio
from copy import deepcopy

from app.core.manager import core_manager
from app.db import AsyncSession
from app.db.crud.core import get_core_configs
from app.db.models import CoreType
from app.models.admin import AdminDetails
from app.models.core import CoreCreate, CoreListQuery
from app.models.inbound_import import InboundImportReport, InboundImportRequest, InboundIssue, InboundSummary
from app.operation.core import CoreOperation
from app.utils.inbound_paste import (
    MANAGED_PROTOCOLS,
    PasteError,
    check_inbound,
    network_of,
    parse_inbounds,
    ports_collide,
    security_of,
)

# Two imports must not both read the old config and overwrite each other.
_import_lock = asyncio.Lock()


def _shape(inbound: dict) -> tuple[str, str, str]:
    return str(inbound.get("protocol")), network_of(inbound), security_of(inbound)


class InboundImportOperation(CoreOperation):
    async def import_inbounds(
        self, db: AsyncSession, core_id: int, request: InboundImportRequest, admin: AdminDetails
    ) -> tuple[InboundImportReport, bool]:
        """Returns the report and whether nodes could apply the change without a restart."""
        async with _import_lock:
            db_core = await self.get_validated_core_config(db, core_id)
            if db_core.type not in (None, CoreType.xray):
                await self.raise_error("Inbounds can only be added to an Xray core", 400)

            report = InboundImportReport(valid=False)
            try:
                inbounds = parse_inbounds(request.content)
            except PasteError as exc:
                report.errors.append(InboundIssue(message=str(exc)))
                return report, False

            all_cores, _ = await get_core_configs(db, CoreListQuery())
            existing = list(db_core.config.get("inbounds") or [])
            others = [
                (core.name, inbound)
                for core in all_cores
                if core.id != db_core.id and core.type in (None, CoreType.xray)
                for inbound in core.config.get("inbounds") or []
            ]
            accepted: list[dict] = []
            for index, inbound in enumerate(inbounds):
                accepted.append(self._check_one(index, deepcopy(inbound), existing + accepted, others, report))

            if report.errors:
                return report, False

            config = deepcopy(db_core.config)
            config["inbounds"] = existing + accepted
            modified = CoreCreate(
                name=db_core.name,
                type=db_core.type,
                config=config,
                exclude_inbound_tags=set(db_core.exclude_inbound_tags or ()),
                fallbacks_inbound_tags=set(db_core.fallbacks_inbound_tags or ()),
            )
            # The same parser that guards a normal core save has the last word.
            try:
                core_manager.validate_core(
                    modified.config,
                    set(modified.exclude_inbound_tags),
                    set(modified.fallbacks_inbound_tags),
                    modified.type,
                )
            except Exception as exc:
                report.errors.append(InboundIssue(message=f"Xray core validation failed: {exc}"))
                return report, False

            report.valid = True
            if request.dry_run:
                return report, False

            result = await self.modify_core(db, core_id, modified, admin)
            report.applied = True
            return report, result.live_on_nodes

    @staticmethod
    def _check_one(
        index: int,
        inbound: dict,
        siblings: list[dict],
        others: list[tuple[str, dict]],
        report: InboundImportReport,
    ) -> dict:
        tag = inbound.get("tag") if isinstance(inbound.get("tag"), str) else None
        name = tag or f"#{index + 1}"

        def error(message: str, field: str | None = None):
            report.errors.append(InboundIssue(inbound=name, field=field, message=message))

        def warn(message: str, field: str | None = None):
            report.warnings.append(InboundIssue(inbound=name, field=field, message=message))

        problems = check_inbound(inbound)
        for field, message in problems:
            error(message, field)

        report.inbounds.append(
            InboundSummary(
                tag=name,
                protocol=str(inbound.get("protocol", "")),
                port=str(inbound.get("port", "")),
                network=network_of(inbound),
                security=security_of(inbound),
            )
        )
        if problems:
            return inbound

        if any(other.get("tag") == tag for other in siblings):
            error(f'An inbound tagged "{tag}" already exists in this core', "tag")
        elif clash := next((other for other in siblings if ports_collide(inbound, other)), None):
            error(f'Port {inbound.get("port")} is already used by inbound "{clash.get("tag")}"', "port")

        # Hosts and groups are keyed by tag across all cores, so one tag must mean one kind of inbound.
        for core_name, other in others:
            if other.get("tag") != tag:
                continue
            if _shape(other) != _shape(inbound):
                error(f'Core "{core_name}" uses this tag for a different protocol, transport or security', "tag")
            else:
                warn(f'Core "{core_name}" has the same tag; both will share hosts and groups', "tag")
            break

        settings = inbound.get("settings")
        if inbound["protocol"] in MANAGED_PROTOCOLS and settings and (settings.get("clients") or settings.get("users")):
            for key in ("clients", "users"):
                if key in settings:
                    settings[key] = []
            warn("Pasted clients were removed; the panel adds its own users", "settings.clients")
        if inbound["protocol"] not in MANAGED_PROTOCOLS | {"wireguard", "masque"}:
            warn("The panel does not manage users or subscriptions for this protocol", "protocol")
        return inbound
