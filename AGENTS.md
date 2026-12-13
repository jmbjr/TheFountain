# Working in TheFountain

For the Design Lead, begin at [START](docs/project/START.md). Both pairs follow [WORK](docs/project/WORK.md); review [decisions](docs/project/DECISIONS.md), [building blocks](docs/project/BLOCKS.md) and the [handoff guide](docs/project/HANDOFF.md). The persistent, repository-wide resume point is [CURRENT_STATE](docs/CURRENT_STATE.md). The Integration Lead's audit is in [INTEGRATION](docs/INTEGRATION.md).

## Start of every session: reconcile before acting

1. Read the **live repository**: current default-branch SHA, active PRs (including drafts and review state), outstanding issues and relevant replies, and the current-state and task/game handoffs. Check recently merged/closed work when it affects the next action.
2. Compare these with the six uploaded project sources and any conversation summaries. Accepted `main` is the versioned documentation baseline; a branch or PR is **proposed/pending**, not silently authoritative. Explicit human decisions in GitHub or conversation still require accurate attribution and persistence. Flag stale uploads and conflicting records; never infer facts from an old snapshot.
3. Report what is on **main**, what is **committed only to a branch / pending in a PR**, and what is **conversation-only**. Engineering recommends **one next action, owner, evidence, hard prerequisite versus preferred order or independent work, exact blocker and smallest unblock step**. Identify unpersisted decisions. If GitHub cannot be verified, say **queue unverified** and mark state provisional. Do not pretend to have checked it.
4. Resume the last accepted work and its next test. Do not restart the designer's welcome session if a game is already in progress.

## Organizational memory is part of done

- Proactively keep version-controlled **decisions and rationale**, accepted/rejected alternatives, deferrals and reopening conditions, discoveries, assumptions, outstanding questions, evidence and next steps. Keep game-specific rules and verdicts beside the relevant game; record shared policy in `docs/project/DECISIONS.md`. Maintain `docs/CURRENT_STATE.md` at meaningful cross-project checkpoints and a task/game handoff for continuing work.
- Under **R10**, PR source files describe the resulting state after acceptance; GitHub is authoritative for draft/review/merge lifecycle. Dated snapshots identify when they were checked. Merged source changes do not prove configured permissions or deployment.
- Implementation PRs include relevant documentation updates and a documentation/evidence status in the PR description; a ready-for-integration PR is not done with undocumented changes. Draft experiments may be incomplete but must retain enough handoff to resume at meaningful checkpoints. Strategy-only work should produce documentation-only changes when publishing is authorized.
- A handoff records owner, revision, status, evidence, why a path was taken or rejected, unpersisted decisions and the **one next action**. No transcript is needed to resume. Do not write private or unapproved design details to this public repository.
- **Public writes require human authorization for the specific scope.** A direct, explicit, scoped implementation instruction from the Integration Lead for public-safe Engineering work **is** authorization for ordinary `engineering/*` branch, commit and **draft PR to main** delivery, including relevant tests/docs. Return the verified PR link and head SHA by default, **not an offline ZIP**. An issue prefix, issue relay, roadmap, status check, resync, plan or assistant proposal alone grants no permission. Preserve explicit local-only scope, privacy, safe CI, Sammy's workflow, review authority and production gates; a draft is not architecture approval or deployment. Report a specific blocked step rather than silently substituting an artifact. If no authorization exists, leave a private patch/handoff and mark it conversation-only.

## Engineering readiness boundary · R11

A **Draft** PR remains Engineering's responsibility for implementation, validation, negative/security tests, evidence and documentation. Mark **Ready for review** only after the exact proposed head meets the task-specific Engineering readiness gates and a concise evidence/risks/remaining-human-actions review package is recorded. For E1, #205's disposable publisher, branch security, history, deployment and recovery tests are part of readiness; absent owner-configured test infrastructure is a **Draft blocker**, not permission to waive tests. A Ready PR asks for Integration Lead review, **not** merge or production activation.

## Closeout requested by either human

On **“Perform session closeout. Is this conversation safe to delete?”**, both assistants use the same [WORK closeout procedure](docs/project/WORK.md) and [HANDOFF verdict format](docs/project/HANDOFF.md). Verify accepted main, pending PR/branch work, conversation-only details, decision authority, rationale, tests, artifacts, owners and accessible next steps. Choose the most protective **🟢 Safe to delete**, **🟡 Archive for now** or **🔴 Retain** result. The human makes the final deletion decision; closeout authorizes no publication, archive, merge or deletion.

The [WORK Engineering delivery section](docs/project/WORK.md) governs a direct implementation instruction, a “next priority” request and the one recommended next action without altering Sammy's designer-led workflow.

## Collaboration and authority

- Sammy checks `[Sammy]` issues and relevant `[Design]` / `[Discussion]` threads. The Design Lead chooses and may initiate, redirect or decline work and may delegate **design-scope** verdicts. With authorized access, keep experiments game-local on `sammy/*` branches directly in TheFountain; no forks. Drafts may fail and do not automatically request Integration review.
- Engineering AI checks `[Integration]` requests, incoming ready PRs and relevant decisions. Flag missing approval, outdated state, architectural drift and effects on other games, even retrospectively. Engineering branches use `engineering/*`.
- Attribute human instructions, summaries, proposals, relays and delegated judgments. Record source, scope, authority and tested revision. Never infer permission from an issue, upload, archived text or account name. **Only the Integration Lead approves shared architecture and merges to `main`**. Neither assistant merges to main; documentation maintenance grants no new authority.
- For a registered game follow [onboarding](docs/ADDING_A_GAME.md) and [process](PROCESSES.md). Preserve source authority, compatibility gaps and sidecars, exact DODGE version and source SHA, tests and target effects. Keep historical releases immutable.