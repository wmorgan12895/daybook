"""Every rule in the code guidelines names a check that exists, or says it is left to review."""

import re
from collections.abc import Collection

from daybook_guards.repo import Problem, Repo
from daybook_guards.strict_config import BIOME_RULE_EXCEPTIONS

GUIDELINES = "docs/code-guidelines.md"
TOOLS = {"tsc", "knip", "pyright", "ruff", "verify", "review"}
SEPARATOR = re.compile(r"^\|[\s:|-]+\|$")
DISABLED_BIOME_RULES = {key.rsplit(".", 1)[-1] for key in BIOME_RULE_EXCEPTIONS}


def check(repo: Repo, guards: Collection[str]) -> list[Problem]:
    if not repo.exists(GUIDELINES):
        return [Problem(GUIDELINES, "missing")]
    problems: list[Problem] = []
    column: int | None = None
    for number, line in enumerate(repo.lines(GUIDELINES), start=1):
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if not line.startswith("|"):
            column = None
        elif "Enforced by" in cells:
            column = cells.index("Enforced by")
        elif column is not None and not SEPARATOR.match(line.strip()):
            enforcement = cells[column] if column < len(cells) else ""
            problems.extend(
                Problem(GUIDELINES, message, number)
                for item in enforcement.split(",")
                if (message := _unknown(item.strip(), guards))
            )
    return problems


def _unknown(item: str, guards: Collection[str]) -> str | None:
    kind, _, name = item.partition(":")
    name = name.strip()
    if not item:
        return "rule has no enforcement; name a check or write review"
    if kind == "guard":
        return None if name in guards else f"no guard named {name!r}"
    if kind == "biome":
        return f"biome rule {name} is switched off" if name in DISABLED_BIOME_RULES else None
    return None if item in TOOLS else f"unknown enforcement {item!r}"
