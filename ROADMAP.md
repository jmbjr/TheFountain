# Current direction

**Now** · Help the Design Lead and Sammy make their own game. [Start here](docs/project/START.md). [#201](https://github.com/jmbjr/TheFountain/issues/201) offers a first turn, with no assigned game or mandatory deliverable. A returning session picks up the next test from the last handoff.

**Decided** · The Integration Lead answered [R1–R6](https://github.com/jmbjr/TheFountain/issues/199#issuecomment-7665710835). The [decision record](docs/project/DECISIONS.md) explains why. Approval of a capability below does not mean the capability is running.

## Organizational memory · both collaborating pairs

The Integration Lead has directed a persistent documentation operating procedure (R7 in [DECISIONS](docs/project/DECISIONS.md)). Every session reconciles live GitHub against the uploaded sources; both pairs maintain decisions, rejected paths, deferrals, evidence and next steps in version control. The [current-state handoff](docs/CURRENT_STATE.md) carries shared progress between fresh conversations. Documentation accompanies implementation PRs and is part of done; strategy-only documentation PRs require publication authorization. **R7 was accepted by merged PR #202; R8 and R9 by merged PR #207.** R10 establishes the resulting-state documentation convention; R11 establishes the Engineering Draft-to-Ready-for-review handoff. Both travel with E1 source and advance the portable edition to 6. GitHub remains authoritative for PR lifecycle. E1 source acceptance is not proof of production cutover. This changes no permission, merge or design-acceptance boundary.

## Engineering backlog · Integration owns these

### E1 · Protect main without breaking releases — before granting write access

The E1 source implementation routes generated Beta releases to the proposed dedicated `beta-release` output branch through a GitHub App publisher in a protected `main` environment. Pages uses the artifact from the matching successful source-build run; PR conformance runs for all changed paths. The previous source-main generated-output push and moving-main `workflow_run` deploy are removed from source. **This does not establish a configured publisher, protected branch, successful first release, or verified permissions.** Both main rulesets remain disabled until Integration Lead validation. See the [E1 release checklist](docs/E1_RELEASE_CHECKLIST.md), [disposable rehearsal runbook](docs/E1_SANDBOX_RUNBOOK.md), [handoff](docs/E1_HANDOFF.md) and [Integration checklist](docs/INTEGRATION.md). E1 stays Draft until the sandbox publisher, permission, release and recovery matrix is verified.

**Done when** a collaborator can work in `sammy/*` and open a draft, cannot update or merge to main, and an Integration Lead merge still passes checks, builds Beta and publishes the intended site. Verify both roles and automation. Document recovery before enabling enforcement.

### E2 · Self-service previews — early priority

A designer should be able to open a draft PR, see a playable result and iterate without asking Integration to deploy each revision.

| Channel | Lifetime and behavior |
|---|---|
| Stable | Accepted experiences, retained until intentionally replaced. |
| Beta | Latest integrated development with selected historical versions. Preserve existing immutable evidence. |
| Experimental | One latest successful preview per open PR, including drafts. Ephemeral and separate from Stable and Beta. |

- Build on open, reopen and update. Link the preview from a browsable index with game, PR, branch, built revision, latest attempted revision, time and status. Include matching downloads only for supported targets.
- On failure keep the previous working build clearly marked stale. When none has succeeded show the failure without a play link. Older jobs must never replace newer results.
- On close or merge remove the index entry and published preview files. Support manual cleanup, reject late publication after closure and rebuild on reopen.
- Decide hosting privacy, isolate experimental code from production and keep publication privileges out of experimental builds. Treat content in this public repository as public. Hosting choice remains open.

**Done when** the Design Lead can independently test a draft on a phone, see a failed update without losing the earlier working link, recover with a successful revision, close and verify removal, then reopen and rebuild. Stable and Beta must remain unchanged throughout.

### E3 · Executable validator identity — approved, independent of onboarding

Implement R5 in TheFountain’s generic conformance path. Compare the loaded validator’s profile ID and version with the declaration and versioned source before invoking stage hooks. Bring both existing validators into the contract. Keep the existing source-version rejection before import.

**Done when** matching profiles pass and missing identity, wrong ID and wrong version fail before hooks run, with negative fixtures and updated [onboarding evidence](docs/ADDING_A_GAME.md). No language-specific rule is added to DODGE. Hashing remains deferred.

## What we will learn

Can the designer demonstrate one meaningful choice and leave the next test clear enough that a different session can reproduce it? Track hidden assumptions and any work Integration had to reconstruct. Keep [parked projects](docs/archive/RESUME.md) off the queue unless deliberately resumed.
