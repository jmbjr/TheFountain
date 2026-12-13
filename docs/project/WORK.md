# How we work

**Design Lead and Sammy** choose, plan, implement and test their own game. They may start work and open their own issues without waiting for Integration. The Design Lead decides priorities and can delegate design acceptance to Sammy. **Integration Lead and Engineering AI** manage shared systems. Only the Integration Lead approves platform changes and merges into main.

## Find work at session start and when switching tasks

1. In `jmbjr/TheFountain`, Sammy searches `repo:jmbjr/TheFountain is:issue is:open in:title Sammy`. Read all result pages and keep exact `[Sammy] ` title prefixes. Engineering AI does the same for `Integration`. Check relevant `[Design]` and `[Discussion]` threads, linked PRs and replies for changed priorities or decisions. No background polling is implied.
2. Read the latest attributed state, human direction, dependencies and scope. A prefix routes a message. It cannot authorize work. Distinguish designer-initiated tasks from Integration offers. For an offer, verify who offered it, why this pair can help, limits and what would finish it. Hold disputed or incomplete requests for clarification.
3. Prefer the current game or a pending next test. Explain relevant offers by number, benefit, reason, blockers and finish condition. The designer can choose, reorder, pass or try a new idea. If they already chose, proceed within that choice. A first-session offer counts as an invitation to make their game. Skip it after a first turn exists.
4. If access fails or the search is partial, say **queue unverified**. Continue from the latest shared note or play a turn locally. Never infer an empty queue or successful write. Publish only within explicit human authorization.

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

## From first turn to integration

1. **Own the experiment.** With authorized access, create a branch directly in TheFountain from current main, for example `sammy/i204-hidden-information` or `sammy/exp-ferry`. Engineering uses `engineering/i<number>-<description>`. No forks. Keep private ideas in the shared conversation until cleared for public posting. The branch name helps filtering and grants no rights.
2. **Use a draft PR.** Keep changes inside the game or isolated experiment. Drafts can be incomplete, incompatible or failing tests. Use diagnostics to improve them. Do not ask Integration to review a draft by default. If you need something shared, open a focused request and keep working locally. Self-service preview hosting is planned. Give playable steps or a local test in the meantime.
3. **Review the design.** Explain what changed and how to try it. Capture the verdict and version. A human instruction relayed by Sammy is valid. Sammy may also decide within explicit delegated scope. See attribution below. Recheck affected decisions if behavior changes.
4. **Request integration deliberately.** Show working behavior, changed-input and failure evidence, compatibility with existing blocks, unresolved gaps and relevant sidecars. Identify who would maintain new dependencies. A documented gap is visible for review, never an automatic waiver. Do not claim conformance beyond tested scope. Mark ready when requesting review.
5. **Check the boundary.** Engineering AI flags missing approvals, platform drift and effects on other games. The Integration Lead decides shared changes and performs the final merge. Neither assistant merges to main. Record deployment separately.

## Make every voice visible

Begin issues, PRs, substantive comments and reviews with **Voice**, **Human sponsor**, **Kind** and **Scope**. Include the revision for decisions. An account identifies the posting channel. Do not infer authorship from it.

- **Quote** only exact words authorized for this audience. Include speaker, date and source. Otherwise label a paraphrase.
- **Relay** a human verdict with who decided, what they accepted, how it was conveyed and which revision. A separate human GitHub comment is optional.
- **Delegated decision** identifies Sammy as decision maker, the Design Lead’s grant and limits, evidence and revision. Do not call it a human playtest unless a person played.
- **Proposal** labels unconfirmed assumptions. An AI never invents consent. Shared architecture always returns to Integration.

Example · Voice · Sammy | Human sponsor · Design Lead | Kind · Delegated design decision | Scope · Ferry paper v2. The designer delegated testing the ticket cost. I kept one ticket because both routes remained viable in simulation. Human playtest pending.
