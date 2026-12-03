"""Pins the strictest lint and type settings; every exception here needs the owner's approval."""

from daybook_guards.repo import Problem, Repo, as_items, as_strings, as_table, dig

BIOME = "biome.jsonc"
TSCONFIG_BASE = "tsconfig.base.json"
PYPROJECT = "pyproject.toml"
KNIP = "knip.jsonc"

BIOME_DOMAINS_OFF = {
    "astro",
    "convex",
    "drizzle",
    "next",
    "qwik",
    "reactNative",
    "solid",
    "svelte",
    "tanstackQuery",
    "turborepo",
    "vue",
}
BIOME_RULE_EXCEPTIONS = {
    "style.noTernary": "off",
    "style.noJsxLiterals": "off",
    "performance.noJsxPropsBind": "off",
    "correctness.noUnresolvedImports": "off",
}
BIOME_OVERRIDES = [
    (("apps/web/src/design-system/foundations/theme.css",), {"style.noHexColors": "off"}),
    (
        ("apps/web/vite.config.ts", "apps/web/playwright.config.ts"),
        {"style.noDefaultExport": "off"},
    ),
    (("apps/web/playwright.config.ts",), {"style.useNamingConvention": "off"}),
    (("**/*.test.ts", "apps/web/e2e/**"), {"style.noMagicNumbers": "off"}),
]
BIOME_FILE_INCLUDES = [
    "**",
    "!**/api-types.ts",
    "!services/api/openapi.json",
    "!tools/guards/tests/fixtures",
]

TSCONFIG_REQUIRED: dict[str, object] = {
    "strict": True,
    "noUncheckedIndexedAccess": True,
    "exactOptionalPropertyTypes": True,
    "noImplicitOverride": True,
    "noImplicitReturns": True,
    "noPropertyAccessFromIndexSignature": True,
    "noFallthroughCasesInSwitch": True,
    "noUnusedLocals": True,
    "noUnusedParameters": True,
    "allowUnreachableCode": False,
    "allowUnusedLabels": False,
    "verbatimModuleSyntax": True,
    "isolatedModules": True,
    "erasableSyntaxOnly": True,
    "forceConsistentCasingInFileNames": True,
}

RUFF_IGNORE = {"D1", "D203", "D213", "COM812", "CPY001"}
RUFF_PER_FILE_IGNORES = {
    "**/tests/**": {"S101", "PLR2004", "INP001"},
    "services/api/src/daybook_api/settings.py": {"TID251"},
    "tools/verify/run.py": {"S603", "S607"},
    "tools/guards/src/daybook_guards/tests_collected.py": {"S603"},
}
RUFF_MAX_COMPLEXITY = 10
PYRIGHT_REQUIRED: dict[str, object] = {
    "typeCheckingMode": "strict",
    "reportUnnecessaryTypeIgnoreComment": "error",
    "reportImplicitOverride": "error",
    "reportImportCycles": "error",
    "reportPropertyTypeMismatch": "error",
    "reportUninitializedInstanceVariable": "error",
}
PYTEST_REQUIRED_ADDOPTS = {"--strict-markers", "--strict-config"}
COVERAGE_FLOOR = 75

KNIP_IGNORES = {
    "workspaces...ignore": ["tools/guards/tests/fixtures/**"],
    "workspaces...ignoreDependencies": ["@biomejs/biome", "pyright"],
    "workspaces.apps/web.ignore": ["src/data/api-types.ts"],
    "workspaces.apps/web.ignoreDependencies": ["openapi-typescript"],
}

SHADOW_CONFIG_NAMES = {
    "biome.json",
    "biome.jsonc",
    ".biome.json",
    "ruff.toml",
    ".ruff.toml",
    "pyrightconfig.json",
    "pytest.ini",
    "setup.cfg",
    "tox.ini",
    ".coveragerc",
    "knip.json",
    "knip.jsonc",
    ".eslintrc",
    "eslint.config.js",
}
ROOT_CONFIGS = {BIOME, KNIP}
MEMBER_TOOL_SECTIONS = ("ruff", "pyright", "pytest", "coverage")


def check(repo: Repo) -> list[Problem]:
    return [
        *_shadow_configs(repo),
        *_biome(repo),
        *_tsconfig(repo),
        *_python(repo),
        *_knip(repo),
    ]


def _shadow_configs(repo: Repo) -> list[Problem]:
    return [
        Problem(name, "config override outside the pinned root config")
        for name in repo.files
        if name.rsplit("/", 1)[-1] in SHADOW_CONFIG_NAMES and name not in ROOT_CONFIGS
    ]


