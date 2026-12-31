"""Independent-review regressions for the Windpost correction pass."""
from copy import deepcopy
import unittest

from framework.cat.v1.core import HERE, append, digest, read, validate
from framework.cat.v1.domain import inspect_editor, policy, revise
from framework.cat.v1.proof import EDITOR, HERO, ITEM
from framework.cat.v1.surfaces import observe, reopen_feedback, surfaces
from framework.cat.v1.targets import impact, plan, select
from framework.cat.v1.thread import compose, walk
from framework.cat.v1.work import capture_review, crosswalk, reopen_review

REST, PULSE = "rest/base/1", "pulse/base/1"


class Windpost(unittest.TestCase):
    def setUp(self):
        self.seed = read(HERE / "archive.json")
        self.doc = append(self.seed, [read(HERE / "item.json")], policy)
        self.ring = read(HERE / "ring.json")
        self.strip = read(HERE / "strip.json")
        self.gap = read(HERE / "limited.json")


class Review(Windpost):
    def setUp(self):
        super().setUp()
        self.work = read(HERE / "work.json")
        decision = dict(self.work["review"], decision="accepted", reason="Synthetic read-back checked")
        del decision["scope"]
        self.original = plan(self.doc, HERO, self.ring)
        snap = capture_review(self.doc, self.original, self.work["proposal"], decision)
        self.receipt = digest(snap)
        self.work.update(review=dict(decision, scope=self.receipt), reviewEvidence=snap)

    def applies(self, doc, root, target):
        return crosswalk(self.work, doc, plan(doc, root, target), target,
                         review_receipt=self.receipt)["reviewApplies"]

    def test_four_changed_inputs_cannot_reuse_acceptance(self):
        self.assertTrue(self.applies(self.doc, HERO, self.ring))
        for case in ("capacity", "format", "duration", "wording", "ability", "profile", "sidecar"):
            with self.subTest(case=case):
                doc, target = deepcopy(self.doc), deepcopy(self.ring)
                rows = validate(doc, policy)
                if case == "capacity":
                    target["capacity"] = 5
                elif case == "format":
                    target["format"] = "strip"
                elif case == "duration":
                    rows[REST]["data"]["turns"] = 4
                elif case == "wording":
                    doc["requirement"]["criterion"] += " Check twice."
                elif case == "ability":
                    rows[PULSE]["name"] = "Changed ability"
                elif case == "profile":
                    doc["profiles"][0]["maximum"] = 10
                else:
                    doc["sidecar"][0]["raw"] += " Revised."
                with self.assertRaisesRegex(ValueError, "wrong review scope"):
                    self.applies(doc, HERO, target)
                self.assertEqual(reopen_review(self.work["reviewEvidence"], self.receipt)["candidate"],
                                 self.original)

    def test_unrelated_additions_variants_successors_and_history(self):
        variant = dict(validate(self.doc, policy)[HERO], key="keeper/blue/1", parent=HERO)
        added = append(self.doc, [variant], policy)
        after, mapping = revise(added, REST, 4)
        self.assertTrue(self.applies(after, HERO, self.ring))
        for root in (variant["key"], mapping[HERO], ITEM):
            self.assertFalse(self.applies(after, root, self.ring))
        recovered = reopen_review(self.work["reviewEvidence"], self.receipt)
        self.assertEqual(recovered["decision"]["decision"], "accepted")
        self.assertEqual(select(recovered["candidate"], recovered["archive"]), digest(self.original))

    def test_self_issued_receipt_cannot_replace_trusted_review(self):
        with self.assertRaisesRegex(ValueError, "untrusted review receipt"):
            crosswalk(self.work, self.doc, self.original, self.ring)

    def test_decision_or_output_tampering_and_legacy(self):
        for field in ("decision", "candidate", "implementation"):
            with self.subTest(field=field):
                snap = deepcopy(self.work["reviewEvidence"])
                snap[field].clear()
                with self.assertRaisesRegex(ValueError, "receipt mismatch"):
                    reopen_review(snap, self.receipt)
        self.work["review"]["decision"] = "provisional"
        with self.assertRaisesRegex(ValueError, "wrong review scope"):
            self.applies(self.doc, HERO, self.ring)
        self.work["version"] = 1
        with self.assertRaisesRegex(ValueError, "original producer"):
            self.applies(self.doc, HERO, self.ring)


