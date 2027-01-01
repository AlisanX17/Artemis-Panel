"""Turn pasted text into Xray inbound objects and check them. Pure functions, no database."""

import json
import re
from typing import Any

MAX_CONTENT_LENGTH = 256 * 1024
MAX_INBOUNDS = 50

PROTOCOLS = frozenset(
    {
        "vless",
        "vmess",
        "trojan",
        "shadowsocks",
        "hysteria",
        "wireguard",
        "masque",
        "socks",
        "http",
        "mixed",
        "dokodemo-door",
        "tunnel",
        "tun",
    }
)
# Protocols whose users PasarGuard injects itself.
MANAGED_PROTOCOLS = frozenset({"vless", "vmess", "trojan", "shadowsocks", "hysteria"})
NETWORKS = frozenset(
    {
        "tcp",
        "raw",
        "ws",
        "websocket",
        "grpc",
        "gun",
        "kcp",
        "mkcp",
        "quic",
        "http",
        "h2",
        "h3",
        "httpupgrade",
        "xhttp",
        "splithttp",
        "xdrive",
        "hysteria",
        "masque",
    }
)
SECURITIES = frozenset({"none", "tls", "reality"})
REALITY_NETWORKS = frozenset({"tcp", "raw", "xhttp", "splithttp", "grpc", "gun"})
_SHARE_LINK = re.compile(r"^(vless|vmess|trojan|ss|hysteria2?|hy2|wireguard|socks)://", re.IGNORECASE)


class PasteError(ValueError):
    pass


def _strip_comments_and_trailing_commas(text: str) -> str:
    """Remove // and /* */ comments and trailing commas, leaving strings and line numbers intact."""
    token = re.compile(r'"(?:\\.|[^"\\\n])*"|//[^\n]*|/\*.*?\*/', re.DOTALL)
    text = token.sub(lambda m: m[0] if m[0].startswith('"') else re.sub(r"[^\n]", " ", m[0]), text)
    comma = re.compile(r'("(?:\\.|[^"\\\n])*")|,(?=\s*[}\]])')
    return comma.sub(lambda m: m[1] if m[1] else " ", text)


def _reject_duplicate_keys(pairs: list[tuple[str, Any]]) -> dict:
    result = {}
    for key, value in pairs:
        if key in result:
            raise PasteError(f'Key "{key}" appears twice in the same object')
        result[key] = value
    return result


