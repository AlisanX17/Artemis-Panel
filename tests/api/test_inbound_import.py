import json

from tests.api import client
from tests.api.helpers import auth_headers, create_admin, create_core, delete_admin, delete_core, unique_name


def _import(token, core_id, content, dry_run):
    return client.post(
        f"/api/core/{core_id}/inbounds/import",
        headers=auth_headers(token),
        json={"content": content if isinstance(content, str) else json.dumps(content), "dry_run": dry_run},
    )


def _tags(token, core_id):
    config = client.get(f"/api/core/{core_id}", headers=auth_headers(token)).json()["config"]
    return [inbound["tag"] for inbound in config["inbounds"]]


def test_import_flow(access_token):
    core = create_core(access_token)
    tag = unique_name("pasted")
    inbound = {
        "tag": tag,
        "port": 45123,
        "protocol": "vless",
        "settings": {"decryption": "none", "clients": [{"id": "5783a3e7-e373-51cd-8642-c83782b807c5"}]},
    }
    try:
        before = _tags(access_token, core["id"])
        report = _import(access_token, core["id"], inbound, True).json()
        assert report["valid"] and not report["applied"], report
        assert _tags(access_token, core["id"]) == before

        report = _import(access_token, core["id"], inbound, False).json()
        assert report["applied"], report
        assert report["warnings"][0]["field"] == "settings.clients"
        assert _tags(access_token, core["id"]) == [*before, tag]
        stored = client.get(f"/api/core/{core['id']}", headers=auth_headers(access_token)).json()["config"]
        assert stored["inbounds"][-1]["settings"]["clients"] == []
        assert tag in client.get("/api/inbounds", headers=auth_headers(access_token)).json()

        for bad, field in ((inbound, "tag"), (inbound | {"tag": unique_name("x")}, "port")):
            report = _import(access_token, core["id"], bad, False).json()
            assert not report["applied"] and report["errors"][0]["field"] == field, report

        # All or nothing: one bad entry keeps the good one out.
        good = inbound | {"tag": unique_name("g"), "port": 45124}
        report = _import(access_token, core["id"], [good, {"tag": "z"}], False).json()
        assert not report["applied"]
        assert good["tag"] not in _tags(access_token, core["id"])

        # The core's own parser has the last word.
        broken = good | {
            "streamSettings": {
                "network": "raw",
                "security": "reality",
                "realitySettings": {
                    "target": "example.com:443",
                    "serverNames": ["example.com"],
                    "shortIds": [""],
                    "privateKey": "not-a-key",
                },
            }
        }
        report = _import(access_token, core["id"], broken, False).json()
        assert not report["applied"] and report["errors"], report

        report = _import(access_token, core["id"], "{oops", False).json()
        assert "line 1" in report["errors"][0]["message"]
    finally:
        delete_core(access_token, core["id"])


def test_import_needs_core_permission(access_token):
    admin = create_admin(access_token)
    try:
        token = client.post(
            "/api/admin/token",
            data={"username": admin["username"], "password": admin["password"], "grant_type": "password"},
        ).json()["access_token"]
        assert _import(token, 1, "{}", True).status_code == 403
        assert client.post("/api/core/1/inbounds/import", json={"content": "{}"}).status_code == 401
    finally:
        delete_admin(access_token, admin["username"])
