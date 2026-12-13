"""E1 baseline audit positive and destructive-negative fixtures (local only)."""
from __future__ import annotations

import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from e1_release_audit import compare, snapshot
from beta_release_history import BETA, ReleaseHistoryError

SHA_A = "a" * 40
SHA_B = "b" * 40


def make(root: Path, sha: str, versions: list[str]) -> None:
    beta = root / BETA
    (beta / "downloads").mkdir(parents=True, exist_ok=True)
    (beta / "tts/assets").mkdir(parents=True, exist_ok=True)
    (beta / "version-lab.js").write_text("// lab script")
    for value in versions:
        page = beta / "web" / value[:12] / "index.html"
        page.parent.mkdir(parents=True, exist_ok=True)
        page.write_text("page " + value)
    (beta / "downloads" / "tts.json").write_text("fixture")
    (beta / "tts/assets" / "image.png").write_bytes(b"image")
    (beta / "index.html").write_text('<a href="./downloads/tts.json">Download</a>')
    (beta / "build.json").write_text(json.dumps({"git_sha": sha}))
    (beta / "tts-build.json").write_text(json.dumps({"git_sha": sha, "save": "tts.json"}))
    (beta / "versions.json").write_text(json.dumps({
        "format": "wretched-beta-versions.v1", "current": sha,
        "versions": [{"git_sha": v, "short_sha": v[:12], "path": f"./web/{v[:12]}/index.html"} for v in versions],
    }))


class ReleaseAuditTests(unittest.TestCase):
    def setUp(self) -> None:
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.site = self.root / "site"
        make(self.site, SHA_A, [SHA_A])
        self.baseline = snapshot(self.site)

    def test_identical_history_passes(self):
        self.assertEqual(compare(self.site, self.baseline)["old_versions"], 1)

    def test_appending_a_version_preserves_history(self):
        make(self.site, SHA_B, [SHA_B, SHA_A])
        self.assertEqual(compare(self.site, self.baseline)["current_versions"], 2)

    def test_modified_download_rejected(self):
        (self.site / BETA / "downloads/tts.json").write_text("changed")
        with self.assertRaisesRegex(ReleaseHistoryError, "changed"):
            compare(self.site, self.baseline)

    def test_deleted_historical_asset_rejected(self):
        (self.site / BETA / "tts/assets/image.png").unlink()
        with self.assertRaisesRegex(ReleaseHistoryError, "missing"):
            compare(self.site, self.baseline)

    def test_removed_version_rejected(self):
        make(self.site, SHA_B, [SHA_B])
        with self.assertRaisesRegex(ReleaseHistoryError, "missing"):
            compare(self.site, self.baseline)

    def test_symlink_rejected(self):
        (self.site / BETA / "downloads/link").symlink_to(self.site / BETA / "index.html")
        with self.assertRaisesRegex(ReleaseHistoryError, "Symlink"):
            snapshot(self.site)

    def test_missing_lab_script_rejected(self):
        (self.site / BETA / "version-lab.js").unlink()
        with self.assertRaisesRegex(ReleaseHistoryError, "version-lab"):
            snapshot(self.site)

    def test_bad_baseline_rejected(self):
        with self.assertRaisesRegex(ReleaseHistoryError, "Invalid"):
            compare(self.site, {"format": "bad"})


if __name__ == "__main__":
    unittest.main()
