from pathlib import Path

from daybook_api.openapi_snapshot import render

SNAPSHOT = Path(__file__).parents[1] / "openapi.json"


def test_committed_openapi_matches_code() -> None:
    assert SNAPSHOT.read_text(encoding="utf-8") == render(), "run `just contracts` and commit"
