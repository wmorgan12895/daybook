"""Every dependency in a manifest is listed, with a reason, in the allowlist, and vice versa."""

import re

from daybook_guards.repo import Problem, Repo, as_strings, as_table, dig

ALLOWLIST = "docs/dependencies.md"
ROW = re.compile(r"^\|\s*`([^`]+)`\s*\|\s*(npm|python)\s*\|\s*(runtime|dev)\s*\|\s*(.*?)\s*\|$")
REQUIREMENT_NAME = re.compile(r"^[A-Za-z0-9._-]+")

Dependency = tuple[str, str, str]


def check(repo: Repo) -> list[Problem]:
    if not repo.exists(ALLOWLIST):
        return [Problem(ALLOWLIST, "missing")]
    listed, problems = _listed(repo)
    used = _used(repo)
    problems.extend(
        Problem(ALLOWLIST, f"{name} ({ecosystem} {scope}) is used but not listed")
        for name, ecosystem, scope in sorted(used - listed)
    )
    problems.extend(
        Problem(ALLOWLIST, f"{name} ({ecosystem} {scope}) is listed but not used")
        for name, ecosystem, scope in sorted(listed - used)
    )
    return problems


def _listed(repo: Repo) -> tuple[set[Dependency], list[Problem]]:
    listed: set[Dependency] = set()
    problems: list[Problem] = []
    for number, line in enumerate(repo.lines(ALLOWLIST), start=1):
        match = ROW.match(line.strip())
        if match is None:
            continue
        name, ecosystem, scope, reason = match.groups()
        if not reason:
            problems.append(Problem(ALLOWLIST, f"{name} needs a reason", number))
        listed.add((name, ecosystem, scope))
    return listed, problems


def _used(repo: Repo) -> set[Dependency]:
    used: set[Dependency] = set()
    for name in repo.files:
        if name.endswith("package.json") and "node_modules/" not in name:
            manifest = repo.json(name)
            used |= {(dep, "npm", "runtime") for dep in as_table(manifest.get("dependencies"))}
            used |= {(dep, "npm", "dev") for dep in as_table(manifest.get("devDependencies"))}
        elif name.endswith("pyproject.toml"):
            manifest = repo.toml(name)
            workspace = set(as_table(dig(manifest, "tool", "uv", "sources")))
            runtime = as_strings(dig(manifest, "project", "dependencies"))
            used |= {(dep, "python", "runtime") for dep in _names(runtime) - workspace}
            for group in as_table(manifest.get("dependency-groups")).values():
                used |= {(dep, "python", "dev") for dep in _names(as_strings(group)) - workspace}
    return used


def _names(requirements: list[str]) -> set[str]:
    return {
        match.group(0) for item in requirements if (match := REQUIREMENT_NAME.match(item.strip()))
    }
