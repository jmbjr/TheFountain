# Phase 4A — isolate two decisions on one pinned study

**31 December 2026** · The [roadmap](../../ROADMAP.md) records delivered rule isolation and the independent hold on #213. The [War trial](phase-3b-handoff.md) was retired without a learner verdict. The #223 deferral and candidate status below are historical.

**Voice:** Engineering AI. **Human owner / authority:** Integration Lead, direct scoped instruction 22 December 2026 (America/Los_Angeles), [#227](https://github.com/jmbjr/TheFountain/issues/227) and [#213](https://github.com/jmbjr/TheFountain/issues/213). Candidate only on `engineering/i227-rule-isolation`; no architecture or design acceptance. #223 physical-phone and unaided learner checks remain deferred under merged #229; see [War handoff](phase-3b-handoff.md).

## Source authority and reconciliation

TheFountain accepted baseline `7f2698c6949600e382533b99888d6882404b1366` includes merged #229 (8c17e58). DODGE master `07924bf61c7f1f642ba2996d27c5f80b7ff8c03a` remains the released study. #206 and #210 are independent open drafts without submitted reviews, threads or conversation comments at reconciliation; #205 remains a production/access gate. #213/#223/#227 open without replies; #228 independent, not authorized here. Five available portable source blobs match main; WORK upload absent, live WORK read. Broader queue/replies not exhaustively verified. No new shared decision.

- [DODGE specification](https://github.com/jmbjr/DODGE/blob/07924bf61c7f1f642ba2996d27c5f80b7ff8c03a/draft/v0.2.1/DODGE_SPEC.md), [implementation guide](https://github.com/jmbjr/DODGE/blob/07924bf61c7f1f642ba2996d27c5f80b7ff8c03a/draft/v0.2.1/IMPLEMENTATION_GUIDE.md), [schema](https://github.com/jmbjr/DODGE/blob/07924bf61c7f1f642ba2996d27c5f80b7ff8c03a/draft/v0.2.1/schemas/dodge.schema.v0.2.1.json): preserve external authoritative facts, order and provenance; target projections do not author new facts. Separate conformance pin `978700d8c2887f65a60930f9e0f2ac8f8963d2f9` remains untouched.
- [Released selection](https://github.com/jmbjr/DODGE/blob/07924bf61c7f1f642ba2996d27c5f80b7ff8c03a/draft/v0.2.1/examples/eight-card-study/selection.json) exactly matches Web lineage; [parent document](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/standard-52-card-deck.dodge.json) at `eb10c28d692ea90303be530e59ba63c959c6538a` names its authoritative cards source. [Parent catalog](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/data/standard-52-card-catalog.json) has all eight corresponding IDs/ranks/suits/rank_order at the original positions; verified by comparing fetched JSON with ordered parent members and Web records.
- Build source `12467268fc5df137ab0299947694835ca776d370`; released [Web and manifest](https://github.com/jmbjr/DODGE/tree/07924bf61c7f1f642ba2996d27c5f80b7ff8c03a/examples/eight-card-study/builds/12467268fc5d). War's existing Web blob `a15fdd3bec933bfcee8dcde94b4b1957cb9cfafc` equals the release blob. Raw SHA-256 `8c0a97fb947520b586a030a5b5bc9a4602b38125baea9768425734964c441231` verified locally. The derived payload is not the canonical catalog. No second copy of any release or catalog added.

Ordered source references use prefix `cards:` and parent positions 0, 1, 11, 12, 26, 27, 37, 38: ace-of-clubs, 2-of-clubs, queen-of-clubs, king-of-clubs, ace-of-hearts, 2-of-hearts, queen-of-hearts, king-of-hearts. A♣ has catalog rank ace and rank_order 1 regardless of War policy.

## Executable evidence

Run from repository root with Node 22:

```sh
node --test tests/i227-rule-isolation-runtime.test.mjs tests/war-runtime.test.mjs
```

Locally executed on Node v22.16.0 using seven files reconstructed from fetched text and checked against GitHub blob IDs at code revision `143afd45dc5b7d17d5db841360e6b52d0581534c` (not a full repository checkout; direct GitHub DNS unavailable in local shell). **10 test groups passed, 0 failed, 0 skipped**: four new groups and six unchanged War regression groups. Exact execution inputs:

| Path | Git blob |
| --- | --- |
| game/war/source/web.json | a15fdd3bec933bfcee8dcde94b4b1957cb9cfafc |
| game/war/source/build.json | a864d4fdec5b9c8f36fd9d95483db0a4baed33b5 |
| game/war/round.mjs | 621095a2d8f48211f2f5197ab81219384d20c56a |
| game/war/scenarios/scenario-01/scenario.json | 534eb01c6a8c2bf0a5ced990fef65c2c0ef7e5a4 |
| tests/war-runtime.test.mjs | ff832eb2a266806e4f9f7f41dc4ea51b061679e0 |
| tests/fixtures/i227-match.mjs | 23d67ff40d045623def1fc4efa46c2e2eb31f2f5 |
| tests/i227-rule-isolation-runtime.test.mjs | 9228dbbb7ad42a97557da7209d101fddd1750285 |

| War policy | War winner (A♣ vs K♣) | Match attribute | A♣/K♣ | A♣/A♥ |
| --- | --- | --- | --- | --- |
| ace-high | A (14 vs 13) | rank | No | Yes |
| ace-high | A (14 vs 13) | suit | Yes | No |
| ace-low | B (1 vs 13) | rank | No | Yes |
| ace-low | B (1 vs 13) | suit | Yes | No |

These are observed outputs, not just expected values. The test uses the same raw buffer for both evaluators. War receives the canonical owned A♣ and K♣ scenario and only its ranking_policy changes. Matching receives only source_refs and match_attribute; compares catalog strings rank or suit, never rank_order or comparisonRank. The A♣/A♥ pair is used only for matching in this matrix; existing regression tests separately verify War's undefined tie diagnostic.

| #227 acceptance | Evidence / verdict at code revision |
| --- | --- |
| Same eight-card bytes, lineage | PASS; digest, order, original positions, identity and provenance asserted; upstream source comparison above. |
| Existing playRound with high/low | PASS; complete card facts, comparison ranks and winner; existing six regression groups pass. No War implementation, UI or scenario changed. |
| Independent test-only match | PASS; fixture imports only node:crypto, no War dependency. No game registration or new public runtime API. |
| Both pairs and attributes | PASS; four rows above, actual references; no tie winner claimed. |
| Both directions, order, mutation and negative control | PASS; all four combinations in war-first and match-first order within one process, replay war-first; deep equality of complete matching traces across policies and complete War traces across attributes, complete traces across orders, bytes and caller inputs unchanged. A disposable wrapper deliberately uses rank even when suit is declared; same exercise rejects at the declared attribute outcome assertion in both orders. Normal evaluator passes afterward. |
| Invalid inputs | PASS; matching rejects altered bytes (deck-digest), unknown-reference, duplicate-reference, missing/unsupported match-attribute (including rank_order), malformed reference count (card-references); no matched field on invalid results. Valid rank no-match returns ok:true/matched:false. War rejects changed bytes, unsupported policy and unknown/duplicate references; unchanged tests also reject missing policy, ties, ownership and insufficient cards. |
| Handoff and CURRENT_STATE | Candidate records evidence and remaining gaps; human review pending. |

## Decisions and limitations

Deliberately use a small fixture with its own release digest check and no dependency on War's validator. Existing resolveRound checks the raw payload digest, envelope, policy and owned reveals; exact digest pins the whole artifact. Upstream study validation and demo behavior guards are not a generic game contract. Rejected extracting a shared validator or rule engine now: the evidence concerns one pinned input, not arbitrary decks or independent playable games. The duplicate digest constant is a test pin (checked against manifest), not another fact catalog. The match fixture is not a DODGE document or schema extension. No full-game tie procedure, draw, turns, state, scoring, UI, game choice or conformance promotion (War remains scaffold/G0). No upstream write or second playable game, physical print or human authoring verdict.

Existing package test glob includes the new runtime test automatically; no package/CI change. Existing conformance PR path filter includes tests/** and runs npm test. Existing War-browser path filter does not include this test-only change; no new browser check expected. Beta runs on main pushes/manual dispatch, Pages after Beta; neither is requested here. Full repository npm test/conformance and browser checks not run locally; review actual automatic PR checks if available, do not count prior browser or schema evidence as fresh. #223 remains deferred, #213 and #227 open. #228 may proceed independently on separate authority.

**One next action | owner | evidence | dependency | unblock:** Integration Lead reviews exact draft head, confirms unchanged executable blobs, and verifies the full existing conformance run (or runs the command above and full suite on a trusted checkout if required). Successful exact-head evidence and human review are prerequisites to accepting this increment, not to independent #228 or designer work. Engineering addresses specific failures only when directed. No merge, deployment or issue closure. A future Design Lead exercise and actual second playable game remain separate decisions.
