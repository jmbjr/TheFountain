# SpaceTraders · Connect a real agent before first flight

## PR #239 independent review corrections

The Integration Lead relayed two findings against `31e036f8e9b9fa993f67817b05297d52f5121e81` and commissioned corrections in the existing draft. [Baseline with regression tests only](https://github.com/jmbjr/TheFountain/commit/a07b193cfda560ce0d824a3d81f2e5b2a7eae421) · [baseline test run](https://github.com/jmbjr/TheFountain/actions/runs/51927787278) · [revised head, test evidence and release hashes](https://github.com/jmbjr/TheFountain/pull/239) · [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline).

- A full private refresh compares the validated agent shipCount with complete, distinct paginated membership before reading contracts. A ship-only refresh compares the fresh count with retained membership before reading detail. A contradiction clears the session through the existing observation-error path. Equal counts alone cannot detect a same-size change to membership between reads. A full refresh re-reads the list.
- The phone updates the current view's descriptions at contract deadlines using the existing foreground clock. The selected trail and focused controls stay in place. The offline phone test crosses a synthetic deadline on a ship comparison, expects Ready to become Blocked, checks focus and zero additional API requests, then navigates back.
- Rebuild with the offline builder and compare the four hashes on the revised PR. Independent re-review is next. The previous hashes are historical. Hosting/logging sign-off, deployment and restricted human verification retain their existing gates.

## Resume · 26 December 2026 · personal read-only draft

**Integration Lead decision.** Cloudflare Pages Direct Upload selected. The Lead deployed the three-file hosting check to `https://thefountain-fleet.pages.dev` and commissioned the candidate for [#234](https://github.com/jmbjr/TheFountain/issues/234) under the [#231 baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline). #238 merged as `611a8ff854521dc5841217e3b9f1b212788543a7`. TheFountain main at resync `2576cddfb00135937a7a5f03cd56fdcf732e753a`, DODGE master `581f64cbc1be3fd0d63e2722683a8a6a02bd2e07`. No uploaded project files in this session. #206 and #210 remain independent drafts.

- **Verified and reported.** Curl independently matched deployed index and 404 bytes and headers. The Lead reports the approved production-Origin preflight passed all four OPTIONS with 204 at 08:50:22 UTC. [Security decision and operational inventory](docs/fleet-security.md#checkpoint-a-disposition) distinguishes the remaining gates. #232 and #233 retain their separate acceptance work.
- **Branch only.** `engineering/i234-personal-fleet` builds an isolated phone client outside the Pages tree. Source and tests only. Existing chooser, explorer, teaching game, sample route and publishing workflows retain their entry points. The request adapter, normalized observations and inspection UI do not implement orders. No upstream DODGE or conformance change.
- **Reproduce.** Build and verify the four-file release as described in the security record. Run `node --test tests/personal-fleet-runtime.test.mjs tests/spacetraders-fleet-runtime.test.mjs`, Python discovery and `ST_BROWSER=1 npm test` with the repository's CI browser dependencies. The new mobile test disables internet access and fulfills fixed requests with generated synthetic data. Local verified source subset passed 40 Node checks (Chromium skipped, binary download returned 403) and 8 Python checks. All generated release bytes passed offline verification. [Full CI](https://github.com/jmbjr/TheFountain/actions/runs/51925308800/job/160541824830) verified `bd16c7a663ff6d4a83a8bb4563f9ddacd849674a`: 280 Python, 54 Node, zero skips, including the isolated synthetic phone, public explorer and sample. The follow-up makes the page-exit cleanup synchronous before mobile page freezing and adds an immediate-exit assertion. Use [draft #239 checks](https://github.com/jmbjr/TheFountain/pull/239/checks) for the final head. Real-device and real private responses remain untested.
- **Next owner.** Independent reviewer exercises the exact draft head. Lead supplies the private hosting/logging inventory in parallel. Keep the inert site until the Lead separately authorizes the exact candidate deployment. Verify deployed policy and bytes before requesting restricted human-test approval. Engineering must never receive the player's token or real traces. No merge or deployment by Engineering.

## Historical #238 handoff

**Engineering AI · 25 December 2026 Pacific** · The Integration Lead commissioned credential-free Checkpoint A on [#234](https://github.com/jmbjr/TheFountain/issues/234) under the [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline). Baseline TheFountain main `bb90d254bb346019067306682562e73c3c249fcc`. DODGE master `581f64cbc1be3fd0d63e2722683a8a6a02bd2e07`. The conformance pin remains `978700d8c2887f65a60930f9e0f2ac8f8963d2f9`. No project uploads were available. The revised issues and direct Lead instruction supersede the historical pending status below.

## Resume here

- **Accepted and deployed** · [#237](https://github.com/jmbjr/TheFountain/pull/237) passed independent re-review at `6a003c3c202c5d5ef105488e09c77ebf2fa8a518`, merged at `b6fadf5fd07ed08eb9dd4e16ec6a8f509c82bc72`. [Conformance](https://github.com/jmbjr/TheFountain/actions/runs/51872081218/job/160371437595) passed 272 Python and 48 Node checks including browser journeys. [Pages deployment](https://github.com/jmbjr/TheFountain/actions/runs/51876555489/job/160385741986) succeeded. #234 records the published sample walkthrough and the Lead's decision to prioritize real play. Keep all three existing paths. [#232](https://github.com/jmbjr/TheFountain/issues/232) demo acceptance and [#233](https://github.com/jmbjr/TheFountain/issues/233) independent public explorer browser evidence are separate.
- **Checkpoint A candidate** · Branch `engineering/i234-fleet-origin-preflight`, [tested code tree at 2dabb8c](https://github.com/jmbjr/TheFountain/commit/2dabb8cd2056051af3bda0c11b1e93b805019d89). [Hosting comparison, phone steps and release checklist](docs/fleet-security.md) · [contract and four OPTIONS observations](docs/compatibility-audit.md). Only three inert hosting files, manual review tools and synthetic tests. The portal, sample runtime, shared model, workflows and production settings have no changes. Use the PR checks for exact final-head browser evidence.
- **Reproduce** · Run `python -m unittest discover -s tests -p 'test_*.py'`, `npm test` and `python tools/validate_registered_dodge.py --dodge-root ../dodge` from TheFountain with the pin checked out at that path. Local run: 278 Python passed, 47 Node passed with the Chromium group skipped, all three registered scenarios passed, including First Delivery schema/G1. Local Chromium download returned 403. The established conformance workflow provisions Chromium. The four external OPTIONS were a manual diagnostic separate from the tests.
- **Priority and authority** · The player should first connect, inspect real ships, route, fuel, cargo, credits and contracts. Next milestone is an explicitly confirmed departure, return, refreshed arrival and separate docking confirmation. AI and unattended play are deferred by the Lead. Actual origin, provider logging, production evidence controls, private intake and the restricted human test remain open. #206 and #210 remain separate drafts. No upstream changes or additional DODGE gate.
- **One next action** · Independent Engineering reviewer checks the exact draft head and reports to the Integration Lead. The Lead can then select a dedicated host and authorize the three-file deployment. Provisioning requires that decision. Real intake and personal verification each require later scope.

## Historical #237 sample review

The following walkthrough and test history describe the accepted synthetic implementation.
## Five-minute review

Serve a checkout of the exact PR head from its root with `python -m http.server 8000 --bind 127.0.0.1`. Open [the local chooser](http://127.0.0.1:8000/spacetraders/) at 390 × 844 or use the [direct sample](http://127.0.0.1:8000/spacetraders/fleet.html). The published chooser also includes the sample. After loading, all sample interactions work with networking disabled.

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

**Disposition** · Independent re-review passed at `6a003c3`. See #234 for the published walkthrough. Checkpoint C remains gated.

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
