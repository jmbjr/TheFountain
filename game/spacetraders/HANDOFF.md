# SpaceTraders · Investigate a sample fleet

**Engineering AI · 25 December 2026** · Integration Lead (jmbjr) commissioned [#234](https://github.com/jmbjr/TheFountain/issues/234) Checkpoint A design and B mock only, under [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline). [Draft #237](https://github.com/jmbjr/TheFountain/pull/237) · `engineering/i234-spacetraders-fleet` from `94a5c0b7a821d19dfcaeb3a98985a6fac53659d2`. No private connection or commands. Only the Integration Lead can accept architecture, commission further work or merge.

## Resume here

- **Accepted** · [#236](https://github.com/jmbjr/TheFountain/pull/236) passed independent re-review and [CI](https://github.com/jmbjr/TheFountain/actions/runs/51861598020) at `b793620fe1312054f1173fd4ac176c559b6d84fd`. Merged as `5d66e9fdb5b00a8801163dd58ca071dc1630f1a9`. [Pages](https://github.com/jmbjr/TheFountain/actions/runs/51864068173/job/160345523274) deployed the baseline above. The Integration Lead reported that public exploration worked well and felt very responsive on a phone. [#233](https://github.com/jmbjr/TheFountain/issues/233) retains the independent Pages-origin browser, freshness, CORS, relationship, unknown and fallback checks. [#232](https://github.com/jmbjr/TheFountain/issues/232) retains separate demo acceptance.
- **Pending** · [Decision proposal and #231 checklist](docs/fleet-security.md) and [compatibility audit](docs/compatibility-audit.md). Prefer a dedicated static HTTPS application after separate ownership, code, preflight and logging review. Shared Pages exposes the entire repository. The mock is safe to inspect there only as synthetic code. Never add a token field or real dispatch to that page. No infrastructure, upstream or workflow changes. No live access, real-device acceptance or architecture approval.
- **Sync** · Accepted project edition 8, no uploaded project sources to compare. Issues #231–234 had no replies at startup. #206 and #210 are independent drafts. DODGE master `581f64cbc1be3fd0d63e2722683a8a6a02bd2e07` includes #51. The validation pin stays `978700d8c2887f65a60930f9e0f2ac8f8963d2f9`. Only First Delivery has registered G1 evidence.

## Five-minute review

Serve a checkout of the exact PR head from its root with `python -m http.server 8000 --bind 127.0.0.1`. Open [the local chooser](http://127.0.0.1:8000/spacetraders/) at 390 × 844 or use the [direct sample](http://127.0.0.1:8000/spacetraders/fleet.html). The draft has no deployed preview. After loading, all sample interactions work with networking disabled.

1. **Explore a sample fleet → DAWN**. The simulated reads take about six seconds. Check faction, HQ and 42,500 credits. Choose **FORGE → 18 iron ore**. Twelve of thirty have arrived. Compare the destination, deadline and remaining load.
2. **DAWN-2** has six ore, ten food and four free slots. It needs twelve more ore and eight more slots. The tank is empty, the destination is elsewhere and the mining laser suggests a possible source with unknown yield. **RELIEF** reveals why this same ship already fits the food requirement here.
3. **Back** twice restores the ship comparison. **DAWN-1** has the ore at the right dock. **DAWN-3** is in transit. **DAWN-4** has unknown inventory. Try **Refresh ship**. A new observation cannot invent missing cargo or prove a delivery.
4. **Fleet → DAWN-2 → RELIEF** starts from the opposite direction. Try **RESERVE** from Fleet to see a covered line. Disconnect, inspect empty **DUSK**, then disconnect again during a read. A new session requires a fresh choice.

## Independent review corrections · ST2B-R1 and R2

The Integration Lead relayed two independent findings against [e34a23d](https://github.com/jmbjr/TheFountain/commit/e34a23d67dddb4ead460baef0e6388686f716974) and commissioned corrections on this draft. [Tested code and tests](https://github.com/jmbjr/TheFountain/commit/1106714319451c9213fb72be05d40300af5732a3) · `1106714319451c9213fb72be05d40300af5732a3`. Review the [current #237 head and checks](https://github.com/jmbjr/TheFountain/pull/237/checks) for final conformance and browser evidence.

- **R1 · Age and provenance.** The original calculation used only rows. Empty DUSK lists had no lifetime of their own. A ship detail could also replace the last row carrying a page time. Each collection now retains page sources and uses the earliest receipt, even for zero rows. An agent refresh updates only agent evidence. The summary shows all three times and the oldest fleet age. Each comparison shows the actual contract and ship times, in either direction. Refresh a ship and compare again. Only the ship timestamp should advance.
- **R1 · Boundary.** The snapshot expires at 300,000 ms from its oldest retained observation. Partial updates cannot revive expired evidence. A full refresh releases the snapshot before reading and publishes a complete new one after validation. The old evidence timer cannot interrupt it. Session expiry, cancellation and reset still win.
- **R2 · Known limits.** The original inventory branch skipped maximum capacity when contents were unknown. In the regression, change only DAWN-4 capacity from 50 to 10. FORGE still requires 18. The contract and ship paths both show Blocked, the 10 versus 18 limit and unknown cargo. At exactly 18 slots, missing inventory alone gives Unknown. The shipped sample keeps DAWN-4 at 50 to preserve the investigation's unknown case.

Run `node --test --test-name-pattern=ST2B-R tests/spacetraders-fleet-runtime.test.mjs`. Five cases failed against the reviewed code and the reset/expiry control passed. All six passed with the corrections, including DUSK at 299,999 and 300,000 ms and a full refresh started 1 ms before expiry. All 16 fleet tests passed. The verified local subset passed 36 Node checks, with the browser group skipped locally. The [browser journeys](../../tests/fleet-browser.mjs) check receipt times across both paths, individual refresh and DUSK list expiry after refreshing the agent.

[#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · revision above · only projected observation metadata and derived facts enter the graph. Existing mock dispatch, cancellation, late-response and synthetic leak tests passed locally. No token entry, private network, hosting, workflow, live test or deployment changes. Actual origin and private authorization remain unverified and disabled.

## Earlier evidence · private access disabled

[#231 baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · [tested application revision](https://github.com/jmbjr/TheFountain/commit/dfeb951ea97bbe68155f99592d05028f656293e7) `dfeb951ea97bbe68155f99592d05028f656293e7` · [CI job](https://github.com/jmbjr/TheFountain/actions/runs/51867120464/job/160355332929). Retrieve the exact latest head and final results from [#237 checks](https://github.com/jmbjr/TheFountain/pull/237/checks). Later test coverage adds in-browser error echo probes and scheduled reset during a pending ship read.

- **Local** · Git TLS certificate verification failed. Reconstructed the affected source subset through GitHub at the main SHA above and checked Git blob IDs. Node 24.24 ran 30 checks locally including ten fleet tests. One Chromium group skipped because the local Playwright executable was absent and the system launcher had no binary. The initial echo test revealed an unhandled abort rejection after a synchronous mock throw. The cancellation race now resolves on abort and checks the signal before projection.
- **Existing CI** · Initial run at `3d8402f` timed out in the chooser. Replaced a first text match that included a hidden control with the visible button's exact accessible name. At `dfeb951`, G1, 272 Python and 41 Node checks passed without Node skips. Chromium at 390 × 844 touch and 1280 × 900 keyboard passed both investigation directions, refresh, stale recovery, expiry, empty and interrupted sessions, leak checks and zero gameplay requests. Public ST2A-R1 through R3 and offline delivery passed. No private API or deployed-origin evidence. The War-specific workflow does not match these paths.
- **Reproduce** · From the checkout root run `node --test tests/spacetraders-fleet-runtime.test.mjs`. With the conformance workflow dependencies installed, run `ST_BROWSER=1 npm test`. The registered validation and Python commands below still apply. No real data, exported recordings or uploaded fleet evidence. The negative test withholds synthetic evidence from a simulated upload callback. Actual production upload enforcement, proposed origin, preflight, external logs and the restricted human test remain unverified.

**One next action** · Independent Engineering reviewer rechecks R1 and R2 at the exact #237 head, follows both paths and verifies the negative controls, then reports to the Integration Lead. No isolated host needed for this review. Do not enable C. The smallest future hosting step is an Integration Lead decision on a dedicated origin and permission for a separate secret-free review.

## Accepted First Delivery and public exploration history

- **Accepted** · [#235](https://github.com/jmbjr/TheFountain/pull/235) passed independent re-review and [CI](https://github.com/jmbjr/TheFountain/actions/runs/51722759395) at `c5d4e35a2cd9c82072b539ecf3586575a95199ef`, merged at `029baa22fc31208054c0870fcb66e4319ee68ab8` and [deployed](https://github.com/jmbjr/TheFountain/actions/runs/51724023829) at `31d2cc032272801706458dea4294602966c7fedb`. The earlier two-artifact failure did not recur on that run. [#232](https://github.com/jmbjr/TheFountain/issues/232) still needs deployed smoke, physical phone and unaided timing. Preserve the offline intervention tests below.

## Independent review follow-up · PR #236

The Integration Lead relayed three independent Engineering findings on reviewed head `268e4cd417a31b4952f8b145d0e124d966613313` and authorized scoped corrections. Engineering reproduced all three before changes. The original client reported a zero-second hold for a 502, kept tracing Food after the origin stopped importing it and omitted the supplier's page-two breadcrumb.

- **ST2A-R1 · required before integration.** The [service guidance](https://docs.spacetraders.io/api-guide/rate-limits) calls for waiting several minutes. Engineering chose a five-minute minimum from receipt of a visible HTTP 502. Longer server guidance wins. The client rejects reads during the pause without queuing an automatic retry. Navigation can use cached evidence while still fresh. Retry, new reads, Refresh universe and resume share the deadline. The display counts down locally. Play demo remains immediately available. The hold belongs to this page's client in memory. A new tab or full browser reload creates another client. No persistent storage. An opaque browser failure cannot establish a 502.
- **ST2A-R2.** On re-inspecting the origin, renew the trace only if the same product remains in the same listing category. If the listing is absent or unknown, explain that the trace ended. Keep other observations. The regression removes the Food import, retains Fuel and checks the return trail. A separate case moves Food to exports.
- **ST2A-R3.** A visited market keeps its waypoint and page trail within the current investigation. The phone fixture finds a supplier on page two, returns to page one to investigate Food and follows the supplier back to its own cached page and waypoint. The desktop fixture covers the same-page case. The request list stays unchanged across the cached navigation.

[Security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · revision above · same five public GET shapes. No new credentials, network destinations, recording, persistent state, private paths, DODGE changes or workflow changes. No real outage induced. Existing live observations below predate the corrections. Independent re-review passed at `b793620` before merge.

## Try it from the portal

Serve the directory **above** a checkout called TheFountain with `python -m http.server 8000 --bind 127.0.0.1`. Open [Forbidden Places](http://127.0.0.1:8000/TheFountain/) → SpaceTraders → Explore live universe. Each public visit starts from status. The example below can change with the universe.

1. Select Cosmic Engineers. Investigate the reported system. Look for the distinction between a named system and an unknown headquarters waypoint.
2. Explore waypoints. Open a Marketplace, for example X1-QS28-A1 on the observed reset. Check coordinates, traits and reported faction. Inspect marketplace → Imports → Food. Explain why a listing gives no current price.
3. Compare another market. Follow the same product to another marketplace. Only a matching observed export supports a possible supplier. Tap the system in the trail to return. Refresh universe discards the investigation.
4. On failure use Retry after the indicated wait, or Play demo · offline. Practice starts from the original synthetic inputs, even when the service is unavailable. No public state is copied. Reload returns to the chooser.

## Historical ST2A verification and security record

[#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · `985d594fddb38c4a26ff0bc0f071fc8dbe0ff7dc` · public exploration enabled only by selection in the candidate. Private access disabled.

- **Local** · Git HTTPS certificate verification failed. The immutable archive's complete Git tree matched GitHub `f1d915da7d7abfbf34f8d2c7218e53d96a4e31a9`. Executable tree `14b6ad93bcc7e6a09030c7d2daba390328b69ea3` matched the connector commit. Three registered validations and 272 Python tests passed. Node 24.24 passed 32 checks without skips, including ST-R1/R2. Local Playwright 1.62.1 used a separately obtained Chromium headless shell 158. CI provisions its own browser. No project dependency or workflow change.
- **Synthetic** · [Public tests](../../tests/spacetraders-public-runtime.test.mjs) and [browser journeys](../../tests/spacetraders-browser-runtime.test.mjs) use [fixtures](../../tests/spacetraders-public-fixture.mjs). Both 390 × 844 touch and 1280 × 900 keyboard followed the portal, inspected and compared goods, returned to a cached system, cleared on a simulated reset, recovered from 503, expired old observations and switched to practice during a pending read. Both completed delivery offline. The original independent demo journeys observed zero gameplay requests. No real service in CI.
- **Public evidence** · See the [dated comparison](docs/compatibility-audit.md). Command-line GETs succeeded. At the original review head, local Chromium from 127.0.0.1 failed on status with `net::ERR_EMPTY_RESPONSE` before any usable HTTP response. Recovery controls appeared. A separate local replay of public responses reached Food at phone width. Interception cannot establish live CORS. No proxy attempted.
- **Inspected inputs** · Portal, CSP, modules, fixture data, diagnostics and existing Pages inputs. Only the five reviewed GET shapes, no cookies, authorization, arbitrary URLs, redirects or writes. Static scan plus transport options, allowlist failures, cancellation, 429, timeout, storage and request assertions. No raw response logging, credential controls, telemetry, persistent state or exported traces. Private dispatch, token leakage, expiry, disconnect and authenticated replay tests are inapplicable without credential intake or sessions. Reopen separately under #234 before any private work.
- **Remaining independent public check** · Verify the actual source revision and Pages run, open the portal from Pages, record UTC observation time, reset, GET status, CORS result and one real relationship and unknown. If blocked, keep practice available and return the precise failure to the Integration Lead for any infrastructure decision. Physical-phone acceptance is separate. No deployment or merge here.

From the repository root with the CI-pinned sibling DODGE checkout and workflow dependencies installed, run

```sh
python tools/validate_registered_dodge.py --dodge-root ../dodge
python -m unittest discover -s tests -p 'test_*.py'
ST_BROWSER=1 npm test
```

## First Delivery · accepted practice mission

Synthetic teaching choices remain one slot per ore, one shipment, empty holds, a refill to 12, explicit arrival and a 60-credit reward. One active carrier prevents double loading. Changing only the declared threshold from 40 to 20 makes Swift eligible. No split loads or remote outcomes.

## Independent review follow-up · ST-R1 and ST-R2

The Integration Lead relayed both findings on 24 December 2026 against draft #235 at `beb7085d97c3c525a0ad635c27d04d598388a58f`. Engineering reproduced both failures before applying [the fixes and regressions](https://github.com/jmbjr/TheFountain/commit/a55d6497f605ae2cfd85df05e939f93370388d8f). Independent re-review passed at `c5d4e35` before merge.

- **ST-R1** · G1 accepts the shape of dangling condition and procedure references. The local resolver now rejects any loading action field beyond the one requirement list and descriptive metadata. Even a defined condition is unsupported. Silently ignoring it could offer an illegal load. Reopen only when a separately scoped change implements and tests its semantics.
- **ST-R2** · The referenced single-trip predicate still owns the quantity. An optional observed `unitsRequired` must exactly match that number or normalization fails. No coercion, fallback or second quantity in the fixture. The tests also change the predicate to 20 and reject a stale observation of 40.

Run `node --test --test-name-pattern=ST-R tests/spacetraders-runtime.test.mjs`. Both tests failed on the previous implementation and passed on `a55d649`. All nine mission tests and the registered G1 check passed locally. The reconstructed subset passed 20 Node tests with Chromium skipped locally. The historical counts below predate this change. Use [#235 checks](https://github.com/jmbjr/TheFountain/pull/235/checks) and the PR evidence for final-head browser results.

[#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · `a55d649` · validation and synthetic tests only. Static portal check passed. Both rejections use fixed diagnostics without raw inputs. No transport, credentials, new release inputs or change to G1. This revision had no live mode. The Integration Lead retains the deployment and physical-device gates.

## Reproduce the player decision

From the directory containing a checkout named TheFountain, run `python -m http.server 8000 --bind 127.0.0.1`. Open [Forbidden Places](http://127.0.0.1:8000/TheFountain/), then SpaceTraders → Play demo → Objective. Try Swift. Its 20 slots leave a 20-slot deficit. Switch to Atlas. It can load all 40 but needs 8 fuel and has 3. Load, refuel for 5 credits, fly, arrive, dock, deliver. Expect 0 remaining, 80 credits and six log entries. Collapse and reopen the objective to keep your selection. Use Try again or Reset for a new mission. Buttons work with Tab and Enter or Space.

Reloading [the app](http://127.0.0.1:8000/TheFountain/spacetraders/) loads fresh static data and returns to mode selection. In-session reset needs no network. There is no promise of offline navigation or offline reload. The return link goes up one directory to the portal.
