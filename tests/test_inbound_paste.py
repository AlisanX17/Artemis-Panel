import pytest

from app.utils.inbound_paste import PasteError, check_inbound, parse_inbounds, ports_collide

VLESS = {"tag": "a", "protocol": "vless", "port": 443, "settings": {"decryption": "none"}}
ONE = '{"tag":"a","protocol":"vless"}'


@pytest.mark.parametrize(
    "text",
    [
        ONE,
        f"[{ONE}]",
        f'{{"inbounds":[{ONE}]}}',
        f'"inbounds": [{ONE}],',
        f"{ONE},",
        f"```json\n{ONE}\n```",
        '{\n // note\n "tag":"a", /* c */ "protocol":"vless",\n}',
    ],
)
def test_accepted_shapes(text):
    assert parse_inbounds(text) == [{"tag": "a", "protocol": "vless"}]


def test_comment_markers_inside_strings_survive():
    assert parse_inbounds('{"path": "//a/*b*/,}"}') == [{"path": "//a/*b*/,}"}]


def test_comma_separated_objects():
    assert len(parse_inbounds(f"{ONE},\n{ONE}")) == 2


@pytest.mark.parametrize(
    "text, message",
    [
        ("", "Nothing"),
        ("vless://id@host:443", "share link"),
        ('{"tag":"a",\n"port": }', "line 2"),
        ('{"tag":"a","tag":"b"}', "twice"),
        ('{"outbounds":[]}', 'no "inbounds"'),
        ("[1]", "inbound object"),
        ("[" * 100000, "nested|line"),
    ],
)
def test_rejected_text(text, message):
    with pytest.raises(PasteError, match=message):
        parse_inbounds(text)


@pytest.mark.parametrize(
    "change, field",
    [
        ({"tag": ""}, "tag"),
        ({"tag": "a,b"}, "tag"),
        ({"protocol": "nope"}, "protocol"),
        ({"port": 70000}, "port"),
        ({"port": "9-1"}, "port"),
        ({"port": True}, "port"),
        ({"settings": {}}, "settings.decryption"),
        ({"settings": []}, "settings"),
        ({"streamSettings": {"network": "zzz"}}, "streamSettings.network"),
        ({"streamSettings": {"security": "reality"}}, "streamSettings.realitySettings"),
        ({"streamSettings": {"security": "tls"}}, "tlsSettings.certificates"),
    ],
)
def test_field_errors(change, field):
    assert check_inbound(VLESS) == []
    assert field in [name for name, _ in check_inbound(VLESS | change)]


def test_port_collisions():
    assert ports_collide(VLESS, VLESS | {"port": "80,400-500"})
    assert not ports_collide(VLESS, VLESS | {"port": 444})
    assert not ports_collide(VLESS, VLESS | {"protocol": "hysteria"})  # UDP beside TCP
    assert not ports_collide(VLESS | {"listen": "127.0.0.1"}, VLESS | {"listen": "10.0.0.1"})
    assert ports_collide(VLESS | {"listen": "::"}, VLESS | {"listen": "10.0.0.1"})
