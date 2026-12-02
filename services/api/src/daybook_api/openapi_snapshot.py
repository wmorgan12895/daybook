"""Prints the API contract that services/api/openapi.json must match."""

import json
import sys
from pathlib import Path

from daybook_api.main import create_app
from daybook_api.settings import Environment, Settings


def render() -> str:
    settings = Settings(
        environment=Environment.LOCAL,
        data_dir=Path("unused"),
        static_dir=None,
        block_network=False,
    )
    return json.dumps(create_app(settings).openapi(), indent=2, sort_keys=True) + "\n"


if __name__ == "__main__":
    sys.stdout.write(render())
