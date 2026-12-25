# First Delivery · bounded compatibility audit

**Voice** · Engineering AI | **Human sponsor** · Integration Lead | **Kind** · proposal | **Scope** · #232 under [#231](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline), 24 December 2026.

The Integration Lead commissioned a credential-free, one-trip teaching decision. Engineering proposes the local numbers and names beyond that brief. These are synthetic teaching rules. SpaceTraders alone could confirm any future live state.

| Fact and authority | Fit and local boundary | Evidence to reproduce |
| --- | --- | --- |
| One slot per ore unit, one load per contract | DODGE 0.2.1 actor capacity and named requirement in [first-delivery.json](../dodge/first-delivery.json). The literal right operand alone defines shipment size. | Reduce it to 20. The smaller ship becomes eligible and the objective follows. |
| Origin, flight budget, refill cost and reward | Canonical [scenario](../scenarios/first-delivery/scenario.json). Local flight and settlement semantics. No quote, marketplace or server clock. | Compare balances, burn once and reject duplicate delivery. |
| Agent balance, ship cargo, fuel, location, destination and delivery terms | Fixture owner is Engineering. [Observation sidecar](../sidecars/observations.json) binds sample symbols to the scenario. The synthetic term references the DODGE requirement. If supplied, `unitsRequired` must equal its resolved quantity and is never used as a fallback. | Vary capacity and fuel separately. Reject broken routes, ambiguous symbols and impossible counts. |
| Historical faction reference | Candidate gap in mapping reset-scoped evidence and unknowns. Keep raw reference and evidence separate from the synthetic route. | A system match cannot select a headquarters waypoint. |
| Readiness, blockers, intent and local results | Runtime computes a forecast, rechecks each named intent and copies state/history on success. No submitted requests, remote confirmations or general replay. | Early, stale or repeated actions cannot pay or move cargo. |
| Objective graph, text, tap and keyboard | Web target presents the same action descriptions. No physical components or shared export contract. | Switch ships, inspect the same objective and complete via labeled controls. |

## ST0 trace

Scenario loadAction → rules.actions[load-ore].requirement_refs → single-trip → current actor's free-slots (capacity minus used units) ≥ 40 → load readiness plus a one-trip explanation. The load action accepts one requirement reference plus descriptive metadata. It rejects additional executable fields, including condition and procedure references, even when their targets exist. See [rules.mjs](../rules.mjs). The resolver borrows the War game-local boundary and DIRPS action descriptions and copy-on-append evidence. It does not load either engine.

[Pin and specification](https://github.com/jmbjr/DODGE/tree/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1) · G1 schema only via the registered runner. No claim of core validation, semantic profile, registered neutral resolver, target conformance or upstream gap promotion. Keep observations and the single route local until independent reuse and negative evidence justify a shared design.

## Public comparison · 24 December 2026

The [official OpenAPI JSON](https://api.spacetraders.io/v2/documentation/json) reported OpenAPI 3.0.1 and API v2.3.0. [GET /v2/](https://api.spacetraders.io/v2/) reported v2.3.0, resetDate 2026-12-22 and a weekly schedule. This is a dated web retrieval, not a frozen contract or a Pages-origin CORS test. Public GET /v2/factions/COSMIC and /v2/systems/X1-QS28 were unavailable through that reader. #232 supplies the original mismatch. A system's waypoints and GET /v2/systems/{systemSymbol}/waypoints/{waypointSymbol} are distinct from evidence of a headquarters.

Relevant comparison shapes are the agent, ships (nav, fuel, cargo) and contracts (terms.deliver) under /v2/my/. Refuel, navigate, dock and contract delivery are local analogies only. Depot loading and explicit arrival are teaching shortcuts. No private operations tested. Public browser GET feasibility remains open until a separate origin check with credentials omitted. Recheck the contract and reset before any future work, scope observations by reset and agent and invalidate stale references. No reset ID selects a route here.

Reviewed operation IDs in that version include `get-status`, `get-faction`, `get-system`, `get-system-waypoints`, `get-waypoint`, `get-my-agent`, `get-my-ships`, `get-contracts`, `refuel-ship`, `navigate-ship`, `dock-ship` and `deliver-contract`. The Faction schema describes headquarters as a waypoint. The discovery sidecar preserves only the two documented public identifiers and the system relationship. Its waypoint list and reset are unknown. FORGE and DEMO-1 supply a separate, wholly invented positive relationship so no live destination is inferred.
