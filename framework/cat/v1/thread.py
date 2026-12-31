"""Read-only composition of generated CAT and validated feedback v2 evidence."""
from .core import digest, encode, require, validate
from .surfaces import observe, surfaces
from .domain import inspect_editor, policy
from .targets import project_all, select


def walk(edges, start, reverse=False, *, history=False):
    """Keep ancestry out of exact-use queries unless explicitly requested."""
    found, todo = set(), [start]
    while todo:
        node = todo.pop()
        if node in found:
            continue
        found.add(node)
        for edge in edges:
            if not history and edge["kind"] in {"derived-from", "supersedes"}:
                continue
            a, b = edge["from"], edge["to"]
            if reverse:
                a, b = b, a
            if node == a and b:
                todo.append(b)
    return found


def compose(document, projection, editor, inputs, packets, blocked, *, destinations=None):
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
    for key, row in entries.items():
        connect(asset(key), "revision-of", project + "variant/" + key.rsplit("/", 1)[0])
        if row["kind"] == "cooldown":
            field = project + "property/" + key + "/turns"
            connect(asset(key), "defines", field)
            connect(field, "specified-by", requirement)
        if row["parent"]:
            connect(asset(key), "derived-from", asset(row["parent"]))
        for link in row["links"]:
            connect(asset(key), link["relation"], asset(link["to"]))

    if destinations is None:
        destinations = [manifest["destination"], blocked["destination"]]
    plans = project_all(document, destinations)
    require(projection in plans and blocked["status"] == "blocked"
            and blocked["input"] == manifest["input"]
            and any(p["manifest"] == blocked for p in plans), "unrelated gap")
    for candidate in plans:
        result = candidate["manifest"]
        plan_id = project + "plan/" + digest(result)
        root = asset(result["root"])
        connect(plan_id, "targets", project + "destination/" + result["destination"]["key"])
        if result["status"] == "projected":
            output = project + "projection/" + digest(candidate)
            connect(output, "produced-by", plan_id, "demonstrated", result["output"])
            connect(plan_id, "projects", root, "demonstrated", result["output"])
            connect(project + "verification/" + digest(result), "verified", output,
                    "demonstrated", "exact artifact read-back")
        else:
            for check in result["checks"]:
                if not check["met"]:
                    connect(plan_id, "cannot-project", root, "unsupported", check["evidence"])
            for key in result["unresolved"]:
                connect(plan_id, "requires-clarification", asset(key), "unresolved", "unknown intake")
        for test in result["tests"]:
            connect(plan_id, "requires-test", project + "test/" + test)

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
        inspector = inspect_editor(document, editor)
        field = inspector["field"]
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
        if role == "editor":
            editor_scope = "definition/editor/" + inspector["input"]
            require(editor_scope in local, "missing editor closure evidence")
            for dependency in inspector["chain"]:
                connect(qualify(editor_scope), "uses", asset(dependency), "demonstrated",
                        inspector["input"])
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
