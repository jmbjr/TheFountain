# TheFountain — current state and fresh-session handoff

**Snapshot date** · 12 December 2026 (America/Los_Angeles; GitHub timestamps may be 13 December UTC)  
**Verified accepted `main` at snapshot** · `838de1f5b2cb196f42a22b1b3873c1eb37f3b3a4` — bot-generated Wretched Beta release after merged PR #200 (`367ddc81b80a28841208d04dbd24ccb67160aced`).  
**Scope / status** · Repository-wide, public-safe resume note. This file and R7 are **pending in [draft PR #202](https://github.com/jmbjr/TheFountain/pull/202)**, not accepted `main` policy. The live PR revision may advance before merge.  
**Maintainer** · Integration Lead with Engineering AI; Sammy and Design Lead maintain game-local handoffs in their authorized scope.

## First five minutes of every new session

1. Read current `main` `AGENTS.md`, `docs/project/START.md`, `WORK.md`, `DECISIONS.md`, this file and relevant game/task handoffs; capture actual `main` SHA.
2. Search all relevant open issues and comments, active PRs **including drafts**, review/merge status, and the latest relevant merged/closed records. The issue/PR snapshot below can already be stale; do not assume it is still true.
3. Compare the six uploaded project files and settings with the accepted `docs/project/START.md` edition on main. A PR edition is not yet accepted. Flag stale copies and incomplete access. If GitHub cannot be checked say **queue unverified**.
4. Resume the last active handoff without asking for an old chat. Identify who owns the next decision, what is blocked, and what can proceed independently. State accepted-main facts separately from pending PR/branch changes and conversation-only items.

## Current work and routing at snapshot

| Work | Evidence / last known status | Owner / next action |
|---|---|---|
| Collaborator onboarding SOP | PR [#200](https://github.com/jmbjr/TheFountain/pull/200) merged; six-file edition **2** accepted on `main` before this proposal. | Integration Lead accepts any replacement edition; re-upload portable files and project setting only after merge. |
| Optional first design turn | Open [#201](https://github.com/jmbjr/TheFountain/issues/201); no assigned game. | Design Lead chooses whether to use the offer. Sammy resumes an existing game handoff if present. |
| Open PRs and requests | **1 open draft PR** ([#202](https://github.com/jmbjr/TheFountain/pull/202), this documentation SOP), **1 open issue** (#201), **0 open `[Integration]` issues at checkpoint**. The GitHub issues API also lists PRs; count them separately. | Integration Lead reviews #202; re-query live GitHub before every session and checkpoint. |
| E1 — main protection and release path | Not implemented. Both main rulesets configured but disabled; Wretched Beta workflow still commits generated output directly to `main`; CI has path-filtered runs. | **Next engineering implementation**, after Integration Lead authorizes it. Test safe release publishing, check coverage and role restrictions before new write access. |
| E2 — self-service experimental previews | Approved, not deployed; hosting privacy/isolation not selected. | Integration Lead decides hosting architecture and priority after E1. |
| E3 — validator module identity | Approved (R5), incomplete; generic runner compares profile/source versions but not loaded module identity. | Engineering implements profile ID/version checks and negative tests when scheduled. |
| Wretched TTS & Scenario 02 | #160 ten-bag human Tabletop Simulator check outstanding; #159 follows. #73 supply cap undecided. Scenario 02 map attachment needs independent review, with #99/#101/#103 as corrected by #104. | Parked; Design Lead chooses whether to resume. Do not treat closed-as-not-planned threads as completed tests. |
| DIRPS Scenario 01 | Bounded G7 reference and player acceptance documented; no new task implied. | Reference only unless deliberately reopened. |

## Accepted decisions and authority

- **On accepted main**: R1–R6 in `docs/project/DECISIONS.md`, backed by the Integration Lead's [#199 decision relay](https://github.com/jmbjr/TheFountain/issues/199#issuecomment-7665710835). `docs/project/` six-file edition 2 is the accepted snapshot until another edition is merged.
- **Pending in [draft PR #202](https://github.com/jmbjr/TheFountain/pull/202)**: R7 organizational-memory operating procedure, edition 3, revisions to `AGENTS.md`, the shared project instructions, documentation completion and this current-state handoff. Do not claim adoption on main before merge; verify the current PR head live.
- **Conversation-only at preparation**: The Integration Lead's R7 direction first existed in conversation; its public-safe paraphrase is now **persisted in draft PR #202**, not yet on main. No new implementation approval or hosting decision is implied. If later discussion changes the direction, list its unpersisted delta explicitly until it is documented.
- **Authority unchanged**: Design Lead owns design and game-local priorities and may explicitly delegate design verdicts to Sammy; Integration Lead alone approves shared architecture and merges to main. Neither assistant gains permission to publish public material without a human authorization for that scope. No new repository access is granted by this note.

## Next engineering action

**After R7 documentation review:** take on **E1 — main protection without release breakage** on an authorized `engineering/*` branch. Before implementation, verify a disposable role/permission test environment, historical asset retention and a source/build separation strategy. No E1 implementation is part of the R7 documentation proposal.

## Handoff hygiene

At every meaningful checkpoint update this file if shared status changed; write game-local detail beside its game and link it. Keep **the currently accepted main revision**, **branch or PR work awaiting approval**, and **unpublished conversation-only decisions** distinct. Record rationale, rejected options, deferred work, evidence, open questions, owner and one next action. Do not turn snapshots into unattended monitoring or private transcript archives.
