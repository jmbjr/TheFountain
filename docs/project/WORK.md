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

## Working environments and governance limitations · R12

O0 records the human's choice of Shared, Personal or Hybrid separately from Delegate/Collaborate/Teach. All three participate in the same Ensemble under identical domain and Integration authority. The human can switch at any checkpoint, keeping the same confirmed role and assistant name; record the new environment privately in the Bootstrap/handoff, not as a required public registry field. An established assistant relationship is valuable context, not a permission or evidence source. The Integration Lead relayed the Design Lead's preference to preserve Sammy during the first pilot; see [pilot handoff](../DOMAIN_ONBOARDING_HANDOFF.md).

| Limitation | Mitigation |
|---|---|
| Shared ChatGPT projects isolate personal memories and external custom instructions; personal projects may also have instruction precedence or context restrictions. | Offer personal or hybrid work, preserve the established relationship, verify environment and preferences with the human. Do not promise that a Bootstrap restores memories or invisible chats. [OpenAI Projects help](https://help.openai.com/en/articles/10169521), checked 15 Dec 2026. |
| Personal AI environments do not inherently see shared conversations, issue replies, latest policy or another assistant's context. | Use one permanent GitHub entry and read live accepted main with Ensemble Sync. Transfer only approved handoffs; receiving assistant checks attribution and current status. |
| Prompts, memory, cached files and chat summaries can drift, be incomplete, be overwritten or be ignored; no technical policy enforcement by a Bootstrap. | Pin source reads to the verified main SHA; compare cached instructions and report conflicts. Shared policy uses accepted main; private preferences apply only within bounds. Escalate incompatible instructions/decisions to the responsible human, pause affected shared action and preserve local alternatives. |
| Tool availability, GitHub identity/permissions and device access vary by environment; a manual workaround or successful read proves no assistant write access. | Verify actual access separately, without a write probe. Use E1/#205 plus explicit access approval for new collaborator writes; scoped human authorization for public changes. No credential transfer, permission change, deployment or merge via these commands. |
| There is no automatic cross-chat sync, background monitor or reliable delivery/receipt acknowledgment implied by a prompt. | Run Sync at session start, task change, integration and on request. Run Update at meaningful checkpoints; human reviews, transfers/authorizes and confirms receipt where needed. Report unverified retrieval, delivery or settings changes. |
| Private work or personal preferences can leak when pasted into shared projects or public repositories. | Review intended audience; keep personal Bootstrap private by default, produce a separate minimal approved handoff for team/public use, do not publish raw transcripts or secrets. If approval/access is missing, preserve an authorized private record and report gap. |
| Main protections and previews may not be deployed yet; an AI can make mistakes. | Treat E1/#205 as a hard gate for new collaborator write access and production activation, use exact test evidence and human review, retain Integration-only shared architecture/merge. No bypass because a personal environment has a powerful tool. |

## Ensemble Sync and Ensemble Update

These are explicit conversation procedures, not installed commands, services or automatic jobs. The same procedure applies in shared, personal or hybrid environments. A Bootstrap is a personalized instruction seed; GitHub remains the shared organizational memory.

### Domain Lead experience — creative work first

Keep full reconciliation, evidence, attribution, access and readiness checks in an assistant-maintained reviewable checkpoint, not a mandatory lesson or lengthy recurring report. For normal domain work the visible result is a short plain-language status, any material blocker/approval or uncertainty (including **queue unverified** when needed), and one creative next action. Ask one relevant question at a time; use existing context, and offer deeper explanations only as the task needs them or the human asks. The human need not understand repository architecture, complete registration, obtain tools, learn GitHub, choose a collaboration mode or generate a Bootstrap to begin a private meaningful activity. O1 evidence is still necessary to claim delivery capability. An explicit audit/Engineering handoff still requires the full receipt, and an explicit Sync/Update request makes it available; no suppression of risks, approvals or blockers. Preserve the Design Lead's choice and next test, even when governance retrieval is incomplete.

### Ensemble Sync — inbound, read-only

1. Identify the confirmed pair, domain, environment, last handoff and user's current request; reuse known answers. Resolve current `main` SHA in `jmbjr/TheFountain`. Read [START](START.md), [WORK](WORK.md), [DECISIONS](DECISIONS.md), [HANDOFF](HANDOFF.md), [BLOCKS](BLOCKS.md), [PROJECT_INSTRUCTIONS](PROJECT_INSTRUCTIONS.txt), [AGENTS](../../AGENTS.md), [ROADMAP](../../ROADMAP.md), [INTEGRATION](../INTEGRATION.md), [CURRENT_STATE](../CURRENT_STATE.md) and relevant task/game handoffs at that accepted SHA. Check all relevant live open issues/replies, active PRs including drafts and review state, recent merges/closures and actual available access. Repeat at session start, task switch, integration preparation and on request. A GitHub connector is useful if available; read-only public retrieval or human-supplied verified snapshot can provide partial evidence; neither proves write access.
2. For an explicitly Integration-authorized pre-merge #210 pilot, follow the START invitation: resolve live PR metadata at https://github.com/jmbjr/TheFountain/pull/210 and verify the current head, base, lifecycle, review and attributed pilot scope. Read the draft START, WORK, HANDOFF, DECISIONS, PROJECT_INSTRUCTIONS and docs/DOMAIN_ONBOARDING_HANDOFF.md at that head, separately from accepted main. Record both SHAs and distinguish approved pilot exercise from accepted shared policy. Main governs; only compatible, authorized onboarding procedures are eligible. Do not import R12/edition 7 as accepted, rely on an unapproved later change or replace accepted portable uploads. If unavailable, materially changed beyond scope, disputed or closed unmerged, report the gap, continue private/local creativity and seek Integration direction only for the affected step. Once merged, verify the actual accepted revision and stop the separate pilot overlay. Compare Bootstrap/portable edition, personal instructions, registry, decisions and handoffs against accepted governance. A directly attributed human decision not yet persisted stays distinct from an AI proposal; pending PRs/pilot instructions are not main policy. Never overwrite personal preferences or import private chat history. Flag incompatible directions and missing approvals; the appropriate human resolves them.
3. Maintain a compact, reviewable Sync receipt (full evidence available on request and required in Engineering handoffs; routine Domain Lead response stays brief): date, repository/main SHA and source links, accepted edition/decision changes, separately verified pilot SHA/scope or missing evidence, pending PRs/head/review state and issues, conversation-only facts, actual capabilities/access vs authority/compatibility, stale/missing sources, blocker/owner/smallest unblock and one recommended next activity. If a required read/search is incomplete, say **queue unverified** and identify which evidence is missing; use the last known SHA only as a dated fallback. Continue permitted local/private work, not shared writes depending on unverified facts.
4. Sync is read-only. Do not post, create branches, modify settings or test access by writing. No routine uploads or settings edits are necessary for personal use when live reads work. If the Bootstrap itself materially changes, offer a complete revised block for the human to review and replace. Shared-project/offline copy refresh still follows INTEGRATION after accepted merge.

### Ensemble Update — outbound, reviewed checkpoint

1. Sync first. Ask only for missing essential evidence. Capture the human's decision/source, scope and revision, rationale, rejected alternatives, deferred/reopen conditions, discoveries/assumptions, tests/observed vs expected results, open questions, owners and one reproducible next action using HANDOFF. Separate accepted main, pending PR/branch and conversation-only material; reconcile with the other environment when available, not by inferring shared memory.
2. Prepare a single copyable attributed update for the intended recipient (domain pair or Integration), with changed files/revisions if applicable, evidence, requested shared help and public/private boundary. Keep a personal-only version if needed; never include private preferences or transcripts in the shareable version without specific approval. In hybrid, the human can transfer the approved excerpt; the recipient runs Sync and confirms receipt/disposition. An update is not automatically an accepted decision.
3. **“Ensemble Update” alone is not authorization to publish or implement.** If a separate direct scoped public-safe implementation instruction and verified access authorize ordinary delivery under WORK, persist relevant docs/decisions/handoff in the authorized branch/draft PR or specifically authorized issue/comment; otherwise deliver a private copyable report or patch and state nothing was published. Never merge to main, modify permissions, disclose credentials or use a shared account to bypass E1/#205. Keep draft/ready distinction and human review. Report exact verified publication link/head or failed/unverified step; if merely transferred by the human, mark receipt unverified until confirmed.
4. Return an Update receipt: intended audience, accepted/pending/private changes, evidence, approval and delivery status, decision owner, blocker and next activity. Offer a regenerated comprehensive Domain Bootstrap when requested or when personal role/environment/preferences or Bootstrap procedure materially change; in shared contexts use a shared-safe seed only, and personalize privately in the personal environment as described in HANDOFF; refresh the entire block, not a fragment, after human review. Routine governance changes are pulled on Sync; do not manually maintain a duplicate governance corpus in personal environments. Use closeout when requested.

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
