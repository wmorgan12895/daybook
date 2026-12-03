"""Feature styles (`*.css.ts`) use design tokens; raw values live only in the tokens file."""

import re

from daybook_guards.repo import Problem, Repo

WEB_SRC = "apps/web/src/"
RAW_VALUE = re.compile(
    r"#[0-9a-fA-F]{3,8}\b|\b\d*\.?\d+(?:px|rem|em|vh|vw|dvh|pt)\b|\b(?:rgba?|hsla?|oklch)\("
)


def check(repo: Repo) -> list[Problem]:
    return [
        Problem(
            name,
            f"raw style value {match.group(0)}; use design-system/foundations/tokens.ts",
            number,
        )
        for name in repo.matching(".css.ts", under=WEB_SRC)
        for number, line in enumerate(repo.lines(name), start=1)
        for match in RAW_VALUE.finditer(line)
    ]
