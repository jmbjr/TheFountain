# SpaceTraders · bounded compatibility audit

## Galaxy feedback · #250

[Coverage inventory, evidence and acceptance](feedback.md) · Shared typed feedback links a presentation control to the Galaxy view or layer renderer and the applicable #242 or #244 requirement. The Galaxy is an observation sidecar. No First Delivery semantic reference, upstream extension, resolver, gameplay or release-history change. The [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) governs both origins.

**Voice** · Engineering AI | **Human sponsor** · Integration Lead | **Kind** · accepted First Delivery scope | **Scope** · #232 under [#231](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline), 24 December 2026.

The Integration Lead commissioned a credential-free, one-trip teaching decision. Engineering supplied the local numbers and names beyond that brief. These are synthetic teaching rules. SpaceTraders alone could confirm any future live state.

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

## Historical ST0 comparison · 24 December 2026

The [official OpenAPI JSON](https://api.spacetraders.io/v2/documentation/json) reported OpenAPI 3.0.1 and API v2.3.0. [GET /v2/](https://api.spacetraders.io/v2/) reported v2.3.0, resetDate 2026-12-22 and a weekly schedule. This is a dated web retrieval, not a frozen contract or a Pages-origin CORS test. Public GET /v2/factions/COSMIC and /v2/systems/X1-QS28 were unavailable through that reader. #232 supplies the original mismatch. A system's waypoints and GET /v2/systems/{systemSymbol}/waypoints/{waypointSymbol} are distinct from evidence of a headquarters.

Relevant comparison shapes are the agent, ships (nav, fuel, cargo) and contracts (terms.deliver) under /v2/my/. Refuel, navigate, dock and contract delivery are local analogies only. Depot loading and explicit arrival are teaching shortcuts. No private operations tested. At ST0 public browser GET feasibility remained open. Recheck the contract and reset before any future work, scope observations by reset and agent and invalidate stale references. No reset ID selects a route here.

Reviewed operation IDs in that version include `get-status`, `get-faction`, `get-system`, `get-system-waypoints`, `get-waypoint`, `get-my-agent`, `get-my-ships`, `get-contracts`, `refuel-ship`, `navigate-ship`, `dock-ship` and `deliver-contract`. The Faction schema describes headquarters as a waypoint. The discovery sidecar preserves only the two documented public identifiers and the system relationship. Its waypoint list and reset are unknown. FORGE and DEMO-1 supply a separate, wholly invented positive relationship so no live destination is inferred.

## Public exploration · #233 · 25 December 2026

**Voice** · Engineering AI | **Human sponsor** · Integration Lead | **Kind** · accepted implementation | **Scope** · ST2A public reads under [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline). [Revision, checks, limitations and next test](../HANDOFF.md).

The [pinned specification](https://github.com/jmbjr/DODGE/blob/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/DODGE_SPEC.md) §§5, 8, 12, 14–15 separates identity, partial topology, authority, targets and validation. The same pin's implementation guide §§7, 11, 14 and schema support keeping unknown edges unresolved. A public observation is neither a declared action nor a generated DODGE map. No DODGE runtime support for reset-scoped HTTP evidence is claimed. Keep this local until another game demonstrates a matching need.

| Layer | Authority and exercised boundary |
| --- | --- |
| Authored rules | Only First Delivery consumes the existing G1 declaration. No changes to loading semantics or the historical sidecar. |
| Observations | [Public client](../../../spacetraders/public.mjs) constructs the fixed URL. [Adapter](../universe.mjs) projects bounded fields with operation, symbols, page, receipt time and confirmed reset. Invalid version, identity, duplicate rows, conflicting positions or wrong page fail closed. No fallback to sample data. |
| Relationships | Reuse [headquarters](../observations.mjs). A symbol suggests a system to check. Only an observed exact waypoint match can resolve the HQ. Missing or ambiguous links offer independent leads from other faction references on the page. A listed faction at a waypoint alone never establishes HQ. |
| Intent and evidence | As in DIRPS action descriptions, the neutral model offers labeled edges and reasons. The [target](../../../spacetraders/explore.mjs) follows a selection, with a return trail and an optional product to compare. A matching export at another visited market in the same system and reset is a hypothesis. No private quote, stock, profit, fleet or command outcome is inferred. |
| Lifetime | Keep the trail and visited markets in memory. Recheck status on resume. Drop on reset, scheduled boundary, failed resume, refresh or practice. The five-minute limit from the first faction page bounds stale evidence without background HTTP polling. Unexpected early resets between status reads may go undetected until recheck. The display uses the device clock. |

### Reviewed contract and live comparison

[Official OpenAPI JSON](https://api.spacetraders.io/v2/documentation/json) · OpenAPI 3.0.1, API v2.3.0, retrieved SHA-256 `3f4eb1b65848675f48b6de861cb77bea0b0ee01e88e45a0bef5981eebc0ff59d`. All five GET operations explicitly allow anonymous access. The target checks the status version and the consumed response subset. Re-review before allowing a different version. The browser never downloads the specification.

Credential-free command-line observations on 25 December 2026, 11:09:11–23 UTC. Each returned HTTP 200 with Access-Control-Allow-Origin `*`. These facts are dated evidence only. Symbols are never startup defaults.

| Operation under https://api.spacetraders.io/v2/ | Public observation |
| --- | --- |
| get-status · / | v2.3.0, resetDate 2026-12-22. Next scheduled reset 2026-12-29 13:00 UTC. |
| get-factions · factions?page=1&limit=10 | COSMIC headquarters reference X1-QS28 despite schema wording describing a waypoint. |
| get-system · systems/X1-QS28 | Exact system with 91 waypoints including X1-QS28-A1. Headquarters waypoint still unknown. |
| get-system-waypoints · systems/X1-QS28/waypoints?page=1&limit=20 | X1-QS28-A1, planet at (5, −23), faction COSMIC, MARKETPLACE trait. |
| get-market · systems/X1-QS28/waypoints/X1-QS28-A1/market | Imports food, clothing, equipment and medicine. No exports listed. Fuel for exchange. No tradeGoods or transactions. |

[Market visibility](https://docs.spacetraders.io/game-concepts/markets) requires ship presence for prices and recent transactions. This public projection intentionally excludes quote and transaction data even if returned. Missing listing categories remain Unknown. Empty arrays mean none listed. Compare only personally opened markets. Return to a supplier via its cached waypoint and page trail. Rechecking the origin renews a product trace only if the same listing category still contains that product. An automatic supplier search would scan beyond the investigation.

[Rate limits](https://docs.spacetraders.io/api-guide/rate-limits) and observed IP headers reported two requests per second and a 30-request burst. Use one client per page, at least 1.1 seconds between starts, one active read with duplicate sharing, a 12-second timeout, and at most ten pages per list on demand. Honor Retry-After and X-RateLimit-Reset on 429, defaulting to 60 seconds when inaccessible or unusable. After a visible HTTP 502, enforce at least five minutes across the same client, including resume and refresh. Longer server waits take precedence. Retry is manual. Other tabs and players on a shared IP may consume the same allowance. No redirects, proxy, third-party scripts, service worker or credentials. A deployed-origin browser check remains essential.

## Synthetic fleet · #234 A and B · 25 December 2026

**Engineering proposal** · [#231 baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · [decision and evidence boundaries](fleet-security.md) · [tested revision](../HANDOFF.md). The Integration Lead specified contract-first and ship-first investigation. Engineering chose the fictional shift, limits and whole-remainder comparison. The first delivery declaration stays at G1. Fleet inspection is an unregistered observation exercise with no new DODGE gate.

The [pinned draft](https://github.com/jmbjr/DODGE/tree/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1) specification §§5, 7.2, 7.5.3–4, 8–9, 12 and 14, implementation guide §§4–5, 11 and 14, schema definitions for resources, requirements, equipment and objectives and the requirements-equipment-locations example informed this mapping. Reuse the actor capacity and named predicate concepts without imposing the demo's 40-unit rule on external contracts. An installed mount alone cannot resolve extraction. No generated topology or shared planning system.

| Source or dependency | Resolution and evidence |
| --- | --- |
| [Shift fixture](../sidecars/fleet-sample.mjs) | Engineering-authored, API-shaped subset. Agent identity, faction, headquarters reference and credits. Nav, route, ETA, inventory, tank, frame, engine, mounts, modules and cooldown. Terms carry destination, required, delivered and deadline. Clock is relative to sample creation. No public-market join or real agent data. |
| [Session](../../../spacetraders/fleet-session.mjs) | Reuse public status observation, v2.3.0 and reset validation. One foreground operation, 1.1 seconds between simulated reads, 12-second timeout, 429 fallback 60 seconds and 502 minimum five minutes. Read two rows per page, at most ten pages per collection. Reject unexpected totals, partial data or duplicate identities. No partially refreshed model becomes inspectable. |
| [Projection](../fleet.mjs) | Source includes operation, receipt time, reset, agent and applicable page or ship. Ship identity belongs to that agent. A requirement is contract / good / destination within the current session, independent of list order. Broken or conflicting facts reject the snapshot. Each list retains its page sources even when empty. Missing inventory remains unknown. Repeated identical components and multiple lines with the same good and destination are outside this bounded fixture profile. |
| DIRPS-style description and evidence | Resolve once per observation. Local selections carry IDs only. Derive each edge in both directions from the same assessment and two source records. Re-resolve on navigation and refresh. Keep the current objective visible, discard obsolete matches, never append commands. Short success records copy only operation, status and time. No new DIRPS runtime, persistence or replay. |
| Readiness hypothesis | Remaining = required − delivered. Compare that line with matching cargo already aboard. The entire remainder must fit maximum capacity even with unknown inventory. A known shortfall blocks the ship while the cargo reading stays unknown. When inventory is present, missing units compete with other occupied capacity. Check acceptance, deadline and docking. An empty tank matters to a needed flight. Fuel consumption, price, site yield and unobserved routes stay unknown. A cooldown is a reading, not a delivery restriction. A passed ETA cannot establish arrival. Zero remaining on one line cannot establish contract fulfillment. |
| Freshness and evidence limits | Hide observations during refresh. Expire at five minutes from the earliest agent, list page or ship detail receipt, or on suspension. Updating an agent or a ship never renews collection membership. Display collection times, the oldest fleet age and both contributing times on comparisons. Full refresh discards the old snapshot before rechecking. Partial refresh remains bounded by the old evidence until committed. Recheck status, identity and both lists on resume. Abort on scheduled or observed reset, disconnect, page exit or 15-minute session expiry. The fictional shift does not advance on refresh. A real early reset between reads and device clock skew would need further review. |

**Perturbation** · DAWN-2 has 6 ore, 10 food and 4 free slots. FORGE needs 18 more ore. Increasing hold capacity alone from 20 to 28 removes the eight-slot shortfall. The missing 12 ore and journey remain. RELIEF already has a candidate in that same ship at the food destination. [Runtime checks](../../../tests/spacetraders-fleet-runtime.test.mjs) also replace cargo and change a line identity without retaining the former verdict. Neither hypothesis delivers goods.

The public exploration evidence above is historical. [#236](https://github.com/jmbjr/TheFountain/pull/236) passed re-review at `b793620`, merged at `5d66e9f` and deployed at `94a5c0b`. The Integration Lead reported responsive phone exploration. [#233](https://github.com/jmbjr/TheFountain/issues/233) separately tracks an independent deployed-origin check.

## Real fleet access · Checkpoint A evidence · 25 December 2026 Pacific

[Authority and security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · [origin checklist](fleet-security.md) · [revision and next owner](../HANDOFF.md). Engineering retrieved the official [OpenAPI bytes](https://api.spacetraders.io/v2/documentation/json) and [anonymous status](https://api.spacetraders.io/v2/) from the workspace. OpenAPI 3.0.1, API v2.3.0, 123,918 bytes, SHA-256 `3f4eb1b65848675f48b6de861cb77bea0b0ee01e88e45a0bef5981eebc0ff59d` matches ST2A. Anonymous status returned v2.3.0, reset 2026-12-22, next scheduled boundary 2026-12-29 13:00 UTC. Recheck on connect and resume. To repeat the pin comparison, download the public document and run `python tools/spacetraders_preflight.py contract FILE`. Stop on drift.

| Contract GET | Per-operation authorization and response | Player-facing use |
| --- | --- | --- |
| `/` | Allows anonymous status. Version, resetDate and serverResets.next at root. | Scope each session and discard obsolete observations. |
| `/my/agent` | AgentToken HTTP bearer. Response data references Agent. | Symbol, faction, headquarters and credits. Omit accountId from projections. |
| `/my/ships` | AgentToken. Ship array and required meta with page, limit and total. | Select an owned ship. Keep incomplete listings visibly incomplete. |
| `/my/ships/{shipSymbol}` | AgentToken. Required path parameter, full Ship in data. | Recheck the selected ship's nav status, waypoint, route/arrival, fuel, cargo, equipment and cooldown. |
| `/my/contracts` | AgentToken. Contract array and required meta. | Accepted/fulfilled, deadline, destination, required and fulfilled units when delivery terms exist. |

Both lists start at page 1, default limit 10, allowed range 1–20. The mock's two rows and ten-page cap are client bounds. Only the per-operation AgentToken applies to these four private reads. The account token is for managing/creating agents. The agent token itself can authorize more than inspection at the provider. No OAuth delegation, read-only token scope or dashboard sign-in transfer is assumed. Only the client operation allowlist could enforce this inspection mode.

**Adapter gaps before private reads.** The [sample projection](../fleet.mjs) uses uppercase fixture IDs, nonnegative credits, unique installed symbols, whole-millisecond UTC timestamps and at least one deliverable line per contract. The contract admits opaque nonempty contract IDs, negative integer credits, arrays without a uniqueness constraint, date-time strings and absent deliver terms. Keep optional/unsupported data unknown, handle a legal empty list, and test these shapes with synthetic fixtures before using a private transport. Check precision of int64 credits in JavaScript. Preserve observed credits, cargo and route separately from any player intent, prediction of fuel cost or confirmed order. An elapsed ETA is a reason to refresh. No new DODGE gate, DIRPS capability or command support is claimed.

| Evidence level | Result |
| --- | --- |
| In-process fixtures and loopback | Positive and negative CORS/header/byte assertions, redirect rejection on a real local HTTP server and fixed failure diagnostics. Native Chromium test uses two loopback servers only. A blank header on the allowed fixture can produce a local GET. A response listing only Content-Type must leave only OPTIONS. In the [earlier Chromium run](https://github.com/jmbjr/TheFountain/actions/runs/51907864438), a wildcard-only response allowed a GET carrying an empty Authorization value on loopback. Browser behavior alone is insufficient for our acceptance criterion. The manual verifier and its regression test independently reject wildcard-only allowance. |
| Public network, manually supplied loopback Origin | Run started 2026-12-26 06:07:35 UTC. `python tools/spacetraders_preflight.py preflight http://127.0.0.1:8000`. All four fixed paths returned HTTP 204 and passed allowed-origin, explicit GET and explicit authorization checks. Only OPTIONS went to private paths. No tested browser origin, private response, account data or ship existence follows from this result. |
| Production origin and phone | Unverified. No allocated host, deployment, production headers, log inspection, browser private response or authenticated phone session. Reproduce the origin review only after the Lead authorizes the static deployment. |


## Personal inspection candidate · 26 December 2026

The public OpenAPI download again passed the merged digest check, SHA-256 `3f4eb1b65848675f48b6de861cb77bea0b0ee01e88e45a0bef5981eebc0ff59d`. The anonymous status response reported v2.3.0 and reset 2026-12-22. The new candidate handles negative safe-integer credits, repeated installed equipment, fractional seconds and timezone offsets, opaque bounded contract IDs, repeated delivery terms and missing delivery lists. Unsafe integer balances and unsupported shapes stop the observation. An empty collection has its own receipt time. Equipment and cargo inform comparisons only. [Hosting evidence, remaining risks and owner decisions](fleet-security.md#checkpoint-a-disposition) · [#231 baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline). No real agent response has been observed.
