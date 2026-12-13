# E1 disposable-repository rehearsal (Engineering / Integration Lead)

**Scope:** disposable test repository only. **Owner:** Integration Lead. **Source:** [E1 PR #206](https://github.com/jmbjr/TheFountain/pull/206), [security checklist #205](https://github.com/jmbjr/TheFountain/issues/205). **Status:** setup and live permission tests not yet performed. Do not copy production credentials, private game material or secrets. Do not run destructive tests on TheFountain.

## First human action — create an empty test repository

1. On GitHub, create a new empty repository under your control, e.g. `TheFountain-E1-sandbox`, **not a fork**. Use **public** visibility for public-safe source/fixtures, or private only if your plan supports the relevant Pages/ruleset/environment tests.
2. In the **test repository only**, open **Settings → Actions → General** and temporarily disable Actions while seeding the test main. No production changes.
3. From a checkout of the reviewed E1 branch, copy the already-public code to test `main`. Example in your own terminal (replace owner/repo):
   `git clone --branch engineering/e1-protected-beta-release https://github.com/jmbjr/TheFountain.git e1-test-source`
   `cd e1-test-source`
   `git remote add sandbox https://github.com/OWNER/TheFountain-E1-sandbox.git`
   `git push sandbox HEAD:refs/heads/main`
   Confirm the copied source SHA is the E1 PR head; no test secrets go into source.
4. Capture an immutable baseline **outside** the working tree:
   `python tools/e1_release_audit.py baseline --root . --file ../e1-history-baseline.json`.
   At the 13 Dec checkpoint, source Beta Git tree `520e80138e73d09e8c6937f9d7736714e80994fe` had 77 versions, 10,938 regular files (10,932 immutable), zero Git symlinks. These are read-only main facts, **not** output/deployment verification.

## Human-owned configuration — test repository ONLY

5. Create a **separate test GitHub App** under **Settings → Developer settings → GitHub Apps**. Give it Contents **read/write**, default Metadata read, no unnecessary permissions. Disable webhooks if unused. Install it on the **sandbox only**. Keep the private key secret, never paste it into chat/PRs.
6. In test repo **Settings → Environments**, create `beta-publisher`; choose **Selected branches and tags → main only**. Add environment variable `E1_BETA_PUBLISHER_APP_ID` and environment secret `E1_BETA_PUBLISHER_PRIVATE_KEY`. Do **not** use repository-wide secrets. **Optional nonsecret variable** `E1_BETA_SITE_BASE_URL` sets the sandbox Pages site root (e.g., `https://OWNER.github.io/TheFountain-E1-sandbox`) for custom domains; otherwise the workflow derives it from the repository owner/name. Verify emitted TTS asset links belong to the sandbox site, not production. The workflow's app-token action scopes its `repositories` input to this sandbox repo. If branch restrictions are unsupported, stop.
7. In test repo **Settings → Rules → Rulesets**, create two **branch** rulesets targeting exactly `beta-release`:
   - **Beta Release Authority**: Restrict creations and Restrict updates, bypass **only the installed test App**, **Always allow** direct pushes.
   - **Beta Release Integrity**: Restrict deletions and Block force pushes, **empty bypass list** even for that App.
   Inspect disabled settings, then activate **only in the sandbox**. Do not exempt all writers, admins or the generic Actions bot.
8. In test repo **Settings → Pages**, use **GitHub Actions** as the source. In **Settings → Environments → github-pages**, restrict deployment to **Selected branches and tags → main** (the trusted deploy workflow ref, *not* the output branch). Re-enable sandbox Actions. Create equivalent sandbox main rulesets for negative main-role tests, but don't assume production rulesets are effective.

## Live test matrix — record actual evidence before PR readiness

| Check | Controlled sandbox action | Evidence to capture |
| --- | --- | --- |
| Publisher first release | Push a harmless owner change on sandbox main; wait for Beta build/deploy | Trigger SHA, App publisher identity, output `beta-release` creation, Pages run and ref |
| Publisher append | Push a second safe main change | Second output commit, preserved first asset hashes and source identities |
| Historical parity | Fetch `beta-release`, worktree add `../e1-output`, then `python tools/e1_release_audit.py compare --root ../e1-output --file ../e1-history-baseline.json` | 77 old versions and ALL original immutable bytes retained, exact observed counts, manifests, downloads |
| Collaborator denial | Invite a **test-only** normal Write collaborator to the sandbox; let them open a `sammy/*` draft; attempt release branch create/update/delete/force push and direct main update/merge | Success on own draft, explicit denials on protected refs, actor and ruleset details |
| Workflow denial | Make a **test-only** contributor branch workflow attempt to request environment `beta-publisher`; do not print secrets | Branch-restriction denial; credential not exposed or minted |
| App integrity denial | Attempt forced update and deletion with the App identity on sandbox | Both rejected; normal append still succeeds |
| Required checks | Docs-only, workflow-only and game-only sandbox PRs; test invalid/fixed input | Stable `schema` check present and correctly fails/passes; blocked merge on failure |
| Stale source | Queue two main source updates; rerun an older revision | Superseded build cannot replace newer output/site; SHA matches deployed artifact |
| Build failure | Deliberately fail exporter/verification on sandbox main after one good deployment | Build fails; no later deploy; old site stays live; repaired next commit works |
| Deploy failure | Make sandbox deploy step fail *after* successful output branch publish | Historic branch remains append-only; old Pages site intact; next trusted main commit recovers |
| Owner main rules | Test allowed Integration merge and denied collaborator direct update with sandbox main rulesets active | Actual ruleset/role results, required check and review evidence |

**Do not claim a live result from this table until the run URL, actor, expected/observed outcome, source SHA, and any caveat are captured.** If a test fails, record it and leave PR #206 Draft; return design changes to Engineering. Never relax production protections to make a failed rehearsal pass.

## Readiness handoff and production boundary

**Draft:** Engineering owns unfinished preparation and the required sandbox matrix. **Ready for review:** Engineering has exact-head CI, passing positive/negative publisher/role/release/recovery evidence, immutable-history parity, a reproducible handoff and explicit remaining human production actions. Mark GitHub Ready for review only then; it does not approve merging or production.

**After human acceptance only:** (1) confirm test-proven output branch and publisher identity; (2) configure production App and main-only `beta-publisher` environment; (3) configure production `beta-release` Authority/Integrity rulesets; (4) configure Pages GitHub Actions and main-only `github-pages`; (5) Integration Lead merges PR #206 and observes first release; (6) compare all historical hashes, manifests and site source; (7) only then activate existing main rulesets and test owner/collaborator access; (8) consider granting write access and close #205 after sign-off. On failure, stop and use the test-proven recovery from a reviewed new trusted main revision, not a force push.


**Earlier local Engineering verification (not hosted sandbox):** [independent findings and local rehearsal](E1_LOCAL_REHEARSAL.md) covers real source renderer bytes, byte-preserving output staging, two local bare-remote releases, 77-version full-history SHA-256 parity, revision-link paths and sandbox URL generation/verification. The sandbox test must additionally verify the *actual* GitHub App publisher/denial rules and Pages host/ref. Set `E1_BETA_SITE_BASE_URL` only when a nondefault Pages host is required; never point sandbox test assets to the production TheFountain Pages host.
