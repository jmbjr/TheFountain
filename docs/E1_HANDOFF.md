# E1 Engineering handoff — source-ready, production verification pending

**Voice / sponsor / kind:** Engineering AI / Integration Lead (direct E1 branch and draft PR authorization) / public-safe implementation and test report.
**Original implementation baseline:** `main` `760b7eaa17fa8d056ce76f2fc5df0635f0e69c7c` (historical). **Rebase baseline:** current `main` `40afb5efaddcd568cb5a3674359761c7d5ed9e30` after merged PR #207 and the automated Beta build (77 historic Web versions), verified 13 December 2026. **Task:** E1 only; [#205](https://github.com/jmbjr/TheFountain/issues/205). Actual PR lifecycle must be read from GitHub.

## Outcome and provenance
- Recovered local prior candidate, including the 76-version history requirement, history helper, 7 tests, same-run artifact concept and the distinct R10 source-doc convention (R8/R9 were accepted independently via PR #207). Hardened the candidate with App/environment publisher isolation and checks against stale main before publication and deployment.
- **Proposed E1 architecture awaiting Integration Lead acceptance:** source main `refs/heads/main`; generated output branch `refs/heads/beta-release`; dedicated App + main-only `beta-publisher` environment; Pages Actions deploy from main-ref same-run artifact, protected `github-pages` environment. No production credentials or ruleset mutations made.
- Rejected generic Actions-token bypass, historic pruning, moving-main follow-up deployment and enabling rules before testing. Reopen only if publisher isolation or historic parity fails in the disposable target.
- **Tested:** local 9/9 hardened-candidate history tests (positive and negative); orphan Git worktree bootstrap; branch code must be validated on its own exact SHA by GitHub Actions. Full repository Python/npm checks passed in GitHub Actions on the earlier E1 PR head; end-to-end release and disposable permission tests remain unverified. A new exact-head CI result is needed after the rebase.
- **Source state after PR acceptance:** main release workflow no longer writes generated commits to main; conformance has no path filters; R7/R8/R9 accepted governance retained, R10 documentation convention and R11 readiness policy included; START edition 6. **Operational state still pending:** first release, historic parity, Pages checks, rulesets, roles and recovery.
- **No authority expansion:** Integration Lead controls platform architecture, environment/ruleset settings, production cutover and merge. Do not publish private game material.

## Reproduce the next test
1. Read [E1 checklist](E1_RELEASE_CHECKLIST.md) and live #205. On the PR head, inspect `.github/workflows/wretched-beta-pnp.yml`, `.github/workflows/dodge-conformance.yml`, `tools/beta_release_history.py` and `tests/test_beta_release_history.py`.
2. On a full authorized checkout run `python -m unittest discover -s tests -p 'test_*.py'`, `npm test` and `python tools/beta_release_history.py verify --site .`. Observe GitHub CI (including docs-only required check), the source SHA and failures. A green CI check from an earlier SHA is insufficient.
3. In the disposable repository test the App identity, first bootstrap, append, stale retry, path parity, deliberate failure, Pages deployment and collaborator/main/release-branch permission matrix. Record evidence in #205 (human-authorized) and the relevant PR; do not test destructive scenarios against production.
4. Integration Lead reviews these results, sets protected production environments/rulesets/Pages, merges personally when ready, observes live build and only then enables main protection and grants access. If tests fail, revise the draft without expanding scope.

**Open questions with owners:** Integration Lead approves exact branch and App identity, can configure production and owns rollback/role sign-off; Engineering verifies exact head tests and reports discrepancies. E2/E3 and #203/#204 implementation remain outside this handoff; #203/#204 governance was accepted through PR #207 and is preserved on the new base.

## Tested branch checkpoint · 13 December 2026 UTC

- **Committed implementation tested:** `a35c387c0668233e596ce722cac16cfebe29b330` on `engineering/e1-protected-beta-release`.
- **GitHub Actions:** [PR #206 conformance run 49112127214](https://github.com/jmbjr/TheFountain/actions/runs/49112127214), `schema` **success**. Passed source-SHA identity check, pinned DODGE checkout, DIRPS browser smoke, player acceptance, registered-game validation, repository Python unittest discovery (including E1 negative cases), `npm test`, Web/PnP/TTS exports and verification in the existing CI job.
- **Meaning of the result:** Tests exercised the PR source at that SHA, **not** a production Beta publication or the future GitHub App permission matrix. Source changes since the tested SHA require a new exact-head check. A docs-only follow-up commit records this result; consult GitHub for its own check.
- **Open:** Disposable output-branch and owner/collaborator roles, first bootstrap, historical hashes and actual Pages deployment remain blocked on #205 and Integration Lead configuration; do not close E1 on this CI result.

## Rebase checkpoint — 13 December 2026

- **Source of truth:** [PR #207](https://github.com/jmbjr/TheFountain/pull/207) merged governance R8/R9 and accepted portable edition 4 before this rebase. E1's earlier R8 label was a collision, not an authorization to overwrite those decisions. The Integration Lead instructed the distinct documentation convention to become **R10**, with edition **5**.
- **Source baseline:** `40afb5efaddcd568cb5a3674359761c7d5ed9e30`, a generated Beta commit after merge `5c095dc0b0c1be4463b2080d1b47ac7e82f66600`; the accepted `main` Beta catalog lists **77** Web releases. The rebase keeps this new build and its files.
- **Implementation preservation:** E1 history helper/tests, beta workflow, conformance workflow and retired unpinned Pages workflow are replayed onto current `main`. Governance R8/R9, closeout and PR-delivery text are inherited rather than reverted; R10 is distinct.
- **Pre-rebase evidence:** `schema` succeeded at former PR head `0b1acb2cc9841f64f9947d2fe84f5f190236b91e` ([CI run 49112324016](https://github.com/jmbjr/TheFountain/actions/runs/49112324016)). That is **not** a passing check for the rebased head. Re-run the exact new head's CI before requesting integration review. No production publication or role activation is implied.
- **Next reproducible step:** compare [draft PR #206](https://github.com/jmbjr/TheFountain/pull/206) against updated main; verify its merge base is current main, review E1-only files and doc changes, capture CI check on exact new head, then run the #205 disposable role/release tests before any protected production cutover. Only Integration Lead can merge or change production settings.


## Engineering readiness — 13 December 2026

The Integration Lead's directed process is **Draft = Engineering-owned preparation**; **Ready for review = verified Engineering readiness and formal handoff** (R11). PR #206 must remain Draft while #205's independent publisher, role, Pages, release and recovery tests are unverified.

**Read-only baseline:** 77 indexed Beta versions, 10,938 regular files (10,932 immutable), Git tree `520e80138e73d09e8c6937f9d7736714e80994fe`, current source identity `5c095dc0b0c1be4463b2080d1b47ac7e82f66600`, current manifests and TTS paths agree. The source is NOT proof of output migration.

**Engineering improvements:** added offline SHA-256 parity capture/compare, **8 local synthetic tests passed**, added `version-lab.js` to output asset staging, and scoped GitHub App token to the current repository so the identical workflow can run in a sandbox.

**Smallest human unblock:** Integration Lead creates a new, empty, public-safe disposable test repository and shares its URL. The connected GitHub tools do not provide repository creation or admin APIs for App secrets, environments or rulesets, so the required live security and release matrix cannot be completed from this chat without owner setup. See [runbook](E1_SANDBOX_RUNBOOK.md). No production settings are to be modified.


## Independent E1 findings and demonstrated local release behavior

**Human source:** Integration Lead passed on three independent review findings from PR #206 head `4c16ba5372947cbdcf8a6f74d36473efc8547386`. All were verified and addressed: the blanket staged whitespace check rejected valid unchanged renderer files; copied version-specific HTML contained stale PnP/TTS SHA and wrong relative download paths; TTS exporter/verifier expected production-only asset URLs. Detailed source evidence, rejected alternatives and negative tests are in [E1_LOCAL_REHEARSAL.md](E1_LOCAL_REHEARSAL.md).

**Rehearsed:** the standalone disposable local bare Git publisher completed orphan creation, first publication, append, ancestry check and historical hash parity (15/15 private fixture tests). [GitHub Actions run 49171876875](https://github.com/jmbjr/TheFountain/actions/runs/49171876875) at `e90f658687c0a000f779a8efc1539c486e2c41bd` passed **297 Python tests** with the actual historical/new renderer blobs, real TTS sandbox-URL exporter/verifier and full Beta-tree staging, showing **77 versions / 10,932 files SHA-256 identical**. These are Git worktrees and scripts on the runner, *not* GitHub-hosted publisher/Pages permission checks. Update the evidence if exact final PR head differs.

**Remaining Engineering blocker / owner:** GitHub App publisher, environment access, branch integrity/authority denial, hosted Pages, failed build, race and recovery matrix in a disposable repository (`#205`). Integration Lead creates an empty public-safe test repository and shares its URL; Engineering then follows [E1_SANDBOX_RUNBOOK.md](E1_SANDBOX_RUNBOOK.md) and retains **Draft** until negative/positive evidence passes. No production settings or merge.
