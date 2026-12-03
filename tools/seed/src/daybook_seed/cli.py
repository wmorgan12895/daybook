"""Writes the synthetic development diary: `daybook-seed dev-data`."""

import argparse
import datetime as dt
import shutil
import sys
from pathlib import Path

from daybook_api.storage import LocalFolderStore
from daybook_api.users import LOCAL_USER
from daybook_seed.diary import diary

MARKER = ".daybook-seed"
YEARS_BACK = 2


class SeedRefusedError(Exception):
    pass


def seed(target: Path, today: dt.date) -> int:
    """Replace the diary in target, which must be empty or made by this tool."""
    if target.exists() and any(target.iterdir()) and not (target / MARKER).is_file():
        message = f"{target} holds a diary this tool did not write; refusing to replace it"
        raise SeedRefusedError(message)
    shutil.rmtree(target / "users", ignore_errors=True)
    target.mkdir(parents=True, exist_ok=True)
    (target / MARKER).write_text("Synthetic diary written by daybook-seed.\n")
    store = LocalFolderStore(target)
    start = dt.date(today.year - YEARS_BACK, 1, 1)
    count = 0
    for entry in diary(start, today - dt.timedelta(days=1)):
        store.put(LOCAL_USER, entry)
        count += 1
    return count


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", type=Path)
    parser.add_argument(
        "--today", type=dt.date.fromisoformat, default=dt.datetime.now().astimezone().date()
    )
    args = parser.parse_args()
    target: Path = args.target
    today: dt.date = args.today
    try:
        count = seed(target, today)
    except SeedRefusedError as error:
        sys.stderr.write(f"{error}\n")
        return 1
    sys.stdout.write(f"wrote {count} synthetic entries to {target}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
