from collections.abc import Callable
from pathlib import Path

from fastapi.testclient import TestClient

from daybook_api.main import create_app
from daybook_api.settings import Settings

EARLY = "2026-11-25T12:00:00Z"
LATE = "2026-11-25T18:00:00Z"


def write(body: str, updated_at: str = EARLY) -> dict[str, str]:
    return {"heading": "", "body": body, "updatedAt": updated_at}


def test_health(client: TestClient) -> None:
    assert client.get("/api/health").json() == {"status": "ok"}


def test_empty_diary(client: TestClient) -> None:
    assert client.get("/api/entries").json() == []
    assert client.get("/api/entries/2026-11-25").status_code == 404


def test_put_get_list_delete(client: TestClient) -> None:
    saved = client.put("/api/entries/2026-11-25", json=write("Worked from home."))
    assert saved.status_code == 200
    assert saved.json() == {
        "schemaVersion": 1,
        "date": "2026-11-25",
        "heading": "",
        "body": "Worked from home.",
        "updatedAt": EARLY,
    }
    assert client.get("/api/entries/2026-11-25").json() == saved.json()
    assert client.get("/api/entries").json() == [saved.json()]
    assert client.delete("/api/entries/2026-11-25").status_code == 204
    assert client.get("/api/entries").json() == []


def test_list_is_sorted_by_date(client: TestClient) -> None:
    for day in ["2026-11-25", "2024-12-01", "2025-12-01"]:
        client.put(f"/api/entries/{day}", json=write(day))
    dates = [entry["date"] for entry in client.get("/api/entries").json()]
    assert dates == ["2024-12-01", "2025-12-01", "2026-11-25"]


def test_newer_edit_wins(client: TestClient) -> None:
    client.put("/api/entries/2026-11-25", json=write("newer", LATE))
    stale = client.put("/api/entries/2026-11-25", json=write("older", EARLY))
    assert stale.json()["body"] == "newer"
    assert client.get("/api/entries/2026-11-25").json()["body"] == "newer"


def test_naive_timestamps_rejected(client: TestClient) -> None:
    response = client.put("/api/entries/2026-11-25", json=write("x", "2026-11-25T12:00:00"))
    assert response.status_code == 422


def test_unknown_fields_rejected(client: TestClient) -> None:
    body = {**write("x"), "rating": 5}
    assert client.put("/api/entries/2026-11-25", json=body).status_code == 422


def test_invalid_date_rejected(client: TestClient) -> None:
    assert client.put("/api/entries/2026-02-30", json=write("x")).status_code == 422


def test_spa_fallback_and_assets(
    tmp_path: Path,
    make_settings: Callable[[Path, Path | None], Settings],
) -> None:
    static = tmp_path / "static"
    (static / "assets").mkdir(parents=True)
    (static / "index.html").write_text("<html>app</html>", encoding="utf-8")
    (static / "assets" / "app.js").write_text("console.log(1)", encoding="utf-8")
    (tmp_path / "secret.txt").write_text("outside", encoding="utf-8")
    with TestClient(create_app(make_settings(tmp_path / "data", static))) as client:
        assert client.get("/assets/app.js").text == "console.log(1)"
        assert client.get("/day/2026-11-25").text == "<html>app</html>"
        assert client.get("/").text == "<html>app</html>"
        assert client.get("/../secret.txt").text == "<html>app</html>"
        assert client.get("/api/nope").status_code == 404
