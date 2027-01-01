# TheFountain roadmap

TheFountain connects game design, reusable assets and playable builds. Our test for Digital Ensemble Engineering is simple. Can a designer try one decision, show what happened and leave enough evidence for another person or assistant to reproduce it and make the next change?

**31 December 2026** · Engineering summary of Integration Lead direction, checked against [main at df434d2](https://github.com/jmbjr/TheFountain/tree/df434d2e8381257d685967d2df77e4cd9f611675) and the [open issues](https://github.com/jmbjr/TheFountain/issues?q=is%3Aissue+is%3Aopen). Use the linked issues for live checklists and the [current-state handoff](docs/CURRENT_STATE.md) to resume work. Verify older handoffs against the latest merges.

## Where to start

| Goal | Next step | Owner |
| --- | --- | --- |
| Make or continue a game | [Start with Sammy](docs/project/START.md) or resume the last playtest. Try both outcomes of one choice, record what to keep or change, and leave the next test. | Design Lead and their assistant |
| Try Galaxy feedback | Verify the public and isolated releases separately, then run the [phone and desktop checks](https://github.com/jmbjr/TheFountain/issues/231#remaining-checks). | Integration Lead, with Engineering verification |
| Learn the tools | [Make a feedback report](docs/onboarding/feedback.md) and [try Windpost](docs/onboarding/windpost.md). Record any help needed in the [#252 trial](docs/onboarding/HANDOFF.md#human-trial). | Integration Lead and Engineering |

The Design Lead chooses the game and its priorities. The Integration Lead owns shared architecture, release decisions and merges. New collaborator write access depends on E1 below. Design, read-only onboarding and local exercises can proceed independently.

## SpaceTraders · verify the player experience

The immediate question is whether a player can find their ship, compare nearby systems and explain a problem without losing the view. [#231](https://github.com/jmbjr/TheFountain/issues/231) owns this roadmap and its [security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline).

- **On main.** Keep First Delivery and the sample fleet available for practice. Preserve anonymous live exploration independently of the isolated read-only fleet client. [#245](https://github.com/jmbjr/TheFountain/pull/245) added cached observations, refresh choices, filter layers and saved Galaxy views. [#251](https://github.com/jmbjr/TheFountain/pull/251) added portable feedback on both Galaxy paths.
- **Release checks.** The [public Pages workflow](https://github.com/jmbjr/TheFountain/actions/runs/53046807380) succeeded. Verify the served revision and anonymous journey. Cloudflare Direct Upload is a separate release. Check its four files, served headers and provider controls. [#234](https://github.com/jmbjr/TheFountain/issues/234) retains private verification and authorization decisions. Use mocks for automated private tests and keep real credentials and session captures out of evidence.
- **Player checks.** The earlier Android test displayed all 7,048 systems in that reset. The new [feedback walkthrough](game/spacetraders/docs/feedback.md) still needs physical phone and desktop evidence. Try marking a control, dictating or typing a note, continuing exploration, and reopening an export. Record what the player could explain and where they needed help.

Use those observations to choose the next improvement. Flight, trading commands, unattended play, custom map entities and device ports remain parked until the Integration Lead selects a goal.

## Onboarding · teach through a real task

[#252](https://github.com/jmbjr/TheFountain/issues/252) owns the [task guide](docs/onboarding/README.md) to finding the right document, using the tools and handing off a result. A newcomer should produce something useful, and a returning contributor should resume from the evidence without repeating setup. Record where help was needed. The one-time [welcome offer](https://github.com/jmbjr/TheFountain/issues/201) and [War learner trial](https://github.com/jmbjr/TheFountain/issues/223) were retired. The War example remains available. No learner verdict was recorded.

[#208](https://github.com/jmbjr/TheFountain/issues/208) covers how Domain Leads and assistants join and work together. Use the [requirements comparison](docs/onboarding/reconciliation.md) to review the [#210 pilot](https://github.com/jmbjr/TheFountain/pull/210) against accepted main, including assistant continuity, privacy and authority boundaries. Only propose retiring #210 once the replacement is accepted and any remaining work has an owner.

## Reusable capabilities

### Feedback and the digital thread

[R13](docs/project/DECISIONS.md) and the [Feedback contract v2](framework/feedback/v2/README.md) landed in [#248](https://github.com/jmbjr/TheFountain/pull/248). The Galaxy adapter uses version 3 scene reports for changing views. A reviewer can follow a numbered mark through the selected instance and control to its capability and exact implementation, then trace back to the original observations.

Keep the reporter’s words and build together. Record interpretation, changes, verification and human acceptance separately. Show gaps when an element cannot be identified safely. Each new game or editor needs its own coverage and privacy checks.

### Custom Asset Tool (CAT)

[#249](https://github.com/jmbjr/TheFountain/pull/249) merged R14 and the [CAT contract v1](framework/cat/v1/README.md). In the Windpost proof, the keeper and a signal bell share one ability. Change its cooldown once, inspect both consumers, compare two target profiles and see why an unsupported export is blocked. Earlier selections retain their original revisions.

Use this proof to teach where an edit belongs and how to read compatibility and impact reports. A graphical editor, production exporter or new target needs a concrete design use case and separate approval.

### DODGE composition and reuse

[#213](https://github.com/jmbjr/TheFountain/issues/213) is on hold. The War study demonstrated rule isolation. [DODGE #51](https://github.com/jmbjr/DODGE/pull/51) demonstrated that Web and print preserve the same eight card identities in order. Physical scale, duplex alignment and suit visibility still need separate checks.

Resume when the Integration Lead selects a distinct second game or another explicit verification goal. For the second game, reuse the deck and show that changing War’s rank rule leaves the other game unaffected.

## Engineering priorities

### E1 · Protect source and releases before granting write access

The Beta workflow still commits generated output to `main`. Pages then checks out `main`. [Draft #206](https://github.com/jmbjr/TheFountain/pull/206) proposes a separate `beta-release` branch, a dedicated publisher and deployment of the exact build artifact. The Integration Lead still needs to decide whether to retain that design or evaluate a simpler publication path.

Keep the [#205 checklist](https://github.com/jmbjr/TheFountain/issues/205) and [integration safeguards](docs/INTEGRATION.md) in force. Engineering can rehearse on a disposable repository once the Lead provides one. Before activation, verify contributor and publisher permissions, required checks on every eligible PR, historical URLs and files, failed builds, deployment and recovery. A collaborator must be able to open a draft from `sammy/*` without permission to push or merge into `main`. Verify that an Integration Lead merge still publishes the intended revision.

### E2 · Self-service previews

The goal is to let designers try a draft on a phone without requesting a deployment. Hosting and privacy remain open. Prefer E1 before rollout. Preview design can proceed independently.

| Channel | What to preserve |
| --- | --- |
| Stable | Accepted experiences until deliberately replaced. |
| Beta | Integrated builds and immutable historical releases. |
| Experimental | One isolated, temporary preview per open PR, including drafts. |

Build on open, update and reopen. Show game, PR, branch, built and attempted revisions, time, status and supported downloads in a browsable index. Keep publication credentials away from experimental code. A failed update should mark the previous working link stale. If no build succeeded, show the failure without a play link. Reject late jobs, remove files and links on closure or merge, and support manual cleanup.

Verify the entire phone journey through failure, recovery, closure, removal and reopening while Stable and Beta remain unchanged.

### E3 · Validator identity

[#212](https://github.com/jmbjr/TheFountain/pull/212) implemented R5 for registered semantic validators. Keep the source-version check before import and verify the loaded profile ID and version before running hooks. Preserve rejection tests for missing or mismatched identities. Hashing remains deferred. See the [E3 handoff](docs/E3_VALIDATOR_IDENTITY_HANDOFF.md).

## Keep the roadmap current

GitHub carries decisions across sessions. Check [START](docs/project/START.md) on accepted main for the current six-file edition. #252 follows Edition 10 with Edition 11. Refresh portable copies from one accepted revision. Drafts #206 and #210 predate this edition and must reconcile their overlapping changes before integration.

Follow [WORK](docs/project/WORK.md) and the [decision record](docs/project/DECISIONS.md). Use the [handoff guide](docs/project/HANDOFF.md) to record the owner, rationale, tested revision, limits and next reproducible step. Keep [parked projects](docs/archive/RESUME.md) off the active queue until their restart conditions are met.

For an authorized delivery that finishes an issue, use `Closes #<number>` in the PR description targeting the default branch. Use `Refs #<number>` for partial work or continuing trackers. Give independent follow-up checks a named owner and an open home before closing the delivery. Record deployment and human acceptance separately.
