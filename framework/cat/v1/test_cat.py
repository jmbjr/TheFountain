"""Acceptance and adversarial tests for the bounded CAT ports."""
from copy import deepcopy
from pathlib import Path
import tempfile
import unittest

from jsonschema import ValidationError

from framework.cat.v1.core import HERE, append, check, closure, digest, encode, read, reopen, save, validate
from framework.cat.v1.domain import available, discover, inspect_editor, policy, resolve, revise
from framework.cat.v1.proof import EDITOR, HERO, ITEM, exercise
from framework.cat.v1.surfaces import observe, surfaces
from framework.cat.v1.targets import impact, plan, render, select
from framework.cat.v1.thread import compose, walk
from framework.cat.v1.work import crosswalk

REST, PULSE = "rest/base/1", "pulse/base/1"


class Contracts(unittest.TestCase):
    def setUp(self):
        self.doc = append(read(HERE / "archive.json"), [read(HERE / "item.json")], policy)
        self.rows = validate(self.doc, policy)
        self.strip, self.ring, self.gap = [read(HERE / (n + ".json"))
                                           for n in ("strip", "ring", "limited")]

    def test_discovery_and_reuse(self):
        self.assertIn("item", discover()["relationships"])
        self.assertEqual(set(closure(self.rows, [REST], reverse=True)), {REST, PULSE, ITEM, HERO})
        self.assertEqual(inspect_editor(self.doc, EDITOR)["field"],
                         inspect_editor(self.doc, "panel/base/1")["field"])
        self.assertEqual(resolve(self.doc, HERO)["records"][:2],
                         resolve(self.doc, ITEM)["records"][:2])

    def test_broken_and_wrong_type(self):
        for ref, error in [("ghost/base/1", "broken reference"), (REST, "invalid composition")]:
            with self.subTest(ref=ref), self.assertRaisesRegex(ValueError, error):
                self.rows[HERO]["links"][0]["to"] = ref
                plan(self.doc, HERO, self.strip)

    def test_incompatible_archive_adapter_and_profile(self):
        for field in ("adapter", "formatVersion", "platformVersion"):
            with self.subTest(field=field), self.assertRaises(ValidationError):
                plan(self.doc, HERO, {**self.strip, field: 2})
        with self.assertRaises(ValidationError):
            validate({**self.doc, "version": 2}, policy)
        self.doc["profiles"][1]["minimum"] = 13
        with self.assertRaisesRegex(ValueError, "incompatible profiles"):
            validate(self.doc, policy)

    def test_order_independent_constraints(self):
        before = resolve(self.doc, ITEM)
        self.doc["profiles"].reverse()
        self.assertEqual(before, resolve(self.doc, ITEM))
        with self.assertRaisesRegex(ValueError, "outside profile"):
            revise(self.doc, REST, 7)

    def test_content_and_editor_cycles(self):
        for start, end in [(REST, HERO), ("panel/base/1", EDITOR)]:
            with self.subTest(key=start), self.assertRaisesRegex(ValueError, "dependency cycle"):
                doc = deepcopy(self.doc)
                validate(doc, policy)[start]["links"].append({"relation": "includes", "to": end})
                validate(doc, policy)

    def test_duplicate_revision_and_json_member(self):
        with self.assertRaisesRegex(ValueError, "ambiguous revision"):
            append(self.doc, [dict(self.rows[HERO], name="Second claimant")], policy)
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "duplicate.json"
            path.write_text('{"turns":1,"turns":2}')
            with self.assertRaisesRegex(ValueError, "ambiguous JSON"):
                read(path)

    def test_rename_variant_and_bad_ancestry(self):
        other = dict(self.rows[HERO], key="keeper/blue/1", parent=HERO, name="Watch")
        changed = append(self.doc, [other], policy)
        self.assertEqual(resolve(changed, HERO), resolve(self.doc, HERO))
        self.assertEqual(resolve(changed, other["key"])["records"][-1]["parent"], HERO)
        validate(changed, policy)[HERO]["parent"] = other["key"]
        with self.assertRaisesRegex(ValueError, "cycle"):
            validate(changed, policy)

    def test_receipt_and_create_only_storage(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "saved.json"
            receipt = save(path, self.doc, policy)
            with self.assertRaises(FileExistsError):
                save(path, self.doc, policy)
            self.assertEqual(reopen(path, receipt, policy), self.doc)
            self.rows[REST]["data"]["turns"] = 4
            path.write_bytes(encode(self.doc))
            with self.assertRaisesRegex(ValueError, "archive changed"):
                reopen(path, receipt, policy)

    def test_unknown_semantics_fail_closed_and_survive(self):
        self.doc["sidecar"][0]["disposition"] = "unknown"
        blocked = plan(self.doc, HERO, self.strip)
        self.assertEqual(blocked["manifest"]["unresolved"], [HERO])
        self.assertIsNone(blocked["artifact"])
        self.assertIsNotNone(plan(self.doc, ITEM, self.strip)["artifact"])
        with self.assertRaisesRegex(ValueError, "unknown intake"):
            revise(self.doc, REST, 4)
        self.rows[REST]["data"]["undocumented"] = True
        with self.assertRaisesRegex(ValueError, "only integral"):
            plan(self.doc, HERO, self.strip)

    def test_gap_never_calls_adapter_or_selects_output(self):
        original = encode(self.doc)
        plans = [plan(self.doc, HERO, t) for t in (self.strip, self.ring)]
        blocked = plan(self.doc, HERO, self.gap, lambda *_: self.fail("ran blocked adapter"))
        self.assertEqual(len({p["manifest"]["input"] for p in [*plans, blocked]}), 1)
        self.assertEqual(blocked["manifest"]["checks"][1]["support"], "unsupported")
        self.assertNotEqual(plans[0]["artifact"]["view"], plans[1]["artifact"]["view"])
        self.assertIsNone(blocked["manifest"]["output"])
        with self.assertRaisesRegex(ValueError, "required behavior"):
            select(blocked, self.doc)
        self.assertEqual(encode(self.doc), original)

    def test_distinct_unknown_notes_on_one_revision(self):
        note = self.doc["sidecar"][0]
        note["disposition"] = "unknown"
        first = plan(self.doc, HERO, self.strip)["manifest"]
        self.doc["sidecar"].append(dict(note, raw="Check intended units"))
        second = plan(self.doc, HERO, self.strip)["manifest"]
        self.assertEqual(second["status"], "blocked")
        self.assertEqual(second["unresolved"], [HERO])
        self.assertNotEqual(first["input"], second["input"])
        self.assertEqual(len(self.doc["sidecar"]), 2)

    def test_loss_and_unintended_input_mutation(self):
        original = encode(self.doc)

        def clip(model, target):
            result = render(model, target)
            result["view"]["ticks"].pop()
            return result

        def erase(model, target):
            result = render(model, target)
            del result["records"][-1]["origin"]
            return result

        def mutate(model, target):
            model["records"][0]["data"]["turns"] = 2
            return render(model, target)

        for adapter, reason in [(clip, "lossy"), (erase, "lossy"), (mutate, "mutated")]:
            with self.subTest(adapter=adapter), self.assertRaisesRegex(ValueError, reason):
                plan(self.doc, HERO, self.strip, adapter)
            self.assertEqual(encode(self.doc), original)

    def test_forged_selection_and_stale_definition(self):
        chosen = plan(self.doc, ITEM, self.strip)
        changed = deepcopy(chosen)
        changed["artifact"]["records"][1]["name"] = "Substitution"
        with self.assertRaisesRegex(ValueError, "invalid build"):
            select(changed, self.doc)
        self.rows[REST]["data"]["turns"] = 4
        with self.assertRaisesRegex(ValueError, "invalid build"):
            select(chosen, self.doc)
        with self.assertRaises(ValidationError):
            check(dict(chosen["manifest"], version=2), "manifest")

    def test_schema_rejects_inconsistent_plan_evidence(self):
        valid = plan(self.doc, HERO, self.strip)["manifest"]
        gap = plan(self.doc, HERO, self.gap)["manifest"]
        for invalid in (dict(valid, output=None), dict(gap, output=valid["output"]),
                        dict(valid, checks=gap["checks"]), dict(valid, unresolved=[REST]),
                        dict(valid, checks=[valid["checks"][0], dict(valid["checks"][0], evidence="other")])):
            with self.subTest(status=invalid["status"]), self.assertRaises(ValidationError):
                check(invalid, "manifest")

    def test_separate_work_review_and_selection(self):
        work = read(HERE / "work.json")
        chosen = plan(self.doc, HERO, self.strip)
        result = crosswalk(work, self.doc, chosen, self.ring)
        self.assertFalse(result["reviewApplies"])
        self.assertEqual(result["routes"]["compose"]["undeclaredSkills"], [])
        self.assertEqual(result["routes"]["import"]["support"], "unverified")
        self.assertEqual(result["routes"]["import"]["inputs"], "unknown")
        self.assertTrue(hasattr(self, work["tools"][0]["evidence"]))
        work["contributor"]["skills"].append("conversion")
        reassessed = crosswalk(work, self.doc, chosen, self.ring)
        self.assertEqual(reassessed["routes"]["import"]["undeclaredSkills"], [])
        self.assertEqual(reassessed["routes"]["import"]["support"], "unverified")
        self.assertEqual(reassessed["selection"], result["selection"])
        work["tools"][1]["state"] = "verified"
        with self.assertRaisesRegex(ValueError, "missing tool evidence"):
            crosswalk(work, self.doc, chosen, self.ring)
        work["review"]["variant"] = "rest/base/2"
        with self.assertRaisesRegex(ValueError, "wrong review"):
            crosswalk(work, self.doc, chosen, self.ring)

    def test_wrong_operation_or_revision_cannot_claim_support(self):
        work = read(HERE / "work.json")
        chosen = plan(self.doc, HERO, self.strip)
        for fake in ("no-such-test", work["tools"][0]["evidence"]):
            work["tools"][1].update(state="verified", version="1", evidence=fake)
            with self.assertRaisesRegex(ValueError, "unregistered tool evidence"):
                crosswalk(work, self.doc, chosen, self.ring)
        work = read(HERE / "work.json")
        work["tools"][0]["version"] = "2"
        with self.assertRaisesRegex(ValueError, "unregistered tool evidence"):
            crosswalk(work, self.doc, chosen, self.ring)

    def test_review_rejects_same_keys_with_changed_content(self):
        work = read(HERE / "work.json")
        chosen = plan(self.doc, HERO, self.strip)
        with self.assertRaisesRegex(ValueError, "wrong review scope"):
            crosswalk(work, self.doc, chosen, dict(self.ring, capacity=2))
        altered = plan(self.doc, HERO, dict(self.ring, capacity=5))
        with self.assertRaisesRegex(ValueError, "ambiguous destination"):
            crosswalk(work, self.doc, altered, self.ring)
        self.rows[REST]["data"]["turns"] = 4
        with self.assertRaisesRegex(ValueError, "wrong review scope"):
            crosswalk(work, self.doc, plan(self.doc, HERO, self.strip), self.ring)

    def test_impact_discovers_competing_variant_and_rejects_omissions(self):
        variant = dict(self.rows[ITEM], parent=ITEM, key="bell/iron/1", name="Iron bell")
        before = append(self.doc, [variant], policy)
        after, changed = revise(before, REST, 4)
        rows = impact(before, after, changed, None, [self.ring])
        self.assertEqual({row["before"] for row in rows}, {HERO, ITEM, variant["key"]})
        with self.assertRaisesRegex(ValueError, "incomplete or repeated"):
            impact(before, after, changed, [HERO, ITEM], [self.ring])
        with self.assertRaisesRegex(ValueError, "ambiguous revision"):
            impact(before, after, changed, None, [self.ring, dict(self.ring, capacity=2)])
        del changed[variant["key"]]
        with self.assertRaisesRegex(ValueError, "incomplete successor"):
            impact(before, after, changed, None, [self.ring])

    def test_impacts_and_boundary(self):
        after, changed = revise(self.doc, REST, 4)
        self.assertEqual(set(changed), {REST, PULSE, HERO, ITEM})
        for root in HERO, ITEM:
            self.assertTrue(available(resolve(after, root), 3))
            self.assertFalse(available(resolve(after, changed[root]), 3))
            self.assertTrue(available(resolve(after, changed[root]), 4))
        rows = impact(self.doc, after, changed, [HERO, ITEM], [self.strip, self.ring, self.gap])
        self.assertEqual(len(rows), 6)
        for row in rows:
            self.assertNotEqual(row["oldManifest"], row["newManifest"])
            if row["status"] == "blocked":
                self.assertEqual(row["rerun"], ["reject-incompatible"])
                self.assertIsNone(row["newOutput"])
                self.assertIsNone(row["verifiedCandidate"])
            else:
                self.assertNotEqual(row["oldOutput"], row["newOutput"])
                self.assertIn("reuse-boundary", row["rerun"])
                self.assertTrue(row["verifiedCandidate"])


class Evidence(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.doc = read(HERE / "archive.json")
        cls.build = plan(cls.doc, HERO, read(HERE / "strip.json"))
        cls.gap = plan(cls.doc, HERO, read(HERE / "limited.json"))["manifest"]
        cls.inputs = surfaces(cls.doc, cls.build, EDITOR)
        cls.packets = observe(cls.inputs)

    def test_scoped_forward_and_reverse_paths(self):
        graph = compose(self.doc, self.build, EDITOR, self.inputs, self.packets, self.gap)
        edges = graph["edges"]
        self.assertTrue({"unresolved", "declared", "demonstrated", "missing",
                         "unsupported", "inapplicable"} <= {e["state"] for e in edges})
        reverse = walk(edges, graph["fact"], reverse=True)
        for role, path in graph["roles"].items():
            forward = walk(edges, path["observation"])
            self.assertTrue({graph["fact"], graph["intent"], path["verdict"], path["binding"],
                             path["capability"], path["implementation"], path["issue"]} <= forward)
            self.assertIn(path["report"], reverse)
            self.assertIn(path["observation"], walk(edges, path["verdict"], reverse=True))
            self.assertEqual(graph["projection"] in forward, role == "runtime")
            self.assertFalse(any("/property/rest/base/2/" in node for node in forward))
            other = graph["roles"]["runtime" if role == "editor" else "editor"]
            self.assertNotIn(other["observation"], forward)
            self.assertNotIn(other["binding"], forward)

    def test_mixed_revision_and_build_rejected(self):
        for field in ("revision", "build"):
            packets = deepcopy(self.packets)
            packets[0]["ledger"][field] = packets[1]["ledger"][field]
            with self.assertRaisesRegex(ValueError, "wrong report"):
                compose(self.doc, self.build, EDITOR, self.inputs, packets, self.gap)
        with self.assertRaisesRegex(ValueError, "incompatible CAT bridge"):
            compose(self.doc, self.build, "panel/base/1", self.inputs, self.packets, self.gap)

    def test_tampered_join_does_not_inherit_trust(self):
        for mutate in (lambda p: p["report"]["observations"][0].update(words="changed"),
                       lambda p: p["ledger"]["records"][-2].update(state="demonstrated"),
                       lambda p: p["edges"].pop()):
            packets = deepcopy(self.packets)
            mutate(packets[0])
            with self.assertRaisesRegex(ValueError, "altered observation"):
                compose(self.doc, self.build, EDITOR, self.inputs, packets, self.gap)

    def test_editor_definition_order_and_identity(self):
        doc = deepcopy(self.doc)
        doc["revisions"].reverse()
        self.assertEqual(self.inputs, surfaces(doc, self.build, EDITOR))
        validate(doc, policy)[EDITOR]["name"] = "Different inspector"
        with self.assertRaisesRegex(ValueError, "outside registered fixture"):
            surfaces(doc, self.build, EDITOR)

    def test_reverse_impact_keeps_revisions_separate(self):
        before = append(self.doc, [read(HERE / "item.json")], policy)
        after, changed = revise(before, REST, 4)
        targets = [read(HERE / (n + ".json")) for n in ("strip", "ring", "limited")]
        graph = compose(after, self.build, EDITOR, self.inputs, self.packets, self.gap,
                        destinations=targets)
        edges, prefix = graph["edges"], "cat/windpost/"
        old = walk(edges, graph["fact"], reverse=True)
        new = walk(edges, prefix + "property/" + changed[REST] + "/turns", reverse=True)
        for nodes, roots in ((old, [HERO, ITEM]), (new, [changed[HERO], changed[ITEM]])):
            for name, total in (("projection", 4), ("plan", 6), ("verification", 4)):
                self.assertEqual(sum(n.startswith(prefix + name + "/") for n in nodes), total)
            for root in roots:
                self.assertIn(prefix + "asset/" + root, nodes)
                for target in targets:
                    candidate = plan(after, root, target)
                    self.assertIn(prefix + "plan/" + digest(candidate["manifest"]), nodes)
        self.assertTrue(old.isdisjoint(new))
        self.assertIn(graph["projection"], old)
        self.assertIn(prefix + "asset/" + changed[HERO],
                      walk(edges, graph["fact"], reverse=True, history=True))
        for role in graph["roles"].values():
            self.assertIn(role["report"], old)
            self.assertNotIn(role["report"], new)

    def test_repeatable_disk_evidence_and_historical_links(self):
        with tempfile.TemporaryDirectory() as a, tempfile.TemporaryDirectory() as b:
            self.assertEqual(exercise(Path(a)), exercise(Path(b)))
            for file in Path(a).iterdir():
                self.assertEqual(file.read_bytes(), (Path(b) / file.name).read_bytes(), file.name)
            graph = read(Path(a) / "thread.json")
            self.assertTrue(graph["fact"].endswith("/rest/base/1/turns"))
            self.assertEqual(read(Path(a) / "selection.json")["review"], "unreviewed")
