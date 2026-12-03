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
)
from daybook_guards.repo import Problem, Repo

FIXTURES = Path(__file__).parent / "fixtures"


def messages(problems: list[Problem]) -> set[str]:
    return {str(problem) for problem in problems}


def fixture(name: str) -> Repo:
    return Repo.from_folder(FIXTURES / name)


def test_suppressions_are_capped_by_kind_and_need_reasons() -> None:
    assert messages(suppressions.check(fixture("suppressions"))) == {
        "bad.py:6: lint ignore",
        "bad.py:6: lint ignore without a reason",
        "bad.py:6: unchecked cast",
        "bad.py:6: unchecked cast without a reason",
        "bad.py:7: type ignore",
        "bad.py:7: type ignore without a reason",
        "bad.py:8: type ignore",
        "bad.py:8: type ignore without a reason",
        "bad.py:11: skipped test",
        "bad.py:12: weakened property test",
        "bad.py:12: property test runs below 500",
        "bad.test.ts:4: lint ignore",
        "bad.test.ts:5: unchecked cast",
        "bad.test.ts:5: unchecked cast without a reason",
        "bad.test.ts:6: type ignore",
        "bad.test.ts:6: type ignore without a reason",
        "bad.test.ts:9: skipped test",
        "bad.test.ts:10: property test runs below 500",
        "(repo): lint ignore: 2 found, cap is 0",
        "(repo): type ignore: 3 found, cap is 0",
        "(repo): unchecked cast: 2 found, cap is 0",
        "(repo): skipped test: 2 found, cap is 0",
        "(repo): weakened property test: 1 found, cap is 0",
    }


def test_strict_config_rejects_weaker_settings_and_shadow_configs() -> None:
    found = messages(strict_config.check(fixture("strict_config")))
    assert {
        "services/api/ruff.toml: config override outside the pinned root config",
        'biome.jsonc: linter.rules.preset must be "all"',
        "biome.jsonc: rule exceptions differ from the approved list",
        "biome.jsonc: linter domains differ from the approved list",
        "biome.jsonc: files.includes differs from the approved list",
        "biome.jsonc: overrides differ from the approved list",
        "tsconfig.base.json: compilerOptions.strict must be true",
        "tsconfig.base.json: compilerOptions.allowUnreachableCode must be false",
        "apps/web/tsconfig.json: must extend tsconfig.base.json",
        "apps/web/tsconfig.json: overrides pinned option noUncheckedIndexedAccess",
        'pyproject.toml: ruff select must be ["ALL"]',
        "pyproject.toml: ruff ignores differ",
        "pyproject.toml: ruff per-file-ignores differ",
        "pyproject.toml: ruff max-complexity must be 10",
        "pyproject.toml: pyright must be strict with the extra checks on",
        "pyproject.toml: pytest must use --strict-markers and --strict-config",
        "pyproject.toml: pytest xfail_strict",
        'pyproject.toml: pytest filterwarnings must be ["error"]',
        "pyproject.toml: coverage fail_under must be at least 75",
        "services/api/pyproject.toml: [tool.ruff] belongs in the root pyproject.toml",
        "knip.jsonc: ignores differ from the approved list",
    } <= found
    tsconfig = {m for m in found if m.startswith("tsconfig.base.json")}
    assert len(tsconfig) == len(strict_config.TSCONFIG_REQUIRED)


def test_strict_config_reports_missing_files(tmp_path: Path) -> None:
    assert messages(strict_config.check(Repo.from_folder(tmp_path))) == {
        "biome.jsonc: missing",
        "tsconfig.base.json: missing",
        "pyproject.toml: missing",
        "knip.jsonc: missing",
    }


def test_private_data_is_never_committed(tmp_path: Path) -> None:
    files = ("notes.diary", "data/users/local/x.json", "dev-data/.daybook-seed", "Backup.SQLITE")
    repo = Repo(tmp_path, (*files, "ok.md"))
    assert messages(private_data.check(repo)) == {
        "notes.diary: private data must never be committed",
        "data/users/local/x.json: private data must never be committed",
        "dev-data/.daybook-seed: private data must never be committed",
        "Backup.SQLITE: private data must never be committed",
    }


def test_dependencies_match_the_allowlist_both_ways() -> None:
    assert messages(dependencies.check(fixture("dependencies"))) == {
        "docs/dependencies.md:6: vitest needs a reason",
        "docs/dependencies.md: left-pad (npm runtime) is used but not listed",
        "docs/dependencies.md: requests (python runtime) is used but not listed",
        "docs/dependencies.md: moment (npm runtime) is listed but not used",
    }


def test_dependencies_need_the_allowlist(tmp_path: Path) -> None:
    assert messages(dependencies.check(Repo.from_folder(tmp_path))) == {
        "docs/dependencies.md: missing"
    }


def test_docs_name_only_things_that_exist() -> None:
    assert messages(dead_refs.check(fixture("dead_refs"))) == {
        "README.md:3: link to missing docs/guide.md",
        "README.md:4: missing file src/missing.py",
        "README.md:4: unknown command just nope",
        "README.md:5: unknown setting DAYBOOK_NOPE",
        "README.md:5: unknown route GET /api/nope",
    }


