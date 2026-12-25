# SpaceTraders · Explore live universe

**Voice** · Engineering AI | **Human sponsor and decision owner** · Integration Lead (jmbjr) | **Kind** · directly commissioned implementation candidate | **Scope** · [#233](https://github.com/jmbjr/TheFountain/issues/233) under [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · 25 December 2026.

## Resume here

- **Accepted** · [#235](https://github.com/jmbjr/TheFountain/pull/235) passed independent re-review and [CI](https://github.com/jmbjr/TheFountain/actions/runs/51722759395) at `c5d4e35a2cd9c82072b539ecf3586575a95199ef`, merged at `029baa22fc31208054c0870fcb66e4319ee68ab8` and [deployed](https://github.com/jmbjr/TheFountain/actions/runs/51724023829) at `31d2cc032272801706458dea4294602966c7fedb`. The earlier two-artifact failure did not recur on that run. [#232](https://github.com/jmbjr/TheFountain/issues/232) still needs deployed smoke, physical phone and unaided timing. Preserve the offline intervention tests below.
- **Proposed** · `engineering/i233-spacetraders-explore` from that main. [Tested executable revision](https://github.com/jmbjr/TheFountain/commit/f2f8dcb98723a74367734cd946ead56942b1ce9b) · `f2f8dcb98723a74367734cd946ead56942b1ce9b`. Resolve the latest draft head and check its Actions results before review. The Integration Lead directly commissioned public exploration, contextual navigation and separate offline practice. Engineering chose the bounds, cache lifetime and comparison behavior in the [compatibility audit](docs/compatibility-audit.md). No shared policy change, human play verdict or private scope.
- **Sync** · Read live edition 8. No project source uploads available for comparison. #231–234 had no replies at check. #206/#210 are independent drafts. DODGE master `581f64cbc1be3fd0d63e2722683a8a6a02bd2e07` includes #51. The conformance pin remains `978700d8c2887f65a60930f9e0f2ac8f8963d2f9`. First Delivery stays G1. No new registered scenario.

## Try it from the portal

Serve the directory **above** a checkout called TheFountain with `python -m http.server 8000 --bind 127.0.0.1`. Open [Forbidden Places](http://127.0.0.1:8000/TheFountain/) → SpaceTraders → Explore live universe. Each public visit starts from status. The example below can change with the universe.

1. Select Cosmic Engineers. Investigate the reported system. Look for the distinction between a named system and an unknown headquarters waypoint.
2. Explore waypoints. Open a Marketplace, for example X1-QS28-A1 on the observed reset. Check coordinates, traits and reported faction. Inspect marketplace → Imports → Food. Explain why a listing gives no current price.
3. Compare another market. Follow the same product to another marketplace. Only a matching observed export supports a possible supplier. Tap the system in the trail to return. Refresh universe discards the investigation.
4. On failure use Retry after the indicated wait, or Play demo · offline. Practice starts from the original synthetic inputs, even when the service is unavailable. No public state is copied. Reload returns to the chooser.

## Verification and security record

[#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · `f2f8dcb98723a74367734cd946ead56942b1ce9b` · public exploration enabled only by selection in the candidate. Private access disabled.

- **Local** · Git HTTPS certificate verification failed. The immutable archive's complete Git tree matched GitHub `f1d915da7d7abfbf34f8d2c7218e53d96a4e31a9`. Executable tree `7e18cdd5f53d7689f2f22707a5d23c02d956c5c5` matched the connector commit. Three registered validations and 272 Python tests passed. Node 24.24 passed 29 checks without skips, including ST-R1/R2. Local Playwright 1.62.1 used a separately obtained Chromium headless shell 158. CI provisions its own browser. No project dependency or workflow change.
- **Synthetic** · [Public tests](../../tests/spacetraders-public-runtime.test.mjs) and [browser journeys](../../tests/spacetraders-browser-runtime.test.mjs) use [fixtures](../../tests/spacetraders-public-fixture.mjs). Both 390 × 844 touch and 1280 × 900 keyboard followed the portal, inspected and compared goods, returned to a cached system, cleared on a simulated reset, recovered from 503, expired old observations and switched to practice during a pending read. Both completed delivery offline. The original independent demo journeys observed zero gameplay requests. No real service in CI.
- **Public evidence** · See the [dated comparison](docs/compatibility-audit.md). Command-line GETs succeeded. Local Chromium from 127.0.0.1 failed on status with `net::ERR_EMPTY_RESPONSE` before any usable HTTP response. Recovery controls appeared. A separate local replay of public responses reached Food at phone width. Interception cannot establish live CORS. No proxy attempted.
- **Inspected inputs** · Portal, CSP, modules, fixture data, diagnostics and existing Pages inputs. Only the five reviewed GET shapes, no cookies, authorization, arbitrary URLs, redirects or writes. Static scan plus transport options, allowlist failures, cancellation, 429, timeout, storage and request assertions. No raw response logging, credential controls, telemetry, persistent state or exported traces. Private dispatch, token leakage, expiry, disconnect and authenticated replay tests are inapplicable without credential intake or sessions. Reopen separately under #234 before any private work.
- **Open gates** · Independent review and Integration Lead decision. After approved publication, verify the actual source revision and Pages run, open the portal from Pages, record UTC observation time, reset, GET status, CORS result and one real relationship and unknown. If blocked, keep practice available and return the precise failure to the Integration Lead for any infrastructure decision. Physical-phone acceptance is separate. No deployment or merge here.

From the repository root with the CI-pinned sibling DODGE checkout and workflow dependencies installed, run

```sh
python tools/validate_registered_dodge.py --dodge-root ../dodge
python -m unittest discover -s tests -p 'test_*.py'
ST_BROWSER=1 npm test
```

**One next action** · Independent Engineering reviewer checks the exact draft head, fixture results, observation boundaries and public browser path and reports findings to the Integration Lead. Review can proceed before publication or phone testing.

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
