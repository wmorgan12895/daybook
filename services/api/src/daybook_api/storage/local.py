"""Entries as one JSON file per day, in the same layout the cloud bucket uses.

users/{userId}/entries/{yyyy}/{yyyy-mm-dd}.json
"""

import datetime as dt
import secrets
from pathlib import Path
from typing import override

from daybook_api.models import DiaryEntry
from daybook_api.storage.base import EntryStore
from daybook_api.users import UserId, parse_user_id


class LocalFolderStore(EntryStore):
    def __init__(self, root: Path) -> None:
        self._root = root

    def _entries_dir(self, user: UserId) -> Path:
        return self._root / "users" / parse_user_id(user) / "entries"

    def _path(self, user: UserId, day: dt.date) -> Path:
        return self._entries_dir(user) / f"{day.year:04d}" / f"{day.isoformat()}.json"

    @override
    def get(self, user: UserId, day: dt.date) -> DiaryEntry | None:
        path = self._path(user, day)
        if not path.is_file():
            return None
        return DiaryEntry.model_validate_json(path.read_bytes())

    @override
    def put(self, user: UserId, entry: DiaryEntry) -> None:
        path = self._path(user, entry.date)
        path.parent.mkdir(parents=True, exist_ok=True)
        temporary = path.with_name(f".{path.name}.{secrets.token_hex(8)}.tmp")
        temporary.write_text(entry.model_dump_json(indent=2) + "\n", encoding="utf-8")
        temporary.replace(path)

    @override
    def delete(self, user: UserId, day: dt.date) -> bool:
        path = self._path(user, day)
        if not path.is_file():
            return False
        path.unlink()
        return True

    @override
    def list_all(self, user: UserId) -> list[DiaryEntry]:
        entries_dir = self._entries_dir(user)
        if not entries_dir.is_dir():
            return []
        paths = sorted(entries_dir.glob("[0-9][0-9][0-9][0-9]/[0-9]*.json"))
        return [DiaryEntry.model_validate_json(path.read_bytes()) for path in paths]
