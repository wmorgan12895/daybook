import json
from pathlib import Path

import pytest

from daybook_guards import cli, tests_collected
from daybook_guards.repo import Repo, strip_jsonc

ROOT = Path(__file__).resolve().parents[3]


@pytest.mark.parametrize(
    ("jsonc", "expected"),
    [
        ('{"a": 1, // note\n "b": [1, 2,],}', {"a": 1, "b": [1, 2]}),
        (
            '/* block */ {"url": "https://x.y/z", "q": "a\\"//b"}',
            {"url": "https://x.y/z", "q": 'a"//b'},
        ),
        ('{"s": "x,}"}', {"s": "x,}"}),
    ],
)
def test_jsonc_comments_and_trailing_commas_are_removed(jsonc: str, expected: object) -> None:
    assert json.loads(strip_jsonc(jsonc)) == expected


def test_the_repo_passes_every_static_check(capsys: pytest.CaptureFixture[str]) -> None:
    exit_code = cli.run(Repo.from_git(ROOT), cli.STATIC)
    assert exit_code == 0, capsys.readouterr().out


def test_git_listing_skips_fixtures() -> None:
    files = Repo.from_git(ROOT).files
    assert "pyproject.toml" in files
    assert not [name for name in files if name.startswith("tools/guards/tests/fixtures/")]


def test_failing_checks_set_the_exit_code(capsys: pytest.CaptureFixture[str]) -> None:
    repo = Repo(ROOT, ("notes.diary",))
    assert cli.run(repo, {"private data": cli.STATIC["private data"]}) == 1
    assert "notes.diary: private data must never be committed" in capsys.readouterr().out


def test_test_folders_must_collect_tests(tmp_path: Path) -> None:
    (tmp_path / "pyproject.toml").write_text(
        '[tool.pytest.ini_options]\ntestpaths = ["tests", "gone"]\n'
    )
    (tmp_path / "tests").mkdir()
    (tmp_path / "tests" / "test_nothing.py").write_text("VALUE = 1\n")
    (tmp_path / "other" / "tests").mkdir(parents=True)
    (tmp_path / "other" / "tests" / "test_forgotten.py").write_text("")
    web = tmp_path / "apps" / "web" / "src" / "domain"
    web.mkdir(parents=True)
    (web / "dates.test.ts").write_text("")

    problems = tests_collected.check(Repo.from_folder(tmp_path), list_web=lambda _web: [])

    assert {str(problem) for problem in problems} == {
        "pyproject.toml: tests in other/tests are not in pytest testpaths",
        "tests: collects no tests",
        "gone: test folder is missing",
        "apps/web/src/domain/dates.test.ts: test file is not collected by vitest",
        "apps/web/src/domain: collects no tests",
        "apps/web/src/data: collects no tests",
        "apps/web/src/routing: collects no tests",
        "apps/web/src/features/entry: collects no tests",
        "apps/web/src/features/settings: collects no tests",
    }


def test_this_repo_collects_tests_in_every_folder() -> None:
    assert tests_collected.check(Repo.from_git(ROOT)) == []
