"""Synthetic domain pack. No destination knowledge or user-supplied code."""
from copy import deepcopy

from .core import append, closure, digest, require, validate

# v1 supports one ability per consumer and one field per inspector.
TYPES = {
    "character": ("learns", "ability"),
    "item": ("grants", "ability"),
    "ability": ("cooldown", "cooldown"),
    "cooldown": None,
    "editor": ("includes", "editor"),
}
FIELD = {"control": "turn-field", "capability": "edit-turns", "property": "turns"}


def discover():
    return {"version": 1, "relationships": dict(TYPES),
            "authoring": [FIELD["capability"]], "runtime": ["gate-reuse"]}


def limits(profiles):
    require(sorted(p["layer"] for p in profiles) == ["game", "ruleset"],
            "expected independent game and ruleset constraints")
    bounds = max(p["minimum"] for p in profiles), min(p["maximum"] for p in profiles)
    require(bounds[0] <= bounds[1], "incompatible profiles")
    return bounds


def policy(entries, order, profiles):
    low, high = limits(profiles)
    for key in order:
        row = entries[key]
        kind, data, links = row["kind"], row["data"], row["links"]
        require(kind in TYPES, f"unknown type {kind}")
        if kind == "cooldown":
            require(not links and set(data) == {"turns"} and type(data["turns"]) is int,
                    "expected only integral turns")
            require(low <= data["turns"] <= high, "cooldown outside profile intersection")
        elif kind == "editor" and not links:
            require(data == FIELD, "unknown editor binding")
        else:
            relation, target = TYPES[kind]
            require(not data and len(links) == 1 and links[0]["relation"] == relation
                    and entries[links[0]["to"]]["kind"] == target, f"invalid composition {key}")


def inspect_editor(document, editor):
    entries = validate(document, policy)
    require(editor in entries and entries[editor]["kind"] == "editor", "expected editor")
    chain = closure(entries, [editor])
    definitions = [entries[k] for k in chain]
    notes = [n for n in document["sidecar"] if n["for"] in chain]
    require(all(n["disposition"] == "informational" for n in notes), "unresolved editor intake")
    return {"chain": chain, "field": deepcopy(definitions[0]["data"]),
            "input": digest({"project": document["project"], "version": document["version"],
                             "intent": document["intent"], "requirement": document["requirement"],
                             "profiles": sorted(document["profiles"], key=lambda p: p["key"]),
                             "definitions": definitions, "sidecar": notes})}


def consumers(entries):
    """Discover every supported root, including earlier and alternate revisions."""
    return sorted(k for k, row in entries.items() if row["kind"] in {"character", "item"})


def unresolved(notes):
    # Several distinct raw notes can concern the same revision. Preserve each in the source.
    return sorted({n["for"] for n in notes if n["disposition"] == "unknown"})


def resolve(document, root):
    entries = validate(document, policy)
    require(root in entries and entries[root]["kind"] in {"character", "item"},
            "unsupported consumer")
    selected = closure(entries, [root])
    rows = [deepcopy(entries[k]) for k in selected]
    notes = [deepcopy(n) for n in document["sidecar"] if n["for"] in selected]
    # Include every source fact used, excluding unrelated and historical consumers.
    sources = {k: deepcopy(document[k]) for k in ("version", "project", "intent", "requirement")}
    sources.update(revisions=rows, profiles=sorted(deepcopy(document["profiles"]),
                                                 key=lambda p: p["key"]), sidecar=notes)
    model = {"project": document["project"], "root": root, "input": digest(sources),
             "selected": selected, "profiles": [p["key"] for p in sources["profiles"]],
             "records": rows, "unresolved": unresolved(notes)}
    validate_model(model, sources)
    return model


def validate_model(model, sources):
    require(model["input"] == digest(sources) and model["records"] == sources["revisions"]
            and model["project"] == sources["project"]
            and model["profiles"] == [p["key"] for p in sources["profiles"]]
            and model["unresolved"] == unresolved(sources["sidecar"]),
            "source mismatch")
    rows = model["records"]
    require(len(rows) == 3 and [r["key"] for r in rows] == model["selected"]
            and rows[-1]["key"] == model["root"], "incomplete closure")
    cooldown, ability, consumer = rows
    require(consumer["links"][0]["to"] == ability["key"]
            and ability["links"][0]["to"] == cooldown["key"]
            and cooldown["kind"] == "cooldown", "wrong resolved endpoints")
    low, high = limits(sources["profiles"])
    require(low <= cooldown["data"]["turns"] <= high, "invalid resolved duration")


def revise(document, key, turns):
    """Explicit opt-in derivation. Never retarget old consumers or a build."""
    entries = validate(document, policy)
    require(key in entries and entries[key]["kind"] == "cooldown", "edit the definition")
    affected = closure(entries, [key], reverse=True)
    require(not any(n["for"] in affected
                    and n["disposition"] == "unknown" for n in document["sidecar"]),
            "resolve unknown intake before derivation")
    changed, additions = {}, []
    for old in reversed(affected):
        row = deepcopy(entries[old])
        base, rev = old.rsplit("/", 1)
        changed[old] = row["key"] = f"{base}/{int(rev)+1}"
        row["parent"] = old
        if old == key:
            row["data"]["turns"] = turns
        for link in row["links"]:
            link["to"] = changed.get(link["to"], link["to"])
        additions.append(row)
    candidate = append(document, additions, policy)
    candidate["sidecar"].extend([{**n, "for": changed[n["for"]]}
                                 for n in document["sidecar"] if n["for"] in changed])
    validate(candidate, policy)
    return candidate, changed


def available(model, elapsed):
    """One activation at turn zero, then test after each complete turn."""
    require(type(elapsed) is int and elapsed >= 0, "invalid elapsed turns")
    return elapsed >= model["records"][0]["data"]["turns"]
