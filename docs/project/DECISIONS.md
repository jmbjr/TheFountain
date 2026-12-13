# Direction and decision record

**Mission** · A designer and Sammy can build a game independently and hand off a result someone else can reproduce without their chat. Start with their own idea. Keep the reason for every important pivot.

## Decisions from #199 · 12 December 2026

**Owner** · Integration Lead, summarized by Engineering AI. The six answers in GitHub #199, comment 7665710835, supersede the original proposed defaults. Approval of direction is separate from delivery. The Design Lead still owns the game.

| ID | Decision and rationale | Boundary or revisit condition |
|---|---|---|
| R1 | Work directly in TheFountain on `sammy/*` branches with draft PRs for independent iteration. No forks. Only Integration Lead merges to main. | The two main rulesets were disabled at review. Fix and verify release automation and access before write onboarding. Branch names alone cannot enforce authority. |
| R1a | Keep accepted Stable, integrated Beta and self-service Experimental previews distinct. The designer should see the result without waiting for a reviewer. | Early engineering priority. Until deployed, use local tests. Preserve only the latest successful preview per active PR. Clean up when closed. |
| R2 | Permit the Design Lead’s verdict by relay or explicit delegation to Sammy within design scope. Requiring a separate GitHub approval would obstruct work under one account. | Record decision basis and revision. Revisit human confirmation if attribution breaks down. Engineering AI audits drift and missing approvals. Platform decisions stay with Integration Lead. |
| R3 | Both pairs can start, offer, decline and prioritize work. Game-local drafts may evolve toward compatibility. Use existing blocks, record gaps and explain shared needs early. | A draft alone calls for no Integration action. Ask for help when needed, even without a proposed solution. Review compatibility at integration. The optional welcome offer replaces the earlier empty-queue suggestion. |
| R4 | Keep #160, #159 and #73 parked. They are outside the first game experiment. | Reopen #160 before Wretched TTS release work. The human bag test precedes #159. Ask the designer about #73 before treating physical quantities as limits. |
| R5 | Adopt an executable ID and version check for registered semantic validators in TheFountain to catch mismatches across contributors. | Enforcement pending. Require negative tests before claiming it works. DODGE remains language independent. Defer validator content hashing. |
| R6 | Keep the historical checkpoint. Integration reported no additional authoritative changes. Informal brainstorming adds no requirements. | Only if Wretched resumes, reconcile the map PDF and later authoritative material with #99, #101, #103 and the replies in #104. |

## R7 · Persistent organizational memory · 12 December 2026

**Authority** · Integration Lead instruction to Engineering AI in the current collaboration session, paraphrased here; not a purported verbatim human quote. **Disposition** · Accepted on `main` by merged PR #202. **Scope** · Both collaborating pairs and shared project guidance.

Both assistants proactively preserve decisions and rationale, rejected paths, deferrals, discoveries, questions, evidence and next steps as version-controlled documentation. Every session begins by reconciling live main, active PRs, open issues, existing handoffs and uploaded sources; flag stale copies. Documentation is part of implementation PR completion. Strategy-only work prepares documentation-only changes when the human permits publication. The persistent `docs/CURRENT_STATE.md` handoff allows a new session to resume without the earlier conversation. At meaningful checkpoints distinguish main-committed, branch/PR-pending and conversation-only decisions. **Reason** · Prevent chat-only context loss, stale task assumptions and undocumented architectural drift. **Boundaries** · No automatic public posting, new delegated platform authority, automatic draft review or AI merges; all existing approval and privacy rules remain. **Revisit** · If the cadence impedes designer autonomy, adjust checkpoint frequency without losing critical decisions.

## R8 · Directed Engineering delivery and unblocked task selection · 13 December 2026 (#204)

**Decision owner** · Integration Lead. **Source** · Explicit, scoped 13 December 2026 Engineering instruction authorizing the combined #203/#204 public-safe documentation PR; #204 is a paraphrased authorized *request relay*, not standalone approval. **Status** · Accepted on `main` by merged PR #207; the scoped publication instruction and production authority boundaries remain unchanged. **Scope** · Shared Engineering startup, task selection and ordinary implementation delivery.

