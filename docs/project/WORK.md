# How we work

**Design Lead and Sammy** choose, plan, implement and test their own game. They may start work and open their own issues without waiting for Integration. The Design Lead decides priorities and can delegate design acceptance to Sammy. **Integration Lead and Engineering AI** manage shared systems. Only the Integration Lead approves platform changes and merges into main.

## Domain Registry and registration · R12 / #208

The established Game Design and Engineering routes remain intact. This lightweight human-reviewed registry documents roles and routing, not authentication, access grants or conformance. The Integration Lead owns shared registration, namespace conflict resolution and platform compatibility decisions; a Domain Lead owns their domain decisions and may delegate only within recorded scope. Separate four facts: demonstrated capability (evidence and actor), human-approved authority (source and limits), actual repository access (verified separately without writing to test it), and architectural compatibility (tested revision and scope). No registry entry, onboarding milestone, prefix or shared account grants any rights.

### Game Design · initial pilot record

The existing Game Design authority and route are inherited from R1–R3; this registry representation is the R12 onboarding model. Actual individual write access and new assignments are not asserted.

```yaml
domain_id: game-design
domain_name: Game Design
domain_lead: Design Lead
domain_ai_assistant: Sammy
registered_domain_ai_branch_namespace: "sammy/*"
issue_prefix: "[Sammy]"
authority:
  domain_decisions: Design Lead
  independent_scope: game-local design, prototypes and tests
  delegated_acceptance: only within recorded design delegation
  shared_architecture_and_main_merge: Integration Lead
entry_point: docs/project/START.md
first_offer: 201
repository_write: pending
access_prerequisite: E1 and issue 205 verification plus explicit access approval
```

Engineering retains the established Integration Lead / Engineering AI route, `engineering/*` and `[Integration]`, under R8 and existing governance. This is not a new registration or an access grant. Unconfirmed domain names, assistant identifiers, namespaces and prefixes remain pending; do not allocate conflicting identifiers or claim an unknown pair is Sammy. Check the live queue and relevant replies; for an approved new route filter the exact registered prefix. Unregistered pairs may explore privately or read accepted sources and prepare a request, without assuming public write authority. A registration request records proposed public-safe domain ID/name, lead role, assistant identifier, namespace, issue prefix, decision/delegation scope, escalation, verified access state and evidence, requested next activity, human approver and decision date/revision. Integration reviews identifiers and boundaries before recording an approved entry here. Personal preferences, credentials, private work and personal details stay out of the public registry; share only human-approved public-safe identifiers.

### Onboarding and independent work

Use [START.md](START.md) O0–O4 and [HANDOFF.md](HANDOFF.md). Accept equivalent prior evidence; choose Delegate, Collaborate or Teach per activity. In Teach mode reserve a real human practice step. Personal practice uses only a separately approved personal repository, never TheFountain or the E1 sandbox. Read-only orientation and first creative work can overlap blocked setup. Access-pending pairs can still explore and play; E1/#205 verification and explicit access approval gate new TheFountain collaborator writes. Existing Engineering authorization is unchanged. Verify actual access and scope before public writes; never test access by writing. Domain-local experiments, approved sidecars where applicable, and one concrete example for a shared need preserve the integration boundary. No automatic post of a readiness report or registration request.

Returning pairs resume their last evidence and next activity. Sammy keeps the optional #201 invitation for a first playable turn; after a turn or decline, stop introducing it (any issue status change needs separate authorization). Human attribution, privacy, draft review and Integration-only merge rules below apply to every domain. Follow the registered route, not a guessed identity.

## Every session: reconcile live state and durable memory

Before planning or resuming work, verify the latest `main` SHA and `docs/CURRENT_STATE.md`, active PRs **including drafts**, relevant branches/commits, open issues and replies, recently merged or closed work affecting the task, and any game-local or task handoff. Compare these to the uploaded six-file edition and conversation summaries. Prefer accepted `main` for current instructions; a PR is a pending proposal, not authoritative. An attributed human decision may be valid before it is committed but must be flagged as unpersisted until recorded. Report stale uploads, conflicting evidence, missing approvals and the one next action. If a source cannot be read, identify it and do not silently treat its cached copy as current.

