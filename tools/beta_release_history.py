#!/usr/bin/env python3
"""Preserve immutable Wretched Beta history on a separately protected output ref.

Trusted main-only workflow use. Nothing in the output ref is executable tooling.
No force pushes, no mutable historical assets, no automatic cleanup.
"""
from __future__ import annotations

import argparse
import filecmp
import json
from pathlib import Path
import re
import shutil
import subprocess

BETA = Path("wretched-demesne/beta")
IMMUTABLE = (Path("web"), Path("downloads"), Path("tts/assets"))
MUTABLE = (Path("versions.json"), Path("build.json"), Path("tts-build.json"), Path("index.html"), Path("lab.html"), Path("version-lab.js"))
SHA_RE = re.compile(r"^[a-f0-9]{40}$")
SHORT_RE = re.compile(r"^[a-f0-9]{12}$")

class ReleaseHistoryError(RuntimeError):
    """Refuse incomplete, unsafe, stale or divergent publication."""

def _regular(path: Path) -> None:
    if path.is_symlink() or not path.is_file():
        raise ReleaseHistoryError(f"Expected regular release file: {path}")

def _immutable_copy(src: Path, dst: Path) -> None:
    if not src.exists():
        return
    if src.is_symlink() or not src.is_dir():
        raise ReleaseHistoryError(f"Invalid release directory: {src}")
    for file in sorted(src.rglob("*")):
        if file.is_symlink():
            raise ReleaseHistoryError(f"Refusing symlink in release history: {file}")
        if file.is_dir():
            continue
        _regular(file)
        dest = dst / file.relative_to(src)
        if any(parent.is_symlink() for parent in [dest.parent, *list(dest.parents)]):
            raise ReleaseHistoryError(f"Symlinked release destination: {dest}")
        if dest.exists() or dest.is_symlink():
            _regular(dest)
            if not filecmp.cmp(file, dest, shallow=False):
                raise ReleaseHistoryError(f"Immutable release collision: {dest}")
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(file, dest)

def _mutable_copy(src: Path, dst: Path) -> None:
    _regular(src)
    if dst.is_symlink():
        raise ReleaseHistoryError(f"Refusing symlinked release destination: {dst}")
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _catalog(path: Path) -> dict:
    _regular(path)
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (ValueError, UnicodeDecodeError) as e:
        raise ReleaseHistoryError(f"Invalid history catalog: {path}") from e
    if not isinstance(data, dict) or data.get("format") != "wretched-beta-versions.v1":
        raise ReleaseHistoryError("Unrecognized Beta versions format")
    versions = data.get("versions")
    if not isinstance(versions, list) or not versions:
        raise ReleaseHistoryError("Beta versions must be a nonempty list")
    current = data.get("current")
    if not isinstance(current, str) or not SHA_RE.fullmatch(current):
        raise ReleaseHistoryError("Beta current must identify a full source SHA")
    if not isinstance(versions[0], dict) or versions[0].get("git_sha") != current:
        raise ReleaseHistoryError("Beta catalog must begin with its current build")
    return data

