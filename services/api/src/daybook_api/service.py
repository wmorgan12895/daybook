import datetime as dt

from daybook_api.models import DiaryEntry, DiaryEntryWrite
from daybook_api.storage import EntryStore
from daybook_api.users import UserId


class EntryService:
    def __init__(self, store: EntryStore) -> None:
        self._store = store

    def list_entries(self, user: UserId) -> list[DiaryEntry]:
        return sorted(self._store.list_all(user), key=lambda entry: entry.date)

    def get_entry(self, user: UserId, day: dt.date) -> DiaryEntry | None:
        return self._store.get(user, day)

    def save_entry(self, user: UserId, day: dt.date, write: DiaryEntryWrite) -> DiaryEntry:
        """Store the write unless the stored copy was edited later; return whichever copy won."""
        existing = self._store.get(user, day)
        if existing is not None and existing.updated_at > write.updated_at:
            return existing
        entry = DiaryEntry(
            date=day,
            heading=write.heading,
            body=write.body,
            updated_at=write.updated_at,
        )
        self._store.put(user, entry)
        return entry

    def delete_entry(self, user: UserId, day: dt.date) -> bool:
        return self._store.delete(user, day)
