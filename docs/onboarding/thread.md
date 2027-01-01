# Which button did they mean?

[Try feedback](feedback.md) · [Investigate an asset](windpost.md) · [Choose a task](README.md)

In our synthetic report, a player writes “I expected a separate count for north.” Should we give them a second counter? First, find out what they selected and what the buttons actually do.

Open [north.svg](examples/north.svg) and find **Observation 1**. Scroll to **Declared engineering links**. Or [reopen it in the supplied bench](feedback.md#read-and-reopen) and use **Inspect original links and synthetic engineering follow-up**. Choose one ID at a time. You see both incoming and outgoing links. The arrows keep their original direction.

## Follow one mark

These short prefixes help you find the full IDs. Keep the complete file with any handoff.

1. Match report `3089868a…`, revision `e525d5af…` and build `221c6af9…` at the top. The revision **contains** the first observation (`adc8fe99…`).
2. That observation **annotates** mark `e716a1fd…`. The mark **selects** `instance/north`, the particular button shown in panel 1. Follow `instance-of` to `control/advance`. South is a second occurrence of that same control.
3. Choose `control/advance`. Which action does it represent? Which code handles it? Follow **both** branches.

```mermaid
flowchart TD
    C["control/advance"] -->|expresses| A["capability/advance"]
    C -->|part-of| F["feature/counter-bench"]
    F -->|offers| A
    A -->|satisfies| R["requirement/one-step"]
    A -->|defined-by| D["definition/counter"]
    C -->|implemented-by| B["binding/browser"]
    B -->|implemented-in| V["view.html blob"]
    B -->|built-from| S["Source commit"]
```

**Meaning.** The control names the capability directly and through its feature. The capability leads to the one-step requirement and the counter definition. Follow `defined-in` to [original.json](https://github.com/jmbjr/TheFountain/blob/6c49ef49def6d96e9e9909dd70c552d6ab90ba8a/framework/feedback/v2/original.json) for the slots and label. Those links don't decide whether two counts would feel better.

**Implementation.** Return to the control for the browser binding. The renderer blob identifies the exact [view.html](https://github.com/jmbjr/TheFountain/blob/6c49ef49def6d96e9e9909dd70c552d6ab90ba8a/framework/feedback/v2/view.html) bytes. Find `button.onclick`. Both buttons increment the same count outside feedback mode. Match the binding's source to the build's source. There is no direct requirement-to-code edge here.

## Start with code and work back

Suppose you're about to change that click handler. Which observations should you revisit?

1. In the selector, choose the renderer `blob/a29165b8…`. Follow incoming links back through `binding/browser` to `control/advance`.
2. Check **every** instance. North has two incoming `selects` links. Follow each mark back via `annotates` to observations **1 and 3**. South has no selections in this report. Return through `contains` to the exact revision.
3. Try the same lookup in [north-revised.svg](examples/north-revised.svg). Only **1** remains for north. The earlier words are still in the original file.

What happened to **2**? Its mark records a layout gap, with a position and reason but no selected instance. Review it separately. Guessing the nearest control would hide a missing-feature request. There is no DODGE gameplay rule for this presentation example. A missing historical build is a different problem. Keep the original file and request the exact producer before continuing structured review.

## Separate the report from the decision

The bench adds a **simulated** [engineering record](../../framework/feedback/v2/ledger.js) in the selector. It isn't part of the reporter's exported words.

- From observation 1 follow `interpreted-as` to `triage/layout`, then `tracked-by` to `issue/example`. A layout problem is one hypothesis. Ask whether the player expected independent progress.
- Follow `addressed-by` to `change/reorder`. It leads to the **Revised** build and, separately, `verification/reopen`. Try the reordered buttons. Does the count still work the same way?
- Follow the verification to `verdict/pending`. Trace back to the original note. A declared test and a different layout leave the player's question open.

For real work retain the original report and revision. Record each interpretation separately with owner, any authorized work item and change, the tested build and actual results. Ask the decision owner to judge that exact version and record the basis. A passing check alone gives no human verdict. See [R13](../project/DECISIONS.md) and the [feedback contract](../../framework/feedback/v2/README.md).

## Try a product example

On [public Galaxy](feedback.md#try-the-public-galaxy), mark **Filter layers**, then inspect **Engineering reference** in the preview. In the [#251 synthetic replay](../../game/spacetraders/docs/feedback.md#occurrence-and-producer-audit--31-december-2026), observation 6 reaches `instance/filters`, `control/filters`, `capability/filter` and `requirement/thefountain-244`. The implementation branch goes through `binding/galaxy-layers` to [the layer module](https://github.com/jmbjr/TheFountain/blob/dbdf4581155c93889e0d4c4297dde98e6d86b939/game/spacetraders/galaxy-layers.mjs). Reverse those links to find the heading note. Other controls can share the module.

A star has **two** bindings, for drawing and hit testing. Keep both. Neither proves gameplay semantics. Stay on the public route and follow [#231](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline).

## Verify the source yourself

Use a clean Git checkout containing the sample's producer, Python 3 and a POSIX shell. From the repository root choose a fresh output filename.

```sh
source_commit=6c49ef49def6d96e9e9909dd70c552d6ab90ba8a
git rev-parse "$source_commit:framework/feedback/v2/view.html"
git rev-parse "$source_commit:framework/feedback/v2/original.json"
git rev-parse HEAD
python framework/feedback/v2/build.py feedback-bench.html
```

Expect renderer `a29165b8ddfa69ab923c076e5359f71f47184c38` and definition `6f73c2d64c0400c21b851c207fcb53c8acdc1411`. The [builder](../../framework/feedback/v2/build.py) stamps **HEAD**. If it differs from the producer, use the [supplied HTML](examples/counter-bench.html) for the samples. Make a new report with your new bench and keep them together.

[Continue to Windpost](windpost.md) to follow two different reports to a shared asset property.
