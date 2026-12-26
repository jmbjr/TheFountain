import tempfile
import unittest
from pathlib import Path

from tools.build_personal_fleet import assets, digest, verify


class PersonalRelease(unittest.TestCase):
    def test_closed_inventory_and_script_identity(self):
        files = assets()
        self.assertEqual(set(files), {"index.html", "fleet.js", "404.html", "_headers"})
        integrity = digest(files["fleet.js"]).encode()
        self.assertIn(b'script-src \'' + integrity + b"'", files["_headers"])
        self.assertIn(b'integrity="' + integrity + b'"', files["index.html"])
        self.assertNotIn(b'<input', files["index.html"])
        self.assertNotIn(b'https://api.spacetraders.io', files["index.html"])
        self.assertNotIn(b'unsafe-inline', files["_headers"])
        self.assertIn(b'connect-src https://api.spacetraders.io/v2/;', files["_headers"])
        self.assertEqual(assets(), files)

    def test_added_or_tampered_file_blocks_release(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            files = assets()
            for name, data in files.items():
                (root / name).write_bytes(data)
            verify(root, files)
            extra = root / 'unexpected.txt'
            extra.write_text('synthetic extra evidence')
            with self.assertRaisesRegex(ValueError, '^Unexpected release inventory$'):
                verify(root, files)
            extra.unlink()
            (root / 'fleet.js').write_bytes(files['fleet.js'] + b'synthetic alteration')
            with self.assertRaisesRegex(ValueError, '^Release bytes differ$'):
                verify(root, files)
