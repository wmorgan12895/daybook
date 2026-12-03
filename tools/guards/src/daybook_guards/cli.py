"""Runs the repo's own checks: `daybook-guards` for static checks, `daybook-guards tests`."""

import sys
from collections.abc import Callable
from functools import partial
from pathlib import Path

from daybook_guards import (
    dead_refs,
    dependencies,
    enforced_by,
    file_size,
    layering,
    private_data,
    react_structure,
    strict_config,
    style_tokens,
    suppressions,
    tailwind_ratchet,
    tests_collected,
)
from daybook_guards.repo import Problem, Repo

Check = Callable[[Repo], list[Problem]]

STATIC: dict[str, Check] = {
    "strict config": strict_config.check,
    "suppressions": suppressions.check,
    "private data": private_data.check,
    "dependencies": dependencies.check,
    "dead references": dead_refs.check,
    "layering": layering.check,
    "file size": file_size.check,
    "tailwind ratchet": tailwind_ratchet.check,
    "react structure": react_structure.check,
    "style tokens": style_tokens.check,
}
TESTS: dict[str, Check] = {"tests collected": tests_collected.check}
GUARD_NAMES = {*STATIC, *TESTS, "enforced by"}
STATIC["enforced by"] = partial(enforced_by.check, guards=GUARD_NAMES)


def run(repo: Repo, checks: dict[str, Check]) -> int:
    failed = 0
    for name, check in checks.items():
        problems = check(repo)
        status = "ok" if not problems else f"{len(problems)} problem(s)"
        sys.stdout.write(f"{name}: {status}\n")
        for problem in problems:
            sys.stdout.write(f"  {problem}\n")
        failed += bool(problems)
    return 1 if failed else 0


def main() -> int:
    checks = TESTS if sys.argv[1:] == ["tests"] else STATIC
    return run(Repo.from_git(Path.cwd()), checks)


if __name__ == "__main__":
    sys.exit(main())
