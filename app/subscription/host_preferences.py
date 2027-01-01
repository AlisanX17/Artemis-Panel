"""Apply an admin's private host names and order to the subscriptions of that admin's users."""

import time

from app.db import GetDB
from app.db.crud.host_preference import get_host_preferences
from app.models.subscription import SubscriptionInboundData

# Short TTL so other workers pick up a change too; the worker that saves it clears at once.
TTL_SECONDS = 10
_cache: dict[int, tuple[float, dict[int, tuple[str | None, int | None]]]] = {}


def clear_host_preferences_cache() -> None:
    _cache.clear()


async def load_preferences(admin_id: int | None) -> dict[int, tuple[str | None, int | None]]:
    if admin_id is None:
        return {}
    cached = _cache.get(admin_id)
    if cached and cached[0] > time.monotonic():
        return cached[1]
    async with GetDB() as db:
        preferences = await get_host_preferences(db, admin_id)
    _cache[admin_id] = (time.monotonic() + TTL_SECONDS, preferences)
    return preferences


def apply_preferences(
    hosts: dict[int, SubscriptionInboundData], preferences: dict[int, tuple[str | None, int | None]]
) -> list[SubscriptionInboundData]:
    """``hosts`` arrives in master order. Positioned hosts come first; new ones follow in master order."""
    if not preferences:
        return list(hosts.values())

    def position(item):
        preference = preferences.get(item[0])
        return (0, preference[1]) if preference and preference[1] is not None else (1, 0)

    result = []
    for host_id, host in sorted(hosts.items(), key=position):
        name = preferences.get(host_id, (None, None))[0]
        result.append(host.model_copy(update={"remark": name}) if name else host)
    return result
