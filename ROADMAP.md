# Current direction

## SpaceTraders · current commission

The Integration Lead selected [#250](https://github.com/jmbjr/TheFountain/issues/250) following #244 and merged #245. Capture several Galaxy usability observations on either origin and review one portable document. [Draft #251](https://github.com/jmbjr/TheFountain/pull/251) applies #246 and merged #248. Preserve the remaining [#231 roadmap and security gates](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline), including #233, #234 and #242 verification. No parallel gameplay expansion.

**Now** · Help the Design Lead and Sammy make their own game. [Start here](docs/project/START.md). [#201](https://github.com/jmbjr/TheFountain/issues/201) offers a first turn, with no assigned game or mandatory deliverable. A returning session picks up the next test from the last handoff.

**Decided** · The Integration Lead answered [R1–R6](https://github.com/jmbjr/TheFountain/issues/199#issuecomment-7665710835). The [decision record](docs/project/DECISIONS.md) explains why. Approval of a capability below does not mean the capability is running.

## Organizational memory · both collaborating pairs

The Integration Lead has directed a persistent documentation operating procedure (R7 in [DECISIONS](docs/project/DECISIONS.md)). Every session reconciles live GitHub against the uploaded sources; both pairs maintain decisions, rejected paths, deferrals, evidence and next steps in version control. The [current-state handoff](docs/CURRENT_STATE.md) carries shared progress between fresh conversations. Documentation accompanies implementation PRs and is part of done; strategy-only documentation PRs require publication authorization. **R7 was accepted on main by merged PR #202; R8/R9 (#204/#203) and portable edition 4 by merged PR #207.** #209 reconciles the post-merge records without changing policy; see [current state](docs/CURRENT_STATE.md) for dated task and portable-edition status. This changes no permission, merge or design-acceptance boundary.

## Engineering backlog · Integration owns these

### E1 · Protect main without breaking releases — before granting write access

The two main rulesets are configured and disabled. The Beta job still pushes to main. The conformance workflow skips some paths. Separate release output from direct main writes, preserve historic builds, test deployment and ensure any required check reports a result on every eligible PR. See the [setup checklist](docs/INTEGRATION.md).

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

R5 implementation is in `tools/validate_registered_dodge.py`: compare the loaded validator’s profile ID and version with the declaration and versioned source before invoking stage hooks. Both existing validators advertise identity. The #174 source-version rejection remains before import. See [E3 handoff](docs/E3_VALIDATOR_IDENTITY_HANDOFF.md) for exact-revision acceptance evidence; implementation and Integration acceptance are separate.

**Done when** matching profiles pass and missing identity, wrong ID and wrong version fail before hooks run, with negative fixtures and updated [onboarding evidence](docs/ADDING_A_GAME.md). No language-specific rule is added to DODGE. Hashing remains deferred.

### Feedback and reusable assets

[#248](https://github.com/jmbjr/TheFountain/pull/248) merged Edition 9, R13 and [Feedback contract v2](framework/feedback/v2/README.md). Physical-phone usability, human acceptance and per-product adoption remain separate. [#247](https://github.com/jmbjr/TheFountain/issues/247) evaluates the [CAT contract v1](framework/cat/v1/README.md) with original synthetic fixtures. Review exact revisions, blocked targets and both observation paths first. Any graphical authoring, actual exporter, upstream change or deployment needs separate scope. See [current state](docs/CURRENT_STATE.md) for owner and evidence.

## What we will learn

Can the designer demonstrate one meaningful choice and leave the next test clear enough that a different session can reproduce it? Track hidden assumptions and any work Integration had to reconstruct. Keep [parked projects](docs/archive/RESUME.md) off the queue unless deliberately resumed.
