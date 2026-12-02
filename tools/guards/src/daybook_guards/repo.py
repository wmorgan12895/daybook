"""A read-only view of the files a guard checks, from git or from a fixture folder."""

import json
import subprocess
import tomllib
from dataclasses import dataclass
from pathlib import Path
from typing import TypeIs, override

# Fixtures break the rules on purpose; each is checked as its own repo by the guard tests.
FIXTURES = "tools/guards/tests/fixtures/"


@dataclass(frozen=True)
class Problem:
    path: str
    message: str
    line: int | None = None

    @override
    def __str__(self) -> str:
        where = self.path if self.line is None else f"{self.path}:{self.line}"
        return f"{where}: {self.message}"


@dataclass(frozen=True)
class Repo:
    root: Path
    files: tuple[str, ...]

    @classmethod
    def from_git(cls, root: Path) -> "Repo":
        """Tracked files plus untracked ones git would add, so checks run before the commit."""
        listing = subprocess.run(
            ["/usr/bin/env", "git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
            cwd=root,
            check=True,
            capture_output=True,
            text=True,
        ).stdout
        existing = (
            name
            for name in listing.split("\0")
            if name and not name.startswith(FIXTURES) and (root / name).is_file()
        )
        return cls(root=root, files=tuple(sorted(existing)))

    @classmethod
    def from_folder(cls, root: Path) -> "Repo":
        names = (path.relative_to(root).as_posix() for path in root.rglob("*") if path.is_file())
        return cls(root=root, files=tuple(sorted(names)))

    def exists(self, path: str) -> bool:
        return (self.root / path).exists()

    def text(self, path: str) -> str:
        return (self.root / path).read_text(encoding="utf-8")

    def lines(self, path: str) -> list[str]:
        return self.text(path).splitlines()

    def matching(self, *suffixes: str, under: str = "") -> list[str]:
        return [name for name in self.files if name.endswith(suffixes) and name.startswith(under)]

    def json(self, path: str) -> dict[str, object]:
        return as_table(json.loads(strip_jsonc(self.text(path))))

    def toml(self, path: str) -> dict[str, object]:
        return tomllib.loads(self.text(path))


def is_table(value: object) -> TypeIs[dict[str, object]]:
    return isinstance(value, dict)


def is_list(value: object) -> TypeIs[list[object]]:
    return isinstance(value, list)


def as_table(value: object) -> dict[str, object]:
    return value if is_table(value) else {}


def as_items(value: object) -> list[object]:
    return value if is_list(value) else []


def as_strings(value: object) -> list[str]:
    return [str(item) for item in as_items(value)]


def dig(value: object, *keys: str) -> object:
    for key in keys:
        value = as_table(value).get(key)
    return value


def strip_jsonc(text: str) -> str:
    """Remove comments and trailing commas so JSONC parses as JSON."""
    out: list[str] = []
    i = 0
    in_string = False
    while i < len(text):
        char = text[i]
        pair = text[i : i + 2]
        if in_string:
            out.append(text[i : i + 2] if char == "\\" else char)
            i += 2 if char == "\\" else 1
            in_string = char != '"'
        elif pair == "//":
            i = _end_of(text, "\n", i)
        elif pair == "/*":
            i = _end_of(text, "*/", i) + 2
        else:
            in_string = char == '"'
            out.append(char)
            i += 1
    return _drop_trailing_commas("".join(out))


def _end_of(text: str, marker: str, start: int) -> int:
    end = text.find(marker, start)
    return len(text) if end == -1 else end


def _drop_trailing_commas(text: str) -> str:
    out: list[str] = []
    in_string = False
    escaped = False
    for index, char in enumerate(text):
        if in_string:
            in_string = escaped or char != '"'
            escaped = not escaped and char == "\\"
        elif char == '"':
            in_string = True
        elif char == "," and text[index + 1 :].lstrip()[:1] in {"}", "]"}:
            continue
        out.append(char)
    return "".join(out)