**Direction** · A scoped, direct implementation instruction from the Integration Lead authorizes normal `engineering/*` branch, commit, documentation/test and **draft PR to main** delivery, with exact PR link/head SHA. An issue, prefix, status check, resync, roadmap listing or assistant idea does not. “Work on the next priority” selects **one** clearly authorized, unblocked public-safe task; an unresolved tie or scope requires one focused question. Every handoff recommends next action, owner, evidence, hard prerequisite versus preferred sequencing versus independent work, blocker and unblock step. **Reason** · Keep directed Engineering work reviewable on GitHub without a phone ZIP transfer, but prevent implicit authorization and unsafe publication. **Rejected** · Silent substitution of an offline ZIP for a requested PR; autonomous backlog execution. **Exceptions** · Explicit local-only experiments remain local, and a ZIP is produced when specifically requested for offline use. **Gates** · Privacy and CI safety, Sammy's existing design-led workflow, human review, Integration-only architecture/merges and independent release/permission/production approval. **Revisit** · If PR delivery is impossible or unsafe, preserve work and report the exact failing step, owner and smallest authorized unblock—not a silent fallback.

## R9 · Shared evidence-based session closeout · 13 December 2026 (#203)

**Decision owner** · Integration Lead for shared policy, Design Lead for their own design choices; the requesting human decides deletion. **Source** · Explicit 13 December 2026 direction plus #203 paraphrased authorized task relay. **Status** · Accepted on `main` by merged PR #207. **Scope** · Both assistants and implementation, strategy and design chats.

**Direction** · Upon **“Perform session closeout. Is this conversation safe to delete?”** recheck live accepted main, pending PR/branch work and conversation-only facts. Verify successor-accessible preservation of owner and decision authority, rationale, rejected alternatives, deferrals/reopen conditions, revisions/tests and artifacts, open questions and one reproducible next action. Respond with **the most protective** 🟢 Safe to delete (complete verified accessible records), 🟡 Archive for now (recorded but review/merge/documentation/verification remains), or 🔴 Retain (essential context only in conversation or at risk); evidence, gap, owner and next action are required. **Reason** · Avoid irreversible loss of important decisions and experimental context while enabling fresh-session continuation. **Rejected** · Treating an assistant recap, an unmerged PR or an inaccessible file as sufficient green evidence. **Gates** · The human alone chooses deletion. No new permission to archive/delete/publicly post/merge, and private game details stay private. **Revisit** · Expand preservation criteria if a necessary next-session source cannot be reconstructed.

## R10 · Source documentation describes the accepted PR result · 13 December 2026

**Decision owner** · Integration Lead. **Source** · Explicit Integration Lead direction during E1 planning, reaffirmed by the instruction to rebase PR #206 and preserve existing R8/R9. This is an authorized paraphrase, not a verbatim quote. **Status** · Accepted shared documentation convention upon merge of the E1 PR; before that merge it is a pending PR proposal. **Scope** · Both collaborating pairs; documentation, PR handoffs and integration reviews.

**Direction** · Version-controlled documentation in a PR describes the **resulting source state after that PR is accepted and merged**, not the temporary draft/open status of the PR carrying the document. **GitHub itself remains authoritative** for PR lifecycle (draft, review, open/closed, merge SHA). Report review/pending state in the live PR description and dated checkpoints; verify it rather than baking a stale "pending" claim into evergreen source text. Always distinguish approved policy, code merged to main, permissions configured, tests demonstrated and production deployment actually verified. **Reason** · Avoid immediate documentation drift when a PR merges without separate housekeeping PRs. **Rejected** · Repeated "pending-to-merged" documentation-only fixes and treating merge acceptance as proof of production activation. **Boundaries** · This convention never grants publication, merge or platform authority, changes R8/R9, or declares E1 production-ready. **Revisit** · If a change remains contingent or risky, explicitly label the activation gate and owner rather than hiding uncertainty.

## R11 · Engineering Draft-to-Ready review handoff · 13 December 2026

