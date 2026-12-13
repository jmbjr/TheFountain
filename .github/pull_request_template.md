**Voice** · Design Lead / Sammy / Integration Lead / Engineering AI (choose one)  
**Human sponsor** · Self if human, otherwise name the sponsoring role  
**Kind** · Proposal / report / question / decision / relay / delegated decision (choose one)  
**Scope** · Game, scenario and revision or experiment ID

**Stage** · Draft / Ready for review  
**Issue or handoff** ·  
**Branch and target** ·

## Player outcome and next test

What changed? How can someone try it? What is the next small test?

Drafts may be incomplete. For Engineering PRs under R11, Draft means Engineering still owns readiness work. Only mark Ready for review when the exact head's required checks and task-specific positive/negative verification are complete and a reproducible handoff is provided; state unverified production gates separately. Request specific shared help through [Integration] when needed. An incomplete draft alone does not request Integration attention.

## When ready for review

- Which shared blocks work, what differs and where are sidecar records? Name any impact on other games, dependencies, authority or releases.
- Which revision was tested? Give expected vs observed results, failure and changed-input examples, and remaining checks.
- Record the design verdict and its basis (human, relay or delegated scope), or explain why gameplay is unaffected. Distinguish simulation from a human test.
- Record lasting decisions, changes of direction and how to undo the change. Quote only exact authorized text with provenance.

**R10 documentation convention:** source docs describe the resulting state after acceptance. Keep PR draft/review/closed status in GitHub; separately identify unverified deployment, access and test gates.

Only the Integration Lead approves platform changes and merges into main. Report deployment separately.
