"""Build or verify the isolated static candidate outside the shared Pages checkout."""
import argparse
import base64
import hashlib
import re
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "game/spacetraders"
# A fixed dependency graph of local named imports. No packages, network or eval.
SOURCES = ("observations.mjs", "universe.mjs", "fleet.mjs", "../../spacetraders/public.mjs",
           "atlas.mjs", "system-map.mjs", "reset-index.mjs", "galaxy.mjs", "index-picker.mjs", "galaxy-notebook.mjs", "../../framework/feedback/v2/graph.js",
           "../../framework/feedback/v2/report.js", "../../framework/feedback/v2/scenes.mjs",
           "feedback-build.mjs", "feedback.mjs", "galaxy-layers.mjs", "galaxy-view.mjs", "exploration-map.mjs", "personal/session.mjs", "personal/screen.mjs")
IMPORT = re.compile(r"^import \{([\w, ]+)\} from '([.\/\w-]+\.m?js)';$", re.M)
EXPORT = re.compile(r"^export (?:function|const) (\w+)", re.M)
STYLE = """*{box-sizing:border-box}
body{margin:0 auto;max-width:42rem;padding:1.2rem;font:1rem/1.55 system-ui;background:#101923;color:#f0f5f8}
h1,h2{line-height:1.2}p,button{overflow-wrap:anywhere}
label,input,button,a{display:block;margin:.75rem 0}
a{color:#8fe7cc}button,input{width:100%;padding:.85rem;font:inherit;border-radius:.4rem}
button{background:#1b3843;color:white;border:1px solid #61928c;text-align:left}
button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #ffe18a}
[hidden]{display:none}""" + (GAME / "map.css").read_text()


def bundle():
    modules = {}
    pieces = ['"use strict";', '(() => {']
    for index, name in enumerate(SOURCES):
        path = (GAME / name).resolve()
        source = path.read_text()
        if name.endswith("/graph.js"):
            source = "const rules = " + path.with_name("relations.json").read_text() + ";\n" + source.split("\n", 1)[1]
        exports = EXPORT.findall(source)
        for names in re.findall(r"^export \{([\w, ]+)\};$", source, re.M):
            exports.extend(names.split(", "))
        source = re.sub(r"^export \{[\w, ]+\};$", "", source, flags=re.M)

        def dependency(match):
            previous = modules[(path.parent / match[2]).resolve()]
            return 'const {' + match[1] + '} = ' + previous + ';'

        source = IMPORT.sub(dependency, source)
        source = re.sub(r"^export (?=(function|const) )", "", source, flags=re.M)
        if re.search(r"^\s*(?:import|export)\b", source, re.M):
            raise ValueError("Unsupported module syntax")
        module = f"part{index}"
        modules[path] = module
        pieces.extend([f"const {module} = (() => {{", source, "return {" + ", ".join(exports) + "};", "})();"])
    return "\n".join([*pieces, "})();", ""])


def digest(data):
    return "sha256-" + base64.b64encode(hashlib.sha256(data).digest()).decode("ascii")


def assets():
    if __package__:
        from .stamp_galaxy_feedback import verify_stamp
    else:
        from stamp_galaxy_feedback import verify_stamp
    verify_stamp()
    script = bundle().encode()
    integrity = digest(script)
    policy = (f"default-src 'none'; script-src '{integrity}'; style-src '{digest(STYLE.encode())}'; "
              "connect-src https://api.spacetraders.io/v2/; base-uri 'none'; form-action 'none'; "
              "frame-ancestors 'none'; object-src 'none'; worker-src 'none'")
    probe = GAME / "origin-check"
    headers = re.sub(r"(?m)(Content-Security-Policy: ).+$", lambda m: m[1] + policy,
                     (probe / "_headers").read_text())
    html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My fleet · SpaceTraders</title><style>{STYLE}</style></head>
<body><main id="fleet">Personal fleet access is unavailable here.</main>
<script defer src="/fleet.js" integrity="{integrity}" crossorigin="anonymous"></script></body></html>
"""
    return {"index.html": html.encode(), "fleet.js": script, "404.html": (probe / "404.html").read_bytes(),
            "_headers": headers.encode()}


def verify(folder, files):
    if folder.is_symlink() or not folder.is_dir() or {p.name for p in folder.iterdir()} != files.keys():
        raise ValueError("Unexpected release inventory")
    for name, expected in files.items():
        path = folder / name
        if path.is_symlink() or not path.is_file() or path.read_bytes() != expected:
            raise ValueError("Release bytes differ")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=["build", "verify"])
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    folder = args.folder.absolute()
    if folder.resolve().is_relative_to(ROOT):
        parser.error("Choose a new directory outside the shared Pages repository")
    files = assets()
    if args.operation == "build":
        if folder.exists() or folder.is_symlink():
            parser.error("Build destination must be new")
        with TemporaryDirectory(dir=folder.parent) as temp:
            staged = Path(temp) / "fleet"
            staged.mkdir()
            for name, data in files.items():
                (staged / name).write_bytes(data)
            verify(staged, files)
            staged.rename(folder)
    verify(folder, files)
    for name, data in files.items():
        print(hashlib.sha256(data).hexdigest(), name)


if __name__ == "__main__":
    main()
