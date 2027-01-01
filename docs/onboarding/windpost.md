# When can I signal again?

[Choose a task](README.md) · [Try feedback](feedback.md) · [Run Windpost locally](windpost-lab.md)

A beacon keeper can send a lantern pulse. So can someone carrying a signal bell. You want players to know when they can signal again. **Would you give them another chance after three turns or make them wait four?**

Try it in a note on your phone. You can do this part without an account, code or an assistant.

## Try one choice twice

1. Send the signal at turn zero. Count three **complete** turns. You need to send another signal right now.
2. With the original three-turn wait, you can. Rewind. With a four-turn wait, you need one more turn.
3. Switch from the keeper to the bell and repeat the same trial from zero. Write down which wait you prefer and why. Should both follow the same rule?

That wait is the **cooldown**. Both assets use the same definition. Whether two players share a running timer is a separate game question. This example tests one signal at a time.

## Find the one place to edit

The [original asset file](../../framework/cat/v1/archive.json) defines **Signal interval** with `"turns": 3`. **Lantern pulse** points to that interval. The keeper learns the pulse. The [local exercise](windpost-lab.md) saves and reopens the keeper, then adds the [bell](../../framework/cat/v1/item.json) by pointing it at the very same ability.

```mermaid
flowchart TD
    K[Beacon keeper] -->|learns| P[Lantern pulse]
    B[Signal bell] -->|grants| P
    P -->|cooldown| I[Signal interval]
    I -->|turns| T[3 complete turns]
```

Read up from the interval. A change affects the pulse, the keeper **and** the bell. The [Custom Asset Tool (CAT) example](../../framework/cat/v1/README.md) creates a second revision of all four together. It leaves the old versions, editor controls and display limits intact. You can still replay the original keeper.

## Will the new signal fit?

The tool tries to show each turn with one marker. A *projection* is a particular way of displaying the same rule. Here is what the generated data means.

| Display | Original | Revised |
| --- | --- | --- |
| Strip | 3 ticks | 4 ticks |
| Ring with 6 spaces | 3 filled | 4 filled |
| Ring with 2 spaces | Blocked | Blocked |

The small ring would hide part of the wait. It gets an explanation and no output. Try the larger ring. Shortening the player's wait to fit the display would be a design change.

The previously selected strip still shows three turns. Selecting a version pins it for replay. A separate simulated reviewer asked to check the original ring's legibility. The strip and revised ring still need their own reviews.

## Is the problem the editor or the rule?

Open these two synthetic [feedback](feedback.md) reports from the original keeper. On a phone, zoom to **Observation 1** and the numbered pin. If you see code, download the original SVG and open it in a browser or image viewer. The important words are also here.

- **[While editing](examples/editor.svg)** — “The interval field is hard to adjust.” The field shows three turns. Can the designer find and change the value?
- **[While playing](examples/runtime.svg)** — “I expected to signal again after one turn.” The indicator says “After one turn: waiting”. Can the player tell how long remains?

Find `rest/base/1/turns` under **Declared engineering links** in both sheets. Both paths reach the **same three-turn definition**. Keep the two observations separate. A confusing indicator could explain the second one. Changing the delay to four turns tests the impact of a rule change. Either complaint would still need a fresh test.

Keep the originals unchanged. You can read them offline. [Checking or reopening these samples](windpost-lab.md#check-the-included-sheets) needs their original build.

**Leave a decision for someone else.** For example, write “Windpost, original keeper strip, three turns. Keep the timing for now because I could signal on turn three. I wonder whether the bell is clear. Next, ask a player after turn one how many turns remain.” Add your own reason, who decides, and the revision or report you used. Label a paper trial as such.

The player describes a moment. The designer decides what it should mean. Engineering can follow the [links back to the source](thread.md) and test both assets. A person still needs to try the result and give a verdict.

[Save your handoff](resume.md) or [create the files yourself](windpost-lab.md). Windpost is a runnable example with synthetic reports. Graphical asset creators, production game exporters and a live play session are outside this example.
