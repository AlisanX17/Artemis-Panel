from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.host import validate_format_variables


class MyHost(BaseModel):
    """What an admin may see of a host: no addresses, SNI or other connection settings."""

    id: int
    original_name: str
    display_name: str | None = None
    inbound_tag: str | None = None
    is_disabled: bool = False


class MyHostUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: int
    display_name: str | None = Field(default=None, max_length=256)

    @field_validator("display_name")
    @classmethod
    def validate_display_name(cls, value: str | None) -> str | None:
        value = (value or "").strip()
        if not value:
            return None
        if any(ord(char) < 32 or ord(char) == 127 for char in value):
            raise ValueError("Display name cannot contain control characters")
        return validate_format_variables(value)


class MyHostsUpdate(BaseModel):
    """The admin's whole list, in the order it should be shown."""

    model_config = ConfigDict(extra="forbid")

    hosts: list[MyHostUpdate] = Field(max_length=5000)

    @field_validator("hosts")
    @classmethod
    def unique_ids(cls, value: list[MyHostUpdate]) -> list[MyHostUpdate]:
        if len({host.id for host in value}) != len(value):
            raise ValueError("Duplicate host IDs")
        return value
