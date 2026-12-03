"""Outside the design system, Tailwind classes per file may only go down from the baseline."""

import re

from daybook_guards.repo import Problem, Repo

WEB_SRC = "apps/web/src/"
DESIGN_SYSTEM = f"{WEB_SRC}design-system/"
BASELINE = "tools/guards/tailwind-baseline.json"
CLASS_ATTRIBUTE = re.compile(r"\bclassName=")
STRING = re.compile(r'"([^"\\]*)"|\'([^\'\\]*)\'|`([^`\\]*)`')
CLASS_HELPER = re.compile(r"\b(?:cn|cva|clsx|twMerge)\(")
ADVICE = "compose design-system components, or style it in a co-located *.css.ts"


def check(repo: Repo) -> list[Problem]:
    if not repo.exists(BASELINE):
        return [Problem(BASELINE, "missing")]
    baseline = {name: _count(value) for name, value in repo.json(BASELINE).items()}
    problems: list[Problem] = []
    for name in _feature_sources(repo):
        found = utility_count(repo.text(name))
        allowed = baseline.pop(name, 0)
        if found > allowed:
            problems.append(
                Problem(name, f"{found} Tailwind classes, baseline allows {allowed}; {ADVICE}")
            )
        elif found < allowed:
            problems.append(Problem(BASELINE, f"{name} is down to {found}; lower its baseline"))
    problems.extend(Problem(BASELINE, f"{name} has no source file; remove it") for name in baseline)
    return problems


def utility_count(text: str) -> int:
    """Class names written in `className` values, plus each class-joining helper call."""
    count = len(CLASS_HELPER.findall(text))
    for match in CLASS_ATTRIBUTE.finditer(text):
        value = _attribute_value(text, match.end())
        count += sum(len("".join(parts).split()) for parts in STRING.findall(value))
    return count


def _feature_sources(repo: Repo) -> list[str]:
    return [
        name
        for name in repo.matching(".ts", ".tsx", under=WEB_SRC)
        if not name.startswith(DESIGN_SYSTEM) and not name.endswith((".css.ts", ".test.ts"))
    ]


def _attribute_value(text: str, start: int) -> str:
    if text[start : start + 1] == '"':
        end = text.find('"', start + 1)
        return text[start : end + 1]
    depth = 0
    for index in range(start, len(text)):
        depth += {"{": 1, "}": -1}.get(text[index], 0)
        if depth == 0:
            return text[start : index + 1]
    return text[start:]


def _count(value: object) -> int:
    return value if isinstance(value, int) else 0
