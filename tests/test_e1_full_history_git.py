"""Full immutable 77-build source-history staging in disposable local Git.

Runs only when the complete repository history exists in the checkout. All
filesystem/git operations take place in a TemporaryDirectory; NO remote GitHub
or publisher credentials are used. Complements the two-commit fixture rehearsal.
"""
from __future__ import annotations
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from beta_release_history import BETA, stage, verify
from e1_release_audit import snapshot, compare

def run_git(path: Path,*args):
    proc=subprocess.run(["git","-C",str(path),*args],capture_output=True,text=True)
    if proc.returncode:
        raise AssertionError(f"git {args} returned {proc.returncode}: {proc.stderr}")
    return proc.stdout.strip()

class CompleteReleaseHistoryTests(unittest.TestCase):
    def test_full_source_history_orphan_staging_and_sha256_parity(self):
        if not (ROOT/BETA/"versions.json").exists():
            self.skipTest("The complete TheFountain beta tree is required")
        baseline=snapshot(ROOT)  # SHA-256 of EVERY immutable Web/download/TTS asset
        with tempfile.TemporaryDirectory() as tmp:
            directory=Path(tmp)
            source=directory/"source"
            source.mkdir()
            run_git(source,"init","-q")
            run_git(source,"config","user.name","E1 local verifier")
            run_git(source,"config","user.email","e1-test@example.invalid")
            (source/"README.md").write_text("temporary source only")
            run_git(source,"add",".")
            run_git(source,"commit","-qm","local seed")
            # Copy the real accepted main Beta tree locally, never modifying it.
            # Use safe hardlinks for speed, falling back to a physical copy.
            def clone(src,dst):
                try: os.link(src,dst)
                except OSError: shutil.copy2(src,dst)
            shutil.copytree(ROOT/BETA,source/BETA,copy_function=clone)
            output=directory/"output"
            run_git(source,"worktree","add","--detach",str(output),"HEAD")
            run_git(output,"switch","--orphan","beta-release")
            self.assertFalse((output/"README.md").exists())
            stage(source,output,baseline["current"])
            verify(output,baseline["current"])
            result=compare(output,baseline)
            self.assertEqual(result["old_versions"],len(baseline["versions"]))
            self.assertEqual(result["old_files"],len(baseline["files"]))
            self.assertEqual(result["current_versions"],result["old_versions"])
            self.assertEqual(result["current_files"],result["old_files"])
            self.assertTrue((output/BETA/"version-lab.js").is_file())
            # The old blanket whitespace check can flag real historical JS:
            # do not run it as a validity gate on immutable files.
            gitfiles=subprocess.run(["git","-C",str(output),"status","--short"],
                                    capture_output=True,text=True)
            self.assertEqual(gitfiles.returncode,0)
            self.assertFalse((output/"tools").exists())
            print(f"E1 full history staged: {result['old_versions']} versions,"
                  f" {result['old_files']} immutable files SHA-256 identical")
if __name__=="__main__":
    unittest.main()
