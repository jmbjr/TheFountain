# What can we build with the existing games?

Start with the Design Lead’s game. During a draft, try the smallest useful experiment and keep a list of differences. Before integration, show what connects, what remains provisional and what needs help. An unsupported player need is worth reporting even without a design for the missing block. Look up one example. Say what it does, what must change for this game and what has yet to be demonstrated. With only the phone copy available, treat code claims as reference examples until the relevant revision is checked.

Prefer a short exercise? [Mark a control or a gap](../onboarding/feedback.md) or [try a shared cooldown](../onboarding/windpost.md). These are examples. Use the creator’s own task in another domain. A working game pattern alone cannot establish support for an art or audio workflow.

## Pick a starting point

| Player need | Demonstrated pattern | Where to inspect and where it stops |
|---|---|---|
| Choose a consequence | The Fountain cycles four encounters. Choices affect health, humanity, mutation or knowledge. | `game/the-fountain/source/game.json` and `src/engine.js`. Small prototype, no registered G7 scenario. |
| Track a resource, condition or victory | DODGE 0.2.1 represents values, conditions, effects and terminal state. | `game/dirps/dodge/dirps-scenario-01.dodge.v0.2.1.json` and the scenario source. Check the exact schema, references and executable support for the new game. |
| Make an uncertain check change what the player knows | DIRPS Roadside Tracks combines Tracking, a modifier and dice. | `tests/test_dirps_phase_b.py`. One encounter-specific action. See example below. |
| Get information from a character | Frightened Witness maps a reaction to a result. | `tests/test_dirps_phase_c.py`. One bounded interaction, no general dialogue editor. |
| Cross a hazard | Washed-Out Path applies a contextual check. | `tests/test_dirps_phase_d.py`. Check the actual actor and state bindings before adapting. |
| Resolve conflict and recovery | DIRPS exercises a bounded exchange and subsequent recovery checks. | `tests/test_dirps_phase_e.py` and `tests/test_dirps_phase_f.py`. Full GURPS and long-term healing are outside this reference. |
| Carry consequences forward or replay a session | DIRPS progresses through encounters and replays recorded inputs to the first discrepancy. | `tests/test_dirps_phase_g.py`, `tests/test_dirps_phase_h.py`. Session formats and actors belong to this game. |
| Make cards, supplies or printable pieces | Wretched derives physical inventories from a resolved target manifest. | `game/wretched-demesne/scenarios/scenario-01/export-contracts/`. Its print-and-play and Tabletop Simulator exporters are game-specific. TTS bag handling awaits human verification. |
| Hide information or use a new engine | DIRPS records a suspected visibility gap. | No general secret-state solution or production Godot adapter is established here. Use a small mock-up and document the missing behavior. |

## Try a real example

In The Missing Courier, Rook looks for tracks. Tracking is 12 and the tutorial adjustment is −2. A total of 9 yields a clear trail. A total of 12 leaves it inconclusive. Ask the Design Lead what a failed attempt should change in **their** game. The numbers are examples, never defaults for a new game.

From a checkout, these commands run the actual read-only DIRPS debug target.

```sh
python3 tools/dirps_debug_target.py --encounter roadside-tracks --action investigate-tracks --actor pc --dice 3 3 3
python3 tools/dirps_debug_target.py --encounter roadside-tracks --action investigate-tracks --actor pc --dice 4 4 4
```

Look for `clear-trail` and `trail-inconclusive` respectively. If you cannot run them, say the example comes from the recorded reference. Do not claim a fresh test.

Follow the rule from `game/dirps/scenarios/scenario-01/scenario.json` through the DODGE document and `game/dirps/sidecars/dirps.proto.sidecar.v0.1.json`, then `tools/resolve_dirps_dodge.py`, `tools/dirps_runtime.py` and the debug or Web target. The resolver and runtime know DIRPS. Copying them or renaming the encounter does not register a new game.

## When the idea exceeds a block

1. **Write the desired player behavior.** Preserve the source and record who decided it. Keep game-specific facts in one authoritative place. Use current DODGE concepts where they fit. Keep implementation mechanics in shared game logic and appearance in the target.
2. **Name the exact gap.** A missing renderer or unsupported runtime operation can exist even when the format already represents the rule. Mark uncertainty. If you lack the spec or examples, call the mapping unverified.
3. **Keep the experiment local.** A paper test, isolated Python script or new-game sandbox is fine. Keep inputs separate from the display. Document dependencies, how to run, expected result and failure behavior. Avoid new global installs, credentials, shared tooling, reference edits or publishing as side effects.
4. **Use a sidecar.** This is an adjacent record of source or provisional behavior the standard cannot yet express. It needs a reference from the game, a known owner and an explicit validation or migration plan before integration. The record alone executes nothing.
5. **Test and report.** Preserve one success, one failure, a rejected invalid input and what happens when one input changes. For randomness record the seed or actual terms. Hand off the test and what a shared solution would cost. A simulation is valid design evidence even before programming.

### Worked sidecar note · illustrative only

```json
{
  "game_id": "late-ferry",
  "scenario_id": "first-crossing",
  "dodge_target_version": "0.2.1",
  "id": "departure-visibility",
  "source": "paper-turn-01",
  "authority": "sammy-proposal",
  "status": "suspected",
  "known": "A destination is a game fact",
  "gap": "Unverified support for different knowledge per passenger",
  "inputs": ["passenger", "ticket", "inspected"],
  "expected": "Only the inspecting passenger learns the destination",
  "test": "Compare two passengers before and after inspection",
  "invalid": "Unknown passenger is rejected without changing state",
  "exit": "Remove this experiment if the designer selects public information"
}
```

This is a planning example outside the registry. It neither extends the schema nor asserts conformance. Check `game/dirps/docs/compatibility-audit.md` for a full example.

**Suspected** means a possible gap. **Exercised** requires execution through a validated game path with evidence. **Candidate** requires evidence of reuse beyond this game and a proposal for review. Only the upstream DODGE process can change the specification.

When a game registers a Python semantic validator, it must expose exact string `PROFILE_ID` and `PROFILE_VERSION` matching its declared profile. R5/E3 checks these on the loaded module before stage hooks, after the existing pre-import declaration/source version check. See [onboarding](../ADDING_A_GAME.md) and [E3 evidence](../E3_VALIDATOR_IDENTITY_HANDOFF.md). This does not authenticate contents or sandbox import.

For onboarding, follow `docs/ADDING_A_GAME.md`. A paper idea or standalone script has no maturity automatically. G0 is a scaffold with source and audit. G1 verifies schema, G2 generic core checks, G3 game semantics, G4 the resolved model, G5 bounded execution, G6 a consuming target and G7 the whole stated reference scope. Carry evidence for this game at each claim.

The synthetic counter bench demonstrates local feedback on repeated controls and unbound regions. Game and native adapter coverage needs separate evidence. [Feedback contract v2](../../framework/feedback/v2/README.md)

The [CAT contract v1](../../framework/cat/v1/README.md) shows one ability used by a character and an item. A smaller synthetic destination blocks the projection. This is a contract exercise. New types, graphical editing and real formats need their own evidence and authorization.
