# DODGE composition and training — from a deck to a game

**Voice:** Engineering AI · **Human sponsor / decision owner:** Integration Lead · **Kind:** directed documentation proposal (not accepted architecture) · **Scope:** [#214](https://github.com/jmbjr/TheFountain/issues/214), Phase 1A of [#213](https://github.com/jmbjr/TheFountain/issues/213), 19 December 2026.

## Start with cards, not code

You already know how to reuse a deck: the same ace can play War, Solitaire or a counting game. A card's identity, the rules of the game and the position of that card during play are different things. DODGE helps describe those distinctions so a designer can change a rule without having to rebuild the cards or teach each display a different game.

**Try this with physical cards first.** The exercises below are proposed paper tests, not reports of a running War implementation. Keep the answers until after the learner predicts the result. Use public standard playing cards only.

### 1. Meet one card

Find the ace of clubs. Its catalog identity is `ace-of-clubs`; the reference catalog records rank ace, suit clubs, black color, label A and rank order 1. Its front/back and physical form can be described using a shared playing-card archetype. The catalog's order is not a universal rule saying which card wins.

**Predict:** If you print that ace in large type, is it a new gameplay card? **Check:** No: the appearance changed, not the card fact. A different physical or runtime occurrence of the same card needs its own occurrence identity in the appropriate scope.

### 2. Define a deck

Put one of each rank and suit on a table, 52 cards, no jokers. The definition says what belongs in a complete Standard 52 deck and its initial order (clubs, diamonds, hearts, spades; ace through king within each suit). This is a recipe, not the pile that happens to be on your table during play.

The upstream example actually declares `standard-deck` as a collection of references such as `cards:ace-of-clubs`, with ordering `declared`, neutral shuffle and draw behaviors, and a scene instance `deck-1`. The referenced catalog is versioned and hash-pinned. [Read the actual declaration][deck] and [catalog][catalog].

**Predict:** Remove a king from the recipe: is it still a complete Standard 52 definition? **Check:** No. Keep the original 52-card invariant strict; a smaller deck needs a different definition and appropriate validation, not a weakened standard.

### 3. Use that recipe twice

Take two complete decks (or use two paper lists). Label the occurrences A and B. Both refer to the same definition; they are not the same mutable pile. For a repeatable paper demonstration, place ace of clubs first in A, king of clubs first in B; treat these as recorded possible shuffle outcomes, not a prescribed random algorithm or seed. The other 51 cards in each pile remain present exactly once.

**Predict:** If A is shuffled again, will B's order or the catalog change? **Check:** Neither. A and B may coincidentally get equal orders, but neither shares mutable state with the other. A's ace and B's ace refer to the same canonical card fact yet are distinct occurrences (e.g., A/ace-of-clubs and B/ace-of-clubs, illustrative labels). The example declares one scene instance; multiple independently mutable instances and shuffle replay are proposed acceptance tests, not capabilities verified here.

### 4. Draw a card into a hand

Reset to the recorded orders in step 3. Draw the first card from A into a hand associated with A's player, without replacement. The upstream deck declares draw with `replacement: false` and destination `player-hand`; a fully implemented game still needs a resolved destination, legal action, ownership and state transition.

**Predict:** Where is the ace now, how many remain in A, and how many in B? **Check:** Ace in hand, A has 51, B has 52. Drawing again from A cannot draw that same occurrence while it is in hand. The conservation check is 51 + 1 = 52 for A (not 53); B is untouched. At exhaustion reject further draws without mutating state unless an explicit rule authorizes another operation. For reset, reconstruct the initial state from its defined setup; do not mutate the catalog. This is the intended behavior, not a claim about the actual browser application's hand semantics.

Try the upstream [guided Standard 52 page](https://jmbjr.github.io/DODGE/examples/standard-52-card-deck/) when available, using [DODGE PR #47][walkthrough] as the walkthrough source. Its exercise starts in original order: Draw → Discard drawn → Draw reveals ace of clubs and two of clubs in the two displayed piles. Ask which wins; the exercise is manual, not executable War. #47 reports draw/discard/shuffle/reset checks and print output, but the live deployed revision and consumption of declarations are intentionally left to #215. A mutable URL is not build provenance.

### 5. Select eight cards without destroying the original

Select ace, 2, queen and king of clubs and of hearts. Use a new deck identity (paper label `eight-card-study`), not `standard-deck`. Reuse the canonical card references. Preserve declared selection order: A♣, 2♣, Q♣, K♣, A♥, 2♥, Q♥, K♥. Treat this as a derivative definition, not a shuffle or removal from a live 52-card pile.

**Predict:** If you reconstruct this selection tomorrow, how many cards does it contain, and how many are in the original definition? **Check:** Eight in the derivative, 52 in the original. Every selected identity still points to its original fact; there is no ninth card or joker. Validate exactly eight distinct permitted references for this exercise. Do not use a print contract's exclusions to pretend the gameplay deck has eight members; export configuration cannot change semantic membership (spec §13.2).

### 6. Give those cards a game

Define a bounded War teaching round: two players each reveal one card, compare rank using the game's declared rank rule, announce the winner and stop. No full War tie procedure, dealing schedule, captured-pile recycling or victory campaign is implied. For this non-tied fixture only, use the same revealed cards in both trials.

| Fixed reveal | Declared rule (illustrative) | Predicted result |
| --- | --- | --- |
| A♣ for player A; K♣ for player B | Ace high (above king) | A wins |
| A♣ for player A; K♣ for player B | Ace low (below 2) | B wins |

**Predict** the winner before changing the rule. The cards, their catalog ranks/order, selection, initial reveal and Web implementation stay unchanged; only the authoritative War rank rule changes. The game rule supplies a comparison order (e.g., ace high means 14, ace low means 1 in this exercise); the runtime compares using resolved rule input. The Web adapter displays the result, not its own ranking table. A tie is outside this bounded test and should be explicitly unsupported until the designer supplies a rule. A full game requires its own setup, procedures, end conditions and tests.

Reuse the same eight-card definition in a second paper game: reveal a card and award one point for red, zero for black. A♣ and K♣ both score zero; A♥ scores one. **Predict:** Does changing War's ace rule change this game's score? **Check:** No. The second game references the same deck but owns its own scoring and state. This is an illustrative future reuse test, not a selection of the actual second game in #213.

## Choose the kind of reuse

The terms in this table are **proposed design vocabulary**, not six implemented commands or six new schema fields. A reference is a link, an instance is a use of a definition, composition combines parts, and derivation is an explicitly changed definition. For every operation record the scope of identity, source revision, change and expected behavior.

| Operation / when to choose it | What survives | What changes / observable consequence |
| --- | --- | --- |
| Reference: use a card fact without taking ownership | Source identity, pinned revision, rank/suit and source authority | Local reference only; no new physical card or mutable state merely by referencing |
| Instantiate: use one definition in a particular scene/session | Definition ID/revision, membership and declared behavior | Distinct scoped occurrence IDs and independent runtime state; draw from A leaves B alone |
| Compose: put referenced pieces and rules together | Source identities, ordered references, provenance and compatible required semantics | New composite identity, membership/setup/bindings; e.g. deck plus player hands and War rules; validate cross-part references and required behavior |
| Decompose: inspect or extract constituent definitions | Member identities, source links, order and multiplicity | A view/list changes nothing; extracting a reusable subset creates a new definition with lineage. Does not split a live pile or discard required context; unresolved dependencies must be reported |
| Derive with an override: intentionally vary a definition or rule | Base identity/revision as provenance, unchanged facts and inherited compatible requirements | Distinct derivative identity; explicit changes and precedence, e.g. eight members or ace-high to ace-low rule. Record what is replaced and validate the new scope; never mutate the base |
| Independent copy: deliberately own and maintain a new source | Origin attribution and revision at time of copying, if known | New local authority/identity and revision history, no automatic propagation of upstream fixes; explicitly remap references, revalidate, and accept maintenance cost |

Prefer a reference over duplicated facts; instantiate when only state differs. Compose when adding other pieces, derive when a semantic change must be explicit. Decompose for understanding or selective reuse. Copy only when the owner actually needs independent evolution (for example, an intentionally nonstandard card catalog); copying an entire deck, resolver and renderer just to select eight cards creates unnecessary drift.

### Reconstruct the derivative

A designer should be able to hand another person this recipe and get the same result without the original conversation. This is a **paper record, not JSON, a schema extension, a file format or a supported inheritance API**:

- Base: upstream Standard 52 collection `standard-deck`, DODGE draft 0.2.1 at commit `eb10c28d692ea90303be530e59ba63c959c6538a`; catalog `cards` v1.0.0, SHA-256 `eca0b58f3346627b5bab268841316162c053c3c44d71d33cbcf12537cfc1ee6b`.
- Derived identity: eight-card-study (proposed local definition). Ordered selection: ace-of-clubs, 2-of-clubs, queen-of-clubs, king-of-clubs, ace-of-hearts, 2-of-hearts, queen-of-hearts, king-of-hearts.
- Keep: card facts, common archetype and physical component metadata, shared-back identity and intended neutral shuffle/draw-without-replacement behavior. Resolve destination separately in each game's setup; do not assume the upstream single scene's destination is a complete hand implementation.
- Replace: collection membership and standard completeness requirement **for the new definition only**. Record the owner's reason (smaller teaching fixture), validate source hash, distinct membership, exact count, order, bindings and behavior support. Keep the original catalog and Standard 52 validator intact.
- War rule variants: two separately identified rule revisions/configurations tied to the same derivative revision. Record the base rule and the one changed ranking decision. Keep the selection and reveal fixture fixed. If the chosen mechanism cannot express this cleanly, preserve it in a declared game-local sidecar until the gap is exercised.
- Rebuild from the pinned inputs and explicit selection, compare ordered resolved references and provenance with a previous result, reject missing/duplicate/unknown selections or source hash mismatch. Preserve the resulting revision and build identity for replay. A base update is a deliberate migration with diff and tests, not an unnoticed floating reference.

Whether a tool can automate this recipe, import objects across documents, merge overrides or safely resolve nested dependencies is an open engineering question; use existing schema constructs only where the selected spec supports them. A flattened materialized definition with provenance may be sufficient. Do not infer semantic inheritance from target-content inheritance.

## Five different responsibilities

| Layer | Owns | Example |
| --- | --- | --- |
| Canonical component facts | Stable source identities, ranks, suits, labels, physical facts in their authoritative source/neutral archetype | A♣ remains ace of clubs; catalog rank_order is 1 |
| Reusable neutral mechanics | Declared collections and operations, with runtime algorithms consuming resolved inputs | Shuffle a selected pile; move one occurrence without replacement |
| Game rules / scenario | Rank interpretation, legal actions, setup, players, scoring, outcomes | War compares ranks; the second game counts red cards |
| Runtime state | Scoped instances, order, ownership/location, mutable counters and evidence | A's hand has one card; B's pile still has 52 |
| Target presentation | Layout, artwork, accessibility, input adaptation, packaging and declared target support | Web buttons and winner text; print layout; TTS identifiers |

The resolver brings authoritative source facts and neutral declarations together; the runtime implements operations using the validated resolved model. Do not make a generic runtime into a War-specific source of truth. Target contracts can select and present content but cannot rewrite neutral game rules. A print sheet can represent the same eight cards without executing War; equivalence claims must be limited to the features each target supports.

## What exists and what needs a decision

**Documented support at the pinned upstream revision:** DODGE 0.2.1 spec §5 (identity and references), §7 (rules graph), §9 (scenario scope), §12 (authority and assumptions), §13 (ordered recursive inventory with provenance), §13.1–13.3 (target manifests and presentation-only configuration), §14 (target boundary), §15 (validation lifecycle). The [actual Standard 52 example][example] declares an entity catalog, a shared card archetype, one ordered collection and scene, shuffle/draw behaviors and physical component semantics. Its README describes validation/resolution and illustrative PnP/TTS contracts. This is source inspection/documented support, not fresh execution evidence or proof of reusable Web semantics.

**Accepted TheFountain direction:** [BLOCKS.md](../project/BLOCKS.md) teaches bounded experiments, local sidecars and suspected → exercised → candidate gaps; [ADDING_A_GAME.md](../ADDING_A_GAME.md) requires source authority, exact schema and gates, a neutral resolver, runtime and consuming targets, deterministic/negative/perturbation evidence. [DECISIONS.md](../project/DECISIONS.md) D02–D05 preserve one owner per executable fact, source history, limited claims and cross-game evidence. These rules already exist; this proposal does not add policy.

**Proposed:** independently mutable deck instances, explicit lineage for derivative membership and rule overrides, data-driven War comparison, reusable Web adapter, reuse in another game, and visible unsupported-feature diagnostics as acceptance evidence. No actual schema field names for composition, inheritance or overrides are proposed here. The five layers are teaching boundaries, not prescribed software modules.

**Open:** Can the selected version express instance-local draw destinations, distinct hand ownership, and ranking overrides with existing constructs? What can reuse existing collection/scene/procedure semantics and what needs an explicit adapter or sidecar? Does the Web payload preserve the needed behavior declarations and provenance? Which deterministic ordering/identity rules are appropriate when composing multiple sources? What should be checked in DODGE versus TheFountain? #215 must independently supply actual evidence; no implementation gap is asserted from this guide alone.

## Review a rule from source to play

Use this short review with a designer and engineer. Answer with a source locator and observed evidence rather than a green badge.

1. **Authority:** identify the owner, source revision, card identity, derivative and game rule; note exactly what is provisional. Is any value duplicated in runtime or Web?
2. **Validation:** use the exact schema, check core references, source hashes, cycles, quantities, IDs and all applicable semantic profiles. Reject invalid eight-card selections while the original strict 52-card validation stays intact. Preserve validation and resolution evidence.
3. **Resolution/export:** inspect the neutral model for selected order, rule, destination, scoped identities and provenance; verify the target contract supports required semantics and inspect what the target actually receives. An unsupported requirement must produce a clear failure/diagnostic, not an apparently successful playable build.
4. **Execution:** hold reveal/random terms fixed; record before/action/after, winner, consumed build and source revisions. Change only the authoritative rank rule, resolve and build again; the winner must change. Check independent instance state and rejected actions without mutation.
5. **Target:** confirm Web shows the runtime winner, not an independent interpretation. Check only comparable features on other targets (e.g. card identity/order on print); do not claim executable rules from static output.
6. **Gap:** isolate a suspected missing capability in a game-local, declared sidecar with owner, source, version, intended input/output, validation and migration/removal test. It records meaning; it does not execute by itself. Do not bury a fallback rule in the renderer or invent a private unvalidated DSL. Escalate shared semantics to Integration with one player example, success/failure/changed-input evidence and affected repos; upstream specification changes require the upstream process.

### Failing example (hypothetical, not an audit finding)

Suppose both game rule variants validate and resolve, but the app always ranks the ace above king because a Web comparison uses a fixed ranking. The display says A wins in both trials. Expected results are A then B. A schema pass, matching first result and pretty card display do not rescue this failure. Trace the changed rule into the resolved model, export and runtime to find the first boundary where it disappears or is ignored. If unsupported, stop with a clear diagnostic. If supported, the regression must fail until the shared comparison consumes the changed rule. Do not repair the example by changing the ace's catalog rank or introducing a second Web-specific rule. This is an acceptance test proposal, not a claim that the current Hub has that defect.

## Teaching sequence and Phase 1 review handoff

Suggested 15-minute paper session: identify card/recipe (3 min); instantiate, shuffle and draw (4 min); reconstruct eight-card selection (3 min); predict War and second-game outcomes (3 min); trace changed rule and name missing support (2 min). Ask the learner to explain in their own words what stays the same, what changes, who owns it and which step needs engineering. Record wrong predictions and revise the guide, not the underlying game facts. No human teaching session or executable test was conducted for this document.

**Reconciliation (19 December):** TheFountain main `dd6c7c9a4f74b94371affc3cbbf83d652902c51b`; DODGE master `eb10c28d692ea90303be530e59ba63c959c6538a`; both match #213. TheFountain's [conformance CI][ci] instead pins DODGE `978700d8c2887f65a60930f9e0f2ac8f8963d2f9` (same version string does not imply same revision). #47 is merged upstream (merge `2094fd8ca8ee6b1e5d1abdca518c9cf2f0b4523e`); published build revision not verified here. #212 merged; #173/#204/#209 closed. #213–215 open without replies at check; #206 and #210 open drafts without submitted reviews or inline threads. #201/#205/#208 remain independent. Five supplied portable files match accepted edition 8 by blob SHA; WORK.md upload absent, accepted live WORK.md read. CURRENT_STATE's dated E3 snapshot predates this track. No duplicate #214 branch/PR found before work. No game-local work selected.

**Compare together with [#215](https://github.com/jmbjr/TheFountain/issues/215):**

| Intended model here | Evidence to ask of audit / Integration decision |
| --- | --- |
| Reuse identities, distinguish recipe and independent occurrences | What source/member/instance identities survive resolution and export? Select the minimum lineage representation |
| Strict Standard 52 and separate eight-card definition | Where is 52 enforced? Can a separate fixture validate without changing the standard? Select owner and validation approach |
| Neutral shuffle/draw/hand behavior | Which declarations are enforced, passed through, hardcoded, unsupported or unverified? Choose the smallest runnable mechanic |
| Shared Web consumption and rule perturbation | Trace payload and runtime; decide adapter/contract or sidecar and observable failure test |
| Cross-game reuse and other output | Identify what target features can be compared, and which are genuinely missing or outside scope |

**Disposition and next action:** Integration Lead directly selected #214 in conversation on 19 December, authorizing this one public-safe file and draft PR; #215 proceeds independently. The selected teaching cards, paper outcomes and vocabulary are Engineering proposals, not human game decisions or new approved interfaces. Rejected for this phase: changing the strict validator, making Web its own rules engine, choosing inheritance/schema changes before evidence, or copying a whole codebase. Defer implementation and cross-game generalization until the joint Phase 1 review under #213. This document persists the scoped rationale, open questions and next test; shared indexes, CURRENT_STATE, DECISIONS and sibling document intentionally remain unchanged per issue. No upstream writes, production/access/release changes, deployment or merge.

**One next action / owner / dependency / unblock:** Integration Lead compares this guide's five review rows with the completed #215 audit and selects the smallest Phase 2 change, owning repo and shared interface. Hard prerequisite for Phase 2 is joint review and explicit Integration direction; #215 is not a prerequisite to this draft. If audit evidence is missing, complete the particular missing trace/test before accepting the relevant design claim. E1/#205 and Sammy's own game are independent of this task. This guide remains branch/PR-pending until human acceptance; #213 remains open. No additional platform decision is authorized or claimed.

## Pinned sources

- TheFountain accepted [BLOCKS](https://github.com/jmbjr/TheFountain/blob/dd6c7c9a4f74b94371affc3cbbf83d652902c51b/docs/project/BLOCKS.md), [ADDING_A_GAME](https://github.com/jmbjr/TheFountain/blob/dd6c7c9a4f74b94371affc3cbbf83d652902c51b/docs/ADDING_A_GAME.md) and [WORK](https://github.com/jmbjr/TheFountain/blob/dd6c7c9a4f74b94371affc3cbbf83d652902c51b/docs/project/WORK.md).
- Upstream [DODGE 0.2.1 specification](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/DODGE_SPEC.md) and [implementation guide](https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/IMPLEMENTATION_GUIDE.md).
- [Standard 52 example][example], [declaration][deck], [catalog][catalog], [#47 walkthrough][walkthrough]; related upstream [#31 conformance](https://github.com/jmbjr/DODGE/issues/31) and [#5 deck builder](https://github.com/jmbjr/DODGE/issues/5) are coordination references, not approvals.

[example]: https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/README.md
[deck]: https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/standard-52-card-deck.dodge.json
[catalog]: https://github.com/jmbjr/DODGE/blob/eb10c28d692ea90303be530e59ba63c959c6538a/draft/v0.2.1/examples/standard-52-card-deck/data/standard-52-card-catalog.json
[walkthrough]: https://github.com/jmbjr/DODGE/pull/47
[ci]: https://github.com/jmbjr/TheFountain/blob/dd6c7c9a4f74b94371affc3cbbf83d652902c51b/.github/workflows/dodge-conformance.yml
