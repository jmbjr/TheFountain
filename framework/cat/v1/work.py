"""Bounded crosswalk for a synthetic assignment. No scheduling or approval service."""
from copy import deepcopy
from hashlib import sha256

from .core import HERE, check, digest, require
from .targets import select

# Only operations with a registered check may claim support. Never execute input text.
EVIDENCE = {("archive", "1", "archive-reopen"): "test_receipt_and_create_only_storage"}


def review_implementation():
    """Pin the code and contracts that interpret this build."""
    files = ("core.py", "domain.py", "targets.py", "archive.schema.json",
             "destination.schema.json", "manifest.schema.json")
    return {name: sha256((HERE / name).read_bytes()).hexdigest() for name in files}


def capture_review(document, build, proposal, decision):
    """Capture once at review time. Keep this snapshot and its independent receipt."""
    pin = select(build, document)
    manifest = build["manifest"]
    require(proposal["variant"] in manifest["selected"]
            and decision["variant"] == proposal["variant"]
            and decision["need"] == document["requirement"]["key"]
            and decision["target"] == manifest["destination"]["key"], "wrong review scope")
    return deepcopy({"archive": document, "candidate": build, "selection": pin,
                     "decision": decision, "proposal": proposal,
                     "implementation": review_implementation()})


def reopen_review(snapshot, receipt):
    """The caller supplies the original receipt from the reviewed work revision."""
    require(digest(snapshot) == receipt, "review evidence receipt mismatch")
    candidate = snapshot["candidate"]
    require(digest(candidate) == snapshot["selection"], "invalid reviewed build")
    if snapshot["implementation"] == review_implementation():
        verified = capture_review(snapshot["archive"], candidate, snapshot["proposal"], snapshot["decision"])
        require(verified == snapshot, "invalid review evidence")
    return deepcopy(snapshot)


# Independent trust anchor for the bundled synthetic decision. Applications supply
# the receipt retained by their reviewer when admitting any other decision.
WINDPOST_RECEIPT = "1b6f711740d6eb666b33880ef8d92ea7cdca95bbb180b34d29960ce460167511"


def crosswalk(work, document, build, reviewed_target, *, review_receipt=WINDPOST_RECEIPT):
    require(work.get("version") == 2, "historical work v1 requires its original producer")
    check(work, "work")
    check(reviewed_target, "destination")
    selection = select(build, document)
    manifest = build["manifest"]
    job, person = work["assignment"], work["contributor"]
    proposal, review = work["proposal"], work["review"]
    unmet = [n["key"] for n in work["unmet"]]
    require(work["project"] == document["project"] and
            job["need"] == document["requirement"]["key"] and
            len(set(unmet)) == len(unmet) and job["need"] not in unmet, "ambiguous need")
    require(proposal["work"] == job["key"] and proposal["contributor"] == person["id"],
            "unbound contribution")
    require(review["scope"] == review_receipt, "untrusted review receipt")
    historical = reopen_review(work["reviewEvidence"], review_receipt)
    decision = {key: value for key, value in review.items() if key != "scope"}
    reviewed = historical["candidate"]["manifest"]
    require(decision == historical["decision"] and proposal == historical["proposal"]
            and reviewed_target == reviewed["destination"], "wrong review scope")
    if reviewed_target["key"] == manifest["destination"]["key"]:
        require(reviewed_target == manifest["destination"], "ambiguous destination revision")
    # Same keys with changed bytes are contradictory evidence. A distinct root or
    # revision is a different candidate and receives no decision from this record.
    if reviewed["root"] == manifest["root"]:
        require(reviewed["input"] == manifest["input"], "wrong review scope: changed source")
    applies = selection == historical["selection"] and historical["implementation"] == review_implementation()
    routes = {r["id"]: r for r in work["routes"]}
    tools = {t["id"]: t for t in work["tools"]}
    require(len(routes) == len(work["routes"]) and len(tools) == len(work["tools"])
            and set(job["alternatives"]) == set(routes) and proposal["route"] in routes,
            "ambiguous work route")
    assessment = {}
    for key, route in routes.items():
        tool = tools.get(route["tool"])
        require(tool and route["capability"] == tool["capability"], "unsupported tool binding")
        if tool["state"] == "verified":
            require(tool["version"] and tool["evidence"], "missing tool evidence")
            operation = (tool["id"], tool["version"], tool["capability"])
            require(EVIDENCE.get(operation) == tool["evidence"], "unregistered tool evidence")
        assessment[key] = {
            "undeclaredSkills": sorted(set(route["skills"]) - set(person["skills"])),
            "familiar": route["tool"] in person["familiar"],
            "support": tool["state"], "inputs": route["inputs"],
        }
    return {"work": deepcopy(work), "routes": assessment, "reviewTarget": digest(reviewed_target),
            "selection": selection, "reviewApplies": applies, "reviewReceipt": review["scope"]}