def test_layering_keeps_files_network_and_config_in_their_modules() -> None:
    api = "services/api/src/daybook_api"
    web = "apps/web/src"
    apart = "only its own screen imports a screen file; share it from src/components"
    assert messages(layering.check(fixture("layering"))) == {
        f"{api}/routes.py:1: file access via shutil outside storage",
        f"{api}/routes.py:4: only main and service use storage",
        f"{api}/routes.py:9: file access outside storage",
        f"{api}/routes.py:11: file access outside storage",
        f"{api}/storage/local.py:2: storage must not import daybook_api.routes",
        f"{web}/screens/diary/load.tsx:1: the web app reads no environment settings",
        f"{web}/screens/diary/load.tsx:4: network access belongs in src/data",
        f"{web}/screens/diary/load.tsx:4: paths come from src/routing/paths.ts",
        f"{web}/screens/diary/stored.tsx:2: untrusted data is read here without a Zod schema",
        f"{web}/screens/diary/stored.tsx:5: paths come from src/routing/paths.ts",
        f"{web}/lib/dates.ts:1: lib code imports only lib code",
        f"{web}/design-system/layout/row.tsx:3: the design system imports only itself and packages",
        f"{web}/screens/day/day-screen.tsx:1: vanilla-extract styles belong in a *.css.ts file",
        f"{web}/screens/day/day-screen.tsx:2: react-router belongs in src/routing; use its hooks",
        f"{web}/screens/day/day-screen.tsx:4: {apart}",
        f"{web}/components/navigation/menu.tsx:1: {apart}",
    }


def test_file_size_limit_is_tighter_for_components(tmp_path: Path) -> None:
    (tmp_path / "long.py").write_text("x = 1\n" * 301)
    (tmp_path / "short.py").write_text("x = 1\n" * 300)
    (tmp_path / "long.tsx").write_text("x;\n" * 201)
    (tmp_path / "short.tsx").write_text("x;\n" * 200)
    assert messages(file_size.check(Repo.from_folder(tmp_path))) == {
        "long.py: 301 lines, limit is 300",
        "long.tsx: 201 lines, limit is 200",
    }


def test_tailwind_outside_the_design_system_only_goes_down() -> None:
    features = "apps/web/src/screens/diary"
    baseline = "tools/guards/tailwind-baseline.json"
    advice = tailwind_ratchet.ADVICE
    assert messages(tailwind_ratchet.check(fixture("tailwind_ratchet"))) == {
        f"{features}/legacy.tsx: 4 Tailwind classes, baseline allows 3; {advice}",
        f"{features}/fresh.tsx: 4 Tailwind classes, baseline allows 0; {advice}",
        f"{baseline}: {features}/improved.tsx is down to 1; lower its baseline",
        f"{baseline}: {features}/deleted.tsx has no source file; remove it",
    }


def test_tailwind_ratchet_needs_its_baseline(tmp_path: Path) -> None:
    assert messages(tailwind_ratchet.check(Repo.from_folder(tmp_path))) == {
        "tools/guards/tailwind-baseline.json: missing"
    }


def test_react_files_hold_one_component_no_inline_logic_and_no_effects() -> None:
    bad = "apps/web/src/screens/diary/bad.tsx"
    hook = "apps/web/src/screens/diary/use-measured.ts"
    effects = "effects are not used; code-guidelines.md names the tool for each job"
    inline = "function inline in a JSX prop; name it above the return"
    assert messages(react_structure.check(fixture("react_structure"))) == {
        f"{bad}: 2 components (First, Second); one per file",
        f"{bad}:5: comment inside JSX",
        f"{bad}:7: {inline}",
        f"{bad}:9: {inline}",
        f"{hook}:1: useLayoutEffect: {effects}",
        f"{hook}:4: useLayoutEffect: {effects}",
    }


def test_feature_styles_use_tokens() -> None:
    bad = "apps/web/src/screens/diary/bad.css.ts:4"
    hint = "use design-system/foundations/tokens.ts"
    css = "apps/web/src/screens/diary/extra.css"
    assert messages(style_tokens.check(fixture("style_tokens"))) == {
        f"{bad}: raw style value #fff; {hint}",
        f"{bad}: raw style value 4px; {hint}",
        f"{bad}: raw style value 1.5rem; {hint}",
        f"{bad}: raw style value rgb(; {hint}",
        f"{css}: plain CSS belongs in design-system/foundations; use a *.css.ts file",
    }


def test_every_guideline_names_a_real_check() -> None:
    doc = "docs/code-guidelines.md"
    found = enforced_by.check(fixture("enforced_by"), guards={"file size"})
    assert messages(found) == {
        f"{doc}:6: no guard named 'file sizes'",
        f"{doc}:7: biome rule noJsxPropsBind is switched off",
        f"{doc}:10: rule has no enforcement; name a check or write review",
        f"{doc}:12: unknown enforcement 'vibes'",
    }


def test_guidelines_must_exist(tmp_path: Path) -> None:
    assert messages(enforced_by.check(Repo.from_folder(tmp_path), guards=set())) == {
        "docs/code-guidelines.md: missing"
    }
