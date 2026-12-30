"""Read-only composition of generated CAT and validated feedback v2 evidence."""
from .core import digest, encode, require, validate
from .surfaces import observe, surfaces
from .domain import inspect_editor, policy
from .targets import plan, select


def walk(edges, start, reverse=False):
    """Transitive traversal retains identities. Inspect edges separately for evidence state."""
    found, todo = set(), [start]
    while todo:
        node = todo.pop()
        if node in found:
            continue
        found.add(node)
        for edge in edges:
            a, b = edge["from"], edge["to"]
            if reverse:
                a, b = b, a
            if node == a and b:
                todo.append(b)
    return found


def compose(document, projection, editor, inputs, packets, blocked):
    """Internal join only. observe() supplies already reopened reports and checked ledgers."""
    entries = validate(document, policy)
    pin = select(projection, document)
    manifest = projection["manifest"]
    prop = manifest["selected"][0] + "/turns"
    project = "cat/" + document["project"] + "/"
    fact = project + "property/" + prop
    requirement = project + "requirement/" + document["requirement"]["key"]
    intent = project + "intent/" + document["intent"]["key"]
    projected = project + "projection/" + pin
    edges = []

    def connect(a, kind, b, state="declared", reason="CAT v1 archive", **metadata):
        edges.append({"from": a, "kind": kind, "to": b, "state": state,
                      "reason": reason, **metadata})

    def asset(key):
        return project + "asset/" + key

    connect(requirement, "motivated-by", intent)
    connect(fact, "property-of", asset(manifest["selected"][0]))
    connect(fact, "specified-by", requirement)
    for key, row in entries.items():
        connect(asset(key), "revision-of", project + "variant/" + key.rsplit("/", 1)[0])
        if row["parent"]:
            connect(asset(key), "derived-from", asset(row["parent"]))
        for link in row["links"]:
            connect(asset(key), link["relation"], asset(link["to"]))
    connect(projected, "projects", asset(manifest["root"]), "demonstrated", manifest["output"])
    connect(projected, "tested-by", project + "verification/" + pin,
            "demonstrated", "exact artifact read-back")
    require(blocked == plan(document, manifest["root"], blocked["destination"])["manifest"]
            and blocked["status"] == "blocked" and blocked["input"] == manifest["input"]
            and blocked["selected"] == manifest["selected"], "unrelated gap")
    connect(project + "plan/" + digest(blocked), "cannot-project", fact, "unsupported",
            next(c["evidence"] for c in blocked["checks"] if not c["met"]))

    by_role = {}
    for expected, packet in zip(inputs, packets, strict=True):
        report, ledger = packet["report"], packet["ledger"]
        role, build = expected["role"], expected["manifest"]
        require(role not in by_role and report["manifest"] == build and report["role"] == role
                and ledger["revision"] == report["revision"] and ledger["report"] == report["id"]
                and ledger["build"] == build["build"], "wrong report or ledger scope")
        scope = build["product"] + "/" + build["build"] + "/"
        review = report["id"] + "/" + report["revision"] + "/"
        authority = "ledger/synthetic/" + review
        local = {node["id"] for node in build["nodes"]}
        records = {node["id"] for node in ledger["nodes"]}

        def qualify(node):
            if node is None:
                return None
            if node in local or node == build["build"]:
                return scope + node
            if node in records:
                return authority + node
            return review + node

        for a, kind, b in build["edges"]:
            connect(qualify(a), kind, qualify(b), reason=build["build"])
        for a, kind, b in packet["edges"]:
            connect(qualify(a), kind, qualify(b),
                    "demonstrated" if kind == "selects" else "declared", report["revision"])
        for row in ledger["records"]:
            connect(qualify(row["from"]), row["kind"], qualify(row["to"]),
                    row["state"], row["reason"], owner=qualify(row["owner"]),
                    entry=authority + row["id"])
        field = inspect_editor(document, editor)["field"]
        expected_binding = "binding/" + role + "/" + (editor if role == "editor" else pin)
        expected_capability = "capability/" + (field["capability"] if role == "editor" else "gate-reuse")
        target = "instance/" + manifest["root"] + "/" + (
            field["control"] if role == "editor" else "reuse-indicator")
        required = {expected_binding, expected_capability, target, "definition/" + prop,
                    "requirement/" + document["requirement"]["key"]}
        require(required <= local, "incompatible CAT bridge")
        connect(qualify("definition/" + prop), "binds", fact)
        connect(qualify("requirement/" + document["requirement"]["key"]), "refers-to", requirement)
        connect(qualify(target), "represents", asset(manifest["root"]))
        connect(qualify(expected_binding), "uses", asset(editor) if role == "editor" else projected)
        by_role[role] = {"report": qualify(report["id"]), "revision": qualify(report["revision"]),
                         "observation": qualify(report["observations"][0]["id"]),
                         "capability": qualify(expected_capability), "binding": qualify(expected_binding),
                         "implementation": qualify("blob/" + build["renderer"]["blob"]),
                         "issue": qualify("issue/" + role), "verdict": qualify("verdict/pending")}
    require(set(by_role) == {"editor", "runtime"}, "incomplete observation pair")
    # Reject a packet edited between validation and composition, even with the same IDs.
    trusted = surfaces(document, projection, editor)
    require(encode(inputs) == encode(trusted) and encode(packets) == encode(observe(trusted)),
            "altered observation or bindings")
    return {"version": 1, "edges": edges, "roles": by_role, "fact": fact,
            "intent": intent, "projection": projected}
