"""Registered synthetic control and runtime indicator, stamped like feedback v2."""
from hashlib import sha256
import json
import subprocess
import uuid

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

from .core import HERE, encode, read, require
from .domain import available, inspect_editor, resolve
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
    field = inspect_editor(document, editor)["field"]
    definition = model["records"][0]
    key = definition["key"]
    turns = definition["data"][field["property"]]
    require(not git("diff", "--name-only", "HEAD", "--", "framework/cat", "framework/feedback/v2"),
            "commit the producer before stamping evidence")
    source = git("rev-parse", "HEAD")

    def blob(name):
        path = (HERE / name).relative_to(ROOT).as_posix()
        return {"path": path, "blob": git("rev-parse", source + ":" + path)}

    # This exhibit binds the original archived revision, never a generated successor.
    seed = read(HERE / "archive.json")
    require(resolve(seed, model["root"]) == model and
            inspect_editor(seed, editor) == inspect_editor(document, editor),
            "definition outside registered fixture")
    origin, renderer = blob("archive.json"), blob("surfaces.py")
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


def observe(inputs):
    run = subprocess.run(["node", str(HERE / "feedback.mjs")], input=encode(inputs),
                         capture_output=True, check=False)
    require(run.returncode == 0, run.stderr.decode())
    packets = json.loads(run.stdout)
    schemas = {name: read(FEEDBACK / (name + ".schema.json"))
               for name in ("manifest", "report", "ledger")}
    registry = Registry().with_resource("manifest.schema.json", Resource.from_contents(schemas["manifest"]))
    for packet, source in zip(packets, inputs, strict=True):
        require(packet["report"]["manifest"] == source["manifest"], "untrusted build")
        for name in ("report", "ledger"):
            Draft202012Validator(schemas[name], registry=registry).validate(packet[name])
    return packets