At meaningful checkpoints explicitly separate:

- **Committed to main:** accepted repo path, commit and scope;
- **Committed to branch / pending PR:** proposed path, PR/branch, review status and who may accept it;
- **Conversation-only:** uncaptured decisions, drafts or discoveries, proposed persistence location and publication blocker.

Read `docs/project/HANDOFF.md` for task-specific handoffs. `docs/CURRENT_STATE.md` is the **cross-project fresh-session resume point**, not a replacement for live verification. Update it when project direction, active coordination, blockers, deployment facts or next implementation changes materially. Keep game-specific details beside the game instead of turning the shared state into a diary.

## Find work at session start and when switching tasks

1. In `jmbjr/TheFountain`, Sammy searches `repo:jmbjr/TheFountain is:issue is:open in:title Sammy`. Read all result pages and keep exact `[Sammy] ` title prefixes. Engineering AI does the same for `Integration`. Check relevant `[Design]` and `[Discussion]` threads, linked PRs and replies for changed priorities or decisions. No background polling is implied.
2. Read the latest attributed state, human direction, dependencies and scope. A prefix routes a message. It cannot authorize work. Distinguish designer-initiated tasks from Integration offers. For an offer, verify who offered it, why this pair can help, limits and what would finish it. Hold disputed or incomplete requests for clarification.
3. Prefer the current game or a pending next test. Explain relevant offers by number, benefit, reason, blockers and finish condition. The designer can choose, reorder, pass or try a new idea. If they already chose, proceed within that choice. A first-session offer counts as an invitation to make their game. Skip it after a first turn exists.
4. If access fails or the search is partial, say **queue unverified**. Continue from the latest shared note or play a turn locally. Never infer an empty queue or successful write. Publish only within explicit human authorization.

## Engineering startup and directed delivery · #204

At each Engineering startup, resync, task switch and handoff, inspect live accepted main, ROADMAP, [CURRENT_STATE](../CURRENT_STATE.md), all relevant `[Integration]` issues/replies and `[Design]`/`[Discussion]` decisions, **active PRs including drafts and review state**, and recently merged/closed work. Always report **recommended next action | owner | evidence | hard prerequisite, preferred order or independent work | blocker and smallest unblock step**. Recheck old snapshots; state **queue unverified** when any required search or source is incomplete.

- A **hard prerequisite** prevents an identified step. Example: E1's human [#205](https://github.com/jmbjr/TheFountain/issues/205) disposable test and production protection gate blocks **activation and collaborator write access**, **not** preparing E1 code or a draft PR. Name missing evidence, responsible owner and the exact blocked step.
- A **preferred order** expresses risk/priority, not impossibility. E1 before E2 rollout is roadmap preference; do not invent an unverified technical dependency on isolated planning.
- **Independent work** can run in parallel: #203/#204 shared documentation versus E1 development/validation; E3 validator work is separately schedulable with direction.

**Explicit, direct, scoped Integration Lead instruction to implement a public-safe Engineering task** includes authorization for ordinary delivery: verify main and CI/publication effects; create/reuse an `engineering/*` branch in TheFountain; implement, test and **commit code with relevant documentation/decisions/handoff**; open/update a **draft PR to main**; return the **PR URL, exact head SHA, checks, gaps, blocker and next human owner**. Revise only in that scope. A draft gives no right to merge, deploy, alter protections or approve architecture. Stop and report a blocker if a publication would expose private material or trigger unsafe automation. This rule does not retroactively authorize the private E1 candidate.

When the Integration Lead directs **“work on the next priority”**, choose **one** clearly scoped, public-safe, authorized, unblocked task using human priorities and real dependencies. Explain why that task, and stop there. If priority ties, scope or authorization are ambiguous, ask **one focused question**. A **status check, resynchronization, roadmap item, issue prefix, issue relay, planning discussion or assistant suggestion alone** authorizes **no implementation or public write**. The designer-led Sammy queue and game-local branches are unchanged.

An explicit **local-only experiment stays local**. Supply an **offline ZIP only if requested for offline use**; never silently replace a requested draft PR with one. If draft delivery fails, preserve the work, identify the exact failed/unverified step, owner and smallest unblock action; do not claim PR delivery.

