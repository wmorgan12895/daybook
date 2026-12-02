"""The only module that reads process configuration."""

import os
from collections.abc import Mapping
from dataclasses import dataclass
from enum import StrEnum
from pathlib import Path


class Environment(StrEnum):
    LOCAL = "local"
    CLOUD = "cloud"


class SettingsError(RuntimeError):
    pass


@dataclass(frozen=True, slots=True)
class Settings:
    environment: Environment
    data_dir: Path
    static_dir: Path | None
    block_network: bool


def _required(source: Mapping[str, str], name: str) -> str:
    value = source.get(name)
    if not value:
        msg = f"{name} must be set"
        raise SettingsError(msg)
    return value


def load_settings(source: Mapping[str, str] | None = None) -> Settings:
    values = os.environ if source is None else source
    raw_environment = _required(values, "DAYBOOK_ENV")
    try:
        environment = Environment(raw_environment)
    except ValueError as error:
        msg = f"DAYBOOK_ENV must be one of {[e.value for e in Environment]}"
        raise SettingsError(msg) from error
    static_dir = values.get("DAYBOOK_STATIC_DIR")
    return Settings(
        environment=environment,
        data_dir=Path(_required(values, "DAYBOOK_DATA_DIR")),
        static_dir=Path(static_dir) if static_dir else None,
        block_network=values.get("DAYBOOK_BLOCK_NETWORK") == "1",
    )
