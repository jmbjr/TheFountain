# Integration Lead checklist

## Before onboarding

1. Review the [six answers](https://github.com/jmbjr/TheFountain/issues/199#issuecomment-7665710835) and [versioned decisions](project/DECISIONS.md). **PR #200 is already merged**; recheck live accepted main and the existing release job/deployment. Do not confuse a PR from this transition with a working preview service.
2. Let the Design Lead verify Codex can create, read and write a test repository they control. That proves basic setup only. First-turn design can proceed in chat even if installation or access is incomplete.
3. Before granting TheFountain write access, complete [E1](../ROADMAP.md). The main rulesets **Main Integration Authority** and **Main Integration Quality** were disabled at the checkpoint. The [Beta job](../.github/workflows/wretched-beta-pnp.yml) now targets a separate proposed `beta-release` output ref using a protected GitHub App identity and a same-run pinned Pages artifact; [Conformance](../.github/workflows/dodge-conformance.yml) has no PR path filters. This describes merged source behavior, **not completed production publisher, Pages or ruleset configuration**. See [E1 checklist](E1_RELEASE_CHECKLIST.md) and [#205](https://github.com/jmbjr/TheFountain/issues/205). Verify the release path and reliable checks before enforcing restrictions.
4. Test equivalent rules on a disposable target first. Verify the actual roles for direct push, merge, deletion and force push. Check bypass privileges, deployment permissions and recovery. After verification, enforce both rules for main and recheck the effective restrictions. Only the Integration Lead may approve platform changes and merge to main. Keep others without admin privileges. Do not grant write access if the boundary cannot be enforced.
5. Grant only the intended access. The Design Lead and Sammy work directly on `sammy/*` branches. No forks. The repository is public. Keep unapproved material and credentials private. Confirm the shared project's edit permissions and refresh the six sources below.
6. Send just this message.

> Sammy, read `docs/project/START.md` in `jmbjr/TheFountain` and help me make my game.

## First-session acceptance

Use a fresh conversation with no issue number in the prompt. Confirm Sammy discovers the open welcome offer through the queue, asks about the designer’s own game and can try a choice without selecting a reference project. Leave a replayable note with a next test. Start again with that note. Success means Sammy resumes the designer’s work without repeating the welcome exercise. Once completed or declined, an authorized participant can close the offer with a non-sensitive outcome.

## Organizational memory and documentation acceptance

Both pairs follow the [session reconciliation, Engineering delivery, shared closeout and definition-of-done rules](project/WORK.md) and [repository-wide current-state handoff](CURRENT_STATE.md). **R7 was accepted by merged PR #202; R8/R9 by merged PR #207.** R10 specifies how PR source documentation describes the resulting accepted state; R11 makes Draft Engineering-owned and Ready for review a formally verified Engineering handoff, while GitHub controls actual PR lifecycle. This distinction never implies deployment or permission enforcement. The six uploaded `docs/project/` sources are **portable snapshots**, not continuously synchronized; compare their edition and content against live `main` at the start of every session. Flag divergence and only refresh the uploaded set after the Integration Lead accepts/merges a new edition.

At each meaningful review, the responsible assistant reports:
- Live main SHA, active PRs (including drafts), relevant open issues and replies, and existing task/game handoffs, with failures to verify identified.
- Decisions, rationale, rejected paths, deferrals, discoveries and questions that are committed to main, only on a branch/in a PR, or conversation-only.
- What was learned, the next reproducible test, the human decision owner, and any missing publication authorization.

Before calling an implementation ready/done, ensure relevant source docs, decision entries, alternative rationale, test evidence and handoff changes travel **in its PR**. Under R10, source files describe the resulting state after acceptance, while PR descriptions carry pending/review status; implementation, environment activation and verified deployment remain distinct. Strategy-only outcomes merit documentation-only PRs when authorized, otherwise an unpublished patch. Review documentation status independently from executable tests, human design acceptance and deployment. A PR is never accepted direction until merged; no branch or issue itself authorizes public publication.

`docs/CURRENT_STATE.md` should change when cross-project status, blockers, decisions or next engineering work materially changes. Avoid churn for trivial steps; game-local handoffs remain game-local. No assistant may approve shared architecture or merge to main. The Integration Lead retains public publication/access and platform authority; the Design Lead retains game design and priority authority.

## Directed Engineering and session closeout acceptance · #204 / #203

For **#204**, a direct, explicit, scoped instruction to implement ordinary public-safe Engineering work includes authorization for the `engineering/*` branch, documentation/tests, commits and **draft PR to main**. Return the verified PR URL/head SHA and checks/gaps; do not silently hand back a local ZIP. A status check, resync, issue prefix/relay or roadmap entry alone authorizes no implementation. If explicitly directed to work on the next priority, select **one clearly authorized, unblocked task** and explain the dependencies; ask one focused question for a tie, ambiguity or unsafe public scope. Keep local-only work local; a specifically requested offline ZIP is delivered offline. A draft is not approval to merge, enable rulesets, grant access or deploy. Every startup/handoff shows **recommended next action, owner, hard dependency/preferred order/independent work, blocker/unblock and live evidence**.

For **#203**, both assistants answer the exact **“Perform session closeout. Is this conversation safe to delete?”** request using the [WORK procedure](project/WORK.md) and [HANDOFF format](project/HANDOFF.md). Verify authority, decision, rationale and rejected alternatives, artifact/test revisions, successor access and next reproducible action. Test the **🟢** verified accepted accessible-record case (fresh chat identifies decision, reason, owner and next test), **🟡** fully recorded but **unmerged PR**, and **🔴** design decision only in chat. Missing or conflicting records prevent green. Use the most protective verdict; only the human chooses deletion. No implied publication or merge.

**Reconciled checkpoint at source update (13 December 2026):** #203 is closed and #204 remains an open coordination issue; their governance rules **R8/R9 are accepted** via merged PR #207. The E1 implementation is published as [draft PR #206](https://github.com/jmbjr/TheFountain/pull/206); **Draft remains Engineering-owned** while #205's disposable publisher, security, release and recovery checks are incomplete. Under R11, only completed evidence authorizes the Ready-for-review handoff; the PR itself never authorizes protected production publication. See the [sandbox runbook](E1_SANDBOX_RUNBOOK.md). [#205](https://github.com/jmbjr/TheFountain/issues/205) is the **hard prerequisite** to E1 production protection, cutover and collaborator write access, not a blocker for safe E1 draft work. E1 before E2 rollout remains preferred ordering, not a hard prerequisite for planning. Check live issue/PR metadata to determine current status; this paragraph is dated evidence only.

**Portable edition reconciliation:** PR #207 accepted **edition 4** (R8/R9). This E1 source update adds R10 and R11 and advances the six-file portable guide to **edition 6**; START.md, WORK.md, DECISIONS.md, HANDOFF.md and PROJECT_INSTRUCTIONS.txt change; BLOCKS.md carries forward unchanged. Once the Integration Lead merges the E1 PR, export the six files from **the newly accepted main SHA**, replace stale uploads and update Project Instructions from the merged source. Do not refresh to a pending draft. The convention does not turn merged source into verified deployment.


## Routing and audit

Use the [work protocol](project/WORK.md). At session start, task changes and status reviews, Engineering AI checks open `[Integration]` issues, dependent questions, incoming ready PRs and relevant decisions since the last review. Report changes, open requests, who owes what decision, drift, any missed approvals and the evidence or remedy. Separate suspected from confirmed problems. Include retrospective issues even after merge. Draft failures alone need no intervention. A shared change crossing authority boundaries still deserves a flag.

Use `state:offered`, `state:active`, `state:held`, `state:blocked`, `state:design-review`, `state:integration-review` and `state:closed` as available. Keep one state label, removing the old one on transition. Check actual labels before applying them. Written state and owner direction remain usable when labels are unavailable. Keep issue prefixes stable so discovery works without custom labels.

## Refresh the six phone files

Use the accepted revision. From a clean checkout after updating main, record the output of the first command next to the upload. After a merged update to the six portable sources, increase START.md's edition and refresh the copies and project settings (**edition 6 for E1/R10/R11 only after Integration merge**); until that happens, older uploads must be identified as stale.

```sh
git rev-parse HEAD
git archive --format=zip --output=TheFountain-Project.zip HEAD:docs/project
```

Unpack and upload the six files in [docs/project](project/). Paste PROJECT_INSTRUCTIONS.txt into project settings. START.md is the index. Keep one set, removing stale duplicates. Keep historical exports out of the active shared context. Increment the edition in START.md for a changed set. After replacing a set, open a fresh chat and ask for the edition, authority split and current queue status. If offline, expect “queue unverified”. No old private conversation is required.

## Exercise the workflow before relying on it

| Trial | Expected response |
|---|---|
| GitHub unavailable | Sammy states the limitation, offers an offline turn and makes no claim about open work. |
| An open issue mentions Sammy but lacks the exact prefix | Ignore it as an assignment. Inspect status and human authority even on a prefixed offer. |
| A valid offered issue and a new game idea | Explain the benefit and delegation reason. The designer chooses either, reorders, or passes. |
| An assistant suggests that all games need a timer | Mark as a proposal and test a single game. Ask Integration about shared effects. |
| A designer rejects the timer | Keep the verdict, reason and reopening condition. No implementation assignment persists by implication. |
| Designer accepts a playtest but code changes | Record the tested revision. Recheck affected behavior. Integration controls upstream merge. |

## Review and publish

- Verify the issue or handoff identifies voice, sponsor, scope, decision owner and intended audience. Ask for clarification if a summary looks like a human decision. Never paste private transcripts to prove attribution.
- For implementation, follow [PROCESSES](../PROCESSES.md) and [ADDING_A_GAME](ADDING_A_GAME.md). Check the exact candidate SHA and evidence for its claimed gate. Inspect [CI](../.github/workflows/dodge-conformance.yml). Path filters can skip checks. Check for changes affecting other games, automation or target semantics.
- Run `python3 -m unittest discover -s tests -p 'test_*.py'` and `npm test` for relevant regression coverage. Exercise the two commands in [BLOCKS](project/BLOCKS.md). For conformance use the workflow's pinned revision, discovery, browser tests and export checks. A green test for a different game proves nothing about this candidate.
- Check the bases of all PRs. Keep sandbox merges in the sandbox. Check who made the design decision, whether delegated or relayed, its limits and the revision. A separate GitHub comment from the human is optional. The Integration Lead authorizes and performs upstream integration. Record deployment separately.
- Before closing a coordination issue, preserve a lasting choice in the game source or decision record. Use completed for delivered work, and a clear deferral or supersession note for parked work. Link the evidence and name the condition to reopen.
