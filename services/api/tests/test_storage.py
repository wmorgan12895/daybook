import datetime as dt
import tempfile
from pathlib import Path

from hypothesis import given
from hypothesis import strategies as st

from daybook_api.models import DiaryEntry
from daybook_api.storage import EntryStore, LocalFolderStore
from daybook_api.users import LOCAL_USER, UserId

NOON = dt.datetime(2026, 11, 25, 12, tzinfo=dt.UTC)


def make_entry(day: dt.date, body: str = "Biked in.") -> DiaryEntry:
    return DiaryEntry(date=day, heading="", body=body, updated_at=NOON)


def test_missing_entry_is_none(store: EntryStore) -> None:
    assert store.get(LOCAL_USER, dt.date(2026, 1, 1)) is None


def test_put_then_get(store: EntryStore) -> None:
    entry = make_entry(dt.date(2026, 11, 25))
    store.put(LOCAL_USER, entry)
    assert store.get(LOCAL_USER, entry.date) == entry


def test_put_overwrites(store: EntryStore) -> None:
    day = dt.date(2026, 11, 25)
    store.put(LOCAL_USER, make_entry(day, "first"))
    store.put(LOCAL_USER, make_entry(day, "second"))
    stored = store.get(LOCAL_USER, day)
    assert stored is not None
    assert stored.body == "second"


def test_delete(store: EntryStore) -> None:
    day = dt.date(2026, 11, 25)
    store.put(LOCAL_USER, make_entry(day))
    assert store.delete(LOCAL_USER, day) is True
    assert store.get(LOCAL_USER, day) is None
    assert store.delete(LOCAL_USER, day) is False


def test_list_all_spans_years(store: EntryStore) -> None:
    days = [dt.date(2024, 12, 1), dt.date(2025, 12, 1), dt.date(2026, 11, 25)]
    for day in days:
        store.put(LOCAL_USER, make_entry(day))
    assert sorted(entry.date for entry in store.list_all(LOCAL_USER)) == days


def test_users_are_isolated(store: EntryStore) -> None:
    store.put(LOCAL_USER, make_entry(dt.date(2026, 11, 25)))
    assert store.list_all(UserId("someone-else")) == []


def test_local_layout_matches_bucket_layout(tmp_path: Path) -> None:
    LocalFolderStore(tmp_path).put(LOCAL_USER, make_entry(dt.date(2026, 11, 25)))
    written = tmp_path / "users" / "local" / "entries" / "2026" / "2026-11-25.json"
    assert written.is_file()
    assert list(written.parent.iterdir()) == [written]


@given(
    day=st.dates(min_value=dt.date(1900, 1, 1), max_value=dt.date(2999, 12, 31)),
    heading=st.text(),
    body=st.text(),
)
def test_any_entry_round_trips_through_local_files(day: dt.date, heading: str, body: str) -> None:
    entry = DiaryEntry(date=day, heading=heading, body=body, updated_at=NOON)
    with tempfile.TemporaryDirectory() as directory:
        store = LocalFolderStore(Path(directory))
        store.put(LOCAL_USER, entry)
        assert store.get(LOCAL_USER, day) == entry
