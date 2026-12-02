"""Counts every way of switching a check off, against separate caps that only go down."""

import re
from dataclasses import dataclass

from daybook_guards.repo import Problem, Repo

PYTHON = (".py",)
WEB = (".ts", ".tsx", ".js", ".mjs", ".cjs", ".css", ".html")
MIN_PROPERTY_RUNS = 500
MIN_REASON_WORDS = 3

# Raising a cap needs the owner's approval. Each kind has its own cap so one cannot be traded
# for another.
CAPS = {
    "lint ignore": 0,
    "type ignore": 0,
    "unchecked cast": 0,
    "skipped test": 0,
    "weakened property test": 0,
}


@dataclass(frozen=True)
class Pattern:
    kind: str
    suffixes: tuple[str, ...]
    regex: re.Pattern[str]
    needs_reason: bool = True


# Character classes like [-] keep these sources from matching themselves when this file is
# scanned.
PATTERNS = (
    Pattern("lint ignore", PYTHON, re.compile(r"#\s*noqa\b", re.IGNORECASE)),
    Pattern("lint ignore", PYTHON, re.compile(r"#\s*ruff\s*:\s*noqa", re.IGNORECASE)),
    Pattern("lint ignore", PYTHON, re.compile(r"#\s*fmt\s*:\s*(off|skip)")),
    Pattern("lint ignore", WEB, re.compile(r"biome[-]ignore")),
    Pattern("lint ignore", WEB, re.compile(r"eslint[-]disable")),
    Pattern("type ignore", PYTHON, re.compile(r"#\s*type\s*:\s*ignore")),
    Pattern("type ignore", PYTHON, re.compile(r"#\s*pyright\s*:")),
    Pattern("type ignore", WEB, re.compile(r"@ts[-](ignore|expect-error|nocheck)")),
    Pattern("unchecked cast", PYTHON, re.compile(r"\bcast\s*\(")),
    Pattern(
        "unchecked cast",
        (".ts", ".tsx"),
        re.compile(r"^(?!\s*(import|export|//|\*|/\*)).*[\w)\]>]\s+as\s+(?!const\b)[\w{\[(]"),
    ),
    Pattern(
        "skipped test",
        PYTHON,
        re.compile(r"pytest\s*\.\s*(mark\s*\.\s*(skip|skipif|xfail)|skip|xfail|importorskip)\b"),
        needs_reason=False,
    ),
    Pattern(
        "skipped test",
        (".ts", ".tsx"),
        re.compile(
            r"\b(it|test|describe|suite)\s*\.\s*(skip|only|todo|fails|skipIf|runIf)\b"
            r"|\b(xit|xtest|xdescribe|fit|fdescribe)\s*\("
        ),
        needs_reason=False,
    ),
    Pattern(
        "weakened property test",
        PYTHON,
        re.compile(r"deadline\s*=\s*None|suppress_health_check\s*="),
        needs_reason=False,
    ),
)
RUN_COUNTS = (
    (PYTHON, re.compile(r"max_examples\s*=\s*(\d+)")),
    ((".ts", ".tsx"), re.compile(r"numRuns\s*:\s*(\d+)")),
)


def check(repo: Repo) -> list[Problem]:
    hits: dict[str, list[Problem]] = {kind: [] for kind in CAPS}
    problems: list[Problem] = []
    for name in repo.matching(*PYTHON, *WEB):
        for number, line in enumerate(repo.lines(name), start=1):
            for pattern in PATTERNS:
                match = pattern.regex.search(line) if name.endswith(pattern.suffixes) else None
                if match is None:
                    continue
                hits[pattern.kind].append(Problem(name, pattern.kind, number))
                if pattern.needs_reason and not _has_reason(line[match.end() :]):
                    problems.append(Problem(name, f"{pattern.kind} without a reason", number))
            problems.extend(_low_run_counts(name, line, number))
    for kind, found in hits.items():
        if len(found) > CAPS[kind]:
            problems.append(Problem("(repo)", f"{kind}: {len(found)} found, cap is {CAPS[kind]}"))
            problems.extend(found)
    return problems


def _has_reason(rest: str) -> bool:
    words = re.findall(r"[A-Za-z]{2,}", rest.split(":", 1)[-1])
    return len(words) >= MIN_REASON_WORDS


def _low_run_counts(name: str, line: str, number: int) -> list[Problem]:
    return [
        Problem(name, f"property test runs below {MIN_PROPERTY_RUNS}", number)
        for suffixes, regex in RUN_COUNTS
        if name.endswith(suffixes)
        for match in regex.finditer(line)
        if int(match.group(1)) < MIN_PROPERTY_RUNS
    ]
