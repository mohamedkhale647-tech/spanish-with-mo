#!/usr/bin/env python3
"""Deterministic repository checks for Spanish with Mo.

Exit status is non-zero when blockers are found. This intentionally uses only
Python's standard library so it can run in the static-site repository.
"""
from __future__ import annotations

import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ERRORS: list[str] = []
WARNS: list[str] = []


def error(message: str) -> None:
    ERRORS.append(message)


def warn(message: str) -> None:
    WARNS.append(message)


def run(*args: str) -> str:
    try:
        return subprocess.check_output(args, cwd=ROOT, text=True, stderr=subprocess.STDOUT).strip()
    except subprocess.CalledProcessError as exc:
        return exc.output.strip()


def check_required_files() -> None:
    required = ["README.md", "docs/SKILL.md", ".agents/skills/spanish-with-mo-revalidation/SKILL.md", "wrangler.jsonc"]
    for name in required:
        if not (ROOT / name).is_file():
            error(f"missing required file: {name}")
    if (ROOT / "wrangler.jsonc").is_file():
        text = (ROOT / "wrangler.jsonc").read_text(encoding="utf-8", errors="replace")
        if '"directory": "./"' not in text:
            error("wrangler.jsonc does not point assets.directory to ./")


def local_target(page: Path, ref: str) -> Path | None:
    ref = ref.split("#", 1)[0].split("?", 1)[0].strip()
    if not ref or ref.startswith(("#", "data:", "mailto:", "tel:", "javascript:")):
        return None
    parts = urlsplit(ref)
    if parts.scheme or parts.netloc:
        return None
    if "${" in ref or "}" in ref:
        warn(f"dynamic template reference not statically resolved: {page.relative_to(ROOT)} -> {ref}")
        return None
    target = ROOT / ref.lstrip("/") if ref.startswith("/") else page.parent / ref
    return target.resolve()


def check_html() -> None:
    pages = sorted(ROOT.rglob("*.html"))
    if not pages:
        error("no HTML pages found")
        return
    ref_re = re.compile(r'''(?:href|src)=["']([^"']+)["']''', re.I)
    # Only inspect literal HTML attributes. JavaScript often reuses one runtime
    # overlay id in several mutually-exclusive functions; counting those strings
    # as duplicate DOM ids would be a false positive.
    id_re = re.compile(r'''<[A-Za-z][^>]*\bid=["']([^"']+)["']''', re.I | re.S)
    changed = set(run("git", "diff", "--name-only").splitlines())
    for line in run("git", "status", "--short").splitlines():
        if line.startswith("?? "):
            changed.add(line[3:])
        elif len(line) > 3 and line[:2].strip():
            changed.add(line[3:])
    for page in pages:
        text = page.read_text(encoding="utf-8", errors="replace")
        rel = page.relative_to(ROOT)
        ids = [x for x in id_re.findall(text) if x]
        for ident, count in Counter(ids).items():
            if count > 1:
                error(f"duplicate id '{ident}' ({count} times): {rel}")
        if re.search(r"<details\b[^>]*\bopen(?:\s|=|>)", text, re.I):
            error(f"details element is open on initial load: {rel}")
        for ref in ref_re.findall(text):
            target = local_target(page, ref)
            if target is not None and not target.exists():
                error(f"missing local reference: {rel} -> {ref}")
        if not changed or str(rel) in changed:
            for marker in re.findall(r"\b(?:TODO|FIXME|XXX)\b", text, re.I):
                warn(f"placeholder marker {marker.upper()} in changed user-facing file: {rel}")


def check_git() -> None:
    diff_check = run("git", "diff", "--check")
    if diff_check:
        error("git diff --check reported whitespace errors:\n" + diff_check)
    status = run("git", "status", "--short")
    print("WORKTREE:")
    print(status or "clean")
    print("BRANCH:", run("git", "branch", "--show-current") or "unknown")


def check_javascript() -> None:
    """Parse inline scripts and standalone JS when Node is available."""
    if subprocess.call(["bash", "-lc", "command -v node >/dev/null 2>&1"], cwd=ROOT) != 0:
        warn("Node.js is unavailable; JavaScript syntax was not checked")
        return
    checked = 0
    for page in sorted(ROOT.rglob("*.html")):
        text = page.read_text(encoding="utf-8", errors="replace")
        for index, code in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>", text, re.I | re.S), 1):
            if not code.strip():
                continue
            checked += 1
            temp = Path("/tmp") / f"swm-revalidate-{checked}.js"
            temp.write_text(code, encoding="utf-8")
            result = subprocess.run(["node", "--check", str(temp)], text=True, capture_output=True)
            if result.returncode:
                error(f"JavaScript syntax error: {page.relative_to(ROOT)} script {index}: {result.stderr.strip()}")
    for script in sorted(ROOT.rglob("*.js")):
        if "node_modules" in script.parts:
            continue
        checked += 1
        result = subprocess.run(["node", "--check", str(script)], text=True, capture_output=True)
        if result.returncode:
            error(f"JavaScript syntax error: {script.relative_to(ROOT)}: {result.stderr.strip()}")
    print(f"JAVASCRIPT CHECKED: {checked}")


def main() -> int:
    check_required_files()
    check_html()
    check_javascript()
    check_git()
    print("\nREVALIDATION RESULTS")
    for item in ERRORS:
        print("ERROR:", item)
    for item in WARNS:
        print("WARN:", item)
    print(f"SUMMARY: {len(ERRORS)} error(s), {len(WARNS)} warning(s)")
    return 1 if ERRORS else 0


if __name__ == "__main__":
    sys.exit(main())