class Editors(Windpost):
    def setUp(self):
        super().setUp()
        self.build = plan(self.doc, HERO, self.strip)
        self.block = plan(self.doc, HERO, self.gap)["manifest"]
        self.versions = append(self.doc, read(HERE / "editor-versions.json"), policy)

    def test_both_unresolved_sidecars_and_changed_names(self):
        for key in (EDITOR, "panel/base/1"):
            for change in ("unknown", "informational", "rename"):
                with self.subTest(key=key, change=change):
                    doc = deepcopy(self.doc)
                    if change == "rename":
                        validate(doc, policy)[key]["name"] += " changed"
                    else:
                        doc["sidecar"].append(dict(doc["sidecar"][0], disposition=change, **{"for": key}))
                    error = "unresolved editor intake" if change == "unknown" else "outside registered"
                    with self.assertRaisesRegex(ValueError, error):
                        surfaces(doc, self.build, EDITOR)

    def test_nested_editor_and_historical_reopening(self):
        initial = surfaces(self.doc, self.build, EDITOR)
        historical = observe(initial)[0]
        for key in ("compact/base/2", "nested/base/1"):
            with self.subTest(key=key):
                issued = surfaces(self.versions, self.build, key)
                self.assertNotEqual(issued[0]["manifest"]["build"], initial[0]["manifest"]["build"])
                self.assertEqual(issued[1], initial[1])
                with self.assertRaises(ValueError):
                    reopen_feedback(historical["svg"], historical["ledger"], issued[0]["manifest"])
                packets = observe(issued)
                graph = compose(self.versions, self.build, key, issued, packets, self.block)
                linked = walk(graph["edges"], graph["roles"]["editor"]["observation"])
                for dep in inspect_editor(self.versions, key)["chain"]:
                    self.assertIn("cat/windpost/asset/" + dep, linked)
        self.assertEqual(initial, surfaces(self.versions, self.build, EDITOR))
        recovered = reopen_feedback(historical["svg"], historical["ledger"], initial[0]["manifest"])
        self.assertEqual(recovered["report"], historical["report"])
        with self.assertRaises(ValueError):
            reopen_feedback(historical["svg"].replace("Interval field", "Adjusted field"),
                            historical["ledger"], initial[0]["manifest"])

    def test_deep_dependency_and_editor_evidence_tamper(self):
        key = "nested/base/1"
        inputs = surfaces(self.versions, self.build, key)
        packets = observe(inputs)
        forged = deepcopy(inputs)
        edges = forged[0]["manifest"]["edges"]
        edges[:] = [e for e in edges if not e[0].startswith("definition/editor/")]
        with self.assertRaises(ValueError):
            compose(self.versions, self.build, key, forged, packets, self.block)
        validate(self.versions, policy)["panel/base/1"]["name"] += " changed"
        with self.assertRaisesRegex(ValueError, "outside registered"):
            surfaces(self.versions, self.build, key)


