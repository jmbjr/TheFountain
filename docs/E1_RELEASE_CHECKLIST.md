# E1 — source protection without breaking Beta releases

**Owner:** Integration Lead; Engineering AI implements and reports evidence.
**Related:** [Integration checklist #205](https://github.com/jmbjr/TheFountain/issues/205), [R1/R7/R8/R9/R10/R11](project/DECISIONS.md), [CURRENT_STATE](CURRENT_STATE.md).
**State:** Implemented release-separation source; **production cutover and effective enforcement unverified, not approved**.

## Selected implementation for review

- Build **only from a trusted push to `refs/heads/main`**, pin checkout to `github.sha` and use read-only built-in `GITHUB_TOKEN`. Do not grant publish credentials to PR or arbitrary dispatch workflows.
- Persist versioned Beta Web, PnP, TTS, download, and asset history on a dedicated orphan output ref **`refs/heads/beta-release`**. First valid release seeds history from the current main release files (updated baseline **77** Web versions after merged PR #207). Historic filenames must retain matching bytes; source `main` continues carrying old assets until separate approved cleanup.
- Publisher identity: a **dedicated GitHub App installation** with Contents: write for this repository, minted by `actions/create-github-app-token@v3`. App ID variable `E1_BETA_PUBLISHER_APP_ID` and private key secret `E1_BETA_PUBLISHER_PRIVATE_KEY` belong in the separately protected `beta-publisher` environment, restricted to **`main`**. The App—not the generic Actions bot and not a collaborator—is the only intended update/create bypass actor for the `beta-release` Authority ruleset.
- Pages deployment source: **GitHub Actions**, deployment job on **`refs/heads/main`**, from the exact `upload-pages-artifact` produced by the successful build job in **the same workflow run**. `github-pages` environment must permit only `main`. The removed `workflow_run` deployment must not remain enabled.
- Concurrency group serializes release runs. The history helper checks source ancestry, version-index paths, immutable collisions, symlinks, download links, TTS/source identities and source SHA. Immediately before publishing and again before deploying, compare the actual remote `main` SHA to the triggering SHA. A stale run fails without overwriting the last working site.
- No changes to Stable; no self-service Experimental preview build (E2).

## Tests completed by Engineering (local, not production)

- Recovered prior E1 candidate and its history/architecture rationale from the local package.
- Prior candidate: 7 tests passed; hardened local candidate: **9 Python history tests passed** including positive hydrate/stage and negative collision, missing indexed file, missing download, invalid catalog path, symlink, TTS mismatch and stale source. The published branch adds an expected-SHA case; its GitHub Actions run is the authority for *that exact committed revision*.
- Local disposable Git verified `git switch --orphan beta-release` clears tracked source files before adding generated assets.
- Manual static review: release code no longer contains a `git push` to source `main`; default token is `contents: read`; Beta workflow does not listen to `workflow_dispatch`; no E2/E3 code is changed.
- **GitHub Actions conformance passed** on implementation commit `a35c387c0668233e596ce722cac16cfebe29b330`: [run 49112127214](https://github.com/jmbjr/TheFountain/actions/runs/49112127214) completed `schema` successfully, including full repository Python unittest discovery, `npm test`, DIRPS browser/acceptance, registered-game and exporter checks. This is **CI evidence on that exact SHA**, not a live Beta release or role test. The local runtime still could not clone `github.com` (DNS unavailable).

## Disposable-repository and human-only tests — required by #205

1. Create a **disposable** public-safe test repository, mirror a copy of the E1 workflows and historical fixture, install a narrowly scoped test GitHub App, protect its private key using a `main`-restricted environment. Never run destructive tests against production.
2. Configure two `beta-release` rulesets per #205: **Beta Release Authority** restrict creation/update, narrowly bypassed *only* by the verified App (always-allow direct push); **Beta Release Integrity** disallows force pushes and deletion with **no bypass**. Do not select `main`, broad patterns, admins or generic Actions accounts as publisher exceptions. Keep main ruleset policy separate.
3. Test publisher first-run creation and second append, collision and historical-manifest hash invariants. Test standard collaborator ability to make a `sammy/*` draft but inability to update, create, force-push or delete output and main; test contributor workflow inability to access publisher secret or trigger release; test failing required CI, unresolved thread, unauthorized merge and owner recovery. Record actual actor identity, roles, rule parameters and negative evidence.
4. Test successful main-source release produces matching `build.json`, `tts-build.json`, `versions.json.current`, Web SHA and PnP/TTS download files; record all 77 Web entries present at the rebased baseline plus all historical downloads/assets and compare before/after path hashes. Simulate newer main while older build queues, stale rerun, failed build and failed deployment; last successful Pages URL must stay intact.
5. Verify docs-only, workflow-only and game-only PRs all receive the stable `schema` required check; intentionally failing changes fail it, and fixed/rerun changes pass. Validate the output of the exact candidate commit; do not infer CI success from old runs.
6. Exercise recovery of a failed first bootstrap, a post-push failed Pages deployment and loss of the publisher credential without deleting or rewriting history. Record the last good Pages release and its source SHA.

## Integration Lead approval and activation sequence

1. Review draft PR source, decision owner, evidence and non-game impact; resolve any review. **Do not merge until a disposable publisher/role test and production configuration are ready.**
2. Choose/confirm `beta-release` and dedicated App identity after the test. Install a contents-only App, use *protected environment* secrets/vars, and verify the `main`-only environment restriction. Scope the App's bypass on the release branch only.
3. Stage and verify production output-branch Authority + Integrity rulesets for `beta-release`, per #205, without touching existing main rulesets. Allow App branch creation, not contributor writes. Set Pages to GitHub Actions and restrict `github-pages` environment to `main`.
4. Approve and **personally merge** the E1 PR; this triggers the first production Beta build. Validate output branch exists and has only generated assets, latest site source identity, historic checksums and Pages deployment. If it fails, keep existing Pages live; stop activation and use rehearsed recovery.
5. After verified live build, activate both existing `main` rulesets using tested parameters and role bypass, then check effective restrictions and required `schema` status. Only then evaluate granting collaborator write access. Keep #205 open until human sign-off.

## Recovery / rejected paths

On build failure, Pages deploy job is skipped; the previously published site remains. If output branch update succeeded but Pages deploy failed, **do not delete or rewrite history**; investigate and produce a new tested main revision to recover. In an emergency, Integration Lead restores the last verified Pages artifact through a reviewed, trusted main-controlled recovery path rehearsed in the test repo. Do not assume a rerun of an old SHA can overwrite newer history (it is deliberately rejected). Preserve branch commits and checksum evidence. Roll back workflow changes only through an Integration-approved PR and confirm its release behavior before re-enabling enforcement.

**Rejected:** continuing direct generated pushes to protected main with a broad bot bypass; deploying from a moving checkout of main after `workflow_run`; ephemeral-only Pages artifacts with no durable history; enabling protection before sandbox evidence. **Deferred:** E2 previews, E3 validator identity, and cleanup of historic source-main assets.

## Governance and edition reconciliation (PR #206 rebase)

[PR #207](https://github.com/jmbjr/TheFountain/pull/207) merged **R8** (directed Engineering draft-PR delivery) and **R9** (session closeout), with portable guide **edition 4**. This E1 PR preserves those decisions on its new base and allocates **R10** to the distinct PR-documentation resulting-state convention. It advances portable **edition 6** (R10/R11) after E1 acceptance. Only GitHub reports the actual state of PR #206; source-merged does not mean Beta publishing or branch rulesets are activated. The earlier E1 CI runs are retained as historical evidence, not rebase-head test results.


## Read-only historical baseline and repeatable verification

At `main` commit `40afb5efaddcd568cb5a3674359761c7d5ed9e30` the Beta Git tree was `520e80138e73d09e8c6937f9d7736714e80994fe`: **77** indexed Web versions, **10,938** Beta regular files (**10,932 immutable** Web/download/TTS assets), no Git symlinks, all indexed Web pages present, current catalog/build/TTS SHA `5c095dc0b0c1be4463b2080d1b47ac7e82f66600`, referenced latest TTS downloads present. This is **source-tree evidence**, not evidence of published branch parity. The output branch also carries `version-lab.js`, needed by `lab.html`.

`tools/e1_release_audit.py` captures an immutable-file SHA-256 baseline outside the checkout and compares it against output branch bytes and catalog entries after publishing. Run `python tools/e1_release_audit.py baseline --root . --file ../e1-history-baseline.json`, then `python tools/e1_release_audit.py compare --root ../e1-output --file ../e1-history-baseline.json`. **Eight synthetic local audit tests passed** (append and identical success; tampered/missing asset, missing version, symlink, missing lab script and invalid baseline negative cases). The real #205 App/branch/Pages/roles matrix is unverified. Follow [disposable owner setup and test matrix](E1_SANDBOX_RUNBOOK.md).


## Independent review — three verified findings and local release testing

All three findings delivered by the Integration Lead against old head `4c16ba5372947cbdcf8a6f74d36473efc8547386` were confirmed. The orphan-stage whole-output whitespace check was removed without modifying historical bytes; version-specific HTML PnP/TTS links now point to the matching revision and correct `../../downloads` root; and exporter/verifier use repository-specific HTTPS TTS image URLs, with optional `E1_BETA_SITE_BASE_URL` for a custom Pages root. See [reproduction and tests](E1_LOCAL_REHEARSAL.md).

[Full-checkout CI run 49171876875](https://github.com/jmbjr/TheFountain/actions/runs/49171876875) exercised 297 Python tests, real historical/new renderer files, the real sandbox TTS CLI pair, and local Git staging of **all 77 versions / 10,932 immutable files**, with SHA-256 parity. This is **local Git on a CI runner**, not permissioned GitHub App publication or Pages cutover. Re-run CI on the final PR head. Keep **Draft** until the #205 hosted sandbox security/permissions/release/recovery matrix is recorded.
