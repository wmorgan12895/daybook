"""Enforces which modules may touch files, the network, configuration and each other."""

import ast
import posixpath
import re

from daybook_guards.repo import Problem, Repo

API = "services/api/src/daybook_api/"
STORAGE = f"{API}storage/"
STORAGE_MODULE = "daybook_api.storage"
STORAGE_IMPORTERS = {f"{API}main.py", f"{API}service.py"}
STORAGE_MAY_IMPORT = ("daybook_api.models", "daybook_api.users", STORAGE_MODULE)
SETTINGS = f"{API}settings.py"
FILE_MODULES = {"os", "shutil", "tempfile", "io", "glob"}
FILE_METHODS = {
    "open",
    "read_text",
    "write_text",
    "read_bytes",
    "write_bytes",
    "unlink",
    "rename",
    "mkdir",
    "rmdir",
    "touch",
    "glob",
    "rglob",
    "iterdir",
}

WEB = "apps/web/src/"
WEB_DATA = f"{WEB}data/"
WEB_LIB = f"{WEB}lib/"
WEB_DESIGN_SYSTEM = f"{WEB}design-system/"
WEB_SCREENS = f"{WEB}screens/"
ROUTER = "react-router"
ROUTER_IMPORTERS = (f"{WEB}app/", f"{WEB}routing/", WEB_DESIGN_SYSTEM)
SCREEN_IMPORTERS = (f"{WEB}app/", f"{WEB}main.tsx")
VANILLA_EXTRACT = "@vanilla-extract/css"
FETCH = re.compile(r"\bfetch\b|\bXMLHttpRequest\b|\bWebSocket\b")
ENV = re.compile(r"import\.meta\.env|process\.env")
ROUTE_LITERAL = re.compile(r"""["'`]/[a-z]""")
ROUTE_WRITERS = (f"{WEB}routing/", f"{WEB}app/", WEB_DATA)
UNTRUSTED_READ = re.compile(r"\bJSON\.parse\(|\.getItem\(|\.json\(\)")
ZOD_IMPORT = re.compile(r"""from\s+["']zod["']""")
WEB_IMPORT = re.compile(r"""^\s*(?:(?:import|export)\b[^"']*|\}\s*from\s*)["']([^"']+)["']""")


def check(repo: Repo) -> list[Problem]:
    problems: list[Problem] = []
    for name in repo.matching(".py", under=API):
        problems.extend(_python_module(name, ast.parse(repo.text(name))))
    for name in repo.matching(".ts", ".tsx", under=WEB):
        problems.extend(_web_module(name, repo.lines(name)))
    return problems


def _python_module(name: str, tree: ast.Module) -> list[Problem]:
    in_storage = name.startswith(STORAGE)
    problems: list[Problem] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import | ast.ImportFrom):
            problems.extend(
                Problem(name, message, node.lineno)
                for module in _imported(node)
                if (message := _import_problem(name, module, in_storage=in_storage))
            )
        elif isinstance(node, ast.Call) and not in_storage and _is_file_call(node):
            problems.append(Problem(name, "file access outside storage", node.lineno))
    return problems


def _imported(node: ast.Import | ast.ImportFrom) -> list[str]:
    if isinstance(node, ast.Import):
        return [alias.name for alias in node.names]
    return [] if node.module is None else [node.module]


def _import_problem(name: str, module: str, *, in_storage: bool) -> str | None:
    if module == STORAGE_MODULE or module.startswith(f"{STORAGE_MODULE}."):
        allowed = in_storage or name in STORAGE_IMPORTERS
        return None if allowed else "only main and service use storage"
    if in_storage:
        allowed = not module.startswith("daybook_api") or module.startswith(STORAGE_MAY_IMPORT)
        return None if allowed else f"storage must not import {module}"
    # Settings reads the environment through os; lint bans that everywhere else.
    if module.split(".", maxsplit=1)[0] in FILE_MODULES and (name, module) != (SETTINGS, "os"):
        return f"file access via {module} outside storage"
    return None


def _is_file_call(node: ast.Call) -> bool:
    function = node.func
    if isinstance(function, ast.Name):
        return function.id == "open"
    return isinstance(function, ast.Attribute) and function.attr in FILE_METHODS


def _web_module(name: str, lines: list[str]) -> list[Problem]:
    problems: list[Problem] = []
    for number, line in enumerate(lines, start=1):
        if not name.startswith(WEB_DATA) and FETCH.search(line):
            problems.append(Problem(name, "network access belongs in src/data", number))
        if ENV.search(line):
            problems.append(Problem(name, "the web app reads no environment settings", number))
        if ROUTE_LITERAL.search(line) and not name.startswith(ROUTE_WRITERS):
            problems.append(Problem(name, "paths come from src/routing/paths.ts", number))
        target = WEB_IMPORT.match(line)
        if target and (message := _web_import_problem(name, target.group(1))):
            problems.append(Problem(name, message, number))
    problems.extend(_unchecked_reads(name, lines))
    return problems


def _unchecked_reads(name: str, lines: list[str]) -> list[Problem]:
    if name.endswith(".test.ts") or any(ZOD_IMPORT.search(line) for line in lines):
        return []
    return [
        Problem(name, "untrusted data is read here without a Zod schema", number)
        for number, line in enumerate(lines, start=1)
        if UNTRUSTED_READ.search(line)
    ]


def _web_import_problem(name: str, target: str) -> str | None:
    resolved = posixpath.normpath(posixpath.join(posixpath.dirname(name), target))
    local = resolved if target.startswith(".") else None
    if name.startswith(WEB_LIB) and not _is_lib_import(local, target):
        return "lib code imports only lib code"
    if name.startswith(WEB_DESIGN_SYSTEM) and local and not local.startswith(WEB_DESIGN_SYSTEM):
        return "the design system imports only itself and packages"
    if _crosses_screens(name, local):
        return "only its own screen imports a screen file; share it from src/components"
    if target == ROUTER and not name.startswith(ROUTER_IMPORTERS):
        return "react-router belongs in src/routing; use its hooks"
    if target == VANILLA_EXTRACT and not name.endswith(".css.ts"):
        return "vanilla-extract styles belong in a *.css.ts file"
    return None


def _crosses_screens(name: str, local: str | None) -> bool:
    if local is None or not local.startswith(WEB_SCREENS) or name.startswith(SCREEN_IMPORTERS):
        return False
    return _screen(local) != _screen(name)


def _is_lib_import(local: str | None, target: str) -> bool:
    return target in {"fast-check", "vitest"} or (local is not None and local.startswith(WEB_LIB))


def _screen(name: str) -> str | None:
    if not name.startswith(WEB_SCREENS):
        return None
    return name.removeprefix(WEB_SCREENS).split("/", maxsplit=1)[0]
