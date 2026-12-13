#!/usr/bin/env python3
"""Finalize only the new Beta root and version-specific download links.

Historical pages are immutable and never visited by this helper. The existing
release build writes renderers/source identities before calling this module.
"""
from __future__ import annotations
import argparse
from pathlib import Path
import re

DOWNLOADS = {
    "pnp": ("wretched-demesne-scenario-01-beta-pnp-", ".pdf"),
    "tts": ("wretched-demesne-scenario-01-beta-tts-", ".zip"),
}
SHORT_SHA = re.compile(r"[0-9a-f]{12}\Z")

def finalize_download_links(beta_root: Path, short_sha: str) -> None:
    if not SHORT_SHA.fullmatch(short_sha):
        raise ValueError("Expected 12-hex-character release SHA")
    beta_root = beta_root.resolve()
    pages = ((beta_root / "index.html", "./"),
             (beta_root / "web" / short_sha / "index.html", "../../"))
    updates: dict[Path, str] = {}
    for page, prefix in pages:
        old = page.read_text(encoding="utf-8")
        text = old
        for kind, (stem, suffix) in DOWNLOADS.items():
            pattern = re.compile(
                r'(?P<open>href=["\'])(?:\./|\.\./\.\./)downloads/'
                + re.escape(stem)
                + r'(?:[0-9a-f]{12}|SOURCE_BUILD)' + re.escape(suffix)
                + r'(?P<close>["\'])'
            )
            target = f"{prefix}downloads/{stem}{short_sha}{suffix}"
            text, count = pattern.subn(lambda m: m['open'] + target + m['close'], text)
            if count != 1:
                raise ValueError(f"Expected exactly one {kind} download link in {page}; got {count}")
            resolved = (page.parent / target).resolve()
            if not resolved.is_relative_to(beta_root) or not resolved.is_file():
                raise ValueError(f"Release download missing or outside Beta: {target} from {page}")
        updates[page] = text
    for page, text in updates.items():
        page.write_text(text, encoding="utf-8")

def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--beta-root", type=Path, default=Path("wretched-demesne/beta"))
    p.add_argument("--git-sha", required=True)
    args = p.parse_args()
    finalize_download_links(args.beta_root, args.git_sha[:12])

if __name__ == "__main__":
    main()
