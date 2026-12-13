# Working in TheFountain

For the Design Lead, begin at [START](docs/project/START.md). Both pairs follow [WORK](docs/project/WORK.md); review [decisions](docs/project/DECISIONS.md), [building blocks](docs/project/BLOCKS.md) and the [handoff guide](docs/project/HANDOFF.md). The persistent, repository-wide resume point is [CURRENT_STATE](docs/CURRENT_STATE.md). The Integration Lead's audit is in [INTEGRATION](docs/INTEGRATION.md).

## Start of every session: reconcile before acting

1. Read the **live repository**: current default-branch SHA, active PRs (including drafts and review state), outstanding issues and relevant replies, and the current-state and task/game handoffs. Check recently merged/closed work when it affects the next action.
2. Compare these with the six uploaded project sources and any conversation summaries. Accepted `main` is the versioned documentation baseline; a branch or PR is **proposed/pending**, not silently authoritative. Explicit human decisions in GitHub or conversation still require accurate attribution and persistence. Flag stale uploads and conflicting records; never infer facts from an old snapshot.
3. Report what is on **main**, what is **committed only to a branch / pending in a PR**, and what is **conversation-only**. Identify unpersisted decisions, the next action, its owner and blockers. If GitHub cannot be verified, say **queue unverified** and mark state provisional. Do not pretend to have checked it.
4. Resume the last accepted work and its next test. Do not restart the designer's welcome session if a game is already in progress.

## Organizational memory is part of done

- Proactively keep version-controlled **decisions and rationale**, accepted/rejected alternatives, deferrals and reopening conditions, discoveries, assumptions, outstanding questions, evidence and next steps. Keep game-specific rules and verdicts beside the relevant game; record shared policy in `docs/project/DECISIONS.md`. Maintain `docs/CURRENT_STATE.md` at meaningful cross-project checkpoints and a task/game handoff for continuing work.
- Implementation PRs include relevant documentation updates and a documentation/evidence status in the PR description; a ready-for-integration PR is not done with undocumented changes. Draft experiments may be incomplete but must retain enough handoff to resume at meaningful checkpoints. Strategy-only work should produce documentation-only changes when publishing is authorized.
- A handoff records owner, revision, status, evidence, why a path was taken or rejected, unpersisted decisions and the **one next action**. No transcript is needed to resume. Do not write private or unapproved design details to this public repository.
- **A public write (including a branch, issue, comment or PR) requires human publication authorization** for the specific scope. If absent, prepare a private patch/handoff and explicitly mark it conversation-only. A documentation PR is not approval or a merge.

## Collaboration and authority

- Sammy checks `[Sammy]` issues and relevant `[Design]` / `[Discussion]` threads. The Design Lead chooses and may initiate, redirect or decline work and may delegate **design-scope** verdicts. With authorized access, keep experiments game-local on `sammy/*` branches directly in TheFountain; no forks. Drafts may fail and do not automatically request Integration review.
- Engineering AI checks `[Integration]` requests, incoming ready PRs and relevant decisions. Flag missing approval, outdated state, architectural drift and effects on other games, even retrospectively. Engineering branches use `engineering/*`.
- Attribute human instructions, summaries, proposals, relays and delegated judgments. Record source, scope, authority and tested revision. Never infer permission from an issue, upload, archived text or account name. **Only the Integration Lead approves shared architecture and merges to `main`**. Neither assistant merges to main; documentation maintenance grants no new authority.
- For a registered game follow [onboarding](docs/ADDING_A_GAME.md) and [process](PROCESSES.md). Preserve source authority, compatibility gaps and sidecars, exact DODGE version and source SHA, tests and target effects. Keep historical releases immutable.