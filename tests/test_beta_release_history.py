"""E1 release history regression tests: successes and fail-closed cases."""
from __future__ import annotations
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from beta_release_history import BETA, ReleaseHistoryError, guard, hydrate, stage, verify

SHA_A = "a" * 40
SHA_B = "b" * 40

def make_release(root: Path, sha: str, prior: list[str] | None = None) -> None:
    beta = root / BETA
    beta.mkdir(parents=True, exist_ok=True)
    versions = [sha] + list(prior or [])
    for rev in versions:
        page = beta / "web" / rev[:12] / "index.html"
        page.parent.mkdir(parents=True, exist_ok=True)
        page.write_text("web " + rev)
        link = beta / "downloads" / f"replay-{rev[:12]}.json"
        link.parent.mkdir(parents=True, exist_ok=True)
        link.write_text(json.dumps({"source": rev}))
    (beta / "versions.json").write_text(json.dumps({
        "format": "wretched-beta-versions.v1", "current": sha,
        "versions": [{"git_sha": v, "short_sha": v[:12], "path": f"./web/{v[:12]}/index.html"} for v in versions],
    }))
    (beta / "build.json").write_text(json.dumps({"git_sha": sha}))
    (beta / "tts-build.json").write_text(json.dumps({"git_sha": sha}))
    (beta / "index.html").write_text('Current ' + sha + ' <a href="./downloads/replay-' + sha[:12] + '.json">download</a>')
    (beta / "lab.html").write_text("Lab " + sha)
    (beta / "version-lab.js").write_text("Lab script " + sha)

class HistoryTests(unittest.TestCase):
    def setUp(self) -> None:
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.site, self.history = self.root / "site", self.root / "history"
        self.site.mkdir()
        self.history.mkdir()

    def test_hydrate_preserves_main_template(self):
        make_release(self.history, SHA_A)
        make_release(self.site, SHA_A)
        (self.site / BETA / "index.html").write_text("new template")
        hydrate(self.site, self.history)
        self.assertEqual((self.site / BETA / "index.html").read_text(), "new template")

    def test_stage_preserves_history(self):
        make_release(self.history, SHA_A)
        make_release(self.site, SHA_B, [SHA_A])
        hydrate(self.site, self.history)
        make_release(self.site, SHA_B, [SHA_A])
        stage(self.site, self.history, SHA_B)
        versions = json.loads((self.history / BETA / "versions.json").read_text())
        self.assertEqual([v["git_sha"] for v in versions["versions"]], [SHA_B, SHA_A])
        self.assertTrue((self.history / BETA / "web" / SHA_A[:12] / "index.html").is_file())
        self.assertEqual((self.history / BETA / "version-lab.js").read_text(), "Lab script " + SHA_B)

    def test_collision_rejected(self):
        make_release(self.history, SHA_A)
        make_release(self.site, SHA_A)
        (self.site / BETA / "web" / SHA_A[:12] / "index.html").write_text("tampered")
        with self.assertRaisesRegex(ReleaseHistoryError, "collision"):
            hydrate(self.site, self.history)

    def test_missing_historical_page_rejected(self):
        make_release(self.history, SHA_A)
        (self.history / BETA / "web" / SHA_A[:12] / "index.html").unlink()
        with self.assertRaises(ReleaseHistoryError):
            hydrate(self.site, self.history)

    def test_missing_download_rejected(self):
        make_release(self.history, SHA_A)
        (self.history / BETA / "downloads" / f"replay-{SHA_A[:12]}.json").unlink()
        with self.assertRaises(ReleaseHistoryError):
            hydrate(self.site, self.history)

    def test_wrong_source_identity_rejected(self):
        make_release(self.history, SHA_A)
        (self.history / BETA / "tts-build.json").write_text(json.dumps({"git_sha": SHA_B}))
        with self.assertRaisesRegex(ReleaseHistoryError, "manifests disagree"):
            hydrate(self.site, self.history)

    def test_bad_catalog_path_rejected(self):
        make_release(self.history, SHA_A)
        p = self.history / BETA / "versions.json"
        cat = json.loads(p.read_text())
        cat["versions"][0]["path"] = "../../escape"
        p.write_text(json.dumps(cat))
        with self.assertRaisesRegex(ReleaseHistoryError, "Unsafe"):
            hydrate(self.site, self.history)

    def test_symlink_rejected(self):
        make_release(self.history, SHA_A)
        (self.history / BETA / "downloads" / "link").symlink_to(self.history / BETA / "build.json")
        with self.assertRaisesRegex(ReleaseHistoryError, "symlink"):
            hydrate(self.site, self.history)

    def test_symlinked_build_manifest_rejected(self):
        make_release(self.history, SHA_A)
        target = self.history / BETA / "build.json"
        target.unlink()
        target.symlink_to(self.history / BETA / "tts-build.json")
        with self.assertRaisesRegex(ReleaseHistoryError, "Expected regular"):
            hydrate(self.site, self.history)

    def test_stale_build_rejected(self):
        subprocess.run(["git", "init", "-q", str(self.site)], check=True)
        for k, v in (("user.name", "tester"), ("user.email", "test@example.org")):
            subprocess.run(["git", "-C", str(self.site), "config", k, v], check=True)
        (self.site / "first.txt").write_text("A")
        subprocess.run(["git", "-C", str(self.site), "add", "."], check=True)
        subprocess.run(["git", "-C", str(self.site), "commit", "-qm", "first"], check=True)
        first = subprocess.check_output(["git", "-C", str(self.site), "rev-parse", "HEAD"], text=True).strip()
        make_release(self.site, first)
        (self.site / "first.txt").write_text("B")
        subprocess.run(["git", "-C", str(self.site), "add", "."], check=True)
        subprocess.run(["git", "-C", str(self.site), "commit", "-qm", "second"], check=True)
        second = subprocess.check_output(["git", "-C", str(self.site), "rev-parse", "HEAD"], text=True).strip()
        guard(self.site, second)
        make_release(self.site, second)
        with self.assertRaisesRegex(ReleaseHistoryError, "stale/diverged"):
            guard(self.site, first)

    def test_expected_source_rejected(self):
        make_release(self.site, SHA_A)
        with self.assertRaisesRegex(ReleaseHistoryError, "Catalog source differs"):
            verify(self.site, SHA_B)

if __name__ == "__main__":
    unittest.main()
