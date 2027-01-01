# Create, reopen and change a shared ability

[Windpost without code](windpost.md) · [Task index](README.md) · [CAT v1 contract](../../framework/cat/v1/README.md)

**Goal** — Change the lantern pulse from three to four turns. Check both assets, explain a failed export and show that a previous build still works.

## Generate the reference files

Use a clean Git checkout of TheFountain, a POSIX shell, Python 3.12 with `jsonschema>=4.23,<5` and Node.js 22 or 24. Run each block from the repository root. The [proof](../../framework/cat/v1/proof.py) reads committed files to stamp feedback. A downloaded source snapshot without Git metadata won't work.

```sh
git rev-parse HEAD
python -m framework.cat.v1.proof --out cat-evidence
```

Keep the printed commit with the new `cat-evidence` folder. If the folder already exists, use a fresh name throughout. If Git reports changes to either producer, keep your work and use a separate clean checkout. Nothing here needs a login or a deployment.

Start with `report.txt`. Look for these lines among the results.

```text
Gap | 3 turns vs 2 slots | no clipping
Reverse | both observations found at the original property
Trace | 12 plans checked across original and successor revisions
```

## Build the pair yourself

Open [archive.json](../../framework/cat/v1/archive.json). A key gives the asset, variant and revision. Here is the complete ability record. Its only link names the cooldown that owns the number of turns.

```json
{
  "key": "pulse/base/1",
  "kind": "ability",
  "name": "Lantern pulse",
  "parent": null,
  "origin": "wait/main/1",
  "links": [{"relation": "cooldown", "to": "rest/base/1"}],
  "data": {}
}
```

The keeper `learns` this ability. Append the [bell](../../framework/cat/v1/item.json), which `grants` that same key. Save the pair under a new name, reopen it using the returned receipt, then change **only** the cooldown. Compare your work to the proof's files.

```sh
python - <<'PY'
from pathlib import Path
from framework.cat.v1.core import HERE, append, read, reopen, save
from framework.cat.v1.domain import available, policy, resolve, revise
from framework.cat.v1.targets import select

out = Path("cat-evidence")
seed = read(HERE / "archive.json")
assert seed == read(out / "first.json")
pair = append(seed, [read(HERE / "item.json")], policy)
path = out / "my-pair.json"
receipt = save(path, pair, policy)
print("Keep separately", receipt)
before = reopen(path, receipt, policy)
after, changed = revise(before, "rest/base/1", 4)
assert before == read(out / "shared.json")
assert after == read(out / "revised.json")
for key in ("keeper/base/1", "bell/bronze/1"):
    for revision in (key, changed[key]):
        model = resolve(after, revision)
        print(revision, [available(model, t) for t in (2, 3, 4)])
old = read(out / "selection.json")
assert old["archive"] == receipt
assert select(old["build"], after) == old["selection"]
print(old["review"], old["selection"])
PY
```

At turns 2, 3 and 4, expect `[False, True, True]` for each original and `[False, False, True]` for each successor. The original keeper strip is still `unreviewed` with selection beginning `cbec1f3f`. Use the full printed ID in a handoff. The archive receipt checks file bytes. The selection identifies the manifest **and** artifact. Keep trusted receipts separately. A changed archive fails to reopen and a second save to the same path fails by design.

## Inspect three plans, then check the impact

Each consumer revision gets three destination plans. Show just the revised keeper.

```sh
python - <<'PY'
from pathlib import Path
from framework.cat.v1.core import read

plans = read(Path("cat-evidence/plans.json"))
inputs = set()
for plan in plans:
    m, output = plan["manifest"], plan["artifact"]
    if m["root"] != "keeper/base/2":
        continue
    inputs.add(m["input"])
    print(m["destination"]["key"], m["status"])
    print(m["checks"][1]["evidence"], output and output["view"])
assert len(inputs) == 1
PY
```

- **[Strip](../../framework/cat/v1/strip.json)** — Four `wait` ticks. Twelve would fit.
- **[Ring 1](../../framework/cat/v1/ring.json)** — Four filled slots and two empty ones. The generated JSON view is `{"slots":[true,true,true,true,false,false]}`.
- **[Ring 2](../../framework/cat/v1/limited.json)** — `4 turns vs 2 slots`, blocked, `None` (JSON `null`). Its cooldown check says `unsupported`. Choose the larger ring to preserve the rule.

**Why the same input?** A *port* specifies what a destination must accept, return or reject. The [resolver](../../framework/cat/v1/domain.py) supplies validated, display-independent records. The [adapter](../../framework/cat/v1/targets.py) encodes them as a strip or ring and checks the result by reading it back. Identity must survive exactly. Cooldown support depends on one marker per turn. The smaller ring changes a profile limit in the same format. No clipping, rounding or substitute rule is allowed.

