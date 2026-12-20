# Standard 52 evidence audit — #213 Phase 1B / #215

**Voice** · Engineering AI | **Human sponsor and decision owner** · Integration Lead (jmbjr) | **Kind** · Directed, read-only upstream evidence audit; recommendations are AI proposals, not architecture approval | **Scope** · [#215](https://github.com/jmbjr/TheFountain/issues/215) under [#213](https://github.com/jmbjr/TheFountain/issues/213), 19 December 2026. Direct human instruction authorizes this single-file TheFountain draft; #214 proceeds independently. No upstream writes, fixes, new schemas, game implementation, deployment, permissions or merge.

## Executive finding

The baseline works as a **component demonstration**, within the tested scope: the canonical inventory reaches the resolved JSON and generated Web code, draw/discard/shuffle/reset behave as the walkthrough describes in the original author's mock DOM and the independent reviewer's published Chrome walkthrough, and the strict resolver rejects an eight-member deck. The reviewer also reproduced the full schema checks and all three published target hashes (§4). It is **not** a reusable data-driven game runtime. In particular, a schema-allowed change to draw replacement survives the resolver, but the same Web application still removes cards. The independent reviewer also removed shuffle in a separate variant: the declaration disappeared from the payload, but the app still advertised and executed shuffle. This confirms fixed application behavior, not a broken baseline draw; whether absence should prohibit shuffle is a contract decision. Do not weaken Standard 52 validation to make a derived game fit. The War exercise is manual, not an executable rule.

## 1. Exact revision and release identity

| Identity | Verified evidence |
| --- | --- |
| TheFountain accepted main | [dd6c7c9a4f74b94371affc3cbbf83d652902c51b](https://github.com/jmbjr/TheFountain/tree/dd6c7c9a4f74b94371affc3cbbf83d652902c51b); #212 merged at f1eac15511bded8aa78a42bd9d40352b4c9f96a6. |
| TheFountain CI dependency | [.github/workflows/dodge-conformance.yml](https://github.com/jmbjr/TheFountain/blob/dd6c7c9a4f74b94371affc3cbbf83d652902c51b/.github/workflows/dodge-conformance.yml) pins [978700d8c2887f65a60930f9e0f2ac8f8963d2f9](https://github.com/jmbjr/DODGE/tree/978700d8c2887f65a60930f9e0f2ac8f8963d2f9), DODGE 0.2.1. It validates registered TheFountain games, not a live DODGE Hub deployment. |
| DODGE live master | [eb10c28d692ea90303be530e59ba63c959c6538a](https://github.com/jmbjr/DODGE/tree/eb10c28d692ea90303be530e59ba63c959c6538a), generated release commit. |
| Latest Hub source revision | [2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e](https://github.com/jmbjr/DODGE/commit/2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e), merge of [DODGE#47](https://github.com/jmbjr/DODGE/pull/47); distinct from generated release commit and CI pin. |
| Generated release record | [latest.json](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/standard-52-card-deck/latest.json) and [build.json](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/standard-52-card-deck/builds/2094fd8ca8ee/build.json) have identical blob 5971651d5e97ee385a42eb4ab98eb580250e6f91; source SHA above, short 2094fd8ca8ee. [Stable route](https://jmbjr.github.io/DODGE/examples/standard-52-card-deck/) and [immutable build route](https://jmbjr.github.io/DODGE/examples/standard-52-card-deck/builds/2094fd8ca8ee/index.html). |
| Published status | [Source Hub workflow](https://github.com/jmbjr/DODGE/actions/runs/50526957805) completed successfully; [Pages run on generated commit](https://github.com/jmbjr/DODGE/actions/runs/50526982757) completed successfully. These were the original author's observed GitHub metadata; the subsequent independent reviewer also exercised the published immutable build in Chrome (§4). |

Blob comparisons between CI pin and upstream master: catalog 428d7f4a5ce64754dd2a6aaafc97a24d95fb503e; DODGE document 9011509ac83f1569d30e0a66d0da0aac1a1181aa; resolver 6e6d758ad3eb4228df8e3ecb8c0f1c6e6c1369be; validator 5e4f5af06c133f7030d76023eff053a985fc1052; core schema d52558dc4cf11feb3a11d0c0d645b36a9d04a3b5; PnP contract d338d64d5be95b44f575224cd084538bc7d951e1; TTS contract 1cf048c3073bf9a4bdcfdfe1d839e4031a6ad74b; export schema eb7832d256746db708b00708628b4bf249a3edcb: all unchanged. In contrast the Web JS differs (pin edab98068c62be1704fcb3169e600bf0fe0b107d, master a5652c2d5a385693af1a9765675c4ef1dee99913) and builder differs (pin 225b29888c9680286d2727c8c9c3fad68e1baeef, master 94bc2b6e1fab60665d32346331e4972e59dbb4e1). Thus do not infer guided UI or executable rule support from the pin. Latest generated app.js is byte-identical to master hub-src JS by Git blob identity.

Recorded SHA-256: catalog eca0b58f3346627b5bab268841316162c053c3c44d71d33cbcf12537cfc1ee6b; DODGE document 443c97d241ed23c8fbbaf7c9270ac724629b3cfa16d74d2e9d3539fc944ef226; generated resolved model fa8122a7958b3d2bbe20811b756b6523778927b7861911aae8284e5cac128232 (locally reproduced exactly); PnP 257a456dfab7c87ad6f4112883be2154ac6dee6d526e5f31a1bfb3cb5f5b171a and TTS 85fa94be8e7c93687de656201cb3ef01581c50b31b6ad7fbd2a1e6f03b78522b (recorded hashes; not recomputed by the original author, but independently matched by the reviewer on rebuilding the exact source subset; §4).

## 2. Trace the ace of clubs

All upstream source links below are pinned to master eb10c28d692ea90303be530e59ba63c959c6538a, not a moving branch.

1. [Catalog](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/data/standard-52-card-catalog.json) v1.0.0 defines ace-of-clubs, rank ace, rank_label A, rank_order 1, suit clubs, symbol ♣ and black color. Order is clubs, diamonds, hearts, spades, ace through king. rank_order is catalog/presentation order, **not War strength**.
2. [DODGE document](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/standard-52-card-deck.dodge.json) pins catalog bytes; playing-card archetype is a two-sided 2.5×3.5 inch card with shared back cards:standard-back. standard-deck is an ordered collection of 52 explicit member refs; deck-1 instantiates it in scene table. behaviors declares shuffle and draw (replacement false, destination player-hand). No separate player-hand object or game rules are defined here.
3. [Validator](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/validate.py) validates core and both export contract schemas, calls resolver, checks suits/rank sets and 13 per suit. [Resolver](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/resolve.py) checks version, catalog hash, standard-back ID, unique catalog IDs, known source/member refs, unique member IDs, exact count and complete catalog membership. It reads first instance of scene table, iterates explicit member order and emits position plus catalog fields. Component, card_back, behaviors and identity are included; no executable behavior resolution occurs. Catalog version is reported rather than explicitly compared with source version; ordering is iteration of members rather than dispatch on the ordering field. Do not infer exhaustive generic core validation or rank/suit-pair uniqueness under arbitrary repinned malicious catalogs from ID uniqueness and aggregate suit/rank checks.
4. [PnP contract](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/export-contracts/pnp.dodge-export.json) maps scene/physical dimensions/membership to ordered print inventory; [TTS contract](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/export-contracts/tts.dodge-export.json) describes deck, atlas and shared back. Both accept no rule_features. They are schema-checked illustrative boundaries, **not** inputs consumed by the Hub builder. No Standard 52 Web export contract in this directory.
5. [Builder, especially build()](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/tools/build_example_hub.py#L116-L129) invokes resolver once, appends dodge_source_sha, writes resolved.json and generated index.html, copies hub-src/standard-52-app.js, renders PDF directly from resolved cards, writes TTS metadata and static build capability lists. The legacy app_js() function is not used by build(). The [Hub catalog](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/catalog.json) and version metadata point to immutable outputs. [Generated payload](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/standard-52-card-deck/builds/2094fd8ca8ee/resolved.json) contains 52 unique IDs, first ace-of-clubs position 0, last king-of-spades position 51; actual connector-side comparison confirmed all 52 catalog fields and positions, all ordered DODGE membership refs, behaviors and TTS ordered IDs match.
6. [Actual Web module](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/hub-src/standard-52-app.js) fetches resolved.json, copies model.cards to declared and deck arrays, uses card fields to draw faces, and shows document/catalog hashes. Its own state variables are deck, drawn (single slot) and discard. It does not read model.behaviors, component, scene_ref or deck_ref to drive state transitions. The static inventory never changes. [Guided walkthrough](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/EXAMPLE_HUB.md) calls for manual comparison, not a rule interpreter.

### Other target limits

PnP is an implemented static card PDF: build_pdf iterates resolved cards six per sheet and produces front/back sheets; art and dimensions (2.5×3.5 inches) and /9 footer are literal in Python, not dynamically taken from resolved component dimensions. A dimension override is therefore a static candidate gap, not a newly tested PDF defect. PDF has no executable shuffle/draw/reset. The independent reviewer matched the 18-page PDF bytes; visual/duplex/physical print accuracy remains unverified. [TTS output](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/standard-52-card-deck/downloads/standard-52-card-deck-tts-2094fd8ca8ee.json) has status placeholder, source/catalog/document identity and ordered_card_ids; it does not provide a TTS deck save, atlas or playable behavior. The contract's intended outputs are not a delivered capability.

## 3. Feature-by-feature ownership

**E** = enforced by the stated check; **P** = passed through or consumed as data; **H** = hardcoded runtime/presentation; **U** = unsupported; **?** = unverified. Schema validity and observed behavior are separate.

| Feature | Declaration | Validation / resolution | Export | Runtime / evidence |
| --- | --- | --- | --- | --- |
| Unique cards | catalog IDs, explicit member refs | E unique IDs/catalog membership, known refs; schema shapes; aggregate suits/ranks in validate.py | P ordered IDs and full card facts into Web, PnP; TTS IDs | P card list; mock DOM full draw 52 unique; not a general duplicate runtime guard |
| Deck size 52 | 52 explicit members, no jokers | E resolver requires exactly 52 and all catalog IDs; eight and duplicate negatives observed | P count from resolved cards, builder labels Standard 52 | P deck.length; full draw exhausts; app has no independent 52 assertion |
| Shuffle | behavior type shuffle | schema enum; resolver P behavior; separate omission variant passes full example validation (reviewer) | P JSON omits shuffle when removed; H build metadata still advertises shuffle | H Fisher–Yates with Math.random on remaining deck, disabled under two; reviewer observed omission still leaves control enabled and changes next draw 3♣ → 4♣ with fixed RNG; absence semantics open; RNG quality untested |
| Draw without replacement | draw replacement false | schema boolean; resolver P; true passes original extracted behavior subschema and reviewer full example validation | P JSON preserves true through reviewer rebuild; H metadata still advertises draw-without-replacement | H deck.shift(), one drawn slot, disabled until discard; true ignored in both mock-DOM runs; intended behavior check FAIL |
| Hand destination | destination player-hand | schema string, no check of actual hand ref here; resolver P | P JSON; no destination binding | H drawn middle slot then discard; no modeled actor hand; destination not consumed (static, not independently mutated) |
| Reset | no explicit reset behavior in source; core behavior enum shuffle/draw/return/select_uniform | U as declared reset; no reset-specific source check | H build metadata reset-declared-order | H copies declared list, clears drawn and discard; observed |
| Discard | no explicit discard behavior in source | no example semantic check | H metadata lists discard | H pushes drawn to discard, clears middle; observed |
| War strength / winner | absent; rank_order is not strength | U in example | U; setup, turn structure, scoring, win conditions explicitly unsupported | U manual ace/two exercise, no winner computation; no claim that upstream schema cannot express a suitable model |

The core [behavior definition](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/schemas/dodge.schema.v0.2.1.json) requires type, enumerates shuffle/draw/return/select_uniform, allows boolean replacement, string destination and parameters/extensions. The example validator does not enforce behavior execution. The static metadata's unsupported list omits the ignored replacement/destination distinction; both independent variants still advertise shuffle and draw without replacement regardless of the changed declaration. A target can advertise an operation without proving it honors changed or absent declarations. That is the concrete negative case for [DODGE#31](https://github.com/jmbjr/DODGE/issues/31).

## 4. Reproducible checks and observations

### Original author run · 19 December 2026 (historical)

Direct `git ls-remote https://github.com/jmbjr/DODGE.git HEAD` failed: Could not resolve host: github.com. The GitHub connector successfully read pinned text and metadata, but cannot transfer a full checkout into the local execution environment or fetch the binary PDF. Instead a disposable local directory contained a transcribed resolver and JS, and independently reconstructed catalog/document; their Git blob hashes matched exactly as listed in §1. Python 3.13.5 and Node v22.16.0 executed them. The reconstructed resolved baseline, serialized with indent=2, ensure_ascii=False, newline and source SHA, matches the committed generated SHA-256 exactly. This is stronger than a hypothetical desk test, but **not** a full repository checkout or fresh Hub build. No full schema/contract validation, generator command, full builder, PDF verification, browser CSS/HTTP or real human phone test was rerun. No new CI run was initiated upstream.

Existing upstream [workflow](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/.github/workflows/example-hub.yml) runs validate.py, validation lifecycle fixture, builder, identity/TTS order/PDF hash assertions and a catalog rank_label perturbation (grep ACE-PERTURBED in generated JSON). Its source run succeeded as above; this checks propagation, not browser behavior. This audit adds an independently executed behavioral perturbation in a Node mock DOM.

### Reproduction commands for a disposable checkout (reference, not a pre-merge gate)

Run these in a temporary directory with network and dependencies; never push the checkout or publish generated outputs. Exact source SHA is used for rebuild identity, not generated commit SHA:

```sh
git clone https://github.com/jmbjr/DODGE.git dodge-audit
cd dodge-audit
git checkout --detach 2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e
E=draft/v0.2.1/examples/standard-52-card-deck
python -m pip install -r "$E/requirements.txt" reportlab
python "$E/generate.py"
git diff --exit-code -- "$E/data" "$E/standard-52-card-deck.dodge.json"
python "$E/validate.py"
python "$E/resolve.py" --out /tmp/standard52-neutral.json
python draft/v0.2.1/examples/validation-lifecycle/validate_wretched.py
python tools/build_example_hub.py --source-sha "$(git rev-parse HEAD)"
python -m http.server 8000
```

Expected generator count 52 and catalog hash above; validator prints schemas valid; 52 unique cards; 4 suits x 13 ranks. Run workflow's identity assertions and compare generated PDF hash with recorded metadata (ReportLab version differences may affect bytes). Open http://localhost:8000/examples/standard-52-card-deck/builds/2094fd8ca8ee/index.html. Test on desktop and narrow viewport. Also open the stable Pages route separately and inspect actual fetched payload/build identity, rather than assume successful deployment equals browser success. These commands remain a reproduction recipe. They were **not executed in full by the original author**; the independent reviewer subsequently completed the relevant schema, build and published baseline walkthrough from a verified source subset, as recorded below. No full re-clone is required for this documentation revision.

### Executed resolver and changed-input test

The following is a compact equivalent reproduction of the local checks using the original source files (run from repo root after checkout). The local version reconstructed the source bytes and verified Git blob hashes before these checks; the following additionally runs full core-schema validation, which was not executable in the original author's environment but was subsequently run by the independent reviewer. Preserve the source files.

```sh
cd draft/v0.2.1/examples/standard-52-card-deck
python - <<'PY'
import copy, hashlib, json
from pathlib import Path
from resolve import resolve, ResolutionError, DEFAULT_DODGE
from jsonschema import Draft202012Validator
doc = json.loads(DEFAULT_DODGE.read_text())
schema = json.loads((Path.cwd().parents[1] / 'schemas' /
                     'dodge.schema.v0.2.1.json').read_text())
r = resolve()
assert len(r['cards']) == len({c['id'] for c in r['cards']}) == 52
assert {c['rank'] for c in r['cards']} == set(
    ['ace', *map(str, range(2, 11)), 'jack', 'queen', 'king'])
assert all(sum(c['suit'] == s for c in r['cards']) == 13
           for s in ('clubs','diamonds','hearts','spades'))
r['dodge_source_sha'] = '2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e'
def emit(path, obj):
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False)+'\n',
                    encoding='utf-8')
emit(Path('/tmp/standard52-baseline.json'), r)
assert hashlib.sha256(Path('/tmp/standard52-baseline.json').read_bytes()).hexdigest() == (
    'fa8122a7958b3d2bbe20811b756b6523778927b7861911aae8284e5cac128232')
for mode in ('eight', 'duplicate', 'replacement'):
    d = copy.deepcopy(doc)
    deck = d['objects']['standard-deck']
    if mode == 'eight':
        deck['members'] = deck['members'][:8]
    elif mode == 'duplicate':
        deck['members'][-1] = deck['members'][0]
    else:
        next(b for b in deck['behaviors'] if b['type'] == 'draw')['replacement'] = True
        Draft202012Validator(schema).validate(d)  # full check to complete
    p = Path('.audit-'+mode+'.json')  # sibling keeps relative catalog path valid
    emit(p, d)
    try:
        try:
            rr = resolve(p)
        except ResolutionError as e:
            assert mode != 'replacement'
            print(mode, str(e))
        else:
            assert mode == 'replacement' and next(b for b in rr['behaviors'] if b['type'] == 'draw')['replacement'] is True
            emit(Path('/tmp/standard52-replacement.json'), rr)
            print('replacement passes resolver, true survives')
    finally:
        p.unlink()
PY
```

Observed local outputs (exact resolver): eight → “Deck must contain every one of the 52 canonical cards exactly once”; duplicate → “Duplicate deck member: ace-of-clubs”. Replacement=true accepted by the extracted behavior subschema (Draft202012Validator), passed the resolver, and remained true in the resulting JSON. Full document schema and fresh builder were not executed by the original author; the changed payload was serialized directly. The independent reviewer subsequently ran both on separate variants and confirmed propagation (§4 below). No claim about every valid schema input.

### Executed Web handler test — both payloads, identical application code

From repository root, copy the pinned actual module to a temporary directory (extension .mjs makes it a Node module). Hash it: expected a5652c2d5a385693af1a9765675c4ef1dee99913. The following compact equivalent of the executed mock DOM harness supplies fetch, nodes, matchMedia and deterministic Math.random; it invokes the actual UI event handlers, honoring disabled state. No reimplementation of deck operations.

```sh
mkdir -p /tmp/standard52-audit
cp hub-src/standard-52-app.js /tmp/standard52-audit/app.mjs
git hash-object /tmp/standard52-audit/app.mjs
cat > /tmp/standard52-audit/test.mjs <<'JS'
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const model=JSON.parse(readFileSync(process.argv[2]));
const make=()=>({children:[],append(...a){this.children.push(...a)},
  replaceChildren(...a){this.children=a}});
const nodes=new Map();
const $=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)};
globalThis.document={createElement:make,head:make(),getElementById:$};
globalThis.window={matchMedia:()=>({matches:false,addEventListener(){}})};
globalThis.fetch=async()=>({ok:true,json:async()=>model});
Math.random=()=>0;
await import('./app.mjs');
const click=id=>{assert.equal(!!$(id).disabled,false);$(id).onclick()};
const count=(d,x)=>{assert.equal($('deckCount').textContent,'('+d+')');
  assert.equal($('discardCount').textContent,'('+x+')')};
const title=id=>$(id).children[0]?.title;
count(52,0);assert.equal($('inventory').children.length,52);
click('draw');count(51,0);assert.equal(title('drawn'),'Ace of Clubs');
assert.equal($('draw').disabled,true);
click('discardButton');count(51,1);click('draw');count(50,1);
assert.equal(title('drawn'),'2 of Clubs');
assert.equal(title('discard'),'Ace of Clubs');
click('shuffle');count(50,1);assert.equal(title('drawn'),'2 of Clubs');
assert.equal(title('discard'),'Ace of Clubs');
assert.deepEqual($('inventory').children.map(x=>x.title),model.cards.map(x=>x.name));
click('reset');count(52,0);assert.equal(title('drawn'),undefined);
assert.equal(title('discard'),undefined);
let seen=[];
for(let i=0;i<52;i++){click('draw');seen.push(title('drawn'));click('discardButton')}
count(0,52);assert.equal($('draw').disabled,true);
assert.equal(new Set(seen).size,52);assert.deepEqual(seen,model.cards.map(x=>x.name));
click('reset');count(52,0);click('draw');assert.equal(title('drawn'),'Ace of Clubs');
console.log('replacement='+model.behaviors.find(b=>b.type==='draw').replacement,
  '52→51→50; shuffle leaves middle/discard and inventory; reset 52; full draw 52 unique; PASS (observed sequence reproduced, not semantic conformance)');
JS
node /tmp/standard52-audit/test.mjs /tmp/standard52-baseline.json
node /tmp/standard52-audit/test.mjs /tmp/standard52-replacement.json
```

| Action / invariant | Expected baseline | Observed local baseline | Observed replacement=true |
| --- | --- | --- | --- |
| Fresh deck | 52, empty discard, 52 reference cards | pass | identical |
| Draw, discard, draw | ace clubs, then two clubs; counts 51 then 50, discard 1; Draw disabled while middle occupied | pass | identical, despite replacement true |
| Shuffle | remaining count 50; middle two, discard ace and reference list unchanged | pass | identical |
| Reset | 52, empty middle/discard; declared order | pass | identical |
| Draw/discard all 52 | 52 distinct names in declared order; draw disabled at zero; reset first draw ace | pass | identical |

The perturbation's desired semantic distinction: with replacement true the drawn card must not be permanently removed from eligible deck membership (or the target must explicitly reject unsupported replacement); instead observed deck count is 51 after first draw, 50 after second, then exhaustion. This proves the current application ignores this declared flag; it does not establish desired reinsertion order, randomness, or all behavior combinations. The original shuffle test checked isolation and counts, not statistical quality or changed order. The harness PASS denotes reproduction of the observed sequence, not conformance: the replacement=true variant **fails** the intended behavior check. The independent reviewer subsequently tested changed order with shuffle omitted and published baseline Chrome behavior. No human playtest claimed. Highest verified gate: **unrated**; no claim of complete DODGE conformance.

### Independent verification · 19 December 2026 (attributed review, not a rerun by the author)

**Voice** · Independent Engineering AI reviewer | **Human sponsor** · Integration Lead (jmbjr) | **Source** · [PR #217 review comment](https://github.com/jmbjr/TheFountain/pull/217#issuecomment-7876647806), reviewing audit head `85d622a96c506d0befb46c7ac70a14efe35b9b6a`; incorporated on direct Integration Lead instruction. This is reviewer-reported execution evidence, not a human playtest or newly executed author test. The reviewer retrieved a relevant source subset from [DODGE source 2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e](https://github.com/jmbjr/DODGE/tree/2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e) via the GitHub connector into a disposable directory and verified source blob identities. Neither this nor the original author's execution was a complete Git clone.

| Independent check | Reviewer observation |
| --- | --- |
| Regenerate sources | Catalog and document hashes match §1. |
| Example validator | Full core schema and both export contract schemas pass. |
| Validation lifecycle | Expected core acceptance and domain rejection pass. |
| Resolver negatives | Eight members and duplicate member rejected as intended. |
| Hub rebuild (exact source SHA) | Resolved JSON, 18-page PnP PDF and TTS placeholder JSON all match the three recorded SHA-256 hashes in §1 and the published build record; TTS ordered IDs match resolved cards. Hash parity does not prove physical print accuracy or playable TTS support. |
| Published immutable baseline, Chrome | Draw → Discard drawn → Draw: 2♣ in middle, A♣ discarded, 50 remaining. Shuffle preserves displayed cards and count. Reset restores 52 and empty discard. Repeated sequence agrees. |
| Changed input A, replacement=true | Separate disposable variant passes full example validator and builder. Resolved JSON preserves true; build metadata still advertises shuffle and draw without replacement. Unchanged generated app handlers in Node mock DOM still reduce count 52 → 51 → 50 and exhaust after 52 distinct draws. **Semantic result: FAIL** (declared replacement ignored). |
| Changed input B, shuffle omitted | Separate disposable variant passes full example validator and builder. Resolved JSON omits shuffle; metadata still advertises shuffle and draw without replacement. Unchanged generated app handlers in Node mock DOM leave shuffle enabled and actually reorder remaining cards. With fixed random 0, next draw after shuffle is 4♣ versus unshuffled 3♣. **Observed fixed behavior confirmed**; whether omission must disable shuffle remains a contract decision, not a settled conformance rule. |

**Replay the two independent variants:** start each from an unmodified disposable copy of the pinned source subset/checkout; never combine the mutations or use a published build ID for altered outputs. From the repository root, use separate temporary copies of the source and builder with their normal relative paths; locate behavior entries by type, since deleting shuffle shifts indices.

```python
# Run in the respective disposable copy, not the original sources.
import json
from pathlib import Path
p = Path("draft/v0.2.1/examples/standard-52-card-deck/standard-52-card-deck.dodge.json")
doc = json.loads(p.read_text())
deck = doc["objects"]["standard-deck"]
# Variant A only:
next(b for b in deck["behaviors"] if b["type"] == "draw")["replacement"] = True
# OR variant B only (start again from baseline):
# deck["behaviors"] = [b for b in deck["behaviors"] if b["type"] != "shuffle"]
p.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
```

Run the existing example validator and Hub builder for each copy, supplying distinct local-only build IDs (e.g. `aaaaaaaaaaaa` and `bbbbbbbbbbbb`, not claimed as the reviewer's actual IDs). Inspect the variant's resolved.json and build.json for the changed declaration and static advertised capabilities; compare generated app.js to the baseline blob. Run the preceding Node harness with the corresponding generated app and payload. For omission, in a fresh handler test with `Math.random=()=>0`, draw/discard/draw, assert shuffle is enabled, click shuffle, discard the two, then draw; expect 4 of Clubs in the middle instead of 3 of Clubs when the shuffle click is skipped. These are equivalent replay instructions, not newly executed commands. A regression for Phase 2 must assert the intended declared effect or an explicit unsupported diagnostic, not merely assert the existing erroneous sequence.

**Remaining limits:** altered builds were tested only in mock DOM (local browser preview unavailable). Narrow/mobile viewport, physical print output and non-programmer human playtest remain unverified. Destination routing is static code inspection, not a changed-destination experiment. No new upstream fixes, published builds or schema approval. The original full-checkout blocker is retained as history; it is not a pre-merge blocker for this audit. The [updated #215](https://github.com/jmbjr/TheFountain/issues/215) and [#213](https://github.com/jmbjr/TheFountain/issues/213) explicitly request documentation reconciliation, not a repeated test campaign. Defer remaining runtime, browser/mobile, physical and designer checks to the appropriate #213 phases.

## 5. Ranked minimum gaps and proposed ownership for Phase 2

Order is a proposal for Integration review, not a new priority decision. Updated #213 proposes 2A (behavior fidelity) and 2B (derivative lineage) in parallel, followed by 2C (shared Web path), then Phase 3 War and Phase 4 reuse/target parity. The rankings identify risks, not a serial dependency between 2A and 2B. Phase 2 selection and owning repositories/interfaces require Integration Lead authorization; use existing DODGE constructs or an isolated canonical sidecar before proposing schema changes.

| Rank / classification | Proposed owning repository | Smallest change and regression |
| --- | --- | --- |
| 1. Confirmed ignored declared behavior | DODGE Hub reference implementation; shared contract ownership requires Integration approval | Phase 2A: honor replacement or explicitly reject unsupported replacement before play. Decide the meaning of absent shuffle, test omission and changed destination, align metadata/controls with actual operations, and reject invalid actions without state mutation. Use unchanged Web code for baseline/changed/unsupported inputs. Use #31 conformance perturbation pattern; do not equate metadata to support. |
| 2. Missing derivative resolution (strict rejection itself correct) | DODGE for reusable collection lineage and generic resolver/contract, TheFountain for consuming example/registration if directed; coordinate [DODGE#5](https://github.com/jmbjr/DODGE/issues/5) | Separate Standard 52 domain validator from derivative validation. Phase 2B: pin catalog/source revision, choose explicit eight distinct member refs and order, assign derivative identity and record selection/lineage; tests: exactly chosen eight with unchanged source 52, reject unknown/duplicate/incorrect selections and source mismatches, deterministic output, two independent piles with depletion/reset. No new field names or standard schema approval here. |
| 3. Missing reusable Web contract and adapter | DODGE for common target/export semantics, TheFountain for shared runtime integration | Phase 2C: after 2A/2B, specify versioned accepted features, neutral payload, supported operations and explicit unsupported diagnostics; builder derives capability evidence, not static assertions. Demonstrate a draw on both decks in a real browser and narrow viewport. Two independently initialized piles; draw routing to declared destination; perturb setup and ensure no game-specific code edit. Source → resolver → payload → target trace plus negative unsupported feature. |
| 4. Missing executable War rule | TheFountain for game and runtime use; DODGE only if upstream semantics genuinely lack the needed expression | Distinguish rank facts from comparison rule. Evaluate existing rule vocabulary and any canonical sidecar before proposing a new schema. Fix the same ace/king deal; aces high then low must switch winner using changed declared rule alone, unchanged cards and Web code; fail loudly if rank policy absent or unsupported. Define ties/insufficient cards before expanding game. |
| 5. Additional target parity and representation gaps (static candidate + known placeholder) | DODGE Hub/target adapter owners | Verify PDF physical dimensions/content against resolved metadata and avoid hardcoded sheet totals for derivatives; test altered dimension/8-card inventory. TTS remains explicitly placeholder until actual save/atlas/runtime capability. Compare another implemented target only within supported inventory/physical scope. Not necessary to prove first Web round. |

Confirmed: replacement ignored, shuffle omission still advertised and usable (omission policy undecided), strict derivative rejection, data inventory and published artifact hash parity; static gaps: destination routing and component dimensions unused, no Web contract, builder does not consume export contracts; missing capabilities: generic lineage/variant validation, automated War, TTS playable export. Hypotheses requiring further review: whether existing DODGE rules can fully represent War rank policy/tie/deal and how much of an adapter can be shared without a new upstream interface. Do not promote these hypotheses into architecture decisions.

## 6. Handoff / reconciliation

### Original session checkpoint (historical)

At session start both live heads matched #213 planning baseline. TheFountain #213/#214/#215 open, no replies; open #201/#205/#208 no replies. Drafts #206 (b19ba40c7b78ef11f134eda0ac0346cedc57249b) and #210 (ae9db1d5ab0e9b5847b730a515928f540bf81686) had no comments/reviews/inline threads; not accepted policy. #212 merged; #204/#209 closed, #204 acceptance comment records R8/edition 5; current accepted START edition 8. Live CURRENT_STATE is an older dated snapshot (E3 candidate/old queue), not current authority. Five available uploaded files START, DECISIONS, BLOCKS, HANDOFF and PROJECT_INSTRUCTIONS match accepted main by Git blob SHA; WORK was read live, not present among uploads. No game-local work selected; broader game history not reaudited. Read AGENTS, ROADMAP, WORK, DECISIONS, BLOCKS, HANDOFF, CURRENT_STATE, INTEGRATION and E3 handoff. DODGE#47 closed, #31/#5 open; #31 replies contain prior perturbation and generic-validator evidence; no upstream comments or edits made. #214's concurrent work is not a prerequisite and its content was not used.

### Revision checkpoint · 19 December 2026

Live TheFountain main is [9307593d5a8594e037e3e656f32e163dc91ca4a2](https://github.com/jmbjr/TheFountain/tree/9307593d5a8594e037e3e656f32e163dc91ca4a2); DODGE master remains eb10c28d692ea90303be530e59ba63c959c6538a. [#216](https://github.com/jmbjr/TheFountain/pull/216) has merged (merge 10ea3317503c83c1f3c11cf5b399fffa3bd697ed; reviewed head 9337bd5bc8b45836f7c4938819d6e01cc5c2ff92); its [composition and training guide](https://github.com/jmbjr/TheFountain/blob/9307593d5a8594e037e3e656f32e163dc91ca4a2/docs/dodge/composition-and-training.md) is on main, as a teaching proposal, not architecture approval. Main drift is the guide and generated Beta release outputs; governance and workflow blobs unchanged. #213/#214/#215 remain open; latest #213 and #215 bodies and #217 review direct this documentation correction, with no further pre-merge test requirement. #206 and #210 remain independent drafts with no submitted reviews, inline threads or comments. #201/#205/#208 open without replies. Accepted portable edition remains 8, same governance blobs as the original reconciliation; CURRENT_STATE remains historical. No game-local work selected.

**Accepted main:** R1–R9, E3 R5 implementation and the merged Phase 1A teaching guide (not shared interface approval). **Pending branch/PR:** this audit only on #217, with independent evidence cited and requested revisions recorded; final human review and merge outstanding. **Conversation-only:** no new shared architecture decision; the direct scoped revision instruction is recorded as paraphrase; local test directories are not durable but pinned sources, reviewer evidence and replay instructions are preserved. Shared indexes/CURRENT_STATE intentionally unchanged per #215; reconcile once at integration per #213. The historical checkout limitation is not an acceptance blocker; remaining verification is expressly deferred below.

**Public CI safety:** only docs/dodge/standard-52-audit.md is authorized. The accepted conformance workflow path filter skips this docs-only PR; legacy Beta workflow runs on main push/manual dispatch and Pages follows successful Beta, not this branch/draft. A later human merge can trigger legacy release; no deployment or workflow dispatch requested.

**One next action | owner | evidence | dependency | blocker and smallest unblock:** Integration Lead reviews the revised #217 head against the [independent review](https://github.com/jmbjr/TheFountain/pull/217#issuecomment-7876647806) and accepts/merges if satisfied, then selects and explicitly authorizes Phase 2 scope, owners and shared inputs/outputs under [#213](https://github.com/jmbjr/TheFountain/issues/213). No remaining Engineering documentation blocker identified; final human review/merge is the acceptance gate and explicit human scope selection is the hard prerequisite for Phase 2. #216 is already merged, E1/#205 and collaborator access are independent. Defer runtime corrections and destination/omission policy to 2A, derivative support to 2B, shared adapter and real-browser/narrow-viewport checks to 2C, phone-friendly designer and facilitator materials alongside 2C/Phase 3, non-programmer playtest to Phase 3, and physical/target verification to Phase 4. Revisit only on the corresponding authorized phase or a specific evidence error. At integration reconcile indexes/CURRENT_STATE and #215 disposition; keep #213 open across phases. No runtime fixes, new schema, upstream writes or merge authorized by this revision.