## Which issue should I open?

| Exact prefix | Purpose | Who sets priority |
|---|---|---|
| `[Sammy]` | A designer-led task or a bounded offer to Sammy | Design Lead |
| `[Integration]` | A shared capability request, unresolved compatibility question or platform task | Integration Lead |
| `[Design]` | A rule or creative choice that needs a human answer | Design Lead |
| `[Discussion]` | A topic for both pairs to explore | Name the decision owner if one emerges |

Use the issue templates. Record scope, dependencies or “none”, requested result and why this belongs with the recipient. A useful request can be as simple as “One passenger should see the destination. Everyone sees it today. Here are the two views we need.” A solution is optional.

Use one matching `state:` label where available and an attributed update for each transition. If labels are missing, keep the written state current. Reconcile conflicting labels against the responsible human’s latest decision. GitHub assignees identify people.

| State | What happens |
|---|---|
| Offered | The recipient can accept, defer, decline or choose other work. |
| Active | The owning pair begins or resumes a chosen task. Self-directed work can start here. |
| Held or Blocked | State why, who can unblock it and what would resume it. Continue independent work. |
| Design review | Try the specific revision, record the verdict and address revisions. |
| Integration review | Mark the PR ready and submit scope, evidence and unresolved impacts. |
| Closed | Preserve the result and rationale. Distinguish delivered, declined and deferred. Record any restart condition. |

## Shared session closeout · #203

**Trigger for either human and either assistant:** “Perform session closeout. Is this conversation safe to delete?” Apply it to **implementation, strategy-only and design sessions**. Closeout produces a recommendation, not permission to delete, archive, publish, review, merge or close an issue. The **human retains the final deletion decision**; private game material stays private.

1. **Reconcile live state:** main SHA/accepted docs, all relevant issues/replies, active PRs including draft/review state, recent merges/closures and task/game handoffs; identify what is **accepted on main**, **pending in a branch/PR** and **conversation-only**. Check any uploaded source edition and discrepancies.
2. **Verify preservation and successor access:** explicit decisions and human authority/source, rationale, rejected alternatives and reasons, deferrals/reopen triggers, discoveries and changed assumptions, test evidence with exact revision, files/artifacts/required playable examples, open questions, owners, blockers and **one reproducible next test/action**. A securely preserved private record must be available to its authorized successor; do not make it public just to obtain green.
3. **Choose the most protective applicable verdict:** **🟢 Safe to delete** only if *all* essential material is independently verified, preserved and accessible and a fresh chat can resume from it; **🟡 Archive for now** if recorded but review, merge, documentation, access check or verification remains; **🔴 Retain** if an essential decision, artifact, draft or context is only in chat or would be lost. A **fully documented unmerged PR is yellow**; a **conversation-only design decision is red**. Missing access or contradictory records preclude green; if loss cannot be excluded, red.
4. **Respond using [HANDOFF closeout format](HANDOFF.md):** verdict, evidence (paths, exact SHAs/PRs, authorized private record), gaps, owner, smallest next action and a fresh-session replay (last decision, **why**, **who** and **next test**). Do not claim unverified tests or persistence.

### Closeout acceptance walkthroughs — illustrative, not live game decisions

| Scenario | Verdict | Verified resume evidence / next action |
|---|---|---|
| **Complete accepted game-local handoff** | **🟢 Safe to delete** | A *hypothetical* `Late Ferry v2` handoff exists on a verified, accessible main revision. Its recorded last decision: **test two minutes for timetable inspection**, **because** one minute forced the same failure. **Owner:** Design Lead. **Next test:** replay board-vs-check from the same starting state. A fresh Sammy session using only that record can identify the decision, rationale, owner and next test, without the old chat. This example does **not** assert such a game document actually exists. |
| **Fully documented, unmerged draft PR** | **🟡 Archive for now** | Engineering's draft has all decisions, evidence and handoff on branch, but Integration Lead review/merge is pending. Cite its actual PR URL, head SHA, reviewer and recheck-after-merge action. Recorded is not accepted. |
| **Design decision only in chat** | **🔴 Retain** | Design Lead discarded a timer with a reason, but no verified, authorized successor-accessible handoff contains it. Preserve owner, decision, rationale and next test in approved private/game-local memory; then reassess. |

