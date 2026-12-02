import datetime as dt
from typing import Protocol

from daybook_api.models import Entry
from daybook_api.users import UserId


class EntryStore(Protocol):
    def get(self, user: UserId, day: dt.date) -> Entry | None: ...

    def put(self, user: UserId, entry: Entry) -> None: ...

    def delete(self, user: UserId, day: dt.date) -> bool: ...

    def list_all(self, user: UserId) -> list[Entry]: ...
