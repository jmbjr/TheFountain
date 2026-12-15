# Integration Lead checklist

## Before onboarding

1. Review the [six answers](https://github.com/jmbjr/TheFountain/issues/199#issuecomment-7665710835) and [versioned decisions](project/DECISIONS.md). **PR #200 is already merged**; recheck live accepted main and the existing release job/deployment. Do not confuse a PR from this transition with a working preview service.
2. Let the Design Lead verify Codex can create, read and write a test repository they control. That proves basic setup only. First-turn design can proceed in chat even if installation or access is incomplete.
3. Before granting TheFountain write access, complete [E1](../ROADMAP.md). The main rulesets **Main Integration Authority** and **Main Integration Quality** were disabled at the checkpoint. The [Beta job](../.github/workflows/wretched-beta-pnp.yml) pushes directly to main and [Pages](../.github/workflows/pages-after-wretched-beta.yml) publishes after a successful build. [Conformance](../.github/workflows/dodge-conformance.yml) uses path filters. Verify the release path and reliable checks before enforcing restrictions.
4. Test equivalent rules on a disposable target first. Verify the actual roles for direct push, merge, deletion and force push. Check bypass privileges, deployment permissions and recovery. After verification, enforce both rules for main and recheck the effective restrictions. Only the Integration Lead may approve platform changes and merge to main. Keep others without admin privileges. Do not grant write access if the boundary cannot be enforced.
5. Grant only the intended access. The Design Lead and Sammy work directly on `sammy/*` branches. No forks. The repository is public. Keep unapproved material and credentials private. Confirm the shared project's edit permissions and refresh the six sources below.
6. Send just this message.

> Sammy, read `docs/project/START.md` in `jmbjr/TheFountain` and help me make my game.

## First-session acceptance

Use a fresh conversation with no issue number in the prompt. Confirm Sammy discovers the open welcome offer through the queue, asks about the designer’s own game and can try a choice without selecting a reference project. Leave a replayable note with a next test. Start again with that note. Success means Sammy resumes the designer’s work without repeating the welcome exercise. Once completed or declined, an authorized participant can close the offer with a non-sensitive outcome.

## Organizational memory and documentation acceptance

Both pairs follow the [session reconciliation, Engineering delivery, shared closeout and definition-of-done rules](project/WORK.md) and [repository-wide current-state handoff](CURRENT_STATE.md). **R7 was accepted in merged PR #202**; #203/#204 governance additions become policy only after their own draft PR is merged by Integration. The six uploaded `docs/project/` sources are **portable snapshots**, not continuously synchronized; compare their edition and content against live `main` at the start of every session. Flag divergence and only refresh the uploaded set after the Integration Lead accepts/merges a new edition.

At each meaningful review, the responsible assistant reports:
- Live main SHA, active PRs (including drafts), relevant open issues and replies, and existing task/game handoffs, with failures to verify identified.
- Decisions, rationale, rejected paths, deferrals, discoveries and questions that are committed to main, only on a branch/in a PR, or conversation-only.
- What was learned, the next reproducible test, the human decision owner, and any missing publication authorization.

Before calling an implementation ready/done, ensure relevant source docs, decision entries, alternative rationale, test evidence and handoff changes travel **in its PR**. Strategy-only outcomes merit documentation-only PRs when authorized, otherwise an unpublished patch. Review documentation status independently from executable tests, human design acceptance and deployment. A PR is never accepted direction until merged; no branch or issue itself authorizes public publication.

`docs/CURRENT_STATE.md` should change when cross-project status, blockers, decisions or next engineering work materially changes. Avoid churn for trivial steps; game-local handoffs remain game-local. No assistant may approve shared architecture or merge to main. The Integration Lead retains public publication/access and platform authority; the Design Lead retains game design and priority authority.

## Directed Engineering and session closeout acceptance · #204 / #203

For **#204**, a direct, explicit, scoped instruction to implement ordinary public-safe Engineering work includes authorization for the `engineering/*` branch, documentation/tests, commits and **draft PR to main**. Return the verified PR URL/head SHA and checks/gaps; do not silently hand back a local ZIP. A status check, resync, issue prefix/relay or roadmap entry alone authorizes no implementation. If explicitly directed to work on the next priority, select **one clearly authorized, unblocked task** and explain the dependencies; ask one focused question for a tie, ambiguity or unsafe public scope. Keep local-only work local; a specifically requested offline ZIP is delivered offline. A draft is not approval to merge, enable rulesets, grant access or deploy. Every startup/handoff shows **recommended next action, owner, hard dependency/preferred order/independent work, blocker/unblock and live evidence**.

For **#203**, both assistants answer the exact **“Perform session closeout. Is this conversation safe to delete?”** request using the [WORK procedure](project/WORK.md) and [HANDOFF format](project/HANDOFF.md). Verify authority, decision, rationale and rejected alternatives, artifact/test revisions, successor access and next reproducible action. Test the **🟢** verified accepted accessible-record case (fresh chat identifies decision, reason, owner and next test), **🟡** fully recorded but **unmerged PR**, and **🔴** design decision only in chat. Missing or conflicting records prevent green. Use the most protective verdict; only the human chooses deletion. No implied publication or merge.

**Cross-work dependency example at verified baseline `760b7eaa`:** R7/#202 is merged; #201 optional Sammy offer, #203/#204 governance and #205 Beta gate are open; there was **no open PR nor verifiable published E1 implementation**. The report of an E1 private candidate is not proof of public delivery. E1 **source draft/validation** can proceed independently of this documentation, subject to specific E1 direction. [#205](https://github.com/jmbjr/TheFountain/issues/205) is a **hard prerequisite to E1 production protection, publication cutover and collaborator write access**, **not** to draft work. E1-first versus E2 rollout is preferred order; E3 validator work is separately schedulable. Re-query live issues, PRs and rulesets before treating the example as current.

**Portable refresh for #203/#204:** this proposal advances the six-file set from accepted **edition 3** to **edition 4** (START, WORK, HANDOFF, DECISIONS and PROJECT_INSTRUCTIONS are modified; BLOCKS is carried forward unchanged). After the Integration Lead **merges**, export all six files at the **new accepted main SHA**, replace stale Project uploads without duplicates, and paste the *merged* `docs/project/PROJECT_INSTRUCTIONS.txt` into Project Instructions. Do **not** replace accepted Project settings with the branch/PR draft. Open a new chat to confirm edition, current queue and closeout. This includes only documentation, not E1 code, rulesets, CI or release settings.

## Routing and audit

Use the [work protocol](project/WORK.md). At session start, task changes and status reviews, Engineering AI checks open `[Integration]` issues, dependent questions, incoming ready PRs and relevant decisions since the last review. Report changes, open requests, who owes what decision, drift, any missed approvals and the evidence or remedy. Separate suspected from confirmed problems. Include retrospective issues even after merge. Draft failures alone need no intervention. A shared change crossing authority boundaries still deserves a flag.

Use `state:offered`, `state:active`, `state:held`, `state:blocked`, `state:design-review`, `state:integration-review` and `state:closed` as available. Keep one state label, removing the old one on transition. Check actual labels before applying them. Written state and owner direction remain usable when labels are unavailable. Keep issue prefixes stable so discovery works without custom labels.

## Domain onboarding coordination · #208

Use [START](project/START.md) as the one portable entry, [WORK](project/WORK.md) for public-safe registry and routing, and [HANDOFF](project/HANDOFF.md) for the human-reviewed readiness record. The pilot is described in [DOMAIN_ONBOARDING_HANDOFF](DOMAIN_ONBOARDING_HANDOFF.md). Integration confirms new role/namespace/prefix proposals and separately approves access; existing Design Lead/Sammy and Engineering routes are unchanged. Personal practice, read-only orientation and creative turns need not wait for E1; new collaborator writes require E1/#205 verification and explicit access approval. Do not use TheFountain or E1 sandbox for practice or post readiness records automatically.

Portable edition 7 / R12 is coordinated after #206's reserved edition 6 / R10–R11. Prefer #206 merge first; before #208 integration reconcile the actual accepted main, preserve R8–R11 and #209's disposition, resolve shared-file overlap and select the next unused edition/decision ID if ordering changes. Do not export a draft. After acceptance export all six files from the exact accepted main SHA, replace duplicates, paste the matching PROJECT_INSTRUCTIONS.txt and verify a fresh chat with both existing routes and a new-domain welcome. User-side refresh is unverified until confirmed.

### Personal and hybrid environment acceptance

The first pilot finding (relayed by Integration, 15 Dec 2026) changes the workspace assumption, not governance. [START](project/START.md) is permanently linked from README, contains the complete starter, and offers O0 environment choice. [HANDOFF](project/HANDOFF.md) defines one personalized copyable Domain Bootstrap; [WORK](project/WORK.md) defines read-only Ensemble Sync, reviewed Ensemble Update and limitations/mitigations. The personal environment can retain its own assistant and fetch current main without routine portable uploads. In a hybrid environment the human transfers only approved audience-safe records, and the recipient reconciles. Do not require a shared ChatGPT project, do not expose personal settings/preferences and do not infer external memory or credentials. Verify actual tool capabilities and memory/settings behavior in each chosen environment; consult [official Projects help](https://help.openai.com/en/articles/10169521). Shared-project uploads/offline copies remain optional fallback/maintenance under the edition procedure below; personal users do not need to copy six files per revision when Sync succeeds. Confirm no Update-only publication, no unauthorized writes, and that an offline/failed read reports queue unverified. Before acceptance review pilot finding and remaining evidence in [DOMAIN_ONBOARDING_HANDOFF](DOMAIN_ONBOARDING_HANDOFF.md), preserve #206/#209 coordination and R12/edition 7. Do not distribute an unmerged edition as accepted.

### Strategy-review pilot refinement · #210

Integration's direct direction approves continued pilot development, not a GitHub review-ready transition or merge. Send the exact [personal Sammy invitation](DOMAIN_ONBOARDING_HANDOFF.md#copyable-personal-sammy-pilot-invitation) or the [generic pre-merge invitation](project/START.md#authorized-pre-merge-pilot--210). Verify assistant resolves both accepted main and #210's exact head independently, exercises only compatible authorized draft onboarding procedures and does not adopt draft edition/registry or replace accepted uploads. Test retrieval failure with brief queue-unverified disclosure and private creative fallback. A shared-safe Bootstrap seed may be transferred after review; private personalization is performed within the established personal assistant environment, not collected or returned to shared context. The nontechnical acceptance test requires a human-selected meaningful creative outcome before repository/governance lessons, setup or Bootstrap completion. Review actual behavior, not just presence of instructions: concise human-facing response, complete assistant-maintained evidence receipt, one useful next action and any material blocker/approval disclosed. See the handoff matrix; continue existing #206/#209 sequencing and E1 gate.

## Refresh the six phone files

Use the accepted revision. From a clean checkout after updating main, record the output of the first command next to the upload. After a merged update to the six portable sources, increase START.md's edition and refresh the copies and project settings (**edition 4 for #203/#204 only after Integration merge**); until that happens, older uploads must be identified as stale.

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
