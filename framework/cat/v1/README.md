# Custom Asset Tool · contract v1

This is the technical contract for #247. [R14](../../../docs/project/DECISIONS.md) records the decision merged in [#249](https://github.com/jmbjr/TheFountain/pull/249). For a first exercise, [try Windpost](../../../docs/onboarding/windpost.md). The Integration Lead approves shared architecture. A Design Lead decides what the asset should do.

## Try one change

The Windpost keeper and a signal bell use the same lantern pulse. After a signal, how soon can the player use it again? Edit the one interval definition. Compare the two versions at the end of turn three. The old pulse is ready and the new one is still waiting.

Use a clean Git checkout, Python 3.12 with `jsonschema>=4.23,<5` and Node 22. From the repository root run the following in a shell. Choose a **new** output directory. Omit `--out` to run in temporary storage.

```sh
python -m framework.cat.v1.proof --out cat-evidence
python -m unittest discover -s framework/cat/v1 -p 'test_*.py' -v
python -m unittest discover -s tests -p 'test_project_examples.py'
```

1. Read `report.txt`. The proof saves [a character](archive.json) to `first.json`, verifies its receipt, reopens it and adds [an item](item.json). Both reference the exact same ability and cooldown. Compare `shared.json` with `revised.json`.
2. Inspect `plans.json`. [Strip](strip.json) writes wait ticks. [Ring](ring.json) fills fixed slots. Both consume the same neutral input digest. [A new ring profile](limited.json) reduces capacity to two. The unsupported plan carries diagnostics and no artifact. Changing capacity cannot change the authored rule.
3. Read `impact.json`. Three turns become four. One cooldown, one ability and two consumers acquire successors. Four projections change and two stay blocked. Check the boundaries and rejection cases named in the report. `selection.json` still pins the original strip build, archive receipt and unreviewed status. A saved build does not grant acceptance.
4. Open `editor.svg` and `runtime.svg` as passive offline callout sheets. Read the separate ledger JSON files. Inspect `thread.json` with the query below. The reports deliberately reuse local mark and observation IDs in different scopes.

```python
from pathlib import Path
from framework.cat.v1.core import read
from framework.cat.v1.thread import walk

graph = read(Path("cat-evidence/thread.json"))
edges = graph["edges"]
uses = walk(edges, graph["fact"], reverse=True)
assert graph["projection"] in uses
for kind, count in (("plan", 6), ("projection", 4), ("verification", 4)):
    assert sum(key.startswith("cat/windpost/" + kind + "/") for key in uses) == count
for role, ids in graph["roles"].items():
    forward = walk(edges, ids["observation"])
    assert {graph["fact"], graph["intent"], ids["issue"], ids["binding"]} <= forward
    assert ids["report"] in uses
    assert ids["observation"] in walk(edges, ids["verdict"], reverse=True)
    print(role, ids["capability"], graph["fact"])
```

## Boundary decisions

Use ports at **behavior or trust boundaries**. A port states the input, result, rejection and ownership rules. An adapter implements those rules for a storage medium, feedback surface or destination encoding. Use typed references for reuse, independent constraints for specialization and declarative controls for inspection. A character can equip an item without becoming a subclass of an item editor.

| Responsibility | Authoritative fact and owner | Reference scope |
| --- | --- | --- |
| CAT Core | Framework owns identity, immutable history, graph integrity, discovery interface and storage semantics | [Core](core.py), generic records with injected domain policy |
| Type pack | Domain owner declares permissible kinds, properties, capabilities, cardinality and reference types | [Signal pack](domain.py), character learns or item grants an ability, ability references a cooldown |
| Semantic profiles | Game owner constrains admissible content. Each profile applies independently | A turn ruleset and a narrower game interval intersect. Empty intersection fails. Order is immaterial |
| Editor definition | Authoring team selects control identity and which validated property it edits | Versioned panel and compact inspector include the same field. No layout owns the interval |
| Resolution | Domain validator and resolver consume only validated canonical input | Exact closure, source digest and checked neutral records for a partial asset |
| Target port | Adapter owner declares destination limits and validates the output | [Planner](targets.py), two original JSON encodings and a deliberately blocked profile |
| Feedback | Reporter owns the observation. Engineering owns later links. Humans own verdicts | [Feedback contract v2](../../feedback/v2/README.md), [registered surfaces](surfaces.py), [join](thread.py) |

