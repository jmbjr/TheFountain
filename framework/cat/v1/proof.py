"""Run with python -m framework.cat.v1.proof from a clean checkout."""
import argparse
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from .core import HERE, append, digest, encode, read, reopen, require, save
from .domain import available, policy, resolve, revise
from .surfaces import observe, reopen_feedback, surfaces
from .targets import impact, plan, project_all, select
from .thread import compose, walk
from .work import crosswalk

HERO, ITEM = "keeper/base/1", "bell/bronze/1"
EDITOR = "compact/base/1"


def write(path, data):
    path.write_text(json.dumps(data, sort_keys=True, indent=2) + "\n", encoding="utf-8")


def exercise(out):
    # Create, save and reopen before introducing the second consumer.
    seed = read(HERE / "archive.json")
    path = out / "first.json"
    receipt = save(path, seed, policy)
    before = append(reopen(path, receipt, policy), [read(HERE / "item.json")], policy)
    original = encode(before)
    archive = out / "shared.json"
    saved = save(archive, before, policy)
    destinations = [read(HERE / (name + ".json")) for name in ("strip", "ring", "limited")]
    first, ring, gap = [plan(before, HERO, t) for t in destinations]
    require(first["manifest"]["input"] == ring["manifest"]["input"] == gap["manifest"]["input"],
            "different source selections")
    require(ring["artifact"] and not gap["artifact"], "gap did not block")
    selection = select(first, before)
    write(out / "selection.json", {"version": 1, "selection": selection,
                                   "archive": saved, "review": "unreviewed", "build": first})

    work = crosswalk(read(HERE / "work.json"), before, first, destinations[1])
    require(not work["reviewApplies"] and work["selection"] == selection, "review leaked across targets")
    write(out / "work.json", work)
    key = first["manifest"]["selected"][0]
    after, changed = revise(before, key, 4)
    successor = save(out / "revised.json", after, policy)
    after = reopen(out / "revised.json", successor, policy)
    history = read(out / "selection.json")
    require(select(history["build"], after) == history["selection"] == selection
            and encode(reopen(archive, history["archive"], policy)) == original == encode(before),
            "selection or archive drift")
    require(crosswalk(read(out / "work.json")["work"], after, history["build"], destinations[1])
            == work, "work history changed")
    changes = impact(before, after, changed, None, destinations)
    retained = dict(changed)
    del retained[HERO]
    held = impact(before, after, retained, None, [destinations[0]],
                  retained={HERO: {destinations[0]["key"]: selection}})
    require(any(row["disposition"] == "retained" and row["verifiedCandidate"] == selection
                for row in held), "lost historical selection")
    historical = work["work"]["reviewEvidence"]
    reviewed = crosswalk(work["work"], after, historical["candidate"], destinations[1])
    successor_review = crosswalk(work["work"], after, plan(after, changed[HERO], destinations[1]),
                                 destinations[1])
    require(reviewed["reviewApplies"] and not successor_review["reviewApplies"],
            "decision moved across revisions")
    plans, intervals = project_all(after, destinations), {}
    for root in sorted({p["manifest"]["root"] for p in plans}):
        model = resolve(after, root)
        turns = model["records"][0]["data"]["turns"]
        require(not available(model, turns - 1) and available(model, turns), "reuse boundary")
        intervals[root] = turns
    write(out / "plans.json", plans)
    write(out / "impact.json", {"version": 1, "derived": changed, "comparisons": changes,
                                "retained": held, "turns": intervals, "pinned": selection, "revised": successor})

    inputs = surfaces(before, first, EDITOR)
    packets = observe(inputs)
    graph = compose(after, first, EDITOR, inputs, packets, gap["manifest"], destinations=destinations)
    project = "cat/" + before["project"] + "/"
    review_id = project + "review/" + work["reviewReceipt"]
    graph["edges"].append({"from": review_id, "kind": "examined",
                           "to": project + "projection/" + historical["selection"],
                           "state": "demonstrated", "reason": "reopened review evidence"})
    graph["edges"].append({"from": review_id, "kind": "records",
                           "to": project + "decision/" + historical["decision"]["id"],
                           "state": "declared", "reason": historical["decision"]["decision"]})
    write(out / "thread.json", graph)
    write(out / "catalog.json", [source["manifest"] for source in inputs])
    reverse = walk(graph["edges"], graph["fact"], reverse=True)
    for candidate in plans:
        result = candidate["manifest"]
        expected = result["selected"][0] == key
        prefix = "cat/" + result["project"] + "/"
        require((prefix + "plan/" + digest(result) in reverse) == expected,
                "wrong plan scope in reverse traversal")
        if candidate["artifact"] is not None:
            require((prefix + "projection/" + digest(candidate) in reverse) == expected,
                    "wrong projection scope in reverse traversal")
    for packet in packets:
        role = packet["report"]["role"]
        (out / (role + ".svg")).write_text(packet["svg"], encoding="utf-8")
        write(out / (role + ".ledger.json"), packet["ledger"])
        catalog = next(source["manifest"] for source in inputs if source["role"] == role)
        saved = reopen_feedback((out / (role + ".svg")).read_text(),
                                read(out / (role + ".ledger.json")), catalog)
        require(saved["report"] == packet["report"], "historical report drift")
        path = graph["roles"][role]
        forward = walk(graph["edges"], path["report"])
        require(set(path.values()) | {graph["intent"], graph["fact"]} <= forward
                and path["observation"] in reverse, "disconnected feedback")
    lines = ["Windpost | synthetic compatibility and impact",
             f"Selected {HERO} | {selection} | pinned and reverified, unreviewed",
             "Derived " + ", ".join(f"{a} -> {b}" for a, b in changed.items())]
    for row in changes:
        old, new = row["before"], row["after"]
        output = "no output" if not row["newOutput"] else (
            "output changed" if row["newOutput"] != row["oldOutput"] else "unchanged")
        lines.append(f'{old} | {row["destination"]} | {intervals[old]} -> {intervals[new]} turns'
                     f' | {row["previous"]} -> {row["status"]} | {output}'
                     f' | rerun {", ".join(row["rerun"])}')
    lines.append("Unmet | " + work["work"]["unmet"][0]["key"] +
                 " | ring review separate from strip selection")
    lines.append("Gap | " + gap["manifest"]["checks"][1]["evidence"] + " | no clipping")
    for role, path in graph["roles"].items():
        lines.append(f'{role} | {path["capability"].split("/capability/")[-1]} -> {graph["fact"]}'
                     ' | synthetic issue, verdict pending')
    lines.append("Review | original ring decision recovered, successor requires review")
    lines.append("Retention | original keeper strip receipt verified explicitly")
    lines.append("Reverse | both observations found at the original property")
    lines.append(f"Trace | {len(plans)} plans checked across original and successor revisions")
    report = "\n".join(lines) + "\n"
    (out / "report.txt").write_text(report, encoding="utf-8")
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="retain evidence in a new directory")
    args = parser.parse_args()
    if args.out:
        args.out.mkdir()
        print(exercise(args.out), end="")
    else:
        with TemporaryDirectory() as temp:
            print(exercise(Path(temp)), end="")


if __name__ == "__main__":
    main()
