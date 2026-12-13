#!/usr/bin/env python3
"""E1 offline Beta history parity audit; never writes into a checkout.

Capture a baseline from accepted main before cutover, then verify every baseline
Web/download/TTS asset byte against the output branch after publication. The
newest release can add files and a new catalog entry, but cannot rewrite history.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import sys

from beta_release_history import BETA, IMMUTABLE, ReleaseHistoryError, verify

FORMAT = "thefountain-e1-history-baseline.v1"


def history_files(root: Path) -> dict[str, dict[str, int | str]]:
    beta = root / BETA
    found: dict[str, dict[str, int | str]] = {}
    for part in IMMUTABLE:
        folder = beta / part
        if folder.is_symlink() or not folder.is_dir():
            raise ReleaseHistoryError(f"Missing or unsafe history directory: {part}")
        for path in sorted(folder.rglob("*")):
            if path.is_symlink():
                raise ReleaseHistoryError(f"Symlink in historic output: {path}")
            if path.is_dir():
                continue
            if not path.is_file():
                raise ReleaseHistoryError(f"Non-file in historic output: {path}")
            digest = hashlib.sha256()
            with path.open("rb") as stream:
                while block := stream.read(1024 * 1024):
                    digest.update(block)
            relative = path.relative_to(beta).as_posix()
            found[relative] = {"sha256": digest.hexdigest(), "size": path.stat().st_size}
    return found


def snapshot(root: Path) -> dict:
    verify(root)
    beta = root / BETA
    if (beta / "version-lab.js").is_symlink() or not (beta / "version-lab.js").is_file():
        raise ReleaseHistoryError("Missing or unsafe Beta version-lab.js")
    catalog = json.loads((beta / "versions.json").read_text(encoding="utf-8"))
    return {
        "format": FORMAT,
        "current": catalog["current"],
        "versions": [{"git_sha": x["git_sha"], "path": x["path"]} for x in catalog["versions"]],
        "files": history_files(root),
    }


def compare(root: Path, baseline: dict) -> dict:
    if not isinstance(baseline, dict) or baseline.get("format") != FORMAT:
        raise ReleaseHistoryError("Invalid E1 baseline format")
    old_files = baseline.get("files")
    old_versions = baseline.get("versions")
    if not isinstance(old_files, dict) or not old_files or not isinstance(old_versions, list) or not old_versions:
        raise ReleaseHistoryError("E1 baseline must contain files and versions")
    current = snapshot(root)
    actual = current["files"]
    for relative, expected in old_files.items():
        if not isinstance(relative, str) or not isinstance(expected, dict):
            raise ReleaseHistoryError("Malformed E1 baseline entry")
        if relative not in actual:
            raise ReleaseHistoryError(f"Historical asset missing: {relative}")
        if actual[relative] != expected:
            raise ReleaseHistoryError(f"Historical asset changed: {relative}")
    actual_versions = {x["git_sha"]: x["path"] for x in current["versions"]}
    for prior in old_versions:
        if not isinstance(prior, dict) or actual_versions.get(prior.get("git_sha")) != prior.get("path"):
            raise ReleaseHistoryError(f"Historic version entry missing or changed: {prior}")
    return {"old_files": len(old_files), "current_files": len(actual),
            "old_versions": len(old_versions), "current_versions": len(current["versions"]),
            "source_sha": current["current"]}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("operation", choices=("baseline", "compare"))
    p.add_argument("--root", type=Path, default=Path("."))
    p.add_argument("--file", type=Path, required=True, help="Baseline JSON outside the repository checkout")
    args = p.parse_args()
    try:
        if args.operation == "baseline":
            if args.file.resolve().is_relative_to(args.root.resolve()):
                raise ReleaseHistoryError("Store baseline outside checkout to avoid accidental publication")
            if args.file.exists():
                raise ReleaseHistoryError("Baseline already exists; refuse overwrite")
            data = snapshot(args.root)
            args.file.parent.mkdir(parents=True, exist_ok=True)
            args.file.write_text(json.dumps(data, sort_keys=True, indent=2) + "\n", encoding="utf-8")
            print(f"Recorded {len(data['versions'])} versions and {len(data['files'])} protected files")
        else:
            data = json.loads(args.file.read_text(encoding="utf-8"))
            print(json.dumps(compare(args.root, data), sort_keys=True))
    except (OSError, ValueError, ReleaseHistoryError) as error:
        p.exit(1, f"E1 history audit: {error}\n")


if __name__ == "__main__":
    main()
