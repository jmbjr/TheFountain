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

    def test_project_pack_has_one_entry_point(self):
        project = ROOT / "docs/project"
        start = project / "START.md"
        files = {p.name for p in project.iterdir() if p.is_file()}
        self.assertEqual(files, {"START.md", "WORK.md", "BLOCKS.md", "DECISIONS.md",
                                 "HANDOFF.md", "PROJECT_INSTRUCTIONS.txt"})
        # All copies must send the designer to the same portable file.
        for source in (ROOT / "README.md", ROOT / "AGENTS.md", ROOT / "docs/INTEGRATION.md",
                       project / "PROJECT_INSTRUCTIONS.txt"):
            with self.subTest(source=source):
                self.assertIn(start.relative_to(ROOT).as_posix(), source.read_text(encoding="utf-8"))
        index = start.read_text(encoding="utf-8")
        for file in files:
            self.assertIn(file, index)

    def test_offer_discovery_matches_issue_template(self):
        guide = (ROOT / "docs/project/WORK.md").read_text(encoding="utf-8")
        template = (ROOT / ".github/ISSUE_TEMPLATE/sammy.md").read_text(encoding="utf-8")
        title = next(line for line in template.splitlines() if line.startswith("title: "))
        prefix = json.loads(title.split(": ", 1)[1])
        self.assertEqual(prefix, "[Sammy] ")
        self.assertIn("repo:jmbjr/TheFountain is:issue is:open in:title Sammy", guide)
        self.assertIn(prefix, guide)

    def test_feedback_contract_discovery(self):
        import re
        project = ROOT / "docs/project"
        contract = ROOT / "framework/feedback/v2/README.md"
        for source in [ROOT / "AGENTS.md", ROOT / "TECHNICAL.md", ROOT / "PROCESSES.md",
                       ROOT / "docs/ADDING_A_GAME.md", *project.iterdir()]:
            if source.suffix == ".txt":
                self.assertIn(contract.relative_to(ROOT).as_posix(), source.read_text())
            else:
                target = re.search(r"\[Feedback contract v2\]\(([^)]+)\)", source.read_text())
                self.assertIsNotNone(target, source)
                self.assertEqual((source.parent / target[1]).resolve(), contract)
        self.assertIn("Shared project edition 10", (project / "START.md").read_text())
        self.assertIn("1886ca95aa4ca605d23fdd531c6ea27939b60520",
                      (ROOT / "docs/CURRENT_STATE.md").read_text())

    def test_cat_and_feedback_routes(self):
        import re
        project = ROOT / "docs/project"
        cat = ROOT / "framework/cat/v1/README.md"
        feedback = ROOT / "framework/feedback/v2/README.md"
        for source in [ROOT / name for name in (
                "AGENTS.md", "TECHNICAL.md", "PROCESSES.md", "docs/ADDING_A_GAME.md",
                "ROADMAP.md", "docs/CURRENT_STATE.md", "docs/INTEGRATION.md",
                "framework/feedback/v2/README.md")] + list(project.iterdir()):
            with self.subTest(source=source):
                contents = source.read_text(encoding="utf-8")
                if source.suffix == ".txt":
                    self.assertIn(cat.relative_to(ROOT).as_posix(), contents)
                else:
                    link = re.search(r"\[CAT contract v1\]\(([^)]+)\)", contents)
                    self.assertIsNotNone(link, source)
                    self.assertEqual((source.parent / link[1]).resolve(strict=True), cat)
        for route in (ROOT / "AGENTS.md", project / "START.md", project / "WORK.md",
                      project / "PROJECT_INSTRUCTIONS.txt", ROOT / "docs/INTEGRATION.md"):
            contents = route.read_text(encoding="utf-8")
            for checkpoint in ("startup", "scope change", "pre-integration"):
                self.assertIn(checkpoint, contents.lower())
            for contract in cat, feedback:
                self.assertIn(contract.relative_to(ROOT).as_posix(), contents)
        decisions = (project / "DECISIONS.md").read_text()
        self.assertIn("R13 · Build-pinned feedback · merged in #248", decisions)
        self.assertIn("R14 · Reusable asset authoring", decisions)
        self.assertIn("015e6d6baead4d04155e85ed0d41503566606a12",
                      (ROOT / "docs/CURRENT_STATE.md").read_text())

    def test_cat_only_path_in_both_conformance_triggers(self):
        # Static simulation of the simple positive path lists plus a real proof step.
        import fnmatch
        import re
        ci = (ROOT / ".github/workflows/dodge-conformance.yml").read_text()
        events = ci.split("on:\\n", 1)[1].split("  workflow_dispatch:", 1)[0]
        pr, push = events.split("  push:")
        self.assertIn("  pull_request:", pr)
        self.assertIn("branches: [main]", push)
        for event in (pr, push):
            paths = re.findall(r'^      - "([^"]+)"$', event.split("paths:")[1], re.M)
            self.assertIn("framework/cat/**", paths)
            isolated = ["framework/cat/v1/domain.py"]
            self.assertTrue(any(fnmatch.fnmatchcase(file, path) for path in paths for file in isolated))
        self.assertIn("          python -m framework.cat.v1.proof\\n", ci)
        self.assertIn("python -m unittest discover -s framework/cat/v1 -p 'test_*.py' -v", ci)

    def test_mixed_edition_with_current_start_is_stale(self):
        import shutil
        import tempfile
        from tools.compare_project_sources import differences
        accepted = ROOT / "docs/project"
        with tempfile.TemporaryDirectory() as tmp:
            copied = Path(tmp) / "uploads"
            shutil.copytree(accepted, copied)
            self.assertEqual(differences(accepted, copied), [])
            (copied / "WORK.md").write_text("Earlier guidance")
            (copied / "BLOCKS.md").unlink()
            (copied / "draft.md").write_text("Pending proposal")
            self.assertEqual(differences(accepted, copied),
                             ["missing: BLOCKS.md", "stale: WORK.md", "extra: draft.md"])
