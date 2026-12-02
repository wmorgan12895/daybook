"""Fails when a doc names a file, command, setting or route that does not exist."""

import json
import posixpath
import re

from daybook_guards.repo import Problem, Repo, as_table

JUSTFILE = "justfile"
SETTINGS = "services/api/src/daybook_api/settings.py"
OPENAPI = "services/api/openapi.json"

LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
CODE_SPAN = re.compile(r"`([^`\n]+)`")
PATH_LIKE = re.compile(r"^[\w.-]+(/[\w.-]+)*/?$")
FILE_SUFFIX = re.compile(r"\.(py|ts|tsx|json|jsonc|toml|yaml|yml|md|css|html|sh|txt)$")
JUST_COMMAND = re.compile(r"^just ([\w-]+)")
SETTING = re.compile(r"\bDAYBOOK_[A-Z_]+\b")
ROUTE = re.compile(r"^(?:(?:GET|PUT|POST|DELETE|PATCH) )?(/api/\S*)$")
RECIPE = re.compile(r"^@?([\w-]+)(?:\s+[^:=]*)?:(?!=)", re.MULTILINE)


def check(repo: Repo) -> list[Problem]:
    justfile = repo.text(JUSTFILE) if repo.exists(JUSTFILE) else ""
    recipes = {match.group(1) for match in RECIPE.finditer(justfile)}
    settings = repo.text(SETTINGS) if repo.exists(SETTINGS) else ""
    routes = _routes(repo)
    problems: list[Problem] = []
    for name in repo.matching(".md"):
        for number, line in enumerate(repo.lines(name), start=1):
            messages = [
                *_links(repo, name, line),
                *_code_spans(repo, line, recipes, routes),
                *(f"unknown setting {s}" for s in SETTING.findall(line) if s not in settings),
            ]
            problems.extend(Problem(name, message, number) for message in messages)
    return problems


def _routes(repo: Repo) -> list[re.Pattern[str]]:
    if not repo.exists(OPENAPI):
        return []
    paths = as_table(json.loads(repo.text(OPENAPI)).get("paths"))
    return [re.compile("^" + re.sub(r"\\\{[^}]+\\\}", "[^/]+", re.escape(p)) + "$") for p in paths]


def _links(repo: Repo, name: str, line: str) -> list[str]:
    missing: list[str] = []
    for target in LINK.findall(line):
        if re.match(r"^(https?:|mailto:|#)", target):
            continue
        path = target.split("#", 1)[0]
        if not path.startswith("/"):
            path = posixpath.normpath(posixpath.join(posixpath.dirname(name), path))
        elif path.startswith(str(repo.root)):
            path = path.removeprefix(str(repo.root)).lstrip("/")
        if not repo.exists(path):
            missing.append(f"link to missing {target}")
    return missing


def _code_spans(
    repo: Repo, line: str, recipes: set[str], routes: list[re.Pattern[str]]
) -> list[str]:
    missing: list[str] = []
    for span in CODE_SPAN.findall(line):
        command = JUST_COMMAND.match(span)
        route = ROUTE.match(span)
        if command and command.group(1) not in recipes:
            missing.append(f"unknown command {span}")
        elif route and not any(r.match(route.group(1)) for r in routes):
            missing.append(f"unknown route {span}")
        elif _names_a_file(span) and not repo.exists(span.rstrip("/")):
            missing.append(f"missing file {span}")
    return missing


def _names_a_file(span: str) -> bool:
    if not PATH_LIKE.match(span) or span.startswith("/"):
        return False
    return "/" in span or FILE_SUFFIX.search(span) is not None