**Decision owner** · Integration Lead. **Source** · Direct instruction during E1 PR #206 readiness review, paraphrased rather than quoted. **Scope** · Engineering-managed implementation PRs; does not change the Design Lead's independent draft workflow. **Status** · Accepted source convention after Integration Lead merges the containing PR; GitHub remains authoritative for current PR lifecycle (R10).

**Draft** means Engineering owns ongoing implementation, checks, fixes, evidence and readiness. An incomplete Draft does **not** automatically request Integration review. **Ready for review** is a deliberate formal handoff only when Engineering completes the task-specific readiness checklist, verifies the exact PR head's required CI, records positive/negative test evidence and remaining risks, and supplies a concise review package with source revision, implementation rationale, reproducible tests, unresolved human-only production gates and safe activation sequence. **For E1, disposable publisher, security, release, history-parity and recovery rehearsal is part of Engineering readiness**; where owner-controlled sandbox setup is missing, remain Draft and identify the smallest human unblock. The Integration Lead reviews and alone decides acceptance, merge, credentials, production Pages/rulesets, release cutover and collaborator access.

**Reason** · Distinguish Engineering's preparation responsibility from the Integration Lead's review queue without presenting a passing source CI check as release readiness. **Rejected** · Marking Ready merely because a PR is mergeable or locally tested; conflating review-ready with production-verified. **Revisit** · Adjust task-specific evidence scope only by explicit human direction, not by silent assistant waiver.

**Earlier rationale (C01–C04)** · Separate creative and platform decisions. A first turn can use conversation and local files. The agreed direct contribution path is R1. Keep durable choices beside versioned sources and use issues to communicate. A one-off transformation may answer a prototype question. Any integrated implementation must preserve meaning across all affected targets.

## Decisions inherited from the games

| ID | Evidence and disposition | Reason and boundary |
|---|---|---|
| D01 | Game and scenario have distinct identities. Adopted in #133 and PR #161. | New games register through `game/<game-id>/game.json`. Preserve old variants and generated evidence. Avoid a central list of games. |
| D02 | One owner per executable fact. #65–67, #76, #121, #152. | Duplicate deck, balance and supply rules diverged between targets. Resolve once per game, validate before and after, then project to targets. Revisit only with equivalent parity evidence. |
| D03 | Keep release identity and source history. #44, #52, #62, #114. | Cached dependencies and changed semantics can break old runs. Preserve originals, report migration separately from verification and never present a saved state as proof of replay. |
| D04 | Limit claims to demonstrated scope. #163, #169, #174, #178. | Validate the actual candidate and the selected DODGE revision. A schema pass cannot establish gameplay or all-game reuse. Candidate pin at transition is `978700d8c2887f65a60930f9e0f2ac8f8963d2f9` in `jmbjr/DODGE` draft v0.2.1. Revalidate on promotion. |
| D05 | DIRPS experiments can remain local. #163 and PR #188. | Its supported scenario reached G7 with exercised extensions. Cross-game evidence is needed for generalization. No automatic transfer of support into DODGE. |
| D06 | Evaluate human understanding separately. #190 and #160. | DIRPS passed a human playthrough. Wretched TTS still lacks in-app confirmation for the bag fix. Automated checks answer different questions. |
| D07 | Keep design revisions scoped. #99–104 and PR #142. | The Cave preserves the solo linear reference and its hand. A future Wretched variant has a persistent sheet, four Backpack slots and a laid-out face-down map. These choices stay in Wretched. |

Detailed history and restart conditions are in `docs/archive/RESUME.md` and `HISTORY.md`. Record later changes to shared direction here.

## Record a pivot when it happens

Say “We began with ___, learned ___, and could now ___ at a cost of ___.” Ask the human who owns the choice. Do not silently revise the original goal. A different experiment may proceed separately.

For a lasting change add an ID, date, owner, attribution and source, affected scope, old approach, decision, reason, downstream cost, evidence and trigger to reconsider. Use **proposed**, **accepted**, **rejected**, **deferred**, **superseded** or **abandoned** precisely. Distinguish a failed test from a change of objective. A later entry supersedes an earlier one by ID. Keep the earlier rationale.

Record game decisions beside that game's design source. Update this small shared record only for cross-game rules or guidance that a new assistant needs.
