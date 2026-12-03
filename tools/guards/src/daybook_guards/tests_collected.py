"""Every test folder exists and its tests are actually collected by the runner."""

import json
import re
import subprocess
import sys
from collections.abc import Callable
from pathlib import Path

from daybook_guards.repo import Problem, Repo, as_items, as_strings, as_table, dig

PYPROJECT = "pyproject.toml"
WEB = "apps/web"
WEB_TEST_FOLDERS = (
    "src/domain",
    "src/data",
    "src/routing",
    "src/features/entry",
    "src/features/settings",
)
COLLECTED = re.compile(r"^(\d+) tests? collected", re.MULTILINE)

CollectPython = Callable[[Path, str], int]
ListWeb = Callable[[Path], list[str]]


def check(
    repo: Repo,
    collect_python: CollectPython | None = None,
    list_web: ListWeb | None = None,
) -> list[Problem]:
    return [
        *_python(repo, collect_python or _pytest_count),
        *_web(repo, list_web or _vitest_files),
    ]


def _python(repo: Repo, collect: CollectPython) -> list[Problem]:
    testpaths = as_strings(dig(repo.toml(PYPROJECT), "tool", "pytest", "ini_options", "testpaths"))
    problems = [
        Problem(PYPROJECT, f"tests in {folder} are not in pytest testpaths")
        for folder in sorted(
            {name.rsplit("/", 1)[0] for name in repo.matching(".py") if "/tests/test_" in name}
        )
        if not any(folder == path or folder.startswith(f"{path}/") for path in testpaths)
        and "/fixtures/" not in folder
    ]
    for path in testpaths:
        if not repo.exists(path):
            problems.append(Problem(path, "test folder is missing"))
        elif collect(repo.root, path) == 0:
            problems.append(Problem(path, "collects no tests"))
    return problems


def _web(repo: Repo, list_files: ListWeb) -> list[Problem]:
    web = repo.root / WEB
    collected = {
        Path(file).resolve().relative_to(repo.root.resolve()).as_posix() for file in list_files(web)
    }
    on_disk = set(repo.matching(".test.ts", ".test.tsx", under=f"{WEB}/src/"))
    problems = [
        Problem(name, "test file is not collected by vitest")
        for name in sorted(on_disk - collected)
    ]
    problems.extend(
        Problem(f"{WEB}/{folder}", "collects no tests")
        for folder in WEB_TEST_FOLDERS
        if not any(name.startswith(f"{WEB}/{folder}/") for name in collected)
    )
    return problems


def _pytest_count(root: Path, path: str) -> int:
    result = subprocess.run(
        [sys.executable, "-m", "pytest", "--collect-only", "-q", "-p", "no:cacheprovider", path],
        cwd=root,
        capture_output=True,
        text=True,
        check=False,
    )
    match = COLLECTED.search(result.stdout)
    return int(match.group(1)) if match else 0


def _vitest_files(web: Path) -> list[str]:
    result = subprocess.run(
        [str(web / "node_modules" / ".bin" / "vitest"), "list", "--json"],
        cwd=web,
        capture_output=True,
        text=True,
        check=False,
    )
    try:
        listed = json.loads(result.stdout)
    except json.JSONDecodeError:
        return []
    return [str(as_table(item).get("file", "")) for item in as_items(listed)]