class Impact(Windpost):
    def setUp(self):
        super().setUp()
        self.after, self.mapping = revise(self.doc, REST, 4)

    def compare(self, mapping, after=None, **kwargs):
        return impact(self.doc, after or self.after, mapping, None, [self.strip], **kwargs)

    def test_substitutions_omissions_and_wrong_ancestry(self):
        keeper = validate(self.after, policy)[self.mapping[HERO]]
        fork = dict(keeper, key="keeper/blue/1", parent=HERO)
        other = dict(keeper, key="watch/base/1", parent=None)
        options = append(self.after, [fork, other], policy)
        for replacement in (self.mapping[ITEM], ITEM, other["key"], fork["key"], None):
            mapping = self.mapping.copy()
            if replacement:
                mapping[HERO] = replacement
            else:
                del mapping[HERO]
            with self.subTest(replacement=replacement), self.assertRaises(ValueError):
                self.compare(mapping, options if replacement in (other["key"], fork["key"]) else self.after)
        keeper["parent"] = ITEM
        with self.assertRaisesRegex(ValueError, "predecessor"):
            self.compare(self.mapping)

    def test_ambiguous_and_explicit_branch_choice(self):
        successor = validate(self.after, policy)[self.mapping[HERO]]
        branch = dict(successor, key="keeper/amber/1", parent=HERO)
        after = append(self.after, [branch], policy)
        with self.assertRaisesRegex(ValueError, "ambiguous successor"):
            self.compare(self.mapping, after)
        mapping = dict(self.mapping, **{HERO: branch["key"]})
        rows = self.compare(mapping, after, choices={HERO: digest(branch)})
        row = next(r for r in rows if r["before"] == HERO)
        self.assertEqual(row["after"], branch["key"])
        with self.assertRaises(ValueError):
            self.compare(mapping, after, choices={HERO: digest(successor)})

    def test_retention_requires_pinned_build_and_cannot_mask_an_omission(self):
        mapping = dict(self.mapping)
        del mapping[HERO]
        selection = select(plan(self.doc, HERO, self.strip), self.doc)
        # A scoped edit explicitly excludes this consumer's successor from the archive.
        after = deepcopy(self.after)
        after["revisions"] = [r for r in after["revisions"] if r["key"] != self.mapping[HERO]]
        after["sidecar"] = [n for n in after["sidecar"] if n["for"] != self.mapping[HERO]]
        with self.assertRaises(ValueError):
            self.compare(mapping, after)
        for pins in ({}, {self.strip["key"]: "0"*64}):
            with self.assertRaises(ValueError):
                self.compare(mapping, after, retained={HERO: pins})
        rows = self.compare(mapping, after, retained={HERO: {self.strip["key"]: selection}})
        held = next(r for r in rows if r["before"] == HERO)
        self.assertEqual((held["disposition"], held["after"], held["verifiedCandidate"]),
                         ("retained", HERO, selection))

    def test_retained_build_does_not_select_other_destinations(self):
        pinned = select(plan(self.doc, HERO, self.strip), self.doc)
        mapping = self.mapping.copy()
        del mapping[HERO]
        rows = impact(self.doc, self.after, mapping, None, [self.strip, self.ring, self.gap],
                      retained={HERO: {self.strip["key"]: pinned}})
        self.assertEqual([r["retainedSelection"] for r in rows if r["before"] == HERO],
                         [pinned, None, None])

    def test_repeated_revisions_unrelated_assets_and_scoped_edits(self):
        latest, next_map = revise(self.after, self.mapping[REST], 5)
        rows = impact(self.after, latest, next_map, [HERO, self.mapping[HERO], self.mapping[ITEM]],
                      [self.strip])
        self.assertEqual({r["disposition"] for r in rows}, {"advanced", "unaffected"})
        self.assertEqual(next(r for r in rows if r["before"] == HERO)["rerun"], [])
        other = dict(validate(self.doc, policy)[REST], key="tide/base/1")
        before = append(self.doc, [other], policy)
        after = append(self.after, [other, dict(other, key="tide/base/2", parent=other["key"],
                                                 data={"turns": 6})], policy)
        with self.assertRaisesRegex(ValueError, "specify one changed"):
            impact(before, after, self.mapping, None, [self.strip])
        rows = impact(before, after, self.mapping, None, [self.strip], definition=REST)
        self.assertEqual({r["before"] for r in rows}, {HERO, ITEM})
