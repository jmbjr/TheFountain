"""Registered synthetic control and runtime indicator, stamped like feedback v2."""
from hashlib import sha256
import json
import subprocess
import uuid

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

from .core import HERE, append, encode, read, require
from .domain import available, inspect_editor, policy, resolve
from .targets import select

ROOT = HERE.parents[2]
FEEDBACK = ROOT / "framework/feedback/v2"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def stamped(body):
    fingerprint = sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
    return dict(body, build="build/" + fingerprint)


def surfaces(document, projection, editor):
    pin = select(projection, document)
    model = resolve(document, projection["manifest"]["root"])
    inspector = inspect_editor(document, editor)
    field = inspector["field"]
    definition = model["records"][0]
    key = definition["key"]
    turns = definition["data"][field["property"]]
    require(not git("diff", "--name-only", "HEAD", "--", "framework/cat", "framework/feedback/v2"),
            "commit the producer before stamping evidence")
    source = git("rev-parse", "HEAD")

    def blob(name):
        path = (HERE / name).relative_to(ROOT).as_posix()
        return {"path": path, "blob": git("rev-parse", source + ":" + path)}

    origin, renderer = blob("archive.json"), blob("surfaces.py")
    extensions = blob("editor-versions.json")
    def committed(record):
        return json.loads(git("cat-file", "blob", record["blob"]))

    seed = committed(origin)
    extra = committed(extensions)
    catalog = append(seed, extra, policy)
    require(resolve(seed, model["root"]) == model and inspect_editor(catalog, editor) == inspector,
            "definition outside registered fixture")
    extension_keys = {row["key"] for row in extra}
    gate = "ready" if available(model, 1) else "waiting"
    fixtures = [
        ("editor", field["control"], field["capability"], editor,
         f"Interval field: {turns} turns", "The interval field is hard to adjust."),
        ("runtime", "reuse-indicator", "gate-reuse", pin,
         f"After one turn: {gate}", "I expected to signal again after one turn."),
    ]
    result = []
    for role, control_id, capability_id, implementation, label, words in fixtures:
        target = "instance/" + model["root"] + "/" + control_id
        control, capability = "control/" + control_id, "capability/" + capability_id
        binding = f"binding/{role}/{implementation}"
        prop = "definition/" + key + "/" + field["property"]
        edges = [
            [target, "instance-of", control],
            [control, "expresses", capability],
            [capability, "satisfies", "requirement/" + document["requirement"]["key"]],
            [capability, "defined-by", prop],
            [prop, "defined-in", "blob/" + origin["blob"]],
            [control, "implemented-by", binding],
            [binding, "implemented-in", "blob/" + renderer["blob"]],
            [binding, "built-from", "source/" + source],
        ]
        if role == "editor":
            evidence = "definition/editor/" + inspector["input"]
            edges.append([capability, "defined-by", evidence])
            for source_blob in sorted({extensions["blob"] if k in extension_keys else origin["blob"]
                                       for k in inspector["chain"]} | {origin["blob"]}):
                edges.append([evidence, "defined-in", "blob/" + source_blob])
        edges.append([binding, "implemented-in", "blob/" + blob("domain.py")["blob"]])
        ids = sorted({node for a, _, b in edges for node in (a, b)})
        manifest = stamped({
            "version": 2, "product": "windpost/" + role, "repository": "jmbjr/TheFountain",
            "definition": origin, "renderer": renderer, "source": source, "edges": edges,
            "nodes": [{"id": node, "type": node.split("/")[0]} for node in ids],
            "presentation": [{"target": target, "label": label}],
        })
        result.append({"manifest": manifest, "role": role, "words": words,
                       "uuid": str(uuid.uuid5(uuid.NAMESPACE_URL, manifest["build"] + "/sample"))})
    return result


def _feedback(inputs):
    run = subprocess.run(["node", str(HERE / "feedback.mjs")], input=encode(inputs),
                         capture_output=True, check=False)
    require(run.returncode == 0, run.stderr.decode())
    return json.loads(run.stdout)


def reopen_feedback(svg, ledger, trusted_manifest):
    """Read retained v2 bytes against an independently trusted original catalog entry."""
    return _feedback({"svg": svg, "ledger": ledger, "manifest": trusted_manifest})


def observe(inputs):
    packets = _feedback(inputs)
    schemas = {name: read(FEEDBACK / (name + ".schema.json"))
               for name in ("manifest", "report", "ledger")}
    registry = Registry().with_resource("manifest.schema.json", Resource.from_contents(schemas["manifest"]))
    for packet, source in zip(packets, inputs, strict=True):
        require(packet["report"]["manifest"] == source["manifest"], "untrusted build")
        for name in ("report", "ledger"):
            Draft202012Validator(schemas[name], registry=registry).validate(packet[name])
    return packets
