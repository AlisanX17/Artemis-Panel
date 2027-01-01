from pydantic import BaseModel, ConfigDict, Field

from app.utils.inbound_paste import MAX_CONTENT_LENGTH


class InboundImportRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    content: str = Field(min_length=1, max_length=MAX_CONTENT_LENGTH)
    dry_run: bool = True
    restart_nodes: bool = False


class InboundSummary(BaseModel):
    tag: str
    protocol: str
    port: str
    network: str
    security: str


class InboundIssue(BaseModel):
    inbound: str | None = None
    field: str | None = None
    message: str


class InboundImportReport(BaseModel):
    valid: bool
    applied: bool = False
    inbounds: list[InboundSummary] = Field(default_factory=list)
    errors: list[InboundIssue] = Field(default_factory=list)
    warnings: list[InboundIssue] = Field(default_factory=list)