In `impact.json`, check three fields.

- `derived` advances the interval, pulse, keeper and bell. The compact inspector and its panel keep their original keys. The separate sound request remains unmet in `work.json`.
- `comparisons` covers six before/after pairs. Four outputs change and two stay blocked. Check `rerun` for the reuse boundary and format checks or rejection case.
- `retained` tries a second choice. The bell advances while the keeper stays on the original strip. Its old and new output digests match. The original simulated ring decision in `work.json` requests changes and applies only to that reviewed candidate.

## Follow just the two reports

Open your own `editor.svg` and `runtime.svg` offline. Compare the [original words](windpost.md#is-the-problem-the-editor-or-the-rule). The proof reopens both using the matching manifests in `catalog.json` and validates each separate ledger. The counter bench cannot import these builds.

Use `thread.json` and [walk](../../framework/cat/v1/thread.py) to find what the reports share, then walk back from that one property. The local mark IDs repeat, so use the full report and build identities.

```sh
python - <<'PY'
from pathlib import Path
from framework.cat.v1.core import read
from framework.cat.v1.thread import walk

g = read(Path("cat-evidence/thread.json"))
edges, fact = g["edges"], g["fact"]
uses = walk(edges, fact, reverse=True)
print(fact)
for role, ids in g["roles"].items():
    seen = walk(edges, ids["observation"])
    assert {fact, g["intent"], ids["binding"], ids["issue"]} <= seen
    assert ids["observation"] in uses
    print(role, ids["capability"].split("/")[-1])
for kind in ("plan", "projection", "verification"):
    print(kind, sum(k.startswith("cat/windpost/" + kind + "/") for k in uses))
PY
```

Expect `cat/windpost/property/rest/base/1/turns`, **editor** `edit-turns` and **runtime** `gate-reuse`. Only the original revision contributes here. Six plans yield four projections and four read-back checks. The two blocked plans have no outputs.

For implementation evidence, inspect `catalog.json`. From each control follow `implemented-by` to the compact editor or selected strip binding, then `built-from` to the commit and `implemented-in` to the [surface](../../framework/cat/v1/surfaces.py) and [domain](../../framework/cat/v1/domain.py) blobs. Each ledger records a synthetic issue, proposed change, missing delivery, planned recheck and unresolved verdict. No issue is sent.

The editor's DODGE link is inapplicable. The runtime mapping remains unresolved. A per-turn usage limit alone cannot establish this wait since activation. Clock ownership, reset and persistence would need an executable scenario and [separate validation at the 0.2.1 pin](../../framework/cat/v1/README.md#source-authority-and-dodge). These are CAT records and synthetic displays.

## Check the included sheets

Optional historical replay. The two linked sheets are unedited outputs of the proof at [TheFountain `6c49ef49def6d96e9e9909dd70c552d6ab90ba8a`](https://github.com/jmbjr/TheFountain/tree/6c49ef49def6d96e9e9909dd70c552d6ab90ba8a). Their complete file SHA-256 values differ from the report revision IDs.

- [editor.svg](examples/editor.svg) · `2f1018b2051dbf428aaaa0fdea12b9979b0a90260a0fc438aabbecc341c14501`
- [runtime.svg](examples/runtime.svg) · `dcdff78f6c183dd9144b37d2447fa462d0744e1814c048580ecde9896663a669`

In a separate clean checkout of **that commit**, generate `cat-evidence` as above. Download both originals into a new `samples` folder at its root. Compare the bytes and use the locally regenerated catalog and ledgers. A newer commit produces different feedback builds even if the cooldown stays the same.

```sh
python - <<'PY'
from hashlib import sha256
from pathlib import Path
from framework.cat.v1.core import read
from framework.cat.v1.surfaces import reopen_feedback

out = Path("cat-evidence")
for manifest in read(out / "catalog.json"):
    role = manifest["product"].split("/")[-1]
    name = role + ".svg"
    data = (Path("samples") / name).read_bytes()
    assert data == (out / name).read_bytes()
    ledger = read(out / (role + ".ledger.json"))
    result = reopen_feedback(data.decode("utf-8"), ledger, manifest)
    assert result["report"]["role"] == role
    print(name, sha256(data).hexdigest())
PY
```

Expect both hashes above. If the check fails, keep the originals. Verify the source commit and raw file downloads before retrying. Never use a manifest supplied by an unknown sender to establish trust.

## Pass it on

Run the regressions if you are reviewing the implementation.

```sh
python -m unittest discover -s framework/cat/v1 -p 'test_*.py'
```

Keep the original archives, selection, catalog, reports and ledgers together with your commit and decision. Give an authorized successor [one test to repeat](resume.md), such as comparing turn three for the old keeper and revised bell. A human still decides whether the wait feels right.
