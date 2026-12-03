"""Runs every check, then boots the production container offline and drives it with Playwright.

Evidence lands in .verify: report.json, screenshots, the Playwright report and the container log.
"""

import argparse
import http
import http.client
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from collections.abc import Callable
from dataclasses import asdict, dataclass
from datetime import UTC, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / "apps" / "web"
BIN = ROOT / "node_modules" / ".bin"
WEB_BIN = WEB / "node_modules" / ".bin"
EVIDENCE = ROOT / ".verify"
FIXTURES = ROOT / "tools" / "verify" / "fixtures"
SNAPSHOT = ROOT / "services" / "api" / "openapi.json"
API_TYPES = WEB / "src" / "data" / "api-types.ts"
IMAGE = "daybook:verify"
CONTAINER = "daybook-verify"
NETWORK = "daybook-verify"
# The browser runs in Playwright's own image, matching @playwright/test, on CI's architecture, so
# screenshots are identical on every machine (emulated, and slower, on Apple silicon).
PLAYWRIGHT_IMAGE = (
    "mcr.microsoft.com/playwright:v1.65.2-noble"
    "@sha256:d25b33f3d4d72b7cdc149823ebe8ced8df5d9cd2ceb543cfc92e1bfac071d2e5"
)
HOST = "127.0.0.1"
PORT = 18080
BOOT_SECONDS = 30
OUTPUT_TAIL = 60
PY = sys.executable
# Each container step needs the one before it; a failed build must not boot a stale image.
SEQUENTIAL = "container"


@dataclass
class Step:
    name: str
    ok: bool
    seconds: float
    output: str


Action = Callable[[], tuple[bool, str]]


def command(*argv: str | Path, cwd: Path = ROOT) -> Action:
    def run() -> tuple[bool, str]:
        result = subprocess.run(
            [str(arg) for arg in argv],
            cwd=cwd,
            capture_output=True,
            text=True,
            check=False,
        )
        return result.returncode == 0, result.stdout + result.stderr

    return run


def types_match_snapshot() -> tuple[bool, str]:
    with tempfile.TemporaryDirectory() as scratch:
        generated = Path(scratch) / "api-types.ts"
        ok, output = command(WEB_BIN / "openapi-typescript", SNAPSHOT, "-o", generated)()
        if not ok:
            return False, output
        if generated.read_text() != API_TYPES.read_text():
            return False, "api-types.ts is stale: run `just contracts` and commit"
    return True, "api-types.ts matches openapi.json"


def biome_has_no_infos() -> tuple[bool, str]:
    """`biome ci` passes on info-level findings, which include the function length limit."""
    _, output = command(
        BIN / "biome", "lint", "--diagnostic-level=info", "--reporter=github", "--colors=off", "."
    )()
    findings = [line for line in output.splitlines() if line.startswith("::")]
    if findings:
        return False, "\n".join(findings)
    return True, "no info-level findings"


def boot_container() -> tuple[bool, str]:
    subprocess.run(["docker", "rm", "-f", CONTAINER], capture_output=True, check=False)
    subprocess.run(["docker", "network", "create", NETWORK], capture_output=True, check=False)
    data = Path(tempfile.mkdtemp(prefix="daybook-verify-"))
    shutil.copytree(FIXTURES, data, dirs_exist_ok=True)
    ok, output = command(
        *("docker", "run", "--detach", "--name", CONTAINER, "--network", NETWORK),
        *("--user", str(os.getuid())),
        *("--env", "DAYBOOK_ENV=local", "--env", "DAYBOOK_BLOCK_NETWORK=1"),
        *("--volume", f"{data}:/data", "--publish", f"{HOST}:{PORT}:8080", IMAGE),
    )()
    if not ok:
        return False, output
    deadline = time.monotonic() + BOOT_SECONDS
    while time.monotonic() < deadline:
        try:
            return True, f"healthy: {fetch_local('/api/health')}"
        except OSError:
            time.sleep(0.5)
    return False, "container did not become healthy"


def fetch_local(path: str) -> str:
    connection = http.client.HTTPConnection(HOST, PORT, timeout=5)
    try:
        connection.request("GET", path)
        response = connection.getresponse()
        if response.status != http.HTTPStatus.OK:
            message = f"GET {path} returned {response.status}"
            raise ConnectionError(message)
        return response.read().decode()
    finally:
        connection.close()


def routes_match_snapshot() -> tuple[bool, str]:
    live = json.loads(fetch_local("/openapi.json"))
    if live != json.loads(SNAPSHOT.read_text()):
        return False, "the running app's routes differ from services/api/openapi.json"
    return True, "live OpenAPI matches the snapshot"


