"""Keep the phone guide's executable DIRPS lesson tied to the real debug target."""
import json
from pathlib import Path
import shlex
import subprocess
import sys
import unittest


ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "docs/project/BLOCKS.md"


class ProjectExamples(unittest.TestCase):
    def test_roadside_tracks_examples(self):
        # Only feed the fixed example's three numeric dice terms to the known
        # target. Never run shell commands taken from a Markdown document.
        prefix = ["python3", "tools/dirps_debug_target.py",
                  "--encounter", "roadside-tracks", "--action", "investigate-tracks",
                  "--actor", "pc", "--dice"]
        examples = [shlex.split(line) for line in GUIDE.read_text(encoding="utf-8").splitlines()
                    if line.startswith("python3 tools/dirps_debug_target.py ")]
        expected = {("3", "3", "3"): "clear-trail", ("4", "4", "4"): "trail-inconclusive"}
        self.assertEqual({tuple(row[-3:]) for row in examples}, set(expected))
        for row in examples:
            dice = tuple(row[-3:])
            with self.subTest(dice=dice):
                self.assertEqual(row[:-3], prefix)
                run = subprocess.run([sys.executable, *prefix[1:], *dice],
                                     cwd=ROOT, capture_output=True, text=True, check=True)
                state = json.loads(run.stdout)["runtime_state"]
                values = {item["ref"]: item["value"] for item in state["bindings"]}
                self.assertEqual(values["roadside-tracks-information"], expected[dice])
