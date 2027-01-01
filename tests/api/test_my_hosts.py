import asyncio
import base64

from fastapi import status
from sqlalchemy import select

from app.db.models import AdminHostPreference
from tests.api import TestSession, client
from tests.api.helpers import (
    auth_headers,
    create_admin,
    create_core,
    create_group,
    create_hosts_for_inbounds,
    create_user,
    delete_admin,
    delete_core,
    delete_group,
    unique_name,
)


def _login(admin: dict) -> str:
    response = client.post(
        "/api/admin/token",
        data={"username": admin["username"], "password": admin["password"], "grant_type": "password"},
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


def _my_hosts(token: str) -> list[dict]:
    response = client.get("/api/my-hosts", headers=auth_headers(token))
    assert response.status_code == 200, response.text
    return response.json()


def _save(token: str, hosts: list[tuple[int, str | None]]):
    return client.put(
        "/api/my-hosts",
        headers=auth_headers(token),
        json={"hosts": [{"id": host_id, "display_name": name} for host_id, name in hosts]},
    )


def _links(user: dict) -> list[str]:
    response = client.get(f"{user['subscription_url']}/links")
    assert response.status_code == 200, response.text
    text = response.text
    if "://" not in text:
        text = base64.b64decode(text).decode()
    return text.splitlines()


def _rows() -> list[tuple[int, int]]:
    async def read():
        async with TestSession() as db:
            rows = await db.execute(select(AdminHostPreference.admin_id, AdminHostPreference.host_id))
            return rows.all()

    return asyncio.run(read())


def test_my_hosts_are_private_and_leave_master_untouched(access_token):
    core = create_core(access_token)
    hosts = create_hosts_for_inbounds(access_token)
    first, second = create_admin(access_token), create_admin(access_token)
    group = create_group(access_token)
    try:
        token_a, token_b = _login(first), _login(second)
        ids = [host["id"] for host in _my_hosts(token_a)]
        created = {host["id"] for host in hosts}
        assert created <= set(ids)
        # Connection settings are not exposed to the admin.
        assert set(_my_hosts(token_a)[0]) == {"id", "original_name", "display_name", "inbound_tag", "is_disabled"}

        order = list(reversed(ids))
        response = _save(token_a, [(host_id, "Turkey 1" if host_id == order[0] else None) for host_id in order])
        assert response.status_code == 200, response.text

        mine = _my_hosts(token_a)
        assert [host["id"] for host in mine] == order
        assert mine[0]["display_name"] == "Turkey 1"
        # The other admin and the master panel are unchanged.
        other = _my_hosts(token_b)
        assert [host["id"] for host in other] == ids
        assert all(host["display_name"] is None for host in other)
        master = client.get("/api/hosts", headers=auth_headers(access_token)).json()
        assert [host["id"] for host in master] == ids
        assert "Turkey 1" not in [host["remark"] for host in master]

        user_a = create_user(token_a, group_ids=[group["id"]], payload={"username": unique_name("ua")})
        user_b = create_user(token_b, group_ids=[group["id"]], payload={"username": unique_name("ub")})
        links_a, links_b = _links(user_a), _links(user_b)
        assert any("Turkey%201" in line or "Turkey 1" in line for line in links_a), links_a
        assert not any("Turkey%201" in line or "Turkey 1" in line for line in links_b)

        # Reset restores the master view, including in an already cached subscription.
        assert client.delete("/api/my-hosts", headers=auth_headers(token_a)).status_code == 204
        assert [host["id"] for host in _my_hosts(token_a)] == ids
        assert not any("Turkey%201" in line or "Turkey 1" in line for line in _links(user_a))
    finally:
        for user in client.get("/api/users", headers=auth_headers(access_token)).json()["users"]:
            client.delete(f"/api/user/{user['username']}", headers=auth_headers(access_token))
        delete_group(access_token, group["id"])
        for host in hosts:
            client.delete(f"/api/host/{host['id']}", headers=auth_headers(access_token))
        delete_admin(access_token, first["username"])
        delete_admin(access_token, second["username"])
        delete_core(access_token, core["id"])


def test_my_hosts_permissions_validation_and_cleanup(access_token):
    core = create_core(access_token)
    hosts = create_hosts_for_inbounds(access_token)
    # The built-in administrator role had host write access upstream; master hosts are now owner only.
    admin = create_admin(access_token, role_id=2)
    host_id = hosts[0]["id"]
    try:
        token = _login(admin)
        headers = auth_headers(token)
        body = {"remark": "x", "address": ["1.1.1.1"], "inbound_tag": hosts[0]["inbound_tag"], "priority": 1}
        assert client.post("/api/host", headers=headers, json=body).status_code == status.HTTP_403_FORBIDDEN
        assert client.put(f"/api/host/{host_id}", headers=headers, json=body).status_code == 403
        assert client.put("/api/hosts", headers=headers, json=[body]).status_code == 403
        assert client.delete(f"/api/host/{host_id}", headers=headers).status_code == 403
        for action in ("delete", "disable", "enable"):
            response = client.post(f"/api/hosts/bulk/{action}", headers=headers, json={"ids": [host_id]})
            assert response.status_code == 403

        assert client.get("/api/my-hosts").status_code == 401
        assert _save(token, [(999_999, "ghost")]).status_code == 404
        assert _save(token, [(host_id, "a"), (host_id, "b")]).status_code == 422
        for bad in ("{0}", "{USERNAME.__class__}", "{broken", "line\nbreak", "x" * 257):
            assert _save(token, [(host_id, bad)]).status_code == 422, bad
        # Extra fields such as an address are refused rather than silently ignored.
        response = client.put("/api/my-hosts", headers=headers, json={"hosts": [{"id": host_id, "address": "a"}]})
        assert response.status_code == 422

        assert _save(token, [(host_id, "Mine {USERNAME}")]).status_code == 200
        assert (admin["id"], host_id) in [tuple(row) for row in _rows()]

        # Deleting the host removes the preference, so a reused id cannot inherit the name.
        assert client.delete(f"/api/host/{host_id}", headers=auth_headers(access_token)).status_code == 204
        assert host_id not in [row[1] for row in _rows()]

        assert _save(token, [(hosts[1]["id"], "Second")]).status_code == 200
        delete_admin(access_token, admin["username"])
        assert admin["id"] not in [row[0] for row in _rows()]
        admin = None
    finally:
        for host in hosts:
            client.delete(f"/api/host/{host['id']}", headers=auth_headers(access_token))
        if admin:
            delete_admin(access_token, admin["username"])
        delete_core(access_token, core["id"])