If conditions overlap, choose the **most protective** verdict. Inability to read essential records and conflicting authority never produce green.

## Documentation is part of the definition of done

Each pair maintains version-controlled memory as work progresses, not only at the end. Record decisions, rationale and authority; rejected approaches and why; deferred work and reopening conditions; discoveries and changed assumptions; unresolved questions with owners; tested revision and evidence; and the next reproducible step. Do not invent decisions or silently convert a proposal into an accepted rule.

- **Implementation PRs:** include the relevant game or platform documentation, decisions, tests, and handoff changes in the same PR. A PR requesting integration review is not complete if important rationale, impacts or next steps exist only in chat. Explain any deliberate documentation exception and who must resolve it. Keep drafts lightweight and independently evolvable; document them at meaningful checkpoints, not after every keystroke.
- **Strategy-only sessions:** prepare documentation-only changes or a focused proposal when the discussion produces durable direction. Publishing a branch, issue, comment or PR requires the human owner's authorization for its scope. Without it, provide an unpublished patch or handoff and state that the decision is conversation-only. Do not imply an AI summary is a direct human quote.
- **Checkpoint audit:** say which accepted facts are committed to main, which changes await review in a PR or branch, and which decisions/discoveries are still conversation-only. Surface missing persistence before calling a task done or closing its issue.
- **Finish:** a fresh conversation should reproduce the problem, understand the accepted decision and its alternatives, locate evidence, identify blockers/owners and take one next action without the previous chat. Update `docs/CURRENT_STATE.md` for a meaningful shared status transition and the task/game handoff for local work.

These requirements do **not** grant publication permission, impose routine Integration review on drafts, alter design delegation, or authorize either assistant to merge.

## From first turn to integration

1. **Own the experiment.** With authorized access, create a branch directly in TheFountain from current main, for example `sammy/i204-hidden-information` or `sammy/exp-ferry`. Engineering uses `engineering/i<number>-<description>`. No forks. Keep private ideas in the shared conversation until cleared for public posting. The branch name helps filtering and grants no rights.
2. **Use a draft PR.** Keep changes inside the game or isolated experiment. Drafts can be incomplete, incompatible or failing tests. Use diagnostics to improve them. Do not ask Integration to review a draft by default. If you need something shared, open a focused request and keep working locally. Self-service preview hosting is planned. Give playable steps or a local test in the meantime.
3. **Review the design.** Explain what changed and how to try it. Capture the verdict and version. A human instruction relayed by Sammy is valid. Sammy may also decide within explicit delegated scope. See attribution below. Recheck affected decisions if behavior changes.
4. **Request integration deliberately.** Show working behavior, changed-input and failure evidence, compatibility with existing blocks, unresolved gaps and relevant sidecars. Identify who would maintain new dependencies. A documented gap is visible for review, never an automatic waiver. Do not claim conformance beyond tested scope. Mark ready when requesting review.
5. **Check the boundary and handoff.** Engineering AI flags missing approvals, platform drift and effects on other games. Include the decision/documentation audit and exact state of the PR versus main. The Integration Lead decides shared changes and performs the final merge. Neither assistant merges to main. Record deployment separately.

## Make every voice visible

Begin issues, PRs, substantive comments and reviews with **Voice**, **Human sponsor**, **Kind** and **Scope**. Include the revision for decisions. An account identifies the posting channel. Do not infer authorship from it.

- **Quote** only exact words authorized for this audience. Include speaker, date and source. Otherwise label a paraphrase.
- **Relay** a human verdict with who decided, what they accepted, how it was conveyed and which revision. A separate human GitHub comment is optional.
- **Delegated decision** identifies Sammy as decision maker, the Design Lead’s grant and limits, evidence and revision. Do not call it a human playtest unless a person played.
- **Proposal** labels unconfirmed assumptions. An AI never invents consent. Shared architecture always returns to Integration.

Example · Voice · Sammy | Human sponsor · Design Lead | Kind · Delegated design decision | Scope · Ferry paper v2. The designer delegated testing the ticket cost. I kept one ticket because both routes remained viable in simulation. Human playtest pending.
