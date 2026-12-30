"""Bounded crosswalk for a synthetic assignment. No scheduling or approval service."""
from .core import check, digest, require
from .targets import select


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
    require(review["need"] == job["need"] and review["variant"] == proposal["variant"]
            and review["target"] == reviewed_target["key"], "wrong review scope")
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
        assessment[key] = {
            "undeclaredSkills": sorted(set(route["skills"]) - set(person["skills"])),
            "familiar": route["tool"] in person["familiar"],
            "support": tool["state"], "inputs": route["inputs"],
        }
    return {"work": work, "routes": assessment, "reviewTarget": digest(reviewed_target),
            "selection": selection, "reviewApplies": reviewed_target == manifest["destination"]}
