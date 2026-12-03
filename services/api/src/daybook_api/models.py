"""The entry format. OpenAPI, TypeScript types and stored JSON all derive from these models."""

import datetime as dt
from typing import Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

SCHEMA_VERSION: Literal[1] = 1


class ApiModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        validate_by_name=True,
        serialize_by_alias=True,
        extra="forbid",
        frozen=True,
    )


class DiaryEntry(ApiModel):
    schema_version: Literal[1] = SCHEMA_VERSION
    date: dt.date
    heading: str
    body: str
    updated_at: AwareDatetime


class DiaryEntryWrite(ApiModel):
    heading: str
    body: str
    updated_at: AwareDatetime


class Health(ApiModel):
    status: Literal["ok"] = "ok"
