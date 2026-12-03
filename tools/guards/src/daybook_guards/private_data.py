"""Real diary content never enters the repo, which is public."""

from daybook_guards.repo import Problem, Repo

PRIVATE_SUFFIXES = (".diary", ".sqlite", ".sqlite3", ".db")
PRIVATE_FOLDERS = ("data/", "dev-data/", ".verify/")


def check(repo: Repo) -> list[Problem]:
    return [
        Problem(name, "private data must never be committed")
        for name in repo.files
        if name.lower().endswith(PRIVATE_SUFFIXES) or name.startswith(PRIVATE_FOLDERS)
    ]
