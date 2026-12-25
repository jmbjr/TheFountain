# SpaceTraders · First Delivery

**Voice** · Engineering AI | **Human sponsor** · Integration Lead (jmbjr) | **Kind** · implementation candidate | **Scope** · [#232](https://github.com/jmbjr/TheFountain/issues/232) under [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline).

The Integration Lead directly authorized this one public-safe branch and draft on 24 December 2026. No approval of the candidate implied. [Authority, comparisons and exclusions](docs/compatibility-audit.md). ST0 at base ea52141 plus the local candidate passed registered G1. At 20 free slots, changing the declared threshold alone from 40 to 20 changed Blocked to Ready. No UI involved. Live access disabled.

## Independent review follow-up · ST-R1 and ST-R2

The Integration Lead relayed both findings on 24 December 2026 against draft #235 at `beb7085d97c3c525a0ad635c27d04d598388a58f`. Engineering reproduced both failures before applying [the proposed fixes and regressions](https://github.com/jmbjr/TheFountain/commit/a55d6497f605ae2cfd85df05e939f93370388d8f). Independent re-review is pending.

- **ST-R1** · G1 accepts the shape of dangling condition and procedure references. The local resolver now rejects any loading action field beyond the one requirement list and descriptive metadata. Even a defined condition is unsupported. Silently ignoring it could offer an illegal load. Reopen only when a separately scoped change implements and tests its semantics.
- **ST-R2** · The referenced single-trip predicate still owns the quantity. An optional observed `unitsRequired` must exactly match that number or normalization fails. No coercion, fallback or second quantity in the fixture. The tests also change the predicate to 20 and reject a stale observation of 40.

Run `node --test --test-name-pattern=ST-R tests/spacetraders-runtime.test.mjs`. Both tests failed on the previous implementation and passed on `a55d649`. All nine mission tests and the registered G1 check passed locally. The reconstructed subset passed 20 Node tests with Chromium skipped locally. The historical counts below predate this change. Use [#235 checks](https://github.com/jmbjr/TheFountain/pull/235/checks) and the PR evidence for final-head browser results.

[#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · `a55d649` · validation and synthetic tests only. Static portal check passed. Both rejections use fixed diagnostics without raw inputs. No transport, credentials, new release inputs or change to G1. Live access stays disabled. The Integration Lead retains the deployment and physical-device gates.

## Reproduce the player decision

From the directory containing a checkout named TheFountain, run `python -m http.server 8000 --bind 127.0.0.1`. Open [Forbidden Places](http://127.0.0.1:8000/TheFountain/), then SpaceTraders → Play demo → Objective. Try Swift. Its 20 slots leave a 20-slot deficit. Switch to Atlas. It can load all 40 but needs 8 fuel and has 3. Load, refuel for 5 credits, fly, arrive, dock, deliver. Expect 0 remaining, 80 credits and six log entries. Collapse and reopen the objective to keep your selection. Use Try again or Reset for a new mission. Buttons work with Tab and Enter or Space.

Reloading [the app](http://127.0.0.1:8000/TheFountain/spacetraders/) loads fresh static data and returns to Play demo. In-session reset needs no network. There is no promise of offline navigation or offline reload. The return link goes up one directory to the portal.

## Ownership and evidence

- Accepted at startup · TheFountain main `ea521414746bd90167b9133e37f8a4c59ccb8d9f`, six live edition 8 sources, no uploaded copies available. DODGE master `581f64cbc1be3fd0d63e2722683a8a6a02bd2e07` includes #51. CI still uses [978700d](https://github.com/jmbjr/DODGE/tree/978700d8c2887f65a60930f9e0f2ac8f8963d2f9). #231/#232 had no replies. No earlier matching branch or PR. #206/#210 remain independent drafts, #213/#223 and E1 independent.
- Proposed · `engineering/i232-spacetraders-first-delivery`, [tested code b57b308](https://github.com/jmbjr/TheFountain/commit/b57b308a6a457f4dd7b2eef9ea1357a6499afbe0). Resolve the latest head and check status in the [draft PR #235](https://github.com/jmbjr/TheFountain/pull/235). Only the Integration Lead may accept or merge.
- Direct scope came from the Integration Lead in conversation and is summarized here. No human gameplay verdict, new shared decision or private material carried into the repo.
- Proposed teaching choices · empty holds, one slot per ore, one shipment, unlimited depot supply for that shipment, flat refill to 12, no timer, explicit arrival and a 60-credit reward. A single carrier prevents double loading on switch. Avoiding split loads keeps the capacity decision visible. No procedural economy, browser storage, persistent replay or fleet loop. Revisit only under separate scope. Verify unaided understanding and time to first choice with a person.
- [Observations](observations.mjs) validate references and isolate unknowns. [Mission](mission.mjs) separates resolved initial facts, per-ship forecasts, ship/action intents and copied local transitions. [Web](../../spacetraders/app.mjs) renders the objective and two branches as native buttons with the reason and offered action in text. Never infer remote success.

## Reproduction from the repository root

Use Python 3.12 with jsonschema 4.x, Node 22+ and the CI-pinned sibling checkout named dodge.

```sh
python tools/validate_registered_dodge.py --dodge-root ../dodge
node --test tests/spacetraders-runtime.test.mjs
npm test
# For required browser execution, use the same Playwright version as conformance CI
npm install --no-save --no-package-lock playwright@1.64.1
npx playwright install chromium
ST_BROWSER=1 node --test tests/spacetraders-browser-runtime.test.mjs
```

Local b57b308 evidence · Node 24.24, Python 3.12. Direct Git failed TLS verification. Reconstructed a subset by immutable connector reads and verified Git blob identities. Registered runner with `--dodge-root ../DODGE` discovered this one G1 candidate and passed. No local full-checkout claim. `TMPDIR=$PWD npm test` ran 18 passing tests (10 existing study/War, 7 mission, 1 static portal), one Chromium skip because its executable was absent. A temporary Node DOM substitute dispatched the screen handlers through reset, observed three initial static reads and no further fetch. This cannot verify layout or browser networking.

[Runtime checks](../../tests/spacetraders-runtime.test.mjs) cover declaration and observed-capacity perturbations, a fuel-only change from 3 to 8, unknown readings, inconsistent inventory, dangling references, bad actions, switching and exact state/credit progression. [Browser check](../../tests/spacetraders-browser-runtime.test.mjs) requires Chromium in CI or with ST_BROWSER set. It serves allowlisted local files, verifies existing link destinations, exercises 390 × 844 touch and 1280 × 900 keyboard, goes offline after loading, rejects requests during play, checks completion, retry, reset, reload and return. Look for both viewport PASS lines at the exact PR head. Existing game HTML smoke excludes running their engines.

## CI evidence · draft #235

At `37eb26e7449865151d917e41e56c6e9fc4eb2467` (same executable inputs as b57b308), [conformance job](https://github.com/jmbjr/TheFountain/actions/runs/51712264183/job/159858978325) verified its checkout SHA and the DODGE pin. Three registered scenarios passed, including First Delivery G1. The Python suite ran 272 tests successfully. Node passed 20 with none skipped, including the Wretched test absent from the local subset. Chromium completed both 390 × 844 touch and 1280 × 900 keyboard journeys with zero gameplay requests. The automated first choice was inside the minute. [War browser job](https://github.com/jmbjr/TheFountain/actions/runs/51712264186/job/159858978073) independently exercised its existing portal path at phone and desktop sizes. These results cover that revision. Check the PR for any subsequent revision before review.

## Security review

[#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · code b57b308 and CI 37eb26e above · live access disabled.

- Portal, local data, actions, history, diagnostics and release inputs reviewed. Static scan, local checks and offline CI journeys above passed. Synthetic fields only, no credential intake, remote URLs in the client, authentication, storage, third-party scripts, telemetry, log export or recording. Initial JSON reads omit credentials and reject redirects. No gameplay requests. Errors display a fixed message. Invalid transitions retain state.
- Pages workflow uploads the checkout. Checked proposed files and applicable workflow inputs for credential material. No workflow, dependency, secret, generated bundle or deployment change. No claim about unrelated historical artifacts. Private dispatch, marker leakage, expiry, disconnect and replay tests are inapplicable because no transport, authenticated session or replay exists. Require the full baseline before reconsidering these paths.
- Independent reviewer to verify browser job evidence and the release boundary on the final SHA. No physical phone test or public availability established. [Pages job](https://github.com/jmbjr/TheFountain/actions/runs/51458953294/job/159068852277) reported two github-pages artifacts at deploy time. No rerun. Integration Lead owns separate release verification, deployed smoke and phone validation. #233/#234 need separate direction.

**One next action** · Independent Engineering reviewer rechecks ST-R1 and ST-R2 on the exact draft head against #232 using the commands and walkthrough above, then reports findings to the Integration Lead. No hard prerequisite beyond access to that revision. Deployment is independent of review and remains necessary for portal acceptance.
