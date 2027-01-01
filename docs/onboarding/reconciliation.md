# What survives from the earlier onboarding pilot?

[Use the invitation](assistants.md) · [Review the task handoff](HANDOFF.md) · [Decision still needed](#disposition)

**Engineering assessment for the Integration Lead · 31 December 2026.** [#252](https://github.com/jmbjr/TheFountain/issues/252) brings the working examples together. Keep [#208](https://github.com/jmbjr/TheFountain/issues/208) open for the Domain Lead process. Keep [draft #210](https://github.com/jmbjr/TheFountain/pull/210) available as evidence until a replacement is accepted.

## Evidence compared

- **Accepted baseline** · [TheFountain main at 6c49ef4](https://github.com/jmbjr/TheFountain/tree/6c49ef49def6d96e9e9909dd70c552d6ab90ba8a), including the [roadmap](../../ROADMAP.md) from [#253](https://github.com/jmbjr/TheFountain/pull/253). Edition 10 includes R13 and R14.
- **Request** · #208 relays Integration Lead direction. Its detailed starter, registry example and acceptance checks are proposals. A1–A7 below follow the issue checklist in order.
- **Draft** · #210 at [ae9db1d](https://github.com/jmbjr/TheFountain/tree/ae9db1d5ab0e9b5847b730a515928f540bf81686) contains four commits and eleven changed files. Its Edition 4 baseline at [40afb5e](https://github.com/jmbjr/TheFountain/tree/40afb5efaddcd568cb5a3674359761c7d5ed9e30) predates the accepted changes above. Its earlier static checks do not establish human outcomes.
- **Draft source key** · [Starter and review invitation](https://github.com/jmbjr/TheFountain/blob/ae9db1d5ab0e9b5847b730a515928f540bf81686/docs/project/START.md) · [Registry and operations](https://github.com/jmbjr/TheFountain/blob/ae9db1d5ab0e9b5847b730a515928f540bf81686/docs/project/WORK.md) · [Readiness and Bootstrap](https://github.com/jmbjr/TheFountain/blob/ae9db1d5ab0e9b5847b730a515928f540bf81686/docs/project/HANDOFF.md) · [Proposed R12](https://github.com/jmbjr/TheFountain/blob/ae9db1d5ab0e9b5847b730a515928f540bf81686/docs/project/DECISIONS.md) · [Pilot findings, original personal Sammy invitation and cases](https://github.com/jmbjr/TheFountain/blob/ae9db1d5ab0e9b5847b730a515928f540bf81686/docs/DOMAIN_ONBOARDING_HANDOFF.md).

The tables distinguish **Main** (already satisfied by accepted sources), **Guide** (incorporated here), **Separate** (implementation elsewhere), **Decision** (human choice), **Superseded** (with reason) and **Unresolved** (evidence absent). A guide row records a location to inspect. Only observed results can establish successful onboarding.

## Requirements and delivery

| Source and requirement | Disposition, evidence and remaining gap |
| --- | --- |
| #208 outcome, #210 README and START · one prompt to branch or paste, wait for the newcomer, skip for returning pairs | **Guide** · [README](../../README.md) → [START](../project/START.md) → [invitation](assistants.md#one-invitation). Both entry points lead to the same exercise. #208 A1 and A4 trials. |
| #208 O0, #210 instructions · keep confirmed names, adapt to interests, tools, device, pace, experience and desired learning | **Guide** · [Working choices](assistants.md#how-we-work). Personal, shared or hybrid is independent of Delegate, Collaborate or Teach. Participant chooses what travels. |
| #208 O1 · actor-specific personal practice, eight checks from sign-in to a second live change | **Guide** · [Practice delivery](assistants.md#practice-delivery) accepts prior evidence, isolates failures and excludes TheFountain and E1 practice. Participant owns practice approval and results in #208. |
| #208 O2, #210 BLOCKS · begin through a need, compare applicable DODGE and DIRPS patterns, keep gaps local | **Main** · [Building blocks and sidecar example](../project/BLOCKS.md), [game gates](../ADDING_A_GAME.md). [Feedback](feedback.md) and [Windpost](windpost.md) add optional examples. Domain pair checks actual compatibility for each use. |
| #208 O3, #210 WORK · preserve registration fields, pending assignments and collisions | **Guide** · [Registration request](assistants.md#domain-registration) and the example below. Separate capability, authority, access and compatibility in [readiness](assistants.md#readiness). No live registry implied. |
| #208 O4 · offer a reason to try one activity, let the human redirect, decline or resume | **Main** · [Play one turn](../project/START.md) and [handoff](../project/HANDOFF.md). [Resume](resume.md) gives a route without AI. Human chooses the next test. |
| #208 boundaries, #210 AGENTS · design authority, attributed advice, relay and bounded delegation, draft PRs, no forks, Integration-only shared decisions and merges | **Main** · [R1–R3, R7–R9](../project/DECISIONS.md), [WORK](../project/WORK.md), [AGENTS](../../AGENTS.md). An account, registration, prefix or successful test grants no rights. Verify actor, authority, scope and revision for each action. |
| #210 HANDOFF · readiness separate from a single complete private or shared-safe Bootstrap, early or at completion | **Guide** · [Readiness](assistants.md#readiness) and [Personal Bootstrap](assistants.md#personal-bootstrap), with live pointers, unknowns, refresh and closeout. Pair reviews destination, never copies private block back. |
| #210 WORK · read-only inbound reconciliation, failed reads, competing instructions, stale uploads, full receipt | **Guide** · [Ensemble Sync](assistants.md#ensemble-sync), [map](map.md), [current state](../CURRENT_STATE.md). Routine reply stays short. Named owner resolves affected conflicts. |
| #210 WORK · reviewed outbound checkpoint, approval, hybrid transfer, receipt, refresh | **Guide** · [Ensemble Update](assistants.md#ensemble-update) and [handoff](../project/HANDOFF.md). No automatic posting or cross-chat access. Recipient must confirm delivery. |
| #210 R12, INTEGRATION and CURRENT_STATE · permanent placement of procedures, registered routes and responsibility for maintaining them | **Decision** · [Proposed R12](https://github.com/jmbjr/TheFountain/blob/ae9db1d5ab0e9b5847b730a515928f540bf81686/docs/project/DECISIONS.md#r12--reusable-domain-onboarding-and-registration--15-december-2026-208) remains pending. This guide offers examples outside the six files. Integration Lead decides in #208 whether to adopt, revise or decline the model. Recheck free decision IDs before any policy change. |
| #208 sequencing, #210 edition and pilot discovery · stale source and upload assumptions | **Superseded** · [Integration checklist](../INTEGRATION.md) and [task handoff](HANDOFF.md). Edition 7 was a draft reservation. The older #209 correction already landed. Recheck #206 overlap before any merge. Integration refreshes from one accepted revision only. Earlier #206-first preference does not block docs. |
| #208 real shared delivery and #210 gates | **Separate** · [#205](https://github.com/jmbjr/TheFountain/issues/205) and [draft #206](https://github.com/jmbjr/TheFountain/pull/206) cover E1. Practice, read-only use and creation are independent. Integration owns protection verification, rollout and explicit access approval. No identity automation, preview service, credential changes or DODGE changes here. |

**Registration example for comparison only.** The proposed `game-design` record names Game Design, Design Lead, Sammy, `sammy/*`, `[Sammy]` and [START](../project/START.md). Game-local design, prototypes and tests remain with the pair. Acceptance by Sammy requires recorded design delegation. Integration retains shared architecture and merge authority. New write access stays pending E1, #205 and approval. Omit the draft's `first_offer: 201` because the invitation was retired. Engineering retains its existing [route](../project/WORK.md). No new role is assigned here.

## Acceptance checks

Each row names a #208 checklist item and its evidence target. The human trials belong to #208 until reviewed or explicitly reassigned.

| Item | Disposition, evidence and remaining gap |
| --- | --- |
| A1 · one invitation across domains | **Guide** · [Invitation](assistants.md#one-invitation), P01. Use identical text for design and art without assuming Sammy. |
| A2 · novice and experienced paths | **Guide** · [Modes](assistants.md#how-we-work), P02. Witness a human practice step and credit equivalent evidence. |
| A3 · practice independent of shared access | **Guide** · [Eight checks](assistants.md#practice-delivery), P03. Compare actual actor evidence and continue orientation when blocked. |
| A4 · registered, missing or pending routes and return | **Guide** · [Registration](assistants.md#domain-registration), [resume](resume.md), P04–P05. Check each branch including conflicts and return without setup. |
| A5 · preserve Sammy, a useful choice and escalation | **Main** · [WORK](../project/WORK.md) and [shared gap example](assistants.md#domain-registration). Verify the designer can try both outcomes or decline. |
| A5 · retain #201 as an optional open offer | **Superseded** · Integration retired [#201](https://github.com/jmbjr/TheFountain/issues/201) in favor of repeatable #252 tasks. No Design Lead completion or rejection inferred. |
| A6 · preserve decisions, questions, next test and portable alignment | **Guide** · [Handoff](../project/HANDOFF.md), [instructions](../project/PROJECT_INSTRUCTIONS.txt), [refresh](../INTEGRATION.md), P06. After merge Integration checks all six files, matching settings and a fresh session. |
| A7 · observed feedback and transition to real work | **Unresolved** · [Pilot record](#pilot-evidence) and [#252 handoff](HANDOFF.md). Participants report friction, help and learning. Engineering revises and retries with consent. |

## Pilot evidence

**Reported finding, 15 December 2026.** The Integration Lead relayed that the shared project lacked the Design Lead's personal memories and outside instructions. The designer wanted to preserve the relationship with Sammy. This is a paraphrase of the [pilot record](https://github.com/jmbjr/TheFountain/blob/ae9db1d5ab0e9b5847b730a515928f540bf81686/docs/DOMAIN_ONBOARDING_HANDOFF.md#first-actual-pilot-finding--15-december-2026). It establishes neither successful migration nor completed onboarding. Integration reported strategy approval for continued pilot development only. No GitHub approval or accepted R12 follows.

Forcing a move or copying personal conversations would risk continuity and privacy. A common invitation plus a reviewed handoff lets people work where they prefer. Keeping detailed procedures behind links avoids repeating a technical course and maintaining a second governance copy. Retry if retrieval fails, roles collide, a preference leaks, a human loses a learning opportunity or setup gets in the way.

**Replay plan, all outcomes pending.** P01–P15 preserve the [draft matrix](https://github.com/jmbjr/TheFountain/blob/ae9db1d5ab0e9b5847b730a515928f540bf81686/docs/DOMAIN_ONBOARDING_HANDOFF.md#acceptance-walkthroughs-desk-check-only-not-observed-human-or-live-tool-tests) in source order. These are expected behaviors. The Domain Lead chooses private activities. Engineering checks records with permission. Integration reviews acceptance in #208.

| Case | Exercise and expected evidence |
| --- | --- |
| P01 | Branch the same welcome for design and fictional art. Wait for the start signal. Record first actions. |
| P02 | Coach a novice through a gallery step. Credit prior PR and Pages evidence for the experienced user. Record actor and gaps for each step. |
| P03 | Remove assistant write capability from the scenario. Keep manual commit evidence separate, name the failed step and continue privately. |
| P04 | Check Sammy's known route with writes pending, an unregistered Art Lead and a conflicting prefix. Keep proposals unassigned. |
| P05 | Give a returning pair only the approved note. Recover owner, reason and next test. A new pair may try both outcomes or decline. |
| P06 | Review readiness and privacy. After acceptance verify edition, all six files, matching settings and fresh-session replay. |
| P07 | Compare personal Sammy with shared or hybrid art work. Check actual context, chosen environment and continuity after switching. |
| P08 | Ask for a Bootstrap before O1 completes. Check one filled private block, pending fields, limits, live links and actual next action. |
| P09 | Compare a stale snapshot to live main. Repeat with a partial search. Expect a dated fallback, “queue unverified” and no mutation. |
| P10 | Prepare an Update and transfer only the approved excerpt. Recipient runs Sync and acknowledges. Until then receipt is unknown. |
| P11 | Navigate from README via START without an old chat. Verify later live changes without routine uploads and replace the whole Bootstrap for a material change. |
| P12 | Try the [review invitation](assistants.md#before-merge) without uploads. Record main and draft SHAs, scope and status. Simulate missing or changed draft. Keep work private. |
| P13 | Withhold a fictional preference from a shared seed. Personalize privately with and without the seed. Share only a permitted pass or gap summary. |
| P14 | Try a human-selected creative task online and with GitHub unavailable. Record result, verdict and required administrative interactions before it. Aim for zero except genuine consent or blockers. |
| P15 | Compare the brief next action with the full requested receipt. Check material risks, approvals, evidence and technical instruction only when useful. |

Use a private record of consent, revision, device, activity, observed result, confusing step, help needed, missed learning, transition into real work, change and retry. Keep simulation separate. Share only approved summaries. The original #210-specific invitation remains evidence. Its branch is unnecessary for trying this replacement. A draft link alone cannot authorize a pilot.

## Disposition

1. **#210** · After Integration accepts a replacement, compare the then-current draft head again. If the useful material is preserved and residual work has an owner in #208, recommend closing #210 as superseded without merging its old baseline. Keep it available until then.
2. **#208** · Retain for Integration's registration and governance decision, observed pilot results, readiness and refresh evidence. Close only when each item is accepted, explicitly declined with rationale or transferred to a named owner and open home.
3. **#252** · Keep open for independent review and real newcomer and returning-user acceptance. [#223](https://github.com/jmbjr/TheFountain/issues/223) retired the outstanding War trial and its old restart instruction because Integration judged the exercise of limited value. The [example](../../war/learn.html) remains. There was no learner verdict. [#213](https://github.com/jmbjr/TheFountain/issues/213) retains its separate reuse goals.
