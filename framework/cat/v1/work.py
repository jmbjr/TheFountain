"""Bounded crosswalk for a synthetic assignment. No scheduling or approval service."""
from copy import deepcopy

from .core import check, digest, index, require
from .targets import select

# Only operations with a registered check may claim support. Never execute input text.
EVIDENCE = {("archive", "1", "archive-reopen"): "test_receipt_and_create_only_storage"}


def crosswalk(work, document, build, reviewed_target):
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
    require(proposal["work"] == job["key"] and proposal["contributor"] == person["id"]
            and proposal["variant"] in manifest["selected"], "unbound contribution")
    scope = {"need": document["requirement"], "variant": index(document["revisions"])[proposal["variant"]],
             "target": reviewed_target}
    require(review["need"] == job["need"] and review["variant"] == proposal["variant"]
            and review["target"] == reviewed_target["key"] and review["scope"] == digest(scope),
            "wrong review scope")
    if review["target"] == manifest["destination"]["key"]:
        require(reviewed_target == manifest["destination"], "ambiguous destination revision")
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
            "selection": selection, "reviewApplies": reviewed_target == manifest["destination"]}
