"""Disposable local bare-Git rehearsal of the E1 source/output publication path.

Inside a full repo, uses actual historical and newly-generated Wretched
renderer source bytes. No remote or GitHub credentials are used.
"""
from __future__ import annotations
from pathlib import Path
import json, subprocess, sys, tempfile, unittest

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from beta_release_history import BETA,hydrate,stage,guard,verify
from e1_release_audit import snapshot,compare
from wretched_beta_html import finalize_download_links

def git(where,*args,check=True):
    proc=subprocess.run(["git","-C",str(where),*args],text=True,capture_output=True)
    if check and proc.returncode:
        raise AssertionError(f"git {args} rc={proc.returncode}: {proc.stderr}")
    return proc

def create(site: Path, sha: str, prior: list[str], renderer: str):
    beta=site/BETA
    short=sha[:12]
    (beta/"downloads").mkdir(parents=True,exist_ok=True)
    (beta/"tts/assets"/short).mkdir(parents=True,exist_ok=True)
    html=(f'<a href="./downloads/wretched-demesne-scenario-01-beta-pnp-{short}.pdf">PnP</a>'
          f'<a href="./downloads/wretched-demesne-scenario-01-beta-tts-{short}.zip">TTS</a>'
          f'<code id="git-build">{short}</code>')
    (beta/"index.html").write_text(html)
    (beta/"lab.html").write_text("lab")
    (beta/"version-lab.js").write_text("lab-module")
    for version in [sha,*prior]:
        d=beta/"web"/version[:12]
        (d/"renderers").mkdir(parents=True,exist_ok=True)
        if version==sha:
            (d/"index.html").write_text(html)
            (d/"renderers/wretched-beta-web.js").write_text(renderer)
        elif not (d/"index.html").exists():
            raise AssertionError("History hydration lost prior Web page")
    (beta/"downloads"/f"wretched-demesne-scenario-01-beta-pnp-{short}.pdf").write_bytes(b"pdf:"+sha.encode())
    (beta/"downloads"/f"wretched-demesne-scenario-01-beta-tts-{short}.zip").write_bytes(b"zip:"+sha.encode())
    (beta/"downloads"/f"card-{short}.json").write_text("save")
    (beta/"tts/assets"/short/"card.png").write_bytes(b"image:"+sha.encode())
    (beta/"versions.json").write_text(json.dumps({
        "format":"wretched-beta-versions.v1","current":sha,
        "versions":[{"git_sha":v,"short_sha":v[:12],"path":f"./web/{v[:12]}/index.html"}
                    for v in [sha,*prior]]}))
    (beta/"build.json").write_text(json.dumps({"git_sha":sha}))
    (beta/"tts-build.json").write_text(json.dumps({"git_sha":sha,"save":f"card-{short}.json"}))
    finalize_download_links(beta,short)

class E1LocalBareGitTests(unittest.TestCase):
    def test_orphan_publish_second_append_original_renderer_bytes_and_parity(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            site=root/"site"
            site.mkdir()
            bare=root/"release.git"
            subprocess.run(["git","init","--bare","-q",str(bare)],check=True)
            git(site,"init","-q")
            git(site,"config","user.name","E1 test")
            git(site,"config","user.email","e1@example.invalid")
            (site/"README.md").write_text("first source")
            git(site,"add",".")
            git(site,"commit","-qm","source one")
            first=git(site,"rev-parse","HEAD").stdout.strip()
            beta_root=ROOT/"wretched-demesne/beta"
            catalog=beta_root/"versions.json"
            if catalog.exists():
                old_short=json.loads(catalog.read_text())["current"][:12]
                old_path=beta_root/"web"/old_short/"renderers/wretched-beta-web.js"
                new_path=ROOT/"src/renderers/wretched-beta-web.js"
                self.assertTrue(old_path.is_file(),"Missing real historic renderer")
                self.assertTrue(new_path.is_file(),"Missing real current renderer")
                historic,latest=old_path.read_text(),new_path.read_text()
            else:
                # Standalone local worktree lacks full repo; CI exercises real files.
                historic,latest="// historic renderer\n\n","// current renderer\n\n"
            create(site,first,[],historic)
            baseline=snapshot(site)
            output=root/"output"
            git(site,"worktree","add","--detach",str(output),first)
            git(output,"switch","--orphan","beta-release")
            self.assertFalse((output/"README.md").exists())
            stage(site,output,first)
            git(output,"config","user.name","Beta publisher")
            git(output,"config","user.email","publisher@example.invalid")
            git(output,"add","-A")
            # Regression: actual historical renderer ends in two newlines.
            self.assertTrue(historic.endswith("\n\n"))
            old_whitespace_gate=git(output,"diff","--cached","--check",check=False)
            self.assertNotEqual(old_whitespace_gate.returncode,0)
            self.assertIn("blank line at EOF",old_whitespace_gate.stdout+old_whitespace_gate.stderr)
            # New publishing gate is semantic, not whitespace rewriting.
            verify(output,first)
            git(output,"commit","-qm","first release")
            git(output,"push",str(bare),"HEAD:refs/heads/beta-release")
            self.assertEqual((output/BETA/"web"/first[:12]/"renderers/wretched-beta-web.js").read_text(),historic)
            compare(output,baseline)
            (site/"README.md").write_text("second source")
            git(site,"add",".")
            git(site,"commit","-qm","source two")
            second=git(site,"rev-parse","HEAD").stdout.strip()
            next_output=root/"output-two"
            git(site,"fetch",str(bare),"refs/heads/beta-release:refs/remotes/test/beta-release")
            git(site,"worktree","add","--detach",str(next_output),"refs/remotes/test/beta-release")
            hydrate(site,next_output)
            guard(site,second)
            create(site,second,[first],latest)
            stage(site,next_output,second)
            verify(next_output,second)
            git(next_output,"config","user.name","Beta publisher")
            git(next_output,"config","user.email","publisher@example.invalid")
            git(next_output,"add","-A")
            git(next_output,"commit","-qm","append release")
            git(next_output,"push",str(bare),"HEAD:refs/heads/beta-release")
            results=compare(next_output,baseline)
            self.assertEqual((results["old_versions"],results["current_versions"]),(1,2))
            self.assertEqual((next_output/BETA/"web"/first[:12]/"renderers/wretched-beta-web.js").read_text(),historic)
            self.assertEqual((next_output/BETA/"web"/second[:12]/"renderers/wretched-beta-web.js").read_text(),latest)
            self.assertEqual(git(next_output,"rev-list","--count","HEAD").stdout.strip(),"2")
            target=subprocess.run(["git","--git-dir",str(bare),"rev-parse","refs/heads/beta-release"],
                                  capture_output=True,text=True,check=True).stdout.strip()
            self.assertEqual(git(next_output,"rev-parse","HEAD").stdout.strip(),target)

if __name__=="__main__":
    unittest.main()
