"""Keeps files small enough to read whole."""

from daybook_guards.repo import Problem, Repo

MAX_LINES = 300
CODE = (".py", ".ts", ".tsx", ".js", ".mjs", ".css", ".html", ".sh")
GENERATED = {"apps/web/src/data/api-types.ts"}


def check(repo: Repo) -> list[Problem]:
    return [
        Problem(name, f"{count} lines, limit is {MAX_LINES}")
        for name in repo.matching(*CODE)
        if name not in GENERATED and (count := len(repo.lines(name))) > MAX_LINES
    ]
