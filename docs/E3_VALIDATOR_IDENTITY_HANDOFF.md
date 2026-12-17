# E3 · Executable validator identity — implementation handoff

**Voice** · Engineering AI | **Human sponsor / decision owner** · Integration Lead | **Kind** · Directed implementation | **Scope** · R5 / E3 only, 17 December 2026. Direct human instruction authorizes a public-safe engineering branch and draft PR; no merge, E1 resumption, permission/release/workflow change or pending governance adoption.

## Baseline and decision

Accepted main at start: `95ce0f4f83015e5a2d48bf48a4ebea58ed7eb736`. [#173](https://github.com/jmbjr/TheFountain/issues/173) was consolidated into [#199 R5](https://github.com/jmbjr/TheFountain/issues/199#issuecomment-7665710835); [#174](https://github.com/jmbjr/TheFountain/issues/174) landed through #172 (merge `74ff374abea23bf0aea5639736137c967ae8f40e`). Its pre-import profile/source version equality check and regression remain unchanged. #173/#174 are closed. R5 explicitly requires the stronger repository-specific executable ID/version contract; no DODGE spec modification. DIRPS already advertises `dirps@0.1.0`; Wretched lacked constants, now advertises `wretched-demesne@0.1.0` as declared by its DODGE source/profile.

The generic loader checks all loaded modules before any stage hooks execute. Require explicit string constants, fail closed for absent/wrong/non-string values with expected/actual diagnostics. No game-specific branching, no resolver identity requirement. Import-time execution is not prevented; this is consistency checking, not a trust boundary. Rejected declaration-only or optional constants because R5 requires executable identity. Defer content hashing per R5; reopen only on Integration direction.

## Reproduce and accept

- `python -m unittest discover -s tests -p 'test_registered_conformance.py' -v` — includes existing source-version mismatch before import, real registered module identities, matching synthetic module executing source/resolver/resolved stages, and missing/wrong/non-string identity fixtures rejected before any stage/resolver marker. Synthetic test isolates schema validation; the full registered pipeline checks real schemas.
- `python tools/validate_registered_dodge.py --dodge-root ../dodge` — use the CI-pinned DODGE revision `978700d8c2887f65a60930f9e0f2ac8f8963d2f9`; expect both active scenarios to pass. Run all Python/JS and existing workflow checks.
- Exact head evidence: candidate PR's existing conformance workflow checks out and asserts the literal PR head SHA. Inspect its run, job logs and named scenario passes; a pending or failed run is not acceptance. Do not use a synthetic merge SHA or historic #172 CI as fresh E3 evidence. No local checkout available in this session (network DNS unavailable); hosted CI is the full-suite test path. The PR carries the actual candidate head and run evidence; this file intentionally does not self-reference its own commit hash.

## Persistence and coordination

On main before candidate: R5 approved but not enforced, #174 accepted. Candidate branch/PR: generic loader, Wretched constants, negative tests, onboarding/technical and status records. No new shared policy or game rules; no private material or generated release files. #211 merged; #204/#209 closed; edition 5 uploads match main. Pending #206/#210 remain independent and untouched; their proposed editions 6/7 and governance decisions are not accepted. Edition 8 is an implementation-status-only portable refresh candidate; later merges must reconcile overlap in START/DECISIONS/CURRENT_STATE/INTEGRATION. No refresh until accepted.

**Next action / owner:** Integration Lead checks exact-head CI and reviews E3 draft against ROADMAP done criteria. Hard prerequisite: passing exact-head checks; if not available inspect/run the existing conformance job and correct E3 failures only. E1 and #205 are not prerequisites. Do not merge automatically. After acceptance, refresh all six portable files/settings from actual main, and recheck the new main status. No unresolved design authority or gameplay decision.
