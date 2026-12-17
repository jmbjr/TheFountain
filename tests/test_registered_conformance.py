#!/usr/bin/env python3
import json,sys,tempfile,unittest
from unittest.mock import patch
from pathlib import Path

ROOT=Path(__file__).parents[1]
sys.path.insert(0,str(ROOT/"tools"))

from game_registry import scenario_config
from validate_registered_dodge import ConformanceError,discovered_dodge_scenarios,load_module,profile_modules,run_scenario

class RegisteredConformanceTests(unittest.TestCase):
    def test_wretched_is_discovered_as_active_dodge_scenario(self):
        rows={(x["game_id"],x["scenario_id"]):x for x in discovered_dodge_scenarios()}
        self.assertIn(("wretched-demesne","scenario-01"),rows)
        cfg=rows[("wretched-demesne","scenario-01")]
        self.assertEqual(cfg["conformance"]["maturity"],"G7")
        self.assertTrue(cfg["conformance"]["resolver"].is_file())

    def test_wretched_dodge_declares_semantic_profile(self):
        cfg=scenario_config("wretched-demesne","scenario-01")
        dodge=json.loads(cfg["dodge"].read_text())
        validation=dodge["validation"]
        self.assertEqual(validation["core_profile"],{"profile_id":"dodge-core","version":"0.2.1"})
        profiles=validation["required_profiles"]
        self.assertEqual(len(profiles),1)
        self.assertEqual(profiles[0]["profile_id"],"wretched-demesne")
        self.assertEqual(profiles[0]["stages"],["source","resolved-game"])
        source=dodge["sources"][profiles[0]["validator_source_ref"]]
        self.assertEqual(source["kind"],"semantic_validator")

    def test_semantic_validator_source_version_mismatch_fails_before_import(self):
        cfg=scenario_config("dirps","scenario-01")
        dodge=json.loads(cfg["dodge"].read_text())
        profile=dodge["validation"]["required_profiles"][0]
        source=dodge["sources"][profile["validator_source_ref"]]
        source["version"]="9.9.9"
        with patch("validate_registered_dodge.load_module") as mocked_load:
            with self.assertRaisesRegex(
                ConformanceError,
                r"dirps@0\.1\.0: semantic validator source .* declares version '9\.9\.9'"
            ):
                profile_modules(dodge)
            mocked_load.assert_not_called()

    def test_registered_validators_match_executable_identity(self):
        for game in ("dirps","wretched-demesne"):
            with self.subTest(game=game):
                cfg=scenario_config(game,"scenario-01")
                dodge=json.loads(cfg["dodge"].read_text())
                modules=profile_modules(dodge)
                self.assertTrue(modules)
                for profile,module in modules:
                    source=dodge["sources"][profile["validator_source_ref"]]
                    self.assertEqual(module.PROFILE_ID,profile["profile_id"])
                    self.assertEqual(module.PROFILE_VERSION,profile["version"])
                    self.assertEqual(module.PROFILE_VERSION,source["version"])

    def run_identity_fixture(self, identity, expected_error=None):
        # Exercise real file import and the actual stage orchestration with a
        # synthetic, game-independent profile. Schema is isolated in this test;
        # registered scenarios exercise the real schemas in conformance CI.
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            spec_root=root/"dodge"/"draft"/"v0.2.1"
            spec_root.mkdir(parents=True)
            events=root/"events.txt"
            validator=root/"validator.py"
            validator.write_text(identity + """
def validate_source_context(context):
    with (context["root"] / "events.txt").open("a") as f:
        f.write("source\\n")
    return []

def validate_resolved_context(context):
    with (context["root"] / "events.txt").open("a") as f:
        f.write("resolved\\n")
    return []
""")
            resolver=root/"resolver.py"
            resolver.write_text("""
def resolve_context(context):
    with (context["root"] / "events.txt").open("a") as f:
        f.write("resolver\\n")
    return {}
""")
            dodge={
                "dodge_version":"0.2.1",
                "validation":{"required_profiles":[{
                    "profile_id":"fixture-profile","version":"2.3.4",
                    "validator_source_ref":"fixture-validator",
                    "stages":["source","resolved-game"],
                }]},
                "sources":{"fixture-validator":{
                    "kind":"semantic_validator","version":"2.3.4","uri":"validator.py",
                }},
            }
            dodge_path=root/"scenario.json"
            dodge_path.write_text(json.dumps(dodge))
            cfg={
                "game_id":"fixture-game","scenario_id":"fixture-scenario",
                "status":"active","dodge":dodge_path,
                "conformance":{"maturity":"G4","resolver":resolver},
            }
            with patch("validate_registered_dodge.ROOT",root), patch(
                "validate_registered_dodge.validate_schema",return_value=dodge
            ):
                if expected_error:
                    with self.assertRaisesRegex(ConformanceError,expected_error):
                        run_scenario(cfg,root/"dodge")
                    self.assertFalse(events.exists(),"a stage hook or resolver ran")
                else:
                    self.assertEqual(run_scenario(cfg,root/"dodge")["status"],"pass")
                    self.assertEqual(events.read_text().splitlines(),["source","resolver","resolved"])

    def test_matching_executable_identity_runs_both_stages(self):
        self.run_identity_fixture('PROFILE_ID = "fixture-profile"\\nPROFILE_VERSION = "2.3.4"\\n'.replace("\\n","\n"))

    def test_missing_executable_identity_fails_before_hooks(self):
        for identity,attribute in (
            ('','PROFILE_ID'),
            ('PROFILE_VERSION = "2.3.4"\n','PROFILE_ID'),
            ('PROFILE_ID = "fixture-profile"\n','PROFILE_VERSION'),
        ):
            with self.subTest(attribute=attribute,identity=identity):
                self.run_identity_fixture(identity,f"fixture-profile@2.3.4: .*missing {attribute}")

    def test_wrong_executable_identity_fails_before_hooks(self):
        for identity,attribute in (
            ('PROFILE_ID = "other-profile"\nPROFILE_VERSION = "2.3.4"\n','PROFILE_ID'),
            ('PROFILE_ID = "fixture-profile"\nPROFILE_VERSION = "9.9.9"\n','PROFILE_VERSION'),
            ('PROFILE_ID = None\nPROFILE_VERSION = "2.3.4"\n','PROFILE_ID'),
            ('PROFILE_ID = "fixture-profile"\nPROFILE_VERSION = 234\n','PROFILE_VERSION'),
        ):
            with self.subTest(attribute=attribute,identity=identity):
                self.run_identity_fixture(identity,f"fixture-profile@2.3.4: .*{attribute} mismatch")

    def test_declared_hooks_are_importable(self):
        cfg=scenario_config("wretched-demesne","scenario-01")
        dodge=json.loads(cfg["dodge"].read_text())
        profile=dodge["validation"]["required_profiles"][0]
        source=dodge["sources"][profile["validator_source_ref"]]
        validator=load_module(ROOT/source["uri"],"test-validator")
        self.assertTrue(callable(getattr(validator,"validate_source_context",None)))
        self.assertTrue(callable(getattr(validator,"validate_resolved_context",None)))
        resolver=load_module(cfg["conformance"]["resolver"],"test-resolver")
        self.assertTrue(callable(getattr(resolver,"resolve_context",None)))

if __name__=="__main__":
    unittest.main()
