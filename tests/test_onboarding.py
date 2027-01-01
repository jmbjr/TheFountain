"""Offline checks for the published exercises. Never execute commands from Markdown."""
from hashlib import sha256
import json
from pathlib import Path
import re
import unittest
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "docs/onboarding"
EXAMPLES = GUIDE / "examples"
PROJECT = ROOT / "docs/project"


def local_links(page):
    # Inline destinations, including images and the link around the annotated diagram.
    prose = re.sub(r"^```.*?^``` *$", "", page.read_text(encoding="utf8"), flags=re.M | re.S)
    for href in re.findall(r"\]\(([^)\s]+)\)", prose):
        dest = urlsplit(href)
        if not dest.scheme and not dest.netloc:
            target = (page.parent / unquote(dest.path)).resolve() if dest.path else page
            yield target, unquote(dest.fragment)


def anchors(page):
    # The guide links to simple ATX headings. GitHub removes punctuation before
    # replacing spaces, so a spaced middle dot leaves two hyphens.
    for title in re.findall(r"^#{1,6} (.+)$", page.read_text(encoding="utf8"), re.M):
        yield re.sub(r"[^\w -]", "", title.lower()).strip().replace(" ", "-")


class Onboarding(unittest.TestCase):
    def test_both_entrances_reach_the_exercises(self):
        index = GUIDE / "README.md"
        for source in (ROOT / "README.md", PROJECT / "START.md"):
            self.assertIn((index, ""), set(local_links(source)), source)
        routes = {target for target, _ in local_links(index)}
        for name in ("resume", "feedback", "thread", "windpost", "windpost-lab", "assistants", "map"):
            self.assertIn(GUIDE / (name + ".md"), routes)
        self.assertIn("docs/onboarding/assistants.md", (PROJECT / "PROJECT_INSTRUCTIONS.txt").read_text())

    def test_local_destinations_and_fragments(self):
        pages = list(GUIDE.glob("*.md"))
        self.assertTrue(pages)
        for page in pages:
            for target, fragment in local_links(page):
                with self.subTest(page=page.name, target=target, fragment=fragment):
                    self.assertTrue(target.is_relative_to(ROOT) and target.exists())
                    if fragment:
                        self.assertIn(fragment, set(anchors(target)))

    def test_pilot_inventory(self):
        text = (GUIDE / "reconciliation.md").read_text(encoding="utf8")
        self.assertEqual(set(re.findall(r"^\| (A\d+) ·", text, re.M)), {f"A{i}" for i in range(1, 8)})
        self.assertEqual(re.findall(r"^\| (P\d+) \|", text, re.M), [f"P{i:02d}" for i in range(1, 16)])
        for step in range(5):
            self.assertIn(f"#208 O{step}", text)

    def test_frozen_examples(self):
        # Pinned exhibits must not silently become the latest checkout's output.
        files = {
            "counter-bench.html": "30edb9d727da9bed5fcd8a7487aa1e852ab13ac775cc68f3176c3da716c39474",
            "north.svg": "dada518d0c67970c1d0865b5627de49f8c8cc0d89ac22b90aadb08c57737e06b",
            "north-revised.svg": "4da1d1fc73afe0c7f3879ec50c56dd5faad8651f0b33c6f2e965b4416b149ba3",
            "editor.svg": "2f1018b2051dbf428aaaa0fdea12b9979b0a90260a0fc438aabbecc341c14501",
            "runtime.svg": "dcdff78f6c183dd9144b37d2447fa462d0744e1814c048580ecde9896663a669",
        }
        reports = {}
        for name, digest in files.items():
            data = (EXAMPLES / name).read_bytes()
            self.assertEqual(sha256(data).hexdigest(), digest, name)
            if name.endswith(".svg"):
                report = json.loads(ET.fromstring(data).find("{http://www.w3.org/2000/svg}metadata").text)
                self.assertEqual(report["manifest"]["source"], "6c49ef49def6d96e9e9909dd70c552d6ab90ba8a")
                reports[name] = report
        first, second = reports["north.svg"], reports["north-revised.svg"]
        self.assertEqual(first["id"], second["id"])
        self.assertEqual(first["revision"], second["predecessor"])
        self.assertEqual(first["manifest"], second["manifest"])
        self.assertEqual([o["id"] for o in first["observations"][:2]],
                         [o["id"] for o in second["observations"]])
        self.assertNotEqual(reports["editor.svg"]["manifest"]["build"],
                            reports["runtime.svg"]["manifest"]["build"])
        diagram = "".join(ET.parse(EXAMPLES / "marks.svg").getroot().itertext())
        for note in first["observations"][:2]:
            self.assertIn(note["words"], diagram)
