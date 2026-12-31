"""CAT v1 archive ports. Domain policies are supplied by the caller."""
from copy import deepcopy
from functools import lru_cache
from hashlib import sha256
import json
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

HERE = Path(__file__).resolve().parent


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique_object(pairs):
    result = dict(pairs)
    require(len(result) == len(pairs), "ambiguous JSON member")
    return result


def read(path):
    return json.loads(path.read_bytes().decode("utf-8"), object_pairs_hook=unique_object)


def encode(document):
    return json.dumps(document, sort_keys=True, allow_nan=False, separators=(",", ":")).encode()


def digest(document):
    return sha256(encode(document)).hexdigest()


@lru_cache(maxsize=None)
def validator(contract):
    schema = read(HERE / (contract + ".schema.json"))
    Draft202012Validator.check_schema(schema)
    names = ["destination"] if contract != "work" else ["destination", "archive", "manifest"]
    registry = Registry().with_resources(
        (name + ".schema.json", Resource.from_contents(read(HERE / (name + ".schema.json"))))
        for name in names)
    return Draft202012Validator(schema, registry=registry)


def check(document, contract):
    validator(contract).validate(document)


def index(records):
    entries = {row["key"]: row for row in records}
    require(len(entries) == len(records), "ambiguous revision key")
    return entries


def closure(entries, roots, reverse=False):
    """Topological order, dependencies first. History edges do not imply use."""
    adjacent = {key: [] for key in entries}
    for key, row in entries.items():
        for link in row["links"]:
            ref = link["to"]
            require(ref in entries, f"broken reference {key} -> {ref}")
            a, b = (ref, key) if reverse else (key, ref)
            adjacent[a].append(b)

    seen, active, order = set(), set(), []

    def visit(key):
        require(key in entries, f"missing root {key}")
        require(key not in active, f"dependency cycle at {key}")
        if key in seen:
            return
        active.add(key)
        for child in sorted(adjacent[key]):
            visit(child)
        active.remove(key)
        seen.add(key)
        order.append(key)

    for root in sorted(roots):
        visit(root)
    return order


def validate(document, policy):
    check(document, "archive")
    intent, need = document["intent"], document["requirement"]
    require(need["intent"] == intent["key"], "unbound requirement")
    rows = document["revisions"]
    entries = index(rows)
    index([intent, need, *document["profiles"], *rows])
    kinds = {}
    for key, row in entries.items():
        asset, variant, number = key.split("/")
        require(kinds.setdefault(asset, row["kind"]) == row["kind"], "asset type changed")
        require(row["origin"] == need["key"], "unknown origin")
        parent = row["parent"]
        if number != "1":
            require(parent == f"{asset}/{variant}/{int(number)-1}", "missing predecessor")
        elif parent is not None:
            require(parent.split("/")[1] != variant, "invalid variant base")
        if parent is not None:
            require(parent in entries and parent.split("/")[0] == asset, "broken lineage")
    # History and composition are different DAGs, including cross-variant ancestry.
    history = {k: {"links": [{"to": r["parent"]}] if r["parent"] else []}
               for k, r in entries.items()}
    closure(history, entries)
    order = closure(entries, entries)
    for note in document["sidecar"]:
        require(note["for"] in entries, "orphan sidecar")
    policy(entries, order, document["profiles"])
    return entries


def append(document, additions, policy):
    candidate = deepcopy(document)
    candidate["revisions"].extend(deepcopy(additions))
    validate(candidate, policy)
    return candidate


def save(path, document, policy):
    """Create-only storage. The caller retains the receipt outside the file."""
    validate(document, policy)
    payload = encode(document)
    with path.open("xb") as out:
        out.write(payload)
    return sha256(payload).hexdigest()


def reopen(path, receipt, policy):
    payload = path.read_bytes()
    require(sha256(payload).hexdigest() == receipt, "archive changed")
    document = json.loads(payload.decode("utf-8"), object_pairs_hook=unique_object)
    validate(document, policy)
    return document
