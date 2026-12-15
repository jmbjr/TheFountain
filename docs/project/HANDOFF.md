# Leave a contribution someone else can use

Copy the short form into a chat or a file. Plain language is enough. Use “unknown” where details are missing. The Design Lead can ask Sammy to prepare it. Review the result before sending. At meaningful checkpoints, preserve an authorized version-controlled copy beside the task/game. The repository-wide cross-project resume point is [docs/CURRENT_STATE.md](../CURRENT_STATE.md).

```text
Voice / human sponsor / kind of message
Game / scenario / version or branch and commit / related issue
What we wanted the player to decide
Human source and confirmed rules
Assistant proposals and unconfirmed assumptions
Before → choice → after
What we tried, what failed, why we stopped or changed course
Verdict, date and revision, including who decided and the basis of any delegation
What remains open, who decides it and what would reopen a parked idea
Next session starts with this one test or question
Requested help, if any, with the player need and what can proceed independently
Memory/persistence: committed on main (path/SHA); pending branch/PR (link/status); conversation-only (who may authorize publication)
Last live-repository reconciliation (main SHA, open issue/PR state, uploaded-source edition, gaps)
Required documentation update, owner and publication status
Engineering recommended next action / owner / evidence / hard prerequisite vs preferred order vs independent work / blocker / smallest unblock
Engineering delivery authority and scope / branch, draft PR URL and exact head SHA / checks, gaps and human reviewer
Closeout: decision owner/source, rationale, rejected alternatives, deferred/reopen, evidence and exact revision, artifacts/access, next reproducible step
```

### Domain onboarding readiness report · #208

Use after O0–O4 as a human-reviewed report, not a required course or public registry entry. Keep the checklist resumable; record verified actor/evidence per step and skip already demonstrated work. Personal preferences may remain private and are optional to share. Do not publish automatically.

```text
Voice / human sponsor / kind / scope / date
Approved public-safe domain role, lead and assistant identifiers (or pending)
Mode for next activity (Delegate / Collaborate / Teach); preferences shared only by choice
O0 discovery / O1 personal practice / O2 orientation / O3 registration / O4 first activity: evidence, gaps, next step
O1 each of 8 checks: actor (human / assistant / joint), link/revision or unverified, result, smallest unblock
Authority: human decision owner, delegation source and limits; public scope approval
Registry: entry/proposed identifiers, namespace/prefix, Integration approval status; unresolved conflicts
Access: independently verified or pending; no write probe; E1/#205 gate; manual workaround not assistant access
Compatibility: demonstrated vs suspected, exact revision and evidence, shared need/example if any
Decision, why, rejected/deferred paths, reopen condition; main vs PR vs conversation-only
One chosen next activity, expected result, owner, reproducible steps and success/failure evidence
Pilot feedback: confusing steps, avoidable intervention, learning opportunities, transition to real work
Human review / intended audience / publication authorization (do not post automatically)
```

A real first contribution can begin with read-only or conversation work while access remains pending. A returning pair resumes from the last evidence and next test. See [START](START.md), [WORK registry](WORK.md) and the [pilot handoff](../DOMAIN_ONBOARDING_HANDOFF.md).

### Shared checkpoint versus game handoff

`docs/CURRENT_STATE.md` is the durable **cross-project** starting point: verified main revision, active requests and PRs, outstanding decisions, engineering priorities, latest handoff locations and one next action. It is a dated snapshot, not a substitute for checking live GitHub at the next session. Keep game-specific design, tests and local next steps beside the game/PR, and link them from current state when needed. Never upload private content to this public repository without its owner's permission.

Before finishing a meaningful session or asking for integration review, audit what is **accepted on main**, **pending in a branch/PR**, and **only in conversation**. State unpersisted decisions and why they could not be published; prepare an unpublished patch where appropriate. A draft may remain incomplete, but its owner should be able to resume. Do not represent an authorized relay, AI proposal or delegated judgment as a direct human quote.

### Closeout response format · #203

For **“Perform session closeout. Is this conversation safe to delete?”**, both Engineering AI and Sammy use the [WORK closeout procedure](WORK.md), including for strategy-only or design work:

```text
Verdict: 🟢 Safe to delete | 🟡 Archive for now | 🔴 Retain
Verified checkpoint: current main SHA/date, relevant issues/PRs and reviews, uploaded edition
Preserved and accessible: source paths/SHAs or authorized private record, decisions/authority, rationale, rejected/deferred alternatives, test/artifact evidence
Pending and conversation-only: exact gap or loss risk, and successor accessibility
Owner + next action: blocker, smallest unblock and who decides
Fresh-session replay: last decision + why + decision owner + one reproducible next test + source
Human choice: final deletion/archive choice remains with the requester; no automatic publication, deletion or merge
```

Use **the most protective applicable** result. **🟢** needs all essentials verified, preserved and accessible. **🟡** covers recorded but still unmerged/unreviewed/unverified work (including a complete draft PR). **🔴** covers essential chat-only or otherwise lost material, including a game decision made only here. Missing access/conflicting evidence never warrants green and warrants red if loss cannot be ruled out. See WORK's three sample cases and fresh-session replay example. Keep private game material out of public sources unless approved.

### Engineering handoff next move · #204

Every Engineering startup and handoff ends with **one recommended next action, owner, evidence, hard dependency vs preferred ordering vs independent work, exact blocker and smallest unblock step**. For directed public-safe work return its **draft PR link/head SHA**, checks and gaps; if blocked say which step failed and who unblocks it. Mark accepted-main, pending-PR and conversation-only claims distinctly; a draft is not Integration approval.

### If there is a prototype

Include the source files or identified revision, required dependencies, run instructions and one short reproducible session. Give expected and observed results separately. List success, failure, invalid input and one changed-input example. State exactly what was tested by a person and what was simulated or left untested.

For each new rule, give its authoritative source, the nearest DODGE or DIRPS pattern, whether it fits, a sidecar note if needed and the cost to other games or tooling. State the highest verified gate or “unrated”. Use `docs/ADDING_A_GAME.md` for a real registry contribution. Keep the original design, canonical data, experimental notes and test results distinguishable.

### A filled example · fictional, no assignment

**Voice** · Sammy, example proposal for Design Lead review  
**Scope** · Late Ferry / first crossing / paper v1  
**Intent** · Make checking a destination a meaningful risk. No human confirmation yet.  
**Trial** · One minute remains. Boarding spends the ticket. Checking uses the minute and reveals the destination. If departure always occurs at zero, checking always misses this boat.  
**What we learned** · The proposed cost removes the choice. Park the countdown design until another benefit justifies checking.  
**Alternative** · Try two minutes, then compare against a visible departure card. No code or shared change required.  
**Question** · Should the player be able to board after checking? The Design Lead decides. No playtest or integration acceptance claimed.

### Finish the review

Record a direct design verdict, an authorized relay or Sammy’s decision within explicitly delegated scope for the specific revision. Name which one. Give the next session one action to try before any wider planning. Capture the human’s approval to share before posting a quote. Record design acceptance separately from Integration's technical review. If the outcome is a pause, preserve the reason and restart condition. Keep a versioned copy of any lasting change. A new collaborator should be able to repeat the example without opening the original conversation.
