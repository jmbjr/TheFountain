# Resume a parked project

**Transition checkpoint** · 12 December 2026. Repository `jmbjr/TheFountain` at `3b62cfbec474f46974d5e17bec17f2858ac775be`. These are historical summaries by Engineering AI. Use the source references for original wording. Old priorities are dormant until someone explicitly picks them up.

Start with the [current project](../project/START.md) and [decisions](../project/DECISIONS.md). For historical detail see [the prior roadmap](ROADMAP-2026-10.md), [project history](../../HISTORY.md) and the [original 14 issue bodies and replies](issues-before-transition.json). The JSON captures text, account, dates and permalinks before consolidation. Linked attachments remain external. Account identity alone cannot establish who drafted a historical message.

## Which work was left open?

The transition parked thirteen issues outside the active schedule and closed one delivered item. Archiving preserves reopen criteria. It does not certify the feature. Reopen the relevant thread, link this checkpoint and record the new objective when it becomes a priority. If the scope changes, open a smaller successor.

| Issue | What to retain | Restart condition |
|---|---|---|
| [#48](https://github.com/jmbjr/TheFountain/issues/48) | Opt-in in-memory inspection from PR #87 does not establish a dedicated enriched export. | A verified old run needs a new diagnostics-bearing file. Preserve input, seed, actions and states. |
| [#68](https://github.com/jmbjr/TheFountain/issues/68) | Proposed browser editor for target content settings. | A designer needs variants without editing JSON. Show inherited values separately and use the existing manifest/export path. |
| [#73](https://github.com/jmbjr/TheFountain/issues/73) | Open human question about enemy supply limits. Physical counts are playtest quantities. | Ask the Design Lead before enforcing any gameplay cap. |
| [#82](https://github.com/jmbjr/TheFountain/issues/82) | Timeline, filtering, state diffs and summaries beyond basic replay review. | Real playtest analysis exceeds existing tools. Derive from replay evidence. |
| [#99](https://github.com/jmbjr/TheFountain/issues/99) and [#100](https://github.com/jmbjr/TheFountain/issues/100) | Backpack prototype selected. Fuller notes preserved for comparison. | Start a Wretched sibling variant. Check #104 before choosing rules. |
| [#101](https://github.com/jmbjr/TheFountain/issues/101) and [#102](https://github.com/jmbjr/TheFountain/issues/102) | Character sheet prototype v0.2 selected. Preserve full document as context. | Decide inventory scope using #101 and subsequent replies. |
| [#103](https://github.com/jmbjr/TheFountain/issues/103) and [#104](https://github.com/jmbjr/TheFountain/issues/104) | Predetermined map, turn structure and later corrections below. | Obtain the map attachment, reconcile later design material and approve a first playable turn. |
| [#159](https://github.com/jmbjr/TheFountain/issues/159) | Card typography and wrapping were cramped. | Resume after the #160 in-app check. Compare long cards at normal zoom without deck regressions. |
| [#160](https://github.com/jmbjr/TheFountain/issues/160) | Fix merged. Human bag test outstanding. The old request to keep the issue open protected this test. Its acceptance condition survives the pause. | Restore as an active blocker before resuming TTS release work. Test below. |
| [#170](https://github.com/jmbjr/TheFountain/issues/170) | **Delivered** by #171. See §15.3 evidence in [onboarding](../ADDING_A_GAME.md) and [worked G2 audit](../../game/dirps/docs/g2-core-validation.md). | Revisit only if the evidence contract changes. |
| [#173](https://github.com/jmbjr/TheFountain/issues/173) | #172 and #174 enforce declared profile/source versions before loading. R5 subsequently approved executable module identity verification for TheFountain. | [E3](../../ROADMAP.md) tracks implementation and negative tests. |

## Wretched Demesne · The Cave

Load the Beta at `wretched-demesne/beta/`. Recover the Ancient Power Cell, activate the Ancient Relay, backtrack to the Cave Mouth and extract. Early extraction is retreat. Stable remains separate. Use the version lab at `wretched-demesne/beta/lab.html` to find a retained source revision.

**Reference limits** · PR #142 bounded the executable to one active crew member despite the wider design. Captain/Medic party actions remain outside that claim. PRs #144 and #147 bounded generic enemy behavior, clarified overrun timing and left the Engineer waiver without a matching machinery case. Keep the linear single-origin map and five-card hand in this scenario. The [old topology observation](../../bugs/001-entrance-branch-topology-hack.md) describes an earlier state.

**Replay** · PR #151 fixed an unrecorded Fungal Vault Search followed by a step-18 Explore mismatch. Rejected actions must leave state unchanged. PR #155 fixed an independent double reset in seeded live initialization. Preserve historical files. #114 discusses takeover from the last verified step, but the failed-load UI disabled takeover at this checkpoint. Verify that behavior before promising recovery.

**Outstanding physical test** · Source `f64638d41bb8aa3cc11e86373d84c9c4bf0eb7a2` merged #198. Conformance run #347 and build #150 passed. The next commit generated the Beta. Locate its save and manifest via `wretched-demesne/beta/tts-build.json` or use a consistent newer set and record the build.

1. Load in Tabletop Simulator. Check counts before drawing. The ten bags contain 83 named `Chip_10` objects in the checkpoint JSON.
2. Pull at least one from every bag. Check for prefab errors, floating or overlapping supplies and usable deck placement. Health alternatives are for comparison.
3. Record the reviewer, date, build, observed counts, errors and placement in a new test record. Retain failed evidence. Only a human pass clears #160 for #159.

| Enemy | Count | Other bag | Count |
|---|---:|---|---:|
| Small Spider | 6 | Spider Corpse | 8 |
| Large Spider | 4 | Chrysalis | 4 |
| Alpha Spider | 2 | Health A unit tokens | 41 |
| Brood Mother | 1 | Health B numbered tracks | 10 |
| Men of Leng Servant | 2 | Health card markers | 5 |

## Wretched Demesne · Scenario 02

Reserved sibling only. R6 retains this checkpoint. No new authoritative material was identified in the transition review. Informal brainstorming adds no rules. Source reconciliation is a possible future project only if the designer chooses it. [The first #104 reply](https://github.com/jmbjr/TheFountain/issues/104#issuecomment-5937971961) selects #99 and #101 and retires routine draw-to-five. Four designated class-specific Backpack slots per character at prototype start. The character sheet represents current availability. General loot stays separate. The deck represents preparation and progression.

[The map reply](https://github.com/jmbjr/TheFountain/issues/104#issuecomment-5957935890) specifies the whole connected layout face down with visible connections. #103 allows a visible room name or ID. Explore reveals an existing connection. Move uses revealed rooms. Keep the graph fixed initially. The attached `Wretched_Demesne_Map_Room_System_v0.2.pdf` needs independent review before claiming fidelity. No separate PDF copy is included.

Reconcile Ready, three crew actions, encounters/environment, enemy and end-of-turn timing with the revised loadout. Decide player count, reveal/entry costs, readying, transfers, gear sizes, equipment damage and psychological effects only as needed. Start with [the Scenario 2 checklist](../../PROCESSES.md).

## Other reference games

- **The Fountain** · PR #1 and [authored source](../../game/the-fountain/source/game.json). Four encounters cycle through survival, healing and transformation. A possible next question is what later choice should depend on an earlier mutation. No approved expansion is implied.
- **DIRPS** · [The Missing Courier](../../game/dirps/README.md) is a bounded G7 reference using a subset of an external RPG ruleset. #166 replaced unmerged #162. PRs #188–189 finished the technical audit. #191–197 completed the player work in order A, C, B, D, E, F, G. The [human verdict](https://github.com/jmbjr/TheFountain/issues/190#issuecomment-6281902653) accepted the default experience. Any new work gets separate scope. Do not infer the content of unspecified future requests.

## Closed issue review

All 23 previously closed issue numbers are mapped here. They supply context for future work, without reviving their old assignments.

| Threads | What survived |
|---|---|
| #33, #39, #41, #50, #90 | Backtracking, honest connection display and separate Move/Explore choices. #103 superseded branch-generation assumptions for the new variant. |
| #40, #62, #84, #114 | Replay diagnostics, source stamps, structured logging, normalization and verification boundaries. Preserve recorded-only status after divergence. |
| #44, #52 | A stamped HTML file alone cannot prevent mixed cached modules. Keep atomic revision-specific dependencies. |
| #65, #66, #67, #76 | Resolve semantic collections and target overrides into a manifest. Generate the diagnostic contents from the same inventory used for output. |
| #121, #152 | Validate game-specific implications at source and after resolution. Do not fill gaps with silent runtime defaults. Test changed inputs. |
| #133 | Independent game directories, registry discovery and preserved historical releases. |
| #169, #174 | Validate the literal PR revision and fail on a mismatched declared validator source version. |
| #163, #178, #190 | Technical conformance, gameplay and human acceptance are separate claims. DIRPS met all three within the stated bounds. |

For issue N use `https://github.com/jmbjr/TheFountain/issues/N`. See the [six recorded answers](https://github.com/jmbjr/TheFountain/issues/199#issuecomment-7665710835) and [current decisions](../project/DECISIONS.md) for changes since the snapshot.
