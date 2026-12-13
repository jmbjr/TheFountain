# Direction and decision record

**Mission** · Help a designer take a new game from one player decision to an independently tested example that another person can understand, reproduce and integrate. The first milestone is a handoff that works without its original chat. The Design Lead picks the game.

**How to read this record** · The operating rules apply when accepted on main. Historical entries summarize repository evidence. Proposals, hypotheses and unresolved questions carry no implied human approval. Check the latest version and relevant source before reusing a decision.

## Current operating rules

| ID | Decision and reason | When to reconsider |
|---|---|---|
| C01 | Separate design authority from integration authority. A designer can revise play independently. Integration owns changes affecting existing consumers and release obligations. | Both leads explicitly change the division of responsibility. |
| C02 | Begin with shared files, dialogue and voluntary work offers. A GitHub account or development install is unnecessary for a first turn. | The designer wants a direct PR and the integration boundary has been tested. |
| C03 | Use versioned records for lasting decisions. Issues carry offers, questions, status and review. Record dead ends because an attractive idea can recur across sessions. | A different durable system preserves rationale, attribution and reversals as well as the source. |
| C04 | A one-off transformation or Python experiment is welcome for learning. Shared outputs must preserve the meaning of the same inputs across consumers. | A proposed replacement demonstrates equivalent authority, reproducibility and cost across the affected targets. |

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

Detailed history and restart conditions are in `docs/archive/RESUME.md` and `HISTORY.md`. Transition proposals are tracked in #199. The accepted version of this file should carry any later changes to shared direction.

## Record a pivot when it happens

Say “We began with ___, learned ___, and could now ___ at a cost of ___.” Ask the human who owns the choice. Do not silently revise the original goal. A different experiment may proceed separately.

For a lasting change add an ID, date, owner, attribution and source, affected scope, old approach, decision, reason, downstream cost, evidence and trigger to reconsider. Use **proposed**, **accepted**, **rejected**, **deferred**, **superseded** or **abandoned** precisely. Distinguish a failed test from a change of objective. A later entry supersedes an earlier one by ID. Keep the earlier rationale.

Record game decisions beside that game's design source. Update this small shared record only for cross-game rules or guidance that a new assistant needs.
