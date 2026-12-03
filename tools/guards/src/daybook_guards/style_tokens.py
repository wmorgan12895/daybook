"""Screen styles (`*.css.ts`) use tokens; raw values and plain CSS live only in foundations."""

import re

from daybook_guards.repo import Problem, Repo

WEB_SRC = "apps/web/src/"
FOUNDATIONS = f"{WEB_SRC}design-system/foundations/"
RAW_VALUE = re.compile(
    r"#[0-9a-fA-F]{3,8}\b|\b\d*\.?\d+(?:px|rem|em|vh|vw|dvh|pt)\b|\b(?:rgba?|hsla?|oklch)\("
)


def check(repo: Repo) -> list[Problem]:
    problems = [
        Problem(
            name,
            f"raw style value {match.group(0)}; use design-system/foundations/tokens.ts",
            number,
        )
        for name in repo.matching(".css.ts", under=WEB_SRC)
        for number, line in enumerate(repo.lines(name), start=1)
        for match in RAW_VALUE.finditer(line)
    ]
    problems.extend(
        Problem(name, "plain CSS belongs in design-system/foundations; use a *.css.ts file")
        for name in repo.matching(".css", under=WEB_SRC)
        if not name.startswith(FOUNDATIONS)
    )
    return problems