def stop_container() -> None:
    logs = subprocess.run(
        ["docker", "logs", CONTAINER], capture_output=True, text=True, check=False
    )
    (EVIDENCE / "container.log").write_text(logs.stdout + logs.stderr)
    subprocess.run(["docker", "rm", "-f", CONTAINER], capture_output=True, check=False)
    subprocess.run(["docker", "network", "rm", NETWORK], capture_output=True, check=False)


def playwright(*, update_screenshots: bool) -> Action:
    """Mounted at the same path, so the repo's node_modules links resolve inside the image."""
    return command(
        *("docker", "run", "--rm", "--platform", "linux/amd64"),
        *("--network", NETWORK, "--ipc", "host"),
        *("--user", f"{os.getuid()}:{os.getgid()}", "--env", "HOME=/tmp"),
        *("--volume", f"{ROOT}:{ROOT}", "--workdir", str(WEB), PLAYWRIGHT_IMAGE),
        *("node_modules/.bin/playwright", "test"),
        *(["--update-snapshots"] if update_screenshots else []),
    )


def groups(*, update_screenshots: bool) -> dict[str, list[tuple[str, Action]]]:
    return {
        "static": [
            ("biome", command(BIN / "biome", "ci", "--error-on-warnings", "--colors=off", ".")),
            ("biome infos", biome_has_no_infos),
            ("ruff format", command(PY, "-m", "ruff", "format", "--check", ".")),
            ("ruff lint", command(PY, "-m", "ruff", "check", ".")),
            ("pyright", command(BIN / "pyright", "--warnings")),
            ("tsc", command(BIN / "tsc", "-p", "apps/web")),
            ("knip", command(BIN / "knip")),
            ("guards", command(PY, "-m", "daybook_guards.cli")),
            ("gitleaks", scan_for_secrets),
            ("api types", types_match_snapshot),
        ],
        "tests": [
            ("pytest", command(PY, "-m", "pytest", "--cov", "-q", "-p", "no:cacheprovider")),
            ("vitest", command(WEB_BIN / "vitest", "run", "--coverage", cwd=WEB)),
            ("tests collected", command(PY, "-m", "daybook_guards.cli", "tests")),
        ],
        "container": [
            ("image", command("docker", "build", "--tag", IMAGE, ".")),
            ("boot offline", boot_container),
            ("route drift", routes_match_snapshot),
            ("playwright", playwright(update_screenshots=update_screenshots)),
        ],
    }


def scan_for_secrets() -> tuple[bool, str]:
    """Every tracked or addable file; dependency and build folders are not ours to scan."""
    listing = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    with tempfile.TemporaryDirectory() as scratch:
        for name in filter(None, listing.split("\0")):
            source = ROOT / name
            if source.is_file():
                target = Path(scratch) / name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, target)
        return command("gitleaks", "dir", "--no-banner", "--redact", scratch)()


def run_step(name: str, action: Action) -> Step:
    started = time.monotonic()
    try:
        ok, output = action()
    except OSError as error:
        ok, output = False, f"{type(error).__name__}: {error}"
    step = Step(name, ok, round(time.monotonic() - started, 1), output)
    sys.stdout.write(f"{'ok  ' if ok else 'FAIL'} {name} ({step.seconds}s)\n")
    if not ok:
        sys.stdout.write("\n".join(output.splitlines()[-OUTPUT_TAIL:]) + "\n")
    return step


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", choices=["static", "tests", "container"])
    parser.add_argument("--update-screenshots", action="store_true")
    args = parser.parse_args()
    shutil.rmtree(EVIDENCE, ignore_errors=True)
    (EVIDENCE / "screenshots").mkdir(parents=True)
    steps: list[Step] = []
    try:
        for group, actions in groups(update_screenshots=args.update_screenshots).items():
            if args.only not in {None, group}:
                continue
            for name, action in actions:
                steps.append(run_step(name, action))
                if group == SEQUENTIAL and not steps[-1].ok:
                    break
            if not all(step.ok for step in steps):
                break
    finally:
        if any(step.name == "boot offline" for step in steps):
            stop_container()
        _write_report(steps)
    passed = bool(steps) and all(step.ok for step in steps)
    sys.stdout.write(f"\nverify {'passed' if passed else 'FAILED'}: evidence in .verify/\n")
    return 0 if passed else 1


def _write_report(steps: list[Step]) -> None:
    commit = subprocess.run(
        ["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True, check=False
    ).stdout.strip()
    report = {
        "finishedAt": datetime.now(UTC).isoformat(timespec="seconds"),
        "commit": commit or None,
        "passed": bool(steps) and all(step.ok for step in steps),
        "steps": [
            {**asdict(step), "output": "\n".join(step.output.splitlines()[-OUTPUT_TAIL:])}
            for step in steps
        ],
    }
    (EVIDENCE / "report.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    sys.exit(main())