def verify(root: Path, expected_sha: str | None = None) -> None:
    beta = root / BETA
    cat = _catalog(beta / "versions.json")
    if expected_sha is not None and cat["current"] != expected_sha:
        raise ReleaseHistoryError("Catalog source differs from requested build")
    seen: set[str] = set()
    for v in cat["versions"]:
        if not isinstance(v, dict):
            raise ReleaseHistoryError("Invalid version entry")
        sha, short = v.get("git_sha"), v.get("short_sha")
        if not isinstance(sha, str) or not SHA_RE.fullmatch(sha):
            raise ReleaseHistoryError("Invalid version SHA")
        if short != sha[:12] or not SHORT_RE.fullmatch(short):
            raise ReleaseHistoryError(f"Invalid short SHA for {sha}")
        if sha in seen:
            raise ReleaseHistoryError(f"Duplicate release revision {sha}")
        seen.add(sha)
        if v.get("path") != f"./web/{short}/index.html":
            raise ReleaseHistoryError(f"Unsafe Beta web path for {sha}")
        _regular(beta / "web" / short / "index.html")
    _regular(beta / "build.json")
    _regular(beta / "tts-build.json")
    try:
        build = json.loads((beta / "build.json").read_text(encoding="utf-8"))
        tts = json.loads((beta / "tts-build.json").read_text(encoding="utf-8"))
    except (OSError, ValueError, UnicodeDecodeError) as e:
        raise ReleaseHistoryError("Invalid Beta/TTS build manifest") from e
    if build.get("git_sha") != cat["current"] or tts.get("git_sha") != cat["current"]:
        raise ReleaseHistoryError("Beta and TTS manifests disagree with catalog source identity")
    _regular(beta / "index.html")
    html = (beta / "index.html").read_text(encoding="utf-8")
    for name in set(re.findall(r'href=["\'](?:\./)?downloads/([^"\']+)["\']', html)):
        if not re.fullmatch(r"[a-zA-Z0-9._-]+", name) or name in {".", ".."}:
            raise ReleaseHistoryError(f"Unsafe Beta download reference: {name}")
        _regular(beta / "downloads" / name)
    for field in ("artifact", "save", "manifest"):
        name = tts.get(field)
        if name is not None:
            if not isinstance(name, str) or not re.fullmatch(r"[a-zA-Z0-9._-]+", name):
                raise ReleaseHistoryError(f"Unsafe TTS {field} filename")
            _regular(beta / "downloads" / name)

def hydrate(site: Path, history: Path) -> None:
    """Copy immutable history and last catalog; keep source templates on main."""
    verify(history)
    old, new = history / BETA, site / BETA
    for relative in IMMUTABLE:
        _immutable_copy(old / relative, new / relative)
    _mutable_copy(old / "versions.json", new / "versions.json")

def guard(site: Path, source_sha: str) -> None:
    """Reject a stale retry or an unrelated source lineage before building."""
    if not SHA_RE.fullmatch(source_sha):
        raise ReleaseHistoryError("Invalid source commit SHA")
    previous = _catalog(site / BETA / "versions.json")["current"]
    result = subprocess.run(
        ["git", "merge-base", "--is-ancestor", previous, source_sha],
        cwd=site, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=False
    )
    if result.returncode != 0:
        raise ReleaseHistoryError(f"Refusing stale/diverged release {source_sha}; last {previous}")

def stage(site: Path, history: Path, expected_sha: str | None = None) -> None:
    """Copy generated release data; refuse any modification of historic assets."""
    verify(site, expected_sha)
    old, new = history / BETA, site / BETA
    for relative in IMMUTABLE:
        _immutable_copy(old / relative, new / relative)
    for relative in IMMUTABLE:
        _immutable_copy(new / relative, old / relative)
    for relative in MUTABLE:
        _mutable_copy(new / relative, old / relative)
    verify(history, expected_sha)

def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("operation", choices=("hydrate", "guard", "stage", "verify"))
    p.add_argument("--site", type=Path, default=Path("."))
    p.add_argument("--history", type=Path)
    p.add_argument("--source-sha")
    args = p.parse_args()
    try:
        if args.operation in {"hydrate", "stage"} and args.history is None:
            p.error("--history is required for hydrate/stage")
        if args.operation == "hydrate":
            hydrate(args.site, args.history)
        elif args.operation == "stage":
            stage(args.site, args.history, args.source_sha)
        elif args.operation == "guard":
            if args.source_sha is None: p.error("--source-sha required for guard")
            guard(args.site, args.source_sha)
        else:
            verify(args.site, args.source_sha)
    except (ReleaseHistoryError, OSError) as e:
        p.exit(1, f"Beta release protection: {e}\n")

if __name__ == "__main__":
    main()
