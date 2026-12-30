"""Planning and loss checks for two synthetic views of a validated model."""
from copy import deepcopy

from .core import check, digest, encode, require
from .domain import resolve


def assess(model, target):
    turns = model["records"][0]["data"]["turns"]
    fits = turns <= target["capacity"]
    return [
        {"capability": "identity", "support": "exact", "met": True,
         "prerequisite": "v1 records", "evidence": "ordered closure compared after projection",
         "consequence": "retain keys, provenance and typed links"},
        {"capability": "cooldown", "support": "conditional" if fits else "unsupported",
         "met": fits, "prerequisite": "one marker per turn",
         "evidence": f'{turns} turns vs {target["capacity"]} slots',
         "consequence": "encode every turn" if fits else "blocked, no rounding or clipping"},
    ]


def render(model, target):
    records = deepcopy(model["records"])
    turns = records[0]["data"].pop("turns")
    if target["format"] == "strip":
        view = {"ticks": ["wait"] * turns}
    else:
        view = {"slots": [i < turns for i in range(target["capacity"])]}
    return {"instance": model["root"], "records": records, "view": view}


def verify(output, model, target):
    # Independent read-back of the two formats, including all non-view fields.
    require(set(output) == {"instance", "records", "view"}
            and output["instance"] == model["root"], "wrong projected instance")
    view, records = output["view"], deepcopy(output["records"])
    if target["format"] == "strip":
        require(set(view) == {"ticks"} and isinstance(view["ticks"], list)
                and all(v == "wait" for v in view["ticks"]), "invalid strip")
        turns = len(view["ticks"])
    else:
        require(set(view) == {"slots"} and isinstance(view["slots"], list)
                and len(view["slots"]) == target["capacity"]
                and all(type(x) is bool for x in view["slots"])
                and sorted(view["slots"], reverse=True) == view["slots"], "invalid ring")
        turns = sum(view["slots"])
    require(turns <= target["capacity"] and records and records[0]["data"] == {},
            "ambiguous output authority")
    records[0]["data"]["turns"] = turns
    require(encode(records) == encode(model["records"]), "lossy projection")


def plan(document, root, target, adapter=render):
    check(target, "destination")
    require(type(target["capacity"]) is int, "expected integral slot count")
    model = resolve(document, root)
    checks = assess(model, target)
    ready = not model["unresolved"] and all(c["met"] and c["support"] in {"exact", "conditional"}
                                            for c in checks)
    output = None
    if ready:
        inputs = deepcopy((model, target))
        output = adapter(*inputs)
        require(encode(inputs) == encode((model, target)), "adapter mutated input")
        verify(output, model, target)
    manifest = {k: model[k] for k in ("project", "root", "input", "selected", "profiles", "unresolved")}
    manifest.update(version=1, destination=deepcopy(target), checks=checks,
                    status="projected" if ready else "blocked",
                    tests=["reuse-boundary", target["format"] + "-readback"] if ready
                    else ["reject-incompatible"], output=digest(output) if ready else None)
    check(manifest, "manifest")
    return {"manifest": manifest, "artifact": output}


def select(candidate, document):
    """An explicit selection verifies the complete derived pair and pins it."""
    manifest = candidate["manifest"]
    check(manifest, "manifest")
    require(manifest["status"] == "projected", "required behavior unavailable")
    current = plan(document, manifest["root"], manifest["destination"])
    require(encode(candidate) == encode(current), "invalid build selection")
    return digest(candidate)


def impact(before, after, changed, roots, destinations):
    """Compare exact selections, independently of file names and display labels."""
    changes = []
    for root in roots:
        for target in destinations:
            previous = plan(before, root, target)
            current = plan(after, changed.get(root, root), target)
            a, b = previous["manifest"], current["manifest"]
            require(encode(previous) == encode(plan(after, root, target)), "historical drift")
            changes.append({"before": root, "after": b["root"], "destination": target["key"],
                            "oldManifest": digest(a), "newManifest": digest(b),
                            "oldOutput": a["output"], "newOutput": b["output"],
                            "previous": a["status"], "status": b["status"],
                            "rerun": b["tests"] if a != b else [],
                            "verifiedCandidate": select(previous, after) if a["output"] else None})
    return changes