def _biome(repo: Repo) -> list[Problem]:
    if not repo.exists(BIOME):
        return [Problem(BIOME, "missing")]
    config = repo.json(BIOME)
    problems: list[Problem] = []
    rules = as_table(dig(config, "linter", "rules"))
    if rules.get("preset") != "all":
        problems.append(Problem(BIOME, 'linter.rules.preset must be "all"'))
    if _flat_rules(rules) != BIOME_RULE_EXCEPTIONS:
        problems.append(Problem(BIOME, "rule exceptions differ from the approved list"))
    domains = as_table(dig(config, "linter", "domains"))
    if domains != dict.fromkeys(BIOME_DOMAINS_OFF, "none"):
        problems.append(Problem(BIOME, "linter domains differ from the approved list"))
    if as_strings(dig(config, "files", "includes")) != BIOME_FILE_INCLUDES:
        problems.append(Problem(BIOME, "files.includes differs from the approved list"))
    overrides = [
        (
            tuple(as_strings(as_table(item).get("includes"))),
            _flat_rules(as_table(dig(item, "linter", "rules"))),
        )
        for item in as_items(config.get("overrides"))
    ]
    if overrides != BIOME_OVERRIDES:
        problems.append(Problem(BIOME, "overrides differ from the approved list"))
    return problems


def _flat_rules(rules: dict[str, object]) -> dict[str, object]:
    return {
        f"{group}.{rule}": level
        for group, entries in rules.items()
        if group != "preset"
        for rule, level in as_table(entries).items()
    }


def _tsconfig(repo: Repo) -> list[Problem]:
    if not repo.exists(TSCONFIG_BASE):
        return [Problem(TSCONFIG_BASE, "missing")]
    base = as_table(repo.json(TSCONFIG_BASE).get("compilerOptions"))
    problems = [
        Problem(TSCONFIG_BASE, f"compilerOptions.{key} must be {str(value).lower()}")
        for key, value in TSCONFIG_REQUIRED.items()
        if base.get(key) != value
    ]
    for name in repo.files:
        file_name = name.rsplit("/", 1)[-1]
        if not file_name.startswith("tsconfig") or name == TSCONFIG_BASE:
            continue
        config = repo.json(name)
        extends = str(config.get("extends", ""))
        if not extends.endswith(TSCONFIG_BASE):
            problems.append(Problem(name, f"must extend {TSCONFIG_BASE}"))
        overridden = set(as_table(config.get("compilerOptions"))) & set(TSCONFIG_REQUIRED)
        problems.extend(Problem(name, f"overrides pinned option {key}") for key in overridden)
    return problems


def _python(repo: Repo) -> list[Problem]:
    if not repo.exists(PYPROJECT):
        return [Problem(PYPROJECT, "missing")]
    tool = as_table(repo.toml(PYPROJECT).get("tool"))
    lint = as_table(dig(tool, "ruff", "lint"))
    checks: list[tuple[bool, str]] = [
        (as_strings(lint.get("select")) == ["ALL"], 'ruff select must be ["ALL"]'),
        (set(as_strings(lint.get("ignore"))) == RUFF_IGNORE, "ruff ignores differ"),
        (_per_file_ignores(lint) == RUFF_PER_FILE_IGNORES, "ruff per-file-ignores differ"),
        (
            dig(lint, "mccabe", "max-complexity") == RUFF_MAX_COMPLEXITY,
            f"ruff max-complexity must be {RUFF_MAX_COMPLEXITY}",
        ),
        (
            all(as_table(tool.get("pyright")).get(k) == v for k, v in PYRIGHT_REQUIRED.items()),
            "pyright must be strict with the extra checks on",
        ),
        (
            set(as_strings(dig(tool, "pytest", "ini_options", "addopts")))
            >= PYTEST_REQUIRED_ADDOPTS,
            "pytest must use --strict-markers and --strict-config",
        ),
        (dig(tool, "pytest", "ini_options", "xfail_strict") is True, "pytest xfail_strict"),
        (
            as_strings(dig(tool, "pytest", "ini_options", "filterwarnings")) == ["error"],
            'pytest filterwarnings must be ["error"]',
        ),
        (
            _number(dig(tool, "coverage", "report", "fail_under")) >= COVERAGE_FLOOR,
            f"coverage fail_under must be at least {COVERAGE_FLOOR}",
        ),
    ]
    problems = [Problem(PYPROJECT, message) for ok, message in checks if not ok]
    for name in repo.files:
        if name.endswith("/pyproject.toml"):
            member_tool = as_table(repo.toml(name).get("tool"))
            problems.extend(
                Problem(name, f"[tool.{section}] belongs in the root {PYPROJECT}")
                for section in MEMBER_TOOL_SECTIONS
                if section in member_tool
            )
    return problems


def _per_file_ignores(lint: dict[str, object]) -> dict[str, set[str]]:
    return {
        pattern: set(as_strings(codes))
        for pattern, codes in as_table(lint.get("per-file-ignores")).items()
    }


def _number(value: object) -> float:
    return float(value) if isinstance(value, int | float) else 0.0


def _knip(repo: Repo) -> list[Problem]:
    if not repo.exists(KNIP):
        return [Problem(KNIP, "missing")]
    found: dict[str, list[str]] = {}
    for workspace, settings in as_table(repo.json(KNIP).get("workspaces")).items():
        for key, value in as_table(settings).items():
            if key.startswith("ignore"):
                found[f"workspaces.{workspace}.{key}"] = as_strings(value)
    if found != KNIP_IGNORES:
        return [Problem(KNIP, "ignores differ from the approved list")]
    return []
