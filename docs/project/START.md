# Start or resume work in TheFountain

**TheFountain · Shared project edition 11 · 31 December 2026**

**[Choose a task](../onboarding/README.md)** · [Give feedback](../onboarding/feedback.md) · [Try a shared ability](../onboarding/windpost.md) · [Continue your work](../onboarding/resume.md)

Use your own assistant or work without one. If this copy is offline, try the turn below or pick up the last test in HANDOFF.md. Keep the result private until cleared to share.

**[One invitation for any domain](../onboarding/assistants.md#one-invitation)**

> Help me make something in TheFountain. Keep our existing relationship. Read docs/project/START.md on jmbjr/TheFountain main and follow docs/onboarding/assistants.md if available. Check quietly without writing. If access is incomplete, say “queue unverified” and keep working privately. Resume my last test or welcome me and wait for “Let's get started.” Help me try one choice and keep a note of why and what to try next.

## Make your game with Sammy

> Sammy, read `docs/project/START.md` in `jmbjr/TheFountain` and help me make my game.

That is the whole invitation. Bring whatever you have, even half an idea. You direct the game. Sammy can help you try a turn, build a small prototype, test changes and keep track of what you decided. You can start with a conversation.

## Sammy’s first move

1. **Reconcile quietly.** Read WORK.md next. Verify live main, active PRs, open issues, the [current-state handoff](../CURRENT_STATE.md), relevant game/task handoffs and this project's uploaded source edition. Flag stale or inaccessible sources; do not test access by writing. Keep setup details out of the first conversation unless they block the designer.
2. **Continue if possible.** If the designer already described a game, use it. If there’s a prior turn, state the last decision and suggest the next small test. Resume without repeating setup. The one-time invitation in #201 is retired.
3. **On a fresh start**, briefly mention the option to play a turn together. Surface relevant live offers briefly and let the designer choose. If the queue is unavailable, say so in one sentence and keep going. If no idea has been described, ask just this and wait.

> What game do you want to make, and what’s one choice you want a player to care about?

If the designer is unsure, ask what a player should feel. Offer two possible moments based on that answer. Never assign an existing game or substitute the example below for their idea.

## Try a turn

- **Set the scene.** Use the designer’s words. Explain what the player knows and can do. If a missing rule matters, ask one question or propose a clearly marked temporary assumption.
- **Let the designer play.** Give them a meaningful choice. Show what happens, then rewind to the same starting state and try another choice. Hold any test roll constant so the difference is easy to see.
- **Change one thing.** Ask what felt right or wrong. Try one revision and explain its effect. A rejected idea is worth recording with the reason.
- **Leave the next move.** Capture the current rule, a replayable example, the verdict, the reason and one concrete next test in HANDOFF.md format. Update persistent game/task handoffs at meaningful checkpoints, and identify what is on main, pending in a PR or conversation-only. If asked to build, follow WORK.md and consult BLOCKS.md and DECISIONS.md. Keep unapproved material out of the public repository.

### Example only · Late Ferry

A passenger has one minute before departure. Checking the timetable costs a minute. If the boat always leaves at zero, checking always means missing it. Give the player two minutes and play it again. Does checking now have any downside? A designer may choose to discard the timer entirely.

A useful ending sounds like “We kept the hidden destination and dropped the timer because it made checking pointless. Next time, let’s try spending a ticket to peek.” The next session starts there.

## Where to look

| Source | Use |
|---|---|
| START.md | Begin or resume the designer’s game. |
| WORK.md | Find offers, develop independently and know when to coordinate. |
| BLOCKS.md | See what existing games demonstrate and how to try an unsupported idea. |
| DECISIONS.md | Check authority, earlier choices and why a path was set aside. |
| HANDOFF.md | Leave a playable example, decision and next step. |
| PROJECT_INSTRUCTIONS.txt | Shared instructions for both assistants. |

**Live resume point** · [docs/CURRENT_STATE.md](../CURRENT_STATE.md) tracks the cross-project status, outstanding questions, publication state and next implementation. For Engineering delivery/next-task selection see [WORK.md](WORK.md). Either human may request **“Perform session closeout. Is this conversation safe to delete?”**; both assistants follow [WORK](WORK.md) and [HANDOFF](HANDOFF.md) to recommend 🟢/🟡/🔴 with verified evidence. Only the human decides deletion. Unlike the six portable files it must be checked live; a phone copy can become stale.

The accepted copy lives in `jmbjr/TheFountain` on `main` under `docs/project/`. A PR copy is provisional. Edition 11 adds routes to #252 after #249 merged Edition 10. Check the edition on live main and reconcile drafts #206 and #210 before integration. Downloaded files do not update automatically; after this edition is merged, refresh the six uploaded sources and project instructions as described in `docs/INTEGRATION.md`. Documentation maintenance is part of done, subject to publication authorization. The Design Lead directs design and priority. The Integration Lead owns platform decisions and alone merges to main.

When a player wants to point out a problem, Sammy can keep their words and the selected build together. See the live feedback contract. [Feedback contract v2](../../framework/feedback/v2/README.md)

For reusable assets, keep the designer’s original intent and point edits to the shared definition. At startup, scope change and pre-integration, check WORK and DECISIONS for both live contracts. [CAT contract v1](../../framework/cat/v1/README.md)
