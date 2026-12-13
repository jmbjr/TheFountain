# Leave a contribution someone else can use

Copy the short form into a chat or a file. Plain language is enough. Use “unknown” where details are missing. The Design Lead can ask Sammy to prepare it. Review the result before sending.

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
```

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