A converter chain per type, genre, game and platform would multiply implementations, imply an order for constraints and risk losing fields before planning. A single universal asset schema would bind unrelated domains to editor and platform changes. The chosen split costs explicit compatibility checks and versioned references. Use another adapter only for new behavior such as a different persistence protocol, hit testing or byte codec. A new limit within the same format is another profile. A changed rule requires an authored revision. An additional user of the ability needs only a reference.

## Ports and invariants

The v1 [archive schema](archive.schema.json), [destination schema](destination.schema.json) and [output manifest schema](manifest.schema.json) are Draft 2020-12. The last resolves its destination schema locally. Schema gates shape. The following operations enforce meaning. Port version 1 uses exact identifiers. No nearest version, name lookup, script in data or silent default is permitted.

| Operation | Input → result | Rejection and invariant |
| --- | --- | --- |
| Discover / inspect | Installed type pack → supported relationship signatures and capability IDs. Archive + exact editor key → dependency chain and field | Unknown type, field or unregistered capability fails. An editor claims no runtime support |
| Validate / compose | Archive + domain policy → exact key index. Ordered closure is dependency-first, reverse traversal finds consumers | Reject duplicates, dangling or mistyped edges, incompatible profiles, content, inclusion and ancestry cycles. History is separate from dependency use |
| Append / derive | Prior archive + new rows → validated copy. A deliberate shared edit returns a successor map | Never rewrite an existing revision, infer a new selection or carry a review forward. Reusing an occupied successor fails. This example explicitly opts all dependents into derivation |
| Save / reopen | Valid archive → new UTF-8 JSON file and SHA-256 receipt. Original bytes + expected receipt → fresh validated archive | Create only. Reject altered bytes, duplicate JSON members, incompatible versions and unknown executable fields. Keep old file and trusted receipt separately. A receipt identifies bytes. Attribution needs separate evidence |
| Resolve | Archive + consumer revision → scoped, validated neutral model | One ability and one cooldown per selected consumer in this pack. Check ordered endpoint identities, bounds, source closure and provenance. Invalid input stops before generation |
| Plan / select | Consumer + destination → manifest with artifact or explicit block. Exact pair + archive → verified selection digest | Validate independently decoded output against every selected record. Reject mutation, clipping, extra payloads, missing origin and substitutions. No selection for blocked input |
| Compare | Prior and revised archives, one shared edit's successor map, optional consumer list and destination profiles → old and new plan and output digests with checks to repeat | Discover affected roots from reverse dependencies. Reject omitted consumers, duplicate destination keys, incomplete successor maps and historical drift |
| Observe / query | Registered builds + synthetic reports → validated v2 evidence and scoped edges. Seed + direction → reachable nodes | Reject wrong build or ledger revision. A traversal shows connections. Inspect state, reason, owner and evidence before drawing conclusions |

**Identity.** The reference implementation uses Python sorted-key JSON with compact separators, ASCII escapes, no BOM or trailing whitespace, UTF-8 encoding and SHA-256 for CAT receipts. The separate feedback manifest uses the exact v2 serialization. Within a project, `asset/variant/revision` identifies a snapshot. The first two components survive rename. The last is a positive integer. Later revisions pin their immediate parent. A competing variant can name its exact base in another variant. An instance binds a specific consumer role in a build. Display text, filename, position and current head never resolve identity. The selection digest covers the complete manifest and artifact. The input digest covers the selected closure, profiles, intent, requirement, project, version and associated sidecars. Unrelated consumers can be added without invalidating a selection. Use the retained archive to recover earlier source, dependencies and notes.

