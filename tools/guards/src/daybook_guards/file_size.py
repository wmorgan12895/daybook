"""Keeps files small enough to read whole; components tighter than the rest."""

from daybook_guards.repo import Problem, Repo

MAX_LINES = 300
MAX_COMPONENT_LINES = 200
CODE = (".py", ".ts", ".tsx", ".js", ".mjs", ".css", ".html", ".sh")
GENERATED = {"apps/web/src/data/api-types.ts"}


def check(repo: Repo) -> list[Problem]:
    problems: list[Problem] = []
    for name in repo.matching(*CODE):
        limit = MAX_COMPONENT_LINES if name.endswith(".tsx") else MAX_LINES
        if name not in GENERATED and (count := len(repo.lines(name))) > limit:
            problems.append(Problem(name, f"{count} lines, limit is {limit}"))
    return problems
