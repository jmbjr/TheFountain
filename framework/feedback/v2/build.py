"""Build two offline, synthetic reference revisions from a clean source checkout."""
import argparse
import hashlib
import json
import subprocess
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]


def revision(layout, source):
    catalog = json.loads((HERE / f"{layout}.json").read_text())
    bindings = []
    for slot in catalog["slots"]:
        bindings.append([f"instance/{slot}", "instance-of", "control/advance"])
    relative = HERE.relative_to(ROOT)
    layout_path = str(relative / f"{layout}.json")
    renderer_path = str(relative / "view.html")
    def blob(path):
        return subprocess.check_output(["git", "rev-parse", f"{source}:{path}"], cwd=ROOT, text=True).strip()
    definition = {"path": layout_path, "blob": blob(layout_path)}
    renderer = {"path": renderer_path, "blob": blob(renderer_path)}
    bindings += [
        ["control/advance", "part-of", "feature/counter-bench"],
        ["feature/counter-bench", "offers", "capability/advance"],
        ["definition/counter", "defined-in", "blob/" + definition["blob"]],
        ["binding/browser", "implemented-in", "blob/" + renderer["blob"]],
        ["control/advance", "expresses", "capability/advance"],
        ["capability/advance", "satisfies", "requirement/one-step"],
        ["capability/advance", "defined-by", "definition/counter"],
        ["control/advance", "implemented-by", "binding/browser"],
        ["binding/browser", "built-from", f"source/{source}"],
    ]
    nodes = [{"id": "instance/" + slot, "type": "instance"} for slot in catalog["slots"]]
    nodes.extend({"id": kind + "/" + key, "type": kind} for kind, key in [
        ("control", "advance"), ("feature", "counter-bench"), ("capability", "advance"),
        ("definition", "counter"), ("binding", "browser"), ("requirement", "one-step"),
        ("blob", definition["blob"]), ("blob", renderer["blob"]), ("source", source)])
    presentation = [{"target": "instance/" + slot, "label": catalog["label"] + " " + slot}
                    for slot in catalog["slots"]]
    body = {"presentation": presentation, "nodes": nodes, "version": 2, "product": "bench/counter", "repository": "jmbjr/TheFountain",
            "definition": definition, "renderer": renderer, "source": source, "edges": bindings}
    digest = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
    return dict(body, build=f"build/{digest}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    out = parser.parse_args().output
    if subprocess.check_output(["git", "status", "--porcelain", "--", "."], cwd=HERE):
        parser.error("commit reference sources before stamping a build")
    source = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    manifests = [revision(layout, source) for layout in ("original", "revised")]
    page = (HERE / "view.html").read_text().replace("/* MANIFESTS */", json.dumps(manifests))
    layouts = [json.loads((HERE / item["definition"]["path"].split("/")[-1]).read_text())
               for item in manifests]
    page = page.replace("/* LAYOUTS */", json.dumps(layouts))
    # Only this explicitly approved synthetic asset can enter a report.
    swatch = "P3\n2 1\n255\n207 228 222 71 104 98\n"
    asset = {"id": "attachment/" + hashlib.sha256(swatch.encode()).hexdigest(),
             "mime": "image/x-portable-pixmap", "text": swatch}
    page = page.replace("/* ASSETS */", json.dumps([asset]))
    for slot, name in [("FRAMEWORK", "report"), ("GRAPH", "graph"), ("LEDGER", "ledger")]:
        script = re.sub(r"^(import|export) .*?$", "", (HERE / f"{name}.js").read_text(), flags=re.M)
        script = script.replace("const relations = rules;", "const relations = " + (HERE / "relations.json").read_text() + ";")
        page = page.replace(f"/* {slot} */", script)
    out.write_text(page, encoding="utf-8")


if __name__ == "__main__":
    main()