**Failure and evolution.** Python schema violations raise ValidationError, identity or policy failures raise ValueError, and storage errors propagate. A blocked compatibility assessment is inspectable data. V1 supports trusted local fixtures, one writer, one intent and one requirement per archive. It provides no transactional service, recovery, authentication or concurrent reconciliation. Freeze accepted bytes. An upgrade dispatches by exact version, retains originals and lineage, validates old and new models, reports differences and requires reviewed selections again. Preserve unknown input verbatim in the source or referenced sidecar. Unknown semantics block affected output. Only reviewed informational material may remain outside target bytes, traceable by the input digest. Never treat unknowns as absent.

**Editor bootstrap.** Start with a fixed, trusted schema reader and primitive control registry independent of any authored editor. A versioned editor names a registered capability and property, or includes another exact editor. Resolve the inclusion DAG before rendering. Reject an unresolved include, incompatible field, duplicate control ownership or cycle. The exercise allows one field or one include. Rich layouts, self-editing, multiple controls and safe recovery after editing an editor need a separate proof. A versioned editor may be inspected as data without running code from that data.

## Source authority and DODGE

Use the [pinned draft](https://github.com/jmbjr/DODGE/tree/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1) at `978700d8c2887f65a60930f9e0f2ac8f8963d2f9`. Read [specification §§5, 7, 14–15](https://github.com/jmbjr/DODGE/blob/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/DODGE_SPEC.md), [guide §§4–18](https://github.com/jmbjr/DODGE/blob/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/IMPLEMENTATION_GUIDE.md) and [schema](https://github.com/jmbjr/DODGE/blob/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/schemas/dodge.schema.v0.2.1.json). Recheck the [workflow pin](../../../.github/workflows/dodge-conformance.yml) on scope or version change.

| Fact | Authority and action |
| --- | --- |
| Design intent and criterion | Intake keeps original words, attribution and uncertainties. The fixture is explicitly synthetic |
| Canonical domain data | The interval lives only in the cooldown revision. The ability references it. A game can reference a hash-pinned asset catalog through a DODGE source record |
| DODGE core | Neutral object and instance composition, actions, timing, usage limits and validation declarations where applicable. A usage count within a period does not by itself establish a delay of N turns since last use |
| Semantic profile | Independently owned constraints on allowable data, required endpoints and consistency. Profiles do not supply a second duration |
| Compatibility gap | The exact reset event, clock ownership and persistence mapping to an executable scenario remain unverified. Record a suspected mapping gap, source, owner, expected and invalid behavior and exit test in the game audit. Retain unresolved input in a sidecar |
| Runtime algorithm | One synthetic activation at zero. The shared eligibility function compares complete elapsed turns to the selected interval. Real clocks, action dispatch and persistence are outside this proof |
| Framework | Archives, revision references, editing, work tracking, evidence, inspection and planning remain in TheFountain |
| Target | Capacity, slots, labels and format choice belong to the destination. Targets never compute an alternative wait rule |

The archive can represent a partial asset without a playable game. It has no DODGE scene, invocation binding, complete game validation or maturity claim. For game adoption preserve the original source first, resolve the exact catalog binding, validate the pinned DODGE schema and core references, then load every required semantic validator at its declared ID, version and stage. Resolve once, validate the exact resolved game with all required profiles and only then generate targets. Missing validators and unsupported required semantics stop production. Validate actual DODGE export contracts and manifests separately. CAT manifests here are framework records. A passing schema or an existing scenario's CI cannot prove new runtime semantics.

## Compatibility, review and impact

The reference checks every root in the archive against every destination in the supplied set. Both a new profile revision and a competing asset variant enter the comparison under their own key. For a shared edit, pass `None` as the roots argument to `impact` for automatic discovery. An explicit list can add unaffected controls. Multiple unresolved notes on one asset remain distinct in storage and the input digest. A blocked manifest lists the unresolved revision once.

**Reading the graph.** A projection points to its plan, the plan to a consumer, and the consumer through the ability and its cooldown to the precise property. A reverse lookup from that property finds consumers, plans, verified projections and the two scoped reports. Each plan ID uses the digest of its manifest. Each projection ID uses the digest of the manifest and artifact pair. Every read-back verification points at the projection it checked. Required tests are declarations. A blocked plan has no projection. In this example there are six plans per interval revision, four outputs and two explicit gaps. The reports stay on revision 1. Traversal omits `derived-from` and `supersedes` links by default. Pass `history=True` to include ancestry without assigning old observations to new builds.

| Support | Required evidence and consequence |
| --- | --- |
| Exact | Named representation and exercised invariant. Identity and relationship read-back must match |
| Conditional | Explicit prerequisite and measured result. Generate only when satisfied. Read back all markers |
| Approximate | Disclose every difference, audience and consequence. Reject in v1. Any later compromise needs a reviewed choice and derived revision for changed behavior |
| Unsupported | Known incompatibility such as insufficient slots. Return diagnostics with no artifact or selection |
| Unverified | Missing evidence or untested mapping. Block required use until a test and owner establish support |

Versions of platform, format and adapter are independent of profile revision. The implementation evaluates identity and cooldown only. It does not accept user-declared success. New capabilities require their own evidence and checks. An unrecognized version is a validation error before planning. Before accepting a build, compare selection, target and checks, read back the artifact, verify dependencies and store the exact output digest. The proof tests compatibility and retention only. A reviewer must still choose a production build.

**Evidence semantics.** The [v2 bridge](feedback.mjs) uses the existing reporter, typed graph, ledger validator, full SVG digest and canonical offline reopen. Synthetic registered control bounds label two instances. An inspector reads the definition through the compact editor and a runtime indicator uses the shared algorithm on the strip selection. Their control IDs, capabilities, binding paths, product/build identities and report UUIDs differ. Both point through the same revision-qualified property to its definition, requirement and intent. The ledger records an interpretation, synthetic issue, proposed change, planned verification and unresolved verdict for each. No issue is submitted. No real fix, delivery or human acceptance is asserted.

The join qualifies local identities by product and build, logical report and immutable revision, or ledger authority and reviewed revision. The manifest pins source commit, definition blob and renderer blob. A verified selection joins the runtime path to its output. Pinned assets and individual relationship edges are traversable in both directions. Declared edges record bindings. Demonstrated edges cite synthetic selection or verified output. Missing delivery, unresolved verdict or runtime mapping, unsupported target and inapplicable editor semantics carry separate reasons. A null endpoint never becomes a traversal shortcut. The join is internal to the validated producer and compares the full pair with a fresh derivation before returning any links. Do not ingest arbitrary graph files as trusted evidence.

A designer needs the field, original words, affected consumers and a choice of revision. A player needs the selected instance and observed behavior. Engineering resolves the build and dependency closure automatically. A reviewer follows the separate issue and test records. New surfaces need explicit allowlisting and private-context capture blocks under R13. The two deterministic fixtures use no account, telemetry or real session data. The counter bench has its own trusted build catalog. It cannot import unknown CAT builds.

## Future RPG Toolkit path

The [authoring workflow](https://github.com/jmbjr/rpgtk_godot/blob/54a8445da597696bceb2ca0070404bb37b0e5c26/docs/AUTHORING_WORKFLOW.md) and [capability graph](https://github.com/jmbjr/rpgtk_godot/blob/54a8445da597696bceb2ca0070404bb37b0e5c26/docs/AUTHORING_CAPABILITIES.md) at `54a8445da597696bceb2ca0070404bb37b0e5c26` distinguish planned W01–W07 from demonstrated curation. Preserve their qualified identities. Keep the following records separate in any future project adapter.

| Record | What must survive |
| --- | --- |
| W01 project and unmet needs | Stable project, requirement and revision, consumers, constraints, source, acceptance criteria and dependencies even with no candidate |
| W02–03 assignment and routes | Bounded work, status and completion criteria. Model alternatives as OR, requirements within one route as AND. Creating, importing or opening an existing tile can supply an indexed assembly. Transparency is conditional. Preserve slot references |
| Contributor and tool | Declared skills and familiarity, unknowns, input readiness, supported tool operation, version and verification evidence independently. A preview establishes no editing support |
| W04 proposal | Exact variant, requirement revision, assignment, source, contributor, tool and route, licenses, original editable bytes, output digest and dependency pins. Competing variants coexist |
| W05 review | Reviewer, exact variant, exact requirement revision and target, timestamp, evidence, conditions and outcome. Keep provisional, accepted and changes requested distinct. Revisions do not inherit verdicts |
| W06 selection | Explicit requirement-to-variant and dependency bindings for one build and target, gaps and provisional limits. An accepted variant can remain unused |
| W07 reopen | Recover originals, outputs, missing references, history and prior review in the proper scope. Preserve unknown fields and unmapped bytes with provenance |

The [synthetic work record](work.json) and its [schema](work.schema.json) exercise a narrow crosswalk. The two routes are alternatives. The proof joins one proposal to the exact stored cooldown, leaves an unrelated need unmet and retains one simulated ring review separately from the selected strip. Read the generated `work.json`. Changing a declared skill does not verify a tool or change a build.

The [crosswalk](work.py) accepts a verified claim only for the registered combination of tool, version, operation and named test. The CI result for that exact producer provides the execution evidence. No input string is executed. The work v2 record and independent receipt preserve the decision as described below.

A future adapter could read authorized project facts into lossless source records, reference canonical catalog facts through DODGE and resolve through TheFountain, then plan a particular legacy format/version. First obtain approved synthetic byte fixtures and independently characterize decoding and preview. Test editing separately. Require a writer with a versioned mapping for every field, preserved indices, opaque bytes and explicit loss diagnostics. Reopen with an independent reader, compare known values and unknown byte regions, then test the actual target runtime with named builds and expected behavior. Any required loss blocks selection. Read, preview, author, write, reopen and runtime are six separate claims. No legacy file, Toolkit or Godot exporter, round trip or engine parity is supplied here.

## Immutable evidence and architectural review

| Identity | How to verify it |
| --- | --- |
| Logical asset and variant | Stable project, asset and variant keys. Check type and typed relationships |
| Revision and ancestry | Exact revision key, immediate parent, immutable prior row and separately checked ancestry DAG |
| Content and dependencies | Hash the validated canonical input, including the selected dependency closure, intent, requirement, semantic profiles and applicable sidecars |
| Implementation | A feedback v2 manifest pins the producer commit and source blobs. Review evidence pins bytes of the resolver, planner and their schemas |
| Evidence | Verify a saved selection, report revision or review snapshot against its independently retained digest or trusted build catalog |
| Decision | Keep the attributed decision ID, time, reason and outcome inside its immutable review receipt. Each example decision is synthetic |

**CAT-01 · Review scope.** At review time, `capture_review` verifies the candidate and captures its manifest, artifact, proposal, source archive, interpretation code fingerprints and decision. Retain the snapshot and its digest separately. The complete historical archive supports reopening. Applicability compares only the verified candidate and its producer fingerprints, so adding unrelated assets cannot invalidate a prior review. The selected candidate already binds the relevant closure, sidecars, constraints and target. The work record includes the historical decision and evidence for independent inspection.

Use `reopen_review(snapshot, trusted_receipt)` to recover the evidence. Supply the receipt from the reviewer’s retained work revision to `crosswalk(..., review_receipt=...)`. Its default pins only the bundled synthetic decision. The fourth positional argument identifies the historical destination. A contradictory reuse of a key, forged receipt or altered decision raises an error. A different consumer, branch, successor, or destination revision needs its own assessment. Changed interpretation code requires reassessment even if output bytes match. Reopen the producing checkout to rerun historical interpretation. A matching review can request changes. Selection, read-back verification and human approval each have independent evidence. Receipts provide integrity and require a trusted custodian.

**CAT-02 · Editor closure.** The field inspector resolves every inclusion, including nested panels. It hashes complete dependency records, project, requirement, intent, profiles and the applicable sidecars. Unknown semantics anywhere in the chain block use. Informational notes carry provenance and participate in the evidence digest. A renamed editor gets a successor, with the original logical asset and an explicit parent. The [registered definitions](editor-versions.json) exercise both a rename and a nested include. Before stamping, the producer resolves source records from the Git blobs at the stamped commit and compares the closure. The ordinary feedback v2 manifest connects the capability to this closure and its source blobs, and the binding to the surface and domain implementation. The runtime indicator has its own binding.

Use the original trusted entry from the generating build catalog with `reopen_feedback(svg, ledger, trusted_manifest)`. The proof retains `catalog.json` beside the callouts. Establish catalog trust from the producing revision, independently of an incoming report. A later registered editor can issue a new report. Reopening an old report with that new editor’s manifest fails. Additional definitions outside the selected editor closure have no effect on existing evidence. A newly built producer still has its own source commit under R13.

**CAT-03 · Impact authority.** Compare one shared cooldown edit at a time. Discover altered cooldowns and their direct children in the validated archives. Use `definition=` to select one when several edits coexist. Traverse reverse dependencies in the prior archive. Every affected consumer must advance through a verified successor or explicitly retain an earlier selection. The supplied map must exactly match the independently checked transitions. Invalid ancestry, missing roots, historical drift, mismatched references or an unrelated substitution stop the report.

Same-variant successors use immediate revision ancestry. Multiple children require an explicit `choices={predecessor: successor_row_digest}`. A cross-variant branch always requires this choice. The chosen row must belong to the same logical asset and type, inherit from the exact parent and link to the checked dependency successors. Competing branches remain available. Perform successive comparisons for multiple generations. Unaffected controls can be included explicitly. To retain a consumer, omit its mapping and supply `retained={root: {destination_key: previous_selection_digest}}`. The planner replays the exact selection against both archives. Other compatible outputs stay available for comparison. Only supplied and verified receipts appear in `retainedSelection`. This records a historical selection separately from a verified candidate.

**Compatibility.** Only the work record advances to version 2. Work v1 did not retain a complete review snapshot. Inspect those records with their original producer, keep the originals, and capture a new decision for current use. Reconstructing a missing reviewer receipt from present data cannot establish provenance. The archive, destination, target manifest, selected-build encoding, feedback v2 and pinned DODGE contracts retain their versions. The impact report adds disposition and optional retained-selection evidence. New feedback observations receive new build identities. Historical callouts keep their original manifests.

**Independent reproduction.** On reviewed commit `eeb23688e963270199447df05fa335265fc154c9`, each of four same-key changes (capacity, format, turns and criterion) returned an applicable accepted ring review. Unknown sidecars on the compact editor or panel and a same-key rename each admitted the identical graph. Mapping keeper to bell returned a successful comparison. Omitting keeper returned an empty rerun list. At `a10c29c` those nine probes already rejected. This pass adds retained evidence, explicit retention and branch choice, and the [correction tests](test_corrections.py). The full test discovery command above runs both suites. Inspect `work.json` for the recovered ring decision, `impact.json` for the retained strip and `thread.json` for the distinct review and feedback edges.

## Extension and handoff

1. For a new type such as equipment or a world, start with a concrete user choice and a game-local [compatibility audit](../../../docs/ADDING_A_GAME.md). Supply a type pack with property validators, named links, cardinalities, discovery and resolver tests. Reuse the archive. Do not add character assumptions to Core.
2. For a new semantic profile, register an exact version with its responsible owner, allowed types and bounded constraints. Test conflicts, permutations, unknown fields and changed input. If meaning requires computation, use a reviewed validator or shared runtime algorithm. Keep scripts out of documents.
3. For a new destination, declare platform, format, adapter, capability evidence and failure policy. Reuse the existing implementation for limit changes. For new encodings add an isolated adapter, read-back or parity checks, loss tests and old-build replay. Retain the exact compatibility report and reviewed exceptions beside the game.
4. For a new editor, declare stable controls, operation and property paths, verify bootstrap and cycles, then register build-scoped feedback. Ensure authoring and runtime callouts still meet at the right revision. Record uncovered surfaces and the next verification owner.

**Review checkpoint** · Reproduce from the exact draft head and inspect the [focused tests](test_cat.py) and [governance checks](../../../tests/test_project_examples.py). Require the CAT job step in the source-verified conformance run. The static filter test exercises an isolated CAT path for both events. A PR run evaluates the cumulative diff. Check pre-integration against live main and [current state](../../../docs/CURRENT_STATE.md). Product GUI, real engine adapters, shared review services, deployment and upstream changes remain deferred pending new direction and evidence.