def parse_inbounds(content: str) -> list[dict]:
    """Accept one inbound, a list, comma-separated objects, or a config / fragment with "inbounds"."""
    text = content.strip().lstrip("\ufeff")
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z0-9]*\s*|\s*```$", "", text).strip()
    if not text:
        raise PasteError("Nothing was pasted")
    if len(text) > MAX_CONTENT_LENGTH:
        raise PasteError("The pasted text is larger than 256 KB")
    if _SHARE_LINK.match(text):
        raise PasteError("This is a client share link, not a server inbound. Paste the inbound JSON instead")

    text = _strip_comments_and_trailing_commas(text).strip().rstrip(",")
    if text.startswith('"inbounds"'):
        text = "{" + text + "}"
    elif text.startswith("{") and re.search(r"\}\s*,\s*\{", text):
        try:
            json.loads(text)
        except json.JSONDecodeError as exc:
            if exc.msg == "Extra data":
                text = "[" + text + "]"

    try:
        data = json.loads(text, object_pairs_hook=_reject_duplicate_keys)
    except json.JSONDecodeError as exc:
        raise PasteError(f"Invalid JSON at line {exc.lineno}, column {exc.colno}: {exc.msg}") from exc
    except RecursionError as exc:
        raise PasteError("The JSON is nested too deeply") from exc

    if isinstance(data, dict) and "inbounds" in data:
        data = data["inbounds"]
    elif isinstance(data, dict):
        if "outbounds" in data and "protocol" not in data:
            raise PasteError('This config has "outbounds" but no "inbounds"')
        data = [data]

    if not isinstance(data, list) or not data or not all(isinstance(item, dict) for item in data):
        raise PasteError("Expected an inbound object or a list of inbound objects")
    if len(data) > MAX_INBOUNDS:
        raise PasteError(f"At most {MAX_INBOUNDS} inbounds can be added at once")
    return data


def network_of(inbound: dict) -> str:
    stream = inbound.get("streamSettings")
    stream = stream if isinstance(stream, dict) else {}
    value = stream.get("network") or stream.get("method") or "raw"
    value = value.lower() if isinstance(value, str) else ""
    return {"tcp": "raw", "websocket": "ws", "splithttp": "xhttp", "gun": "grpc", "mkcp": "kcp"}.get(value, value)


def security_of(inbound: dict) -> str:
    stream = inbound.get("streamSettings")
    value = stream.get("security") if isinstance(stream, dict) else None
    return value.lower() if isinstance(value, str) and value else "none"


def port_ranges(port: Any) -> list[tuple[int, int]] | None:
    """Ranges for an int or "443,1000-2000"; None for "env:NAME". Raises PasteError otherwise."""
    if isinstance(port, str) and port.startswith("env:"):
        return None
    if isinstance(port, bool) or not isinstance(port, int | str):
        raise PasteError('port must be a number or a string such as "443,1000-2000"')
    ranges = []
    for part in str(port).split(","):
        match = re.fullmatch(r"\s*(\d{1,5})(?:\s*-\s*(\d{1,5}))?\s*", part)
        if not match:
            raise PasteError(f'Invalid port "{part}"')
        low, high = int(match[1]), int(match[2] or match[1])
        if not 1 <= low <= high <= 65535:
            raise PasteError(f'Port "{part.strip()}" is outside 1-65535 or reversed')
        ranges.append((low, high))
    return ranges


def _layer4(inbound: dict) -> set[str]:
    protocol, network = inbound.get("protocol"), network_of(inbound)
    settings = inbound.get("settings") if isinstance(inbound.get("settings"), dict) else {}
    if protocol in ("wireguard", "hysteria", "masque") or network in ("kcp", "quic", "h3", "hysteria"):
        return {"udp"}
    if network == "xhttp":
        tls = (inbound.get("streamSettings") or {}).get("tlsSettings") or {}
        if security_of(inbound) == "tls" and tls.get("alpn") == ["h3"]:
            return {"udp"}
    declared = settings.get("network") or settings.get("allowedNetwork")
    if protocol in ("shadowsocks", "dokodemo-door", "tunnel") and isinstance(declared, str):
        return {part.strip() for part in declared.split(",") if part.strip()}
    if protocol in ("socks", "mixed") and settings.get("udp"):
        return {"tcp", "udp"}
    return {"tcp"}


def ports_collide(first: dict, second: dict) -> bool:
    listen_a, listen_b = first.get("listen") or "0.0.0.0", second.get("listen") or "0.0.0.0"
    if str(listen_a).startswith(("/", "@")) or str(listen_b).startswith(("/", "@")):
        return listen_a == listen_b
    wildcard = {"0.0.0.0", "::"}
    if listen_a != listen_b and listen_a not in wildcard and listen_b not in wildcard:
        return False
    try:
        a, b = port_ranges(first.get("port")), port_ranges(second.get("port"))
    except PasteError:
        return False
    if not a or not b or not _layer4(first) & _layer4(second):
        return False
    return any(x1 <= y2 and y1 <= x2 for x1, x2 in a for y1, y2 in b)


def check_inbound(inbound: dict) -> list[tuple[str, str]]:
    """``(field, message)`` for every problem found in one inbound."""
    errors: list[tuple[str, str]] = []

    tag = inbound.get("tag")
    if not isinstance(tag, str) or not tag.strip():
        errors.append(("tag", "tag is required"))
    elif tag != tag.strip() or "," in tag or "<=>" in tag or len(tag) > 256:
        errors.append(("tag", 'tag cannot contain "," or "<=>", start or end with spaces, or exceed 256 characters'))

    protocol = inbound.get("protocol")
    if not isinstance(protocol, str) or protocol not in PROTOCOLS:
        errors.append(("protocol", f"protocol must be one of: {', '.join(sorted(PROTOCOLS))}"))
        return errors

    for key in ("settings", "streamSettings", "sniffing"):
        if inbound.get(key) is not None and not isinstance(inbound[key], dict):
            errors.append((key, f"{key} must be an object"))
            return errors
    settings, stream = inbound.get("settings") or {}, inbound.get("streamSettings") or {}

    listen = inbound.get("listen")
    if listen is not None and not isinstance(listen, str):
        errors.append(("listen", "listen must be a string"))
    if not str(listen or "").startswith(("/", "@")) and protocol != "tun":
        if "port" not in inbound:
            errors.append(("port", "port is required"))
        else:
            try:
                port_ranges(inbound["port"])
            except PasteError as exc:
                errors.append(("port", str(exc)))

    if protocol == "vless" and not isinstance(settings.get("decryption"), str):
        errors.append(("settings.decryption", 'VLESS needs settings.decryption (use "none")'))
    if protocol == "shadowsocks":
        method = settings.get("method")
        if isinstance(method, str) and method.startswith("2022-") and not settings.get("password"):
            errors.append(("settings.password", "Shadowsocks 2022 needs a server password"))
    if protocol == "wireguard" and not settings.get("secretKey"):
        errors.append(("settings.secretKey", "WireGuard needs settings.secretKey"))

    network, security = network_of(inbound), security_of(inbound)
    if network not in NETWORKS:
        errors.append(("streamSettings.network", f'Unknown transport "{network}"'))
    if security not in SECURITIES:
        errors.append(("streamSettings.security", 'security must be "none", "tls" or "reality"'))

    if security == "reality":
        reality = stream.get("realitySettings")
        if not isinstance(reality, dict):
            errors.append(("streamSettings.realitySettings", "realitySettings is required for REALITY"))
        else:
            if network not in REALITY_NETWORKS:
                errors.append(("streamSettings.network", "REALITY works only with raw, xhttp or grpc"))
            if not (reality.get("target") or reality.get("dest")):
                errors.append(("realitySettings.target", "target (or dest) is required"))
            for key in ("serverNames", "shortIds"):
                value = reality.get(key)
                if not isinstance(value, list) or not value or not all(isinstance(item, str) for item in value):
                    errors.append((f"realitySettings.{key}", f"{key} must be a non-empty list of strings"))
            if not isinstance(reality.get("privateKey"), str) or not reality["privateKey"]:
                errors.append(("realitySettings.privateKey", "privateKey is required"))
    elif security == "tls":
        tls = stream.get("tlsSettings")
        certificates = tls.get("certificates") if isinstance(tls, dict) else None
        if not isinstance(certificates, list) or not certificates or not all(isinstance(c, dict) for c in certificates):
            errors.append(("tlsSettings.certificates", "TLS needs at least one certificate"))

    return errors
