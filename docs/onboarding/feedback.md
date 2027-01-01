# Show someone where you got stuck

[Choose a task](README.md) · [Trace a report](thread.md) · [Try Galaxy](#try-the-public-galaxy)

Imagine two buttons and one number. You press **Advance north**, then **Advance south**. The number goes from 0 to 1 to 2. Is that what you expected?

![The first pin selects Advance north. The second marks empty space between the buttons where a reset button was expected.](examples/marks.svg)

**Try it in a note on your phone.** Pick one mark. Write what you expected, what happened and one thing someone else could try. For example, “I expected two counts. Both buttons changed the same number. Can you tell which way I went?” Keep that note. You can [hand it on](resume.md) without an account, an assistant or any setup.

The illustration simplifies the first two panels of [north.svg](examples/north.svg). The sample uses invented words and the [synthetic bench's measured layouts](../../framework/feedback/examples/review-248/README.md). The buttons moved farther apart after rotation. Pin 2 still points at empty space.

## Make your own report

Open the [counter bench](examples/counter-bench.html) on GitHub. Choose **Download raw file** and open the downloaded `.html` in a browser. GitHub shows the source. The trusted local copy runs the exercise, even offline.

On Android, try opening the file from Downloads in Chrome. Some viewers only show text or block scripts or downloads. If you can't see two working buttons, try a desktop browser or ask a teammate for the same bench on a trusted secure site. You can still [compare two reports](#read-and-reopen) on your phone.

### 1. Mark a button

1. Leave **Fixture build** on **Original**. Try north and south. Remember **Steps taken**.
2. Choose **Give feedback**. Leave **Mark** on **pin**. Tap or click **Advance north**. With a keyboard, Tab to the button and press Enter. Look for **#1**. The count should stay still.
3. Type in **What would you change?** or use your keyboard's dictation. The keyboard provider's privacy settings apply. The bench gets text only. Leave reporter credit blank to omit it.
4. Choose **Keep note**. Find it in **Kept observations**. The counter stays paused. **Keep note** keeps work in this tab only.

### 2. Point to something missing

Tap empty space between the buttons, or focus the board itself and press Enter. Write “I looked here for a reset button.” Keep the note. The report should say **layout gap**. You don't have to name a control that doesn't exist.

Try a third note. Choose **box**, **arrow** or **freehand** and drag. On this bench, **start on the target**, even for an arrow. Try **Undo mark** and draw again. You can mark both buttons before keeping one note.

Leave the synthetic layout on to show the buttons. Turning it off records geometry alone for new marks. The optional palette adds only an approved color sample. Neither option captures your screen.

### 3. Review and save

- Choose a kept note, **Edit selected note**, change its words, then **Keep note**. **Discard pending edits** restores the kept version. Remove a practice note with **Remove selected note**. Keep at least one.
- Choose **Preview export**. Check the words, numbered marks, optional credit and **Exact exported document**. If a mark disappears from the live board after rotation, look for its original frame in the preview.
- Choose **Save document**. Check Downloads for a readable `.svg` before you leave. A request to save can't confirm the file arrived.

To explore again **after confirming your file**, choose **Discard draft and resume**. This clears all notes in the tab. Try **Revised**. The buttons swap places and now say **Step forward**.

## Read and reopen

1. Open your own trusted SVG in a browser offline. Zoom in. Find the build, a numbered mark and the words next to it. No bench is needed to read a sheet. For a file from someone else, use the matching bench's validating importer first.
2. Outside feedback mode, use **Open a saved document** in the same bench. Try your first file or download [north.svg](examples/north.svg) as raw SVG. Opening this sample restores **Original**, even from **Revised**. The earlier step count isn't saved.
3. Choose **Continue from this revision**, edit the first note, keep, preview and save again. Keep both files. Look for the same report ID, a different revision and **Previous** pointing to the first revision.

**Check your understanding.** Compare [north.svg](examples/north.svg) with [north-revised.svg](examples/north-revised.svg). The second file clarifies the shared count and drops “Which way is north?” The original still contains it. Downloading an unchanged preview twice gives the same revision.

### If something goes wrong

- **No saved file** — leave the tab open. Check your browser's Downloads and try saving again. Closing, reloading, discarding or phone memory pressure can erase the draft. There's no automatic recovery.
- **Too large** — the whole file must fit 1,000,000 bytes. Shorten the pending text, undo marks or discard pending edits. Export kept notes before starting another report.
- **Can't reopen** — check the original file and exact build. A newer build may reject older evidence. Keep the unchanged file. The [historical #248 exhibit](../../framework/feedback/examples/review-248/README.md) has its own producer. Use this guide's samples with this guide's bench.

## Try the public Galaxy

Use [SpaceTraders](https://jmbjr.github.io/TheFountain/spacetraders/) → **Explore the galaxy** on a verified public build with **Feedback**. [#251](https://github.com/jmbjr/TheFountain/pull/251) merged the feature. [Release and physical device checks](https://github.com/jmbjr/TheFountain/issues/231#remaining-checks) are separate. If the button is absent, use the bench above. Stay signed out.

1. Select a star. Bring its heading into view and choose **Feedback** at bottom right. Mark the frozen public reconstruction. Here **Arrow selects at its tip**. Pin, Box and Draw use the start. Keyboard users can move with arrows, hold Shift for fine steps and press Enter.
2. Type or dictate in **Observation**. **Keep note** returns to the chart. Pan, zoom, mark **Filter layers**, then add a general observation without a mark. Each note keeps its own view. Some details are omitted.
3. From an empty new entry, choose **Review**. Edit or remove extras. Choose **Preview export**, inspect **Exact file contents**, then **Download SVG**. Verify the file. **Resume** lets you keep exploring.
4. In an empty investigation on that same public build, choose **Feedback → Review → Reopen feedback from this build**. Edit and export a successor. Galaxy scene reports use version 3 and need their own [viewer and profile](../../game/spacetraders/docs/feedback.md).

Save before leaving the page or switching apps. Like the bench, Galaxy holds notes only in memory. Export before leaving or reloading. A page change or loss of the tab can erase the investigation. A saved Galaxy view JSON contains no notes.

## Share only what you intend

Keep reports local unless cleared for a specific audience. Even a public map position can reveal interests. Check text, marks, credit and metadata. Use only synthetic examples for public practice. Never include credentials, private details or authenticated captures. Follow the [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline). If you suspect exposure, stop sharing and notify the Integration Lead privately without repeating the secret.

Nothing files an issue automatically. [Hand off](resume.md) the exact file and build, what still puzzles you and one next test. A recipient can [trace the mark to code](thread.md) or [investigate an asset](windpost.md).
