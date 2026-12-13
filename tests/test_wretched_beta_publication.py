"""Regression: new Beta HTML download paths and sandbox-specific TTS assets."""
from __future__ import annotations
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from wretched_beta_html import finalize_download_links
from wretched_beta_asset_url import PRODUCTION_ASSET_BASE, asset_prefix, check_asset_urls

NEW = "b" * 12
OLD = "a" * 12
SITE = "https://sandbox-owner.github.io/TheFountain-E1-sandbox/wretched-demesne/beta/tts/assets"

class HtmlIdentityTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.beta = Path(tmp.name) / "wretched-demesne/beta"
        self.web = self.beta / "web" / NEW
        self.web.mkdir(parents=True)
        self.downloads = self.beta / "downloads"
        self.downloads.mkdir()
        for suffix, ext in (("pnp", "pdf"), ("tts", "zip")):
            (self.downloads / f"wretched-demesne-scenario-01-beta-{suffix}-{NEW}.{ext}").write_bytes(b"new")
        html = (f'<a href="./downloads/wretched-demesne-scenario-01-beta-pnp-{OLD}.pdf">PnP</a>'
                f'<a href="./downloads/wretched-demesne-scenario-01-beta-tts-{OLD}.zip">TTS</a>'
                f'<code id="git-build">{NEW}</code>')
        (self.beta / "index.html").write_text(html)
        (self.web / "index.html").write_text(html)

    def test_rewrites_both_and_resolves_paths(self):
        finalize_download_links(self.beta, NEW)
        for page, path_prefix in ((self.beta / "index.html", "./"), (self.web / "index.html", "../../")):
            html = page.read_text()
            self.assertNotIn(OLD, html)
            self.assertIn(f'"{path_prefix}downloads/wretched-demesne-scenario-01-beta-pnp-{NEW}.pdf"', html)
            self.assertIn(f'"{path_prefix}downloads/wretched-demesne-scenario-01-beta-tts-{NEW}.zip"', html)
            self.assertIn(f'<code id="git-build">{NEW}</code>', html)
        finalize_download_links(self.beta, NEW)

    def test_missing_target_fails_closed(self):
        (self.downloads / f"wretched-demesne-scenario-01-beta-tts-{NEW}.zip").unlink()
        with self.assertRaisesRegex(ValueError, "missing"):
            finalize_download_links(self.beta, NEW)

    def test_invalid_sha_fails_closed(self):
        with self.assertRaisesRegex(ValueError, "12-hex"):
            finalize_download_links(self.beta, "not-a-hash")

    def test_actual_repo_landing_html_fixture(self):
        template = ROOT / "wretched-demesne/beta/index.html"
        if not template.is_file():
            self.skipTest("full repository landing HTML unavailable")
        original = template.read_text()
        (self.beta / "index.html").write_text(original)
        (self.web / "index.html").write_text(original)
        finalize_download_links(self.beta, NEW)
        original_short = json.loads((ROOT/"wretched-demesne/beta/versions.json").read_text())["current"][:12]
        self.assertNotIn(f"-{original_short}.pdf", (self.web/"index.html").read_text())
        self.assertNotIn(f"-{original_short}.zip", (self.web/"index.html").read_text())
        self.assertIn(f"../../downloads/wretched-demesne-scenario-01-beta-pnp-{NEW}.pdf",(self.web/"index.html").read_text())

class SandboxTtsUrlTests(unittest.TestCase):
    def test_sandbox_generation_and_verification(self):
        url = asset_prefix(SITE, NEW) + "test-card.png"
        self.assertEqual(check_asset_urls({url}, SITE, NEW), {"test-card.png"})
        with self.assertRaisesRegex(ValueError, "outside build namespace"):
            check_asset_urls({url}, PRODUCTION_ASSET_BASE, NEW)

    def test_production_url_compatibility(self):
        self.assertEqual(asset_prefix(PRODUCTION_ASSET_BASE, NEW),
                         f"https://jmbjr.github.io/TheFountain/wretched-demesne/beta/tts/assets/{NEW}/")

    def test_cross_revision_and_unsafe_urls_rejected(self):
        with self.assertRaisesRegex(ValueError, "outside build namespace"):
            check_asset_urls({asset_prefix(SITE, OLD) + "card.png"}, SITE, NEW)
        with self.assertRaisesRegex(ValueError, "HTTPS"):
            asset_prefix("http://insecure.example/assets", NEW)
        with self.assertRaisesRegex(ValueError, "HTTPS"):
            asset_prefix("https://example.com/../escape", NEW)
        with self.assertRaisesRegex(ValueError, "Unsafe"):
            check_asset_urls({asset_prefix(SITE, NEW) + "../escape.png"}, SITE, NEW)

class RealTtsSandboxCliTests(unittest.TestCase):
    def test_real_exporter_and_verifier_accept_only_sandbox_urls(self):
        if not (ROOT / "game/wretched-demesne/scenarios/scenario-01").exists():
            self.skipTest("full game/scenario source unavailable")
        sha = "a1b2c3d4e5f6" + "0"*28
        short = sha[:12]
        beta = ROOT / "wretched-demesne/beta"
        out = beta / "downloads"
        assetdir = beta / "tts/assets" / short
        save = out / f"wretched-demesne-scenario-01-beta-tts-{short}.json"
        manifest = out / f"wretched-demesne-scenario-01-beta-tts-manifest-{short}.json"
        self.assertFalse(assetdir.exists(), "Do not overwrite an existing asset revision")
        self.assertFalse(save.exists(), "Do not overwrite an existing save revision")
        self.assertFalse(manifest.exists(), "Do not overwrite an existing manifest revision")
        try:
            proc = subprocess.run([sys.executable, str(ROOT/"tools/export_wretched_beta_tts.py"),
                                   "--git-sha",sha,"--asset-base-url",SITE],
                                  cwd=ROOT,capture_output=True,text=True)
            self.assertEqual(proc.returncode,0,proc.stderr)
            opts = ["--save",str(save),"--manifest",str(manifest),
                    "--asset-dir",str(assetdir),"--git-sha",sha,"--asset-base-url",SITE]
            okay = subprocess.run([sys.executable,str(ROOT/"tools/verify_wretched_beta_tts.py"),*opts],
                                  cwd=ROOT,capture_output=True,text=True)
            self.assertEqual(okay.returncode,0,okay.stderr)
            data=json.loads(save.read_text())
            serialized=json.dumps(data)
            self.assertIn(asset_prefix(SITE,short),serialized)
            self.assertNotIn("https://jmbjr.github.io/TheFountain/",serialized)
            opts[-1]=PRODUCTION_ASSET_BASE
            denied = subprocess.run([sys.executable,str(ROOT/"tools/verify_wretched_beta_tts.py"),*opts],
                                    cwd=ROOT,capture_output=True,text=True)
            self.assertNotEqual(denied.returncode,0)
            self.assertIn("outside build namespace",denied.stderr+denied.stdout)
        finally:
            if assetdir.exists(): shutil.rmtree(assetdir)
            save.unlink(missing_ok=True)
            manifest.unlink(missing_ok=True)

if __name__ == "__main__":
    unittest.main()
