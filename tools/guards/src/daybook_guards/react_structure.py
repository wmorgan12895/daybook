"""One component per file, no logic inline in JSX props, no comments inside JSX, and no effects."""

import re

from daybook_guards.repo import Problem, Repo

WEB_SRC = "apps/web/src/"
COMPONENT = re.compile(
    r"^(?:export\s+)?(?:function\s+([A-Z]\w*)\s*[<(]|const\s+([A-Z]\w*)\s*=\s*(?:\([^)]*\)|\w+)\s*=>)",
    re.MULTILINE,
)
PROP_ARROW = re.compile(r"\s[A-Za-z][\w-]*=(\{)\s*(?:async\s+)?(?:\([^()]*\)|[A-Za-z_]\w*)\s*=>")
SETTER_CALL = re.compile(r"set[A-Z]\w*\([^()]*\)")
JSX_COMMENT = re.compile(r"\{\s*/\*.*?\*/\s*\}", re.DOTALL)
EFFECT = re.compile(r"\buse(?:Layout|Insertion)?Effect\b")
EFFECT_ADVICE = "effects are not used; code-guidelines.md names the tool for each job"


def check(repo: Repo) -> list[Problem]:
    problems: list[Problem] = []
    for name in repo.matching(".ts", ".tsx", under=WEB_SRC):
        problems.extend(
            Problem(name, f"{match.group(0)}: {EFFECT_ADVICE}", number)
            for number, line in enumerate(repo.lines(name), start=1)
            if (match := EFFECT.search(line))
        )
    for name in repo.matching(".tsx", under=WEB_SRC):
        text = repo.text(name)
        problems.extend(_components(name, text))
        problems.extend(_prop_functions(name, text))
        problems.extend(
            Problem(name, "comment inside JSX", _line(text, match.start()))
            for match in JSX_COMMENT.finditer(text)
        )
    return problems


def _components(name: str, text: str) -> list[Problem]:
    found = [first or second for first, second in COMPONENT.findall(text)]
    if len(found) <= 1:
        return []
    return [Problem(name, f"{len(found)} components ({', '.join(found)}); one per file")]


def _prop_functions(name: str, text: str) -> list[Problem]:
    problems: list[Problem] = []
    for match in PROP_ARROW.finditer(text):
        value = _braced(text, match.start(1))
        body = value[value.index("=>") + 2 : -1].strip()
        if not SETTER_CALL.fullmatch(body):
            message = "function inline in a JSX prop; name it above the return"
            problems.append(Problem(name, message, _line(text, match.start(1))))
    return problems


def _braced(text: str, start: int) -> str:
    depth = 0
    for index in range(start, len(text)):
        depth += {"{": 1, "}": -1}.get(text[index], 0)
        if depth == 0:
            return text[start : index + 1]
    return text[start:]


def _line(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1
