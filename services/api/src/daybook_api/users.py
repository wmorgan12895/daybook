import re
from typing import NewType

UserId = NewType("UserId", str)

_USER_ID_PATTERN = re.compile(r"[a-z0-9][a-z0-9_-]{0,63}")

LOCAL_USER = UserId("local")


class InvalidUserIdError(ValueError):
    pass


def parse_user_id(raw: str) -> UserId:
    if not _USER_ID_PATTERN.fullmatch(raw):
        msg = f"invalid user id: {raw!r}"
        raise InvalidUserIdError(msg)
    return UserId(raw)
