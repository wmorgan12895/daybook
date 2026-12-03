import datetime as dt
import json
from pathlib import Path

import pytest
from hypothesis import given, settings
from hypothesis import strategies as st

from daybook_seed.cli import MARKER, SeedRefusedError, seed
from daybook_seed.diary import diary, entry_for, is_kept

START = dt.date(2024, 1, 1)
END = dt.date(2026, 12, 2)


def test_most_days_are_kept_with_a_few_gaps() -> None:
    days = (END - START).days + 1
    kept = len(list(diary(START, END)))
    assert 0.8 * days < kept < 0.95 * days


def test_the_same_day_always_gets_the_same_entry() -> None:
    assert list(diary(START, START + dt.timedelta(days=60))) == list(
        diary(START, START + dt.timedelta(days=60))
    )


def test_holidays_and_the_leap_day_are_always_written() -> None:
    assert entry_for(dt.date(2024, 2, 29)).heading == "Leap day"
    assert entry_for(dt.date(2025, 11, 27)).heading == "Thanksgiving"
    assert entry_for(dt.date(2026, 12, 25)).heading == "Christmas"
    assert is_kept(dt.date(2024, 2, 29))


def test_the_diary_uses_every_kind_of_formatting() -> None:
    bodies = "\n".join(entry.body for entry in diary(START, END))
    for marker in ("**", "*", "\n- ", "\n1. ", "](https://example.com/", "Zoë", "Café"):
        assert marker in bodies


@settings(max_examples=500)
@given(st.dates(min_value=dt.date(2000, 1, 1), max_value=dt.date(2100, 12, 31)))
def test_any_day_makes_a_valid_entry_written_after_it(day: dt.date) -> None:
    entry = entry_for(day)
    assert entry.date == day
    assert entry.body.strip()
    assert "{" not in entry.body
    assert entry.updated_at.date() > day


def test_seed_writes_entries_in_the_storage_layout(tmp_path: Path) -> None:
    count = seed(tmp_path / "dev-data", dt.date(2026, 12, 3))
    files = sorted((tmp_path / "dev-data" / "users" / "local" / "entries").rglob("*.json"))
    assert len(files) == count > 0
    assert files[0].name.startswith("2024-01")
    assert files[-1].name <= "2026-12-02.json"
    assert json.loads(files[0].read_text())["schemaVersion"] == 1


def test_seed_replaces_its_own_diary(tmp_path: Path) -> None:
    target = tmp_path / "dev-data"
    seed(target, dt.date(2026, 12, 3))
    stray = target / "users" / "local" / "entries" / "2030" / "2030-01-01.json"
    stray.parent.mkdir(parents=True)
    stray.write_text("{}")
    seed(target, dt.date(2026, 12, 3))
    assert not stray.exists()
    assert (target / MARKER).is_file()


def test_seed_refuses_to_replace_a_real_diary(tmp_path: Path) -> None:
    real = tmp_path / "data" / "users" / "local" / "entries" / "2026" / "2026-11-27.json"
    real.parent.mkdir(parents=True)
    real.write_text("{}")
    with pytest.raises(SeedRefusedError):
        seed(tmp_path / "data", dt.date(2026, 12, 3))
    assert real.exists()
