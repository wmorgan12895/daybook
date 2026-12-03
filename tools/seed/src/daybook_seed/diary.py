"""A synthetic, mostly well-kept diary. Each day's content depends only on its date."""

import datetime as dt
import hashlib
from collections.abc import Iterator, Sequence

from daybook_api.models import DiaryEntry
from daybook_seed import phrases

SKIP_PERCENT = 8
HEADING_PERCENT = 35
LIST_PERCENT = 18
NUMBERED_PERCENT = 8
LINK_PERCENT = 5
LONG_PERCENT = 15
REFLECTION_PERCENT = 50
SEASON_BY_MONTH = (
    *("winter", "winter"),
    *("spring", "spring", "spring"),
    *("summer", "summer", "summer"),
    *("autumn", "autumn", "autumn"),
    "winter",
)
SATURDAY = 5
THURSDAY = 3
NOVEMBER = 11
LEAP_DAY = (2, 29)
FOURTH_WEEK = range(22, 29)


def diary(start: dt.date, end: dt.date) -> Iterator[DiaryEntry]:
    day = start
    while day <= end:
        if is_kept(day):
            yield entry_for(day)
        day += dt.timedelta(days=1)


def is_kept(day: dt.date) -> bool:
    if _special(day) is not None:
        return True
    return not _in_break(day) and _roll(day, "kept", 100) >= SKIP_PERCENT


def entry_for(day: dt.date) -> DiaryEntry:
    special = _special(day)
    heading = special[0] if special else _heading(day)
    paragraphs = [_fill(day, special[1])] if special else []
    paragraphs.extend(_paragraphs(day))
    written = dt.datetime.combine(
        day + dt.timedelta(days=1),
        dt.time(7 + _roll(day, "hour", 15), _roll(day, "minute", 60)),
        tzinfo=dt.UTC,
    )
    return DiaryEntry(date=day, heading=heading, body="\n\n".join(paragraphs), updated_at=written)


def _paragraphs(day: dt.date) -> list[str]:
    weekend = day.weekday() >= SATURDAY
    paragraphs = [
        _pick(day, "weather", phrases.WEATHER[SEASON_BY_MONTH[day.month - 1]]),
        _fill(day, _pick(day, "activity", phrases.WEEKEND if weekend else phrases.WEEKDAY)),
    ]
    if _chance(day, "long", LONG_PERCENT):
        paragraphs.append(_fill(day, _pick(day, "long-text", phrases.LONG)))
    if _chance(day, "list", LIST_PERCENT):
        paragraphs.extend(_list(day, _pick(day, "list-kind", phrases.LISTS), numbered=False))
    elif _chance(day, "numbered", NUMBERED_PERCENT):
        paragraphs.extend(_list(day, _pick(day, "numbered-kind", phrases.NUMBERED), numbered=True))
    if _chance(day, "link", LINK_PERCENT):
        paragraphs.append(_fill(day, _pick(day, "link-text", phrases.LINKS)))
    if _chance(day, "reflection", REFLECTION_PERCENT):
        paragraphs.append(_fill(day, _pick(day, "reflection-text", phrases.REFLECTIONS)))
    return paragraphs


def _list(day: dt.date, kind: tuple[str, Sequence[str]], *, numbered: bool) -> list[str]:
    title, items = kind
    lines = [
        f"{index}. {_fill(day, item)}" if numbered else f"- {_fill(day, item)}"
        for index, item in enumerate(items, start=1)
    ]
    return [title, "\n".join(lines)]


def _heading(day: dt.date) -> str:
    if not _chance(day, "heading", HEADING_PERCENT):
        return ""
    return _pick(day, "heading-text", phrases.HEADINGS)


def _special(day: dt.date) -> tuple[str, str] | None:
    if (day.month, day.day) == LEAP_DAY:
        return phrases.LEAP_DAY
    if day.month == NOVEMBER and day.weekday() == THURSDAY and day.day in FOURTH_WEEK:
        return phrases.THANKSGIVING
    return phrases.HOLIDAYS.get((day.month, day.day))


def _in_break(day: dt.date) -> bool:
    """One stretch of three to eight missed days a year, like a trip without the diary."""
    new_year = dt.date(day.year, 1, 1)
    start = new_year + dt.timedelta(days=20 + _roll(new_year, "break", 300))
    return start <= day < start + dt.timedelta(days=3 + _roll(new_year, "break-length", 6))


def _fill(day: dt.date, template: str) -> str:
    food = _pick(day, "food", phrases.FOODS)
    return template.format(
        person=_pick(day, "person", phrases.PEOPLE),
        place=_pick(day, "place", phrases.PLACES),
        food=food,
        food_slug=food.replace(" ", "-"),
    )


def _chance(day: dt.date, salt: str, percent: int) -> bool:
    return _roll(day, salt, 100) < percent


def _pick[T](day: dt.date, salt: str, options: Sequence[T]) -> T:
    return options[_roll(day, salt, len(options))]


def _roll(day: dt.date, salt: str, sides: int) -> int:
    digest = hashlib.blake2b(f"{day.isoformat()}:{salt}".encode(), digest_size=8).digest()
    return int.from_bytes(digest) % sides
