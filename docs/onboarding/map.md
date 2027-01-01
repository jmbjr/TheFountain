# Which document answers my question?

[Choose a task](README.md) · [Resume a result](resume.md) · [Review evidence](HANDOFF.md)

## What can I use?

- **Today, offline** · [Mark a counter](feedback.md) and reopen the file in the same bench. [Windpost](windpost.md) lets you reason about one shared ability. Its [lab](windpost-lab.md) runs code and writes example files. It has no graphical editor or production game export.
- **In a game** · [Galaxy](../../game/spacetraders/docs/feedback.md) supports feedback on selected public elements. Check the served build first. Other screens and games need their own evidence. [War](../dodge/phase-3b-handoff.md) is a teaching round. [DIRPS](../../game/dirps/README.md) is a bounded playable example.
- **Plans and open questions** · [ROADMAP](../../ROADMAP.md) summarizes Integration priorities, gates and parked ideas. [CURRENT_STATE](../CURRENT_STATE.md) is Engineering's dated cross-project handoff. Read the newest checkpoint, then check live issues, replies and PRs. Older “next” instructions describe their own time.

## Who decides?

The Design Lead owns their game. The Integration Lead owns shared architecture, integration and merges. For an assistant's decision, find the named human, recorded delegation, scope and specific version. A prefix routes a request. It grants no authority.

The [six portable sources](../project/) work together. Read the accepted set on [main](https://github.com/jmbjr/TheFountain/tree/main/docs/project) for current rules. Downloads and pasted settings are snapshots. Integration [refreshes them together](../INTEGRATION.md#refresh-the-six-phone-files) after acceptance.

| Question | Source |
| --- | --- |
| Where do I start? | [START](../project/START.md) invites or resumes. |
| Who may do what? | [WORK](../project/WORK.md) routes work, reviews and closeout. |
| What was decided and why? | [DECISIONS](../project/DECISIONS.md) records owners and later changes. |
| What can I reuse? | [BLOCKS](../project/BLOCKS.md) shows patterns and limits. |
| How do I hand it over? | [HANDOFF](../project/HANDOFF.md) gives a replay format. |
| How does an assistant join in? | [Project Instructions](../project/PROJECT_INSTRUCTIONS.txt) carry the shared working instructions. |

For a repository task also read [AGENTS](../../AGENTS.md). The six files point to live sources. This guide teaches examples and adds no decision authority.

## Which version and which evidence?

Take “Galaxy has feedback” apart. Each step needs a different check.

1. **Requested** · Read [#250](https://github.com/jmbjr/TheFountain/issues/250) and its replies for scope and sponsor. [#252](https://github.com/jmbjr/TheFountain/issues/252) is a separate onboarding request. A draft such as [#210](https://github.com/jmbjr/TheFountain/pull/210) is a proposal.
2. **Accepted** · Look up R13 in DECISIONS and the [feedback contract](../../framework/feedback/v2/README.md). Check the merged state, base branch and changes of [#248](https://github.com/jmbjr/TheFountain/pull/248). The bench alone says nothing about a Galaxy button.
3. **Implemented** · [#251](https://github.com/jmbjr/TheFountain/pull/251) merged the Galaxy adapter at [7520a89](https://github.com/jmbjr/TheFountain/commit/7520a89a975e894048a82154f1f1a5aca72d4a09). Compare the [game handoff](../../game/spacetraders/HANDOFF.md) and [producer stamp](../../game/spacetraders/feedback-build.mjs). A report identifies a target build and producer revision. The producer, tested PR head and merge can all differ.
4. **Verified** · [CI](https://github.com/jmbjr/TheFountain/actions/runs/52942032600) exercised head `50f00ecc`. [#231](https://github.com/jmbjr/TheFountain/issues/231) separately records independent review of a nine-note synthetic report and repeated downloads. Look for the test, reviewer, actual result and gaps. A green check alone doesn't tell us what a player understood.
5. **Deployed** · Check the [Pages run](https://github.com/jmbjr/TheFountain/actions/runs/53046807380), its artifact and the actual served version on the intended origin. The isolated client has a separate release. If you lack a matching served identity, say “served revision unverified.” Never use a private session to illustrate the guide.
6. **Accepted by a person** · Look for the owner's attributed verdict, build, date, device and evidence. [Device and player checks](https://github.com/jmbjr/TheFountain/issues/231#remaining-checks) remain separate. Seeing the full galaxy on Android did not test feedback.

On GitHub, check the branch selector. Use the commit history to open the file at a specific commit and copy that permanent link. In a checkout, `git rev-parse HEAD` identifies the commit and `git status --short` shows local changes. Record both. Keep build IDs and report revisions with the files. If evidence conflicts, preserve both versions and ask the responsible owner before relying on the disputed claim.

## Where does a rule live?

Start beside the game. For example, [DIRPS's audit](../../game/dirps/docs/compatibility-audit.md) describes what the game owns and where the neutral model stops. A game-local sidecar preserves facts that do not yet fit. See [technical guidance](../../TECHNICAL.md), [process](../../PROCESSES.md) and [registration and maturity checks](../ADDING_A_GAME.md) before changing an implementation.

For shared capabilities, R13 points to the feedback contract above. R14 points to the [CAT contract](../../framework/cat/v1/README.md). Follow [one control](thread.md) or [one cooldown](windpost-lab.md) before reading the entire contract.

For neutral game facts, use the [conformance workflow's pin](../../.github/workflows/dodge-conformance.yml). These links use DODGE draft **0.2.1** at `978700d8c2887f65a60930f9e0f2ac8f8963d2f9`. [Upstream development](https://github.com/jmbjr/DODGE/tree/master) can move independently.

- [Specification](https://github.com/jmbjr/DODGE/blob/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/DODGE_SPEC.md) §§5, 7 and 13–15 define identities, semantics, targets and validation. The [implementation guide](https://github.com/jmbjr/DODGE/blob/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/IMPLEMENTATION_GUIDE.md) explains the sequence.
- [Schemas](https://github.com/jmbjr/DODGE/tree/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/schemas) describe document, export contract and manifest structure. Check core references and game-specific validators separately. A [searchable room](https://github.com/jmbjr/DODGE/blob/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/examples/validation-lifecycle/README.md) can pass the schema and still lack a working Search rule.
- The resolver assembles a neutral model. Validate it, exercise the runtime, then inspect what each target actually emits and what is lost. A [playable object binding](https://github.com/jmbjr/DODGE/blob/978700d8c2887f65a60930f9e0f2ac8f8963d2f9/draft/v0.2.1/examples/playable-object-bindings.dodge.json) demonstrates a declaration. The Windpost wait has no verified mapping to a game's clock.

[Return to the activity](README.md) · [Review the earlier pilot](reconciliation.md)
