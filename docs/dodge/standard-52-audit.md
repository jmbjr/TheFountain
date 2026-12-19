# Standard 52 evidence audit — #213 Phase 1B / #215

**Voice** · Engineering AI | **Human sponsor and decision owner** · Integration Lead (jmbjr) | **Kind** · Directed, read-only upstream evidence audit; recommendations are AI proposals, not architecture approval | **Scope** · [#215](https://github.com/jmbjr/TheFountain/issues/215) under [#213](https://github.com/jmbjr/TheFountain/issues/213), 19 December 2026. Direct human instruction authorizes this single-file TheFountain draft; #214 proceeds independently. No upstream writes, fixes, new schemas, game implementation, deployment, permissions or merge.

## Executive finding

The baseline works as a **component demonstration**, within the tested scope: the canonical inventory reaches the resolved JSON and generated Web code, draw/discard/shuffle/reset behave as the walkthrough describes in a mock DOM, and the strict resolver rejects an eight-member deck. It is **not** a reusable data-driven game runtime. In particular, a schema-allowed change to draw replacement survives the resolver, but the same Web application still removes cards. This is a confirmed semantic-consumption gap, not a broken baseline draw. Do not weaken Standard 52 validation to make a derived game fit. The War exercise is manual, not an executable rule.

## 1. Exact revision and release identity

| Identity | Verified evidence |
| --- | --- |
| TheFountain accepted main | [dd6c7c9a4f74b94371affc3cbbf83d652902c51b](https://github.com/jmbjr/TheFountain/tree/dd6c7c9a4f74b94371affc3cbbf83d652902c51b); #212 merged at f1eac15511bded8aa78a42bd9d40352b4c9f96a6. |
| TheFountain CI dependency | [.github/workflows/dodge-conformance.yml](https://github.com/jmbjr/TheFountain/blob/dd6c7c9a4f74b94371affc3cbbf83d652902c51b/.github/workflows/dodge-conformance.yml) pins [978700d8c2887f65a60930f9e0f2ac8f8963d2f9](https://github.com/jmbjr/DODGE/tree/978700d8c2887f65a60930f9e0f2ac8f8963d2f9), DODGE 0.2.1. It validates registered TheFountain games, not a live DODGE Hub deployment. |
| DODGE live master | [eb10c28d692ea90303be530e59ba63c959c6538a](https://github.com/jmbjr/DODGE/tree/eb10c28d692ea90303be530e59ba63c959c6538a), generated release commit. |
| Latest Hub source revision | [2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e](https://github.com/jmbjr/DODGE/commit/2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e), merge of [DODGE#47](https://github.com/jmbjr/DODGE/pull/47); distinct from generated release commit and CI pin. |
| Generated release record | [latest.json](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/standard-52-card-deck/latest.json) and [build.json](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/standard-52-card-deck/builds/2094fd8ca8ee/build.json) have identical blob 5971651d5e97ee385a42eb4ab98eb580250e6f91; source SHA above, short 2094fd8ca8ee. [Stable route](https://jmbjr.github.io/DODGE/examples/standard-52-card-deck/) and [immutable build route](https://jmbjr.github.io/DODGE/examples/standard-52-card-deck/builds/2094fd8ca8ee/index.html). |
| Published status | [Source Hub workflow](https://github.com/jmbjr/DODGE/actions/runs/50526957805) completed successfully; [Pages run on generated commit](https://github.com/jmbjr/DODGE/actions/runs/50526982757) completed successfully. These are observed GitHub metadata, not an independent HTTP fetch or visual inspection of Pages in this session. |

Blob comparisons between CI pin and upstream master: catalog 428d7f4a5ce64754dd2a6aaafc97a24d95fb503e; DODGE document 9011509ac83f1569d30e0a66d0da0aac1a1181aa; resolver 6e6d758ad3eb4228df8e3ecb8c0f1c6e6c1369be; validator 5e4f5af06c133f7030d76023eff053a985fc1052; core schema d52558dc4cf11feb3a11d0c0d645b36a9d04a3b5; PnP contract d338d64d5be95b44f575224cd084538bc7d951e1; TTS contract 1cf048c3073bf9a4bdcfdfe1d839e4031a6ad74b; export schema eb7832d256746db708b00708628b4bf249a3edcb: all unchanged. In contrast the Web JS differs (pin edab98068c62be1704fcb3169e600bf0fe0b107d, master a5652c2d5a385693af1a9765675c4ef1dee99913) and builder differs (pin 225b29888c9680286d2727c8c9c3fad68e1baeef, master 94bc2b6e1fab60665d32346331e4972e59dbb4e1). Thus do not infer guided UI or executable rule support from the pin. Latest generated app.js is byte-identical to master hub-src JS by Git blob identity.

Recorded SHA-256: catalog eca0b58f3346627b5bab268841316162c053c3c44d71d33cbcf12537cfc1ee6b; DODGE document 443c97d241ed23c8fbbaf7c9270ac724629b3cfa16d74d2e9d3539fc944ef226; generated resolved model fa8122a7958b3d2bbe20811b756b6523778927b7861911aae8284e5cac128232 (locally reproduced exactly); PnP 257a456dfab7c87ad6f4112883be2154ac6dee6d526e5f31a1bfb3cb5f5b171a and TTS 85fa94be8e7c93687de656201cb3ef01581c50b31b6ad7fbd2a1e6f03b78522b (recorded hashes, not independently recomputed here).

## 2. Trace the ace of clubs

All upstream source links below are pinned to master eb10c28d692ea90303be530e59ba63c959c6538a, not a moving branch.

1. [Catalog](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/data/standard-52-card-catalog.json) v1.0.0 defines ace-of-clubs, rank ace, rank_label A, rank_order 1, suit clubs, symbol ♣ and black color. Order is clubs, diamonds, hearts, spades, ace through king. rank_order is catalog/presentation order, **not War strength**.
2. [DODGE document](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/standard-52-card-deck.dodge.json) pins catalog bytes; playing-card archetype is a two-sided 2.5×3.5 inch card with shared back cards:standard-back. standard-deck is an ordered collection of 52 explicit member refs; deck-1 instantiates it in scene table. behaviors declares shuffle and draw (replacement false, destination player-hand). No separate player-hand object or game rules are defined here.
3. [Validator](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/validate.py) validates core and both export contract schemas, calls resolver, checks suits/rank sets and 13 per suit. [Resolver](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/resolve.py) checks version, catalog hash, standard-back ID, unique catalog IDs, known source/member refs, unique member IDs, exact count and complete catalog membership. It reads first instance of scene table, iterates explicit member order and emits position plus catalog fields. Component, card_back, behaviors and identity are included; no executable behavior resolution occurs. Catalog version is reported rather than explicitly compared with source version; ordering is iteration of members rather than dispatch on the ordering field. Do not infer exhaustive generic core validation or rank/suit-pair uniqueness under arbitrary repinned malicious catalogs from ID uniqueness and aggregate suit/rank checks.
4. [PnP contract](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/export-contracts/pnp.dodge-export.json) maps scene/physical dimensions/membership to ordered print inventory; [TTS contract](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/export-contracts/tts.dodge-export.json) describes deck, atlas and shared back. Both accept no rule_features. They are schema-checked illustrative boundaries, **not** inputs consumed by the Hub builder. No Standard 52 Web export contract in this directory.
5. [Builder, especially build()](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/tools/build_example_hub.py#L116-L129) invokes resolver once, appends dodge_source_sha, writes resolved.json and generated index.html, copies hub-src/standard-52-app.js, renders PDF directly from resolved cards, writes TTS metadata and static build capability lists. The legacy app_js() function is not used by build(). The [Hub catalog](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/catalog.json) and version metadata point to immutable outputs. [Generated payload](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/standard-52-card-deck/builds/2094fd8ca8ee/resolved.json) contains 52 unique IDs, first ace-of-clubs position 0, last king-of-spades position 51; actual connector-side comparison confirmed all 52 catalog fields and positions, all ordered DODGE membership refs, behaviors and TTS ordered IDs match.
6. [Actual Web module](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/hub-src/standard-52-app.js) fetches resolved.json, copies model.cards to declared and deck arrays, uses card fields to draw faces, and shows document/catalog hashes. Its own state variables are deck, drawn (single slot) and discard. It does not read model.behaviors, component, scene_ref or deck_ref to drive state transitions. The static inventory never changes. [Guided walkthrough](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/EXAMPLE_HUB.md) calls for manual comparison, not a rule interpreter.

### Other target limits

PnP is an implemented static card PDF: build_pdf iterates resolved cards six per sheet and produces front/back sheets; art and dimensions (2.5×3.5 inches) and /9 footer are literal in Python, not dynamically taken from resolved component dimensions. A dimension override is therefore a static candidate gap, not a newly tested PDF defect. PDF has no executable shuffle/draw/reset. Visual/duplex/physical accuracy not checked this session. [TTS output](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/examples/standard-52-card-deck/downloads/standard-52-card-deck-tts-2094fd8ca8ee.json) has status placeholder, source/catalog/document identity and ordered_card_ids; it does not provide a TTS deck save, atlas or playable behavior. The contract's intended outputs are not a delivered capability.

## 3. Feature-by-feature ownership

**E** = enforced by the stated check; **P** = passed through or consumed as data; **H** = hardcoded runtime/presentation; **U** = unsupported; **?** = unverified. Schema validity and observed behavior are separate.

| Feature | Declaration | Validation / resolution | Export | Runtime / evidence |
| --- | --- | --- | --- | --- |
| Unique cards | catalog IDs, explicit member refs | E unique IDs/catalog membership, known refs; schema shapes; aggregate suits/ranks in validate.py | P ordered IDs and full card facts into Web, PnP; TTS IDs | P card list; mock DOM full draw 52 unique; not a general duplicate runtime guard |
| Deck size 52 | 52 explicit members, no jokers | E resolver requires exactly 52 and all catalog IDs; eight and duplicate negatives observed | P count from resolved cards, builder labels Standard 52 | P deck.length; full draw exhausts; app has no independent 52 assertion |
| Shuffle | behavior type shuffle | schema enum; resolver P behavior | P JSON, static metadata says shuffle; no target contract interpretation | H Fisher–Yates with Math.random on remaining deck, disabled under two; guided state preserved; RNG quality not tested |
| Draw without replacement | draw replacement false | schema boolean; resolver P; true perturbation passes extracted behavior schema and resolver | P JSON; metadata hardcodes draw-without-replacement | H deck.shift(), one drawn slot, disabled until discard; true ignored, proven |
| Hand destination | destination player-hand | schema string, no check of actual hand ref here; resolver P | P JSON; no destination binding | H drawn middle slot then discard; no modeled actor hand; destination not consumed (static, not independently mutated) |
| Reset | no explicit reset behavior in source; core behavior enum shuffle/draw/return/select_uniform | U as declared reset; no reset-specific source check | H build metadata reset-declared-order | H copies declared list, clears drawn and discard; observed |
| Discard | no explicit discard behavior in source | no example semantic check | H metadata lists discard | H pushes drawn to discard, clears middle; observed |
| War strength / winner | absent; rank_order is not strength | U in example | U; setup, turn structure, scoring, win conditions explicitly unsupported | U manual ace/two exercise, no winner computation; no claim that upstream schema cannot express a suitable model |

The core [behavior definition](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/schemas/dodge.schema.v0.2.1.json) requires type, enumerates shuffle/draw/return/select_uniform, allows boolean replacement, string destination and parameters/extensions. The example validator does not enforce behavior execution. The static metadata's unsupported list omits the ignored replacement/destination distinction; a target can advertise draw without proving it honors a changed declaration. That is the concrete negative case for [DODGE#31](https://github.com/jmbjr/DODGE/issues/31).

## 4. Reproducible checks and observations

### Environment and limits

Direct `git ls-remote https://github.com/jmbjr/DODGE.git HEAD` failed: Could not resolve host: github.com. The GitHub connector successfully read pinned text and metadata, but cannot transfer a full checkout into the local execution environment or fetch the binary PDF. Instead a disposable local directory contained a transcribed resolver and JS, and independently reconstructed catalog/document; their Git blob hashes matched exactly as listed in §1. Python 3.13.5 and Node v22.16.0 executed them. The reconstructed resolved baseline, serialized with indent=2, ensure_ascii=False, newline and source SHA, matches the committed generated SHA-256 exactly. This is stronger than a hypothetical desk test, but **not** a full repository checkout or fresh Hub build. No full schema/contract validation, generator command, full builder, PDF verification, browser CSS/HTTP or real human phone test was rerun. No new CI run was initiated upstream.

Existing upstream [workflow](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/.github/workflows/example-hub.yml) runs validate.py, validation lifecycle fixture, builder, identity/TTS order/PDF hash assertions and a catalog rank_label perturbation (grep ACE-PERTURBED in generated JSON). Its source run succeeded as above; this checks propagation, not browser behavior. This audit adds an independently executed behavioral perturbation in a Node mock DOM.

### Repeat from a disposable real checkout (remaining full checks)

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

Expected generator count 52 and catalog hash above; validator prints schemas valid; 52 unique cards; 4 suits x 13 ranks. Run workflow's identity assertions and compare generated PDF hash with recorded metadata (ReportLab version differences may affect bytes). Open http://localhost:8000/examples/standard-52-card-deck/builds/2094fd8ca8ee/index.html. Test on desktop and narrow viewport. Also open the stable Pages route separately and inspect actual fetched payload/build identity, rather than assume successful deployment equals browser success. These commands are a reproducible next test, **not claimed executed in full**.

### Executed resolver and changed-input test

The following is a compact equivalent reproduction of the local checks using the original source files (run from repo root after checkout). The local version reconstructed the source bytes and verified Git blob hashes before these checks; the following additionally runs full core-schema validation, which was not executable here. Preserve the source files.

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
        deck['behaviors'][1]['replacement'] = True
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
            assert mode == 'replacement' and rr['behaviors'][1]['replacement'] is True
            emit(Path('/tmp/standard52-replacement.json'), rr)
            print('replacement passes resolver, true survives')
    finally:
        p.unlink()
PY
```

Observed local outputs (exact resolver): eight → “Deck must contain every one of the 52 canonical cards exactly once”; duplicate → “Duplicate deck member: ace-of-clubs”. Replacement=true accepted by the extracted behavior subschema (Draft202012Validator), passed the resolver, and remained true in the resulting JSON. Full document schema run still pending; no claim about every valid schema input. The changed payload was serialized directly using the same JSON encoding as builder, not through a fresh builder run. Static build() shows no behavior filtering, so a real build is expected to preserve it.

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
console.log('replacement='+model.behaviors[1].replacement,
  '52→51→50; shuffle leaves middle/discard and inventory; reset 52; full draw 52 unique; PASS');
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

The perturbation's desired semantic distinction: with replacement true the drawn card must not be permanently removed from eligible deck membership (or the target must explicitly reject unsupported replacement); instead observed deck count is 51 after first draw, 50 after second, then exhaustion. This proves the current application ignores this declared flag; it does not establish desired reinsertion order, randomness, or all behavior combinations. Shuffle test checks isolation and counts, not statistical quality or changed order in the actual UI; no real browser layout or load-error check here. No human playtest claimed. Highest verified gate: **unrated**; no claim of complete DODGE conformance.

## 5. Ranked minimum gaps and proposed ownership for Phase 2

Order is a proposal for Integration review, not a new priority decision. No hard dependency on #214 delivery to perform this audit; Phase 2 selection is gated by joint review per #213.

| Rank / classification | Proposed owning repository | Smallest change and regression |
| --- | --- | --- |
| 1. Confirmed ignored declared behavior | DODGE Hub reference implementation; shared contract ownership requires Integration approval | Surface unsupported behavior or consume declared replacement/destination and shuffle capability through a tested operation adapter. Reject unknown/unsupported declarations before play; toggle replacement, change destination or remove shuffle and check visible behavior/diagnostic with identical Web code. Use #31 conformance perturbation pattern; do not equate metadata to support. |
| 2. Missing derivative resolution (strict rejection itself correct) | DODGE for reusable collection lineage and generic resolver/contract, TheFountain for consuming example/registration if directed; coordinate [DODGE#5](https://github.com/jmbjr/DODGE/issues/5) | Separate Standard 52 domain validator from derivative validation. Pin catalog/source revision, choose explicit eight distinct member refs and order, assign derivative identity and record selection/lineage; tests: exactly chosen eight with unchanged source 52, reject unknown/duplicate refs, deterministic output. No new field names or standard schema approval here. |
| 3. Missing reusable Web contract and adapter | DODGE for common target/export semantics, TheFountain for shared runtime integration | Specify versioned accepted features, neutral payload, supported operations and explicit unsupported diagnostics; builder derives capability evidence, not static assertions. Two independently initialized piles; draw routing to declared destination; perturb setup and ensure no game-specific code edit. Source → resolver → payload → target trace plus negative unsupported feature. |
| 4. Missing executable War rule | TheFountain for game and runtime use; DODGE only if upstream semantics genuinely lack the needed expression | Distinguish rank facts from comparison rule. Evaluate existing rule vocabulary and any canonical sidecar before proposing a new schema. Fix the same ace/king deal; aces high then low must switch winner using changed declared rule alone, unchanged cards and Web code; fail loudly if rank policy absent or unsupported. Define ties/insufficient cards before expanding game. |
| 5. Additional target parity and representation gaps (static candidate + known placeholder) | DODGE Hub/target adapter owners | Verify PDF physical dimensions/content against resolved metadata and avoid hardcoded sheet totals for derivatives; test altered dimension/8-card inventory. TTS remains explicitly placeholder until actual save/atlas/runtime capability. Compare another implemented target only within supported inventory/physical scope. Not necessary to prove first Web round. |

Confirmed: replacement ignored, strict derivative rejection, data inventory parity; static gaps: destination/behavior dispatch and component dimensions unused, no Web contract, builder does not consume export contracts; missing capabilities: generic lineage/variant validation, automated War, TTS playable export. Hypotheses requiring further review: whether existing DODGE rules can fully represent War rank policy/tie/deal and how much of an adapter can be shared without a new upstream interface. Do not promote these hypotheses into architecture decisions.

## 6. Handoff / reconciliation

At session start both live heads matched #213 planning baseline. TheFountain #213/#214/#215 open, no replies; open #201/#205/#208 no replies. Drafts #206 (b19ba40c7b78ef11f134eda0ac0346cedc57249b) and #210 (ae9db1d5ab0e9b5847b730a515928f540bf81686) had no comments/reviews/inline threads; not accepted policy. #212 merged; #204/#209 closed, #204 acceptance comment records R8/edition 5; current accepted START edition 8. Live CURRENT_STATE is an older dated snapshot (E3 candidate/old queue), not current authority. Five available uploaded files START, DECISIONS, BLOCKS, HANDOFF and PROJECT_INSTRUCTIONS match accepted main by Git blob SHA; WORK was read live, not present among uploads. No game-local work selected; broader game history not reaudited. Read AGENTS, ROADMAP, WORK, DECISIONS, BLOCKS, HANDOFF, CURRENT_STATE, INTEGRATION and E3 handoff. DODGE#47 closed, #31/#5 open; #31 replies contain prior perturbation and generic-validator evidence; no upstream comments or edits made. #214's concurrent work is not a prerequisite and its content was not used.

**Accepted main:** R1–R9 and E3 R5 implementation; no new composition policy accepted. **Pending branch/PR:** this document only; separate #214 guide independently drafted; shared indexes/CURRENT_STATE intentionally unchanged under issue-specific scope to avoid parallel edits. **Conversation-only:** no new shared architectural decision; the direct scope instruction is captured here as paraphrase; local test environment is not durable but equivalent replay commands and exact source hashes are preserved above. A full checkout/build/browser check remains unverified, not silently waived.

**Public CI safety:** only docs/dodge/standard-52-audit.md is authorized. The accepted conformance workflow path filter skips this docs-only PR; legacy Beta workflow runs on main push/manual dispatch and Pages follows successful Beta, not this branch/draft. A later human merge can trigger legacy release; no deployment or workflow dispatch requested.

**One next action | owner | evidence | dependency | blocker and smallest unblock:** Engineering AI with Integration Lead authorization completes the remaining full-checkout/schema/build/browser reproduction in §4 on a network-enabled disposable checkout, records results in this same draft before the joint #214/#215 review. Exact blocker: this execution environment cannot resolve github.com for git checkout; GitHub connector read and local exact-byte resolver/JS tests did succeed. A network-enabled checkout with requirements and browser is the smallest unblock. Phase 2 is a hard human review/selection gate, not authorized by this audit. #214 is independent; no E1 activation, Wretched conversion or other prerequisite. Integration Lead alone selects owning repos/interfaces and merges. Keep #213 open and do not close #215 based on partial evidence.
