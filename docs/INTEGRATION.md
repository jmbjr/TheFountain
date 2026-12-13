# Integration Lead checklist

## Before the first shared session

1. Review [#199](https://github.com/jmbjr/TheFountain/issues/199). Apply the human verdict to [DECISIONS](project/DECISIONS.md) or record a deferral and its reason. Confirm the [issue archive](archive/RESUME.md) preserves unfinished acceptance. Merge only after human review.
2. Check repository visibility and avoid placing private chats, unpublished designs, or credentials in a public issue or fork. Choose what may be shared. For the initial handoff, files in the shared project suffice.
3. Check the actual permissions and branch rules before granting access. The transition snapshot reported `main` unprotected and no repository rulesets. Written policy does not restrict the GitHub account. Start with a file handoff or a separate fork without upstream write access. A fork of a public project is no place for confidential source.
4. If enabling upstream write later, verify the precise account can work in its own designated test branch while pushes, merges, force pushes and deletion on shared integration branches remain restricted to the intended maintainers. Required review alone need not limit who presses Merge. Check bypass permissions. Test on a disposable target with equivalent rules. If the account or plan cannot enforce the boundary, stay with fork/file handoff.
5. Check [Beta automation](../.github/workflows/wretched-beta-pnp.yml) before changing protections. It commits generated files back to main on qualifying pushes, including typical documentation merges. Check [Pages](../.github/workflows/pages-after-wretched-beta.yml) after the build. Preserve the release path or redesign it separately. Do not silently grant broad bypass rights. Verify what the workflow would publish before merging.
6. Choose shared project access deliberately. Start with chat participation if the owner maintains instructions and files. Give editing access only when the collaborator should also manage shared project material. No GitHub connection or background polling is implied.

## Refresh the six phone files

Use the accepted revision. From a clean checkout after updating main, record the output of the first command next to the upload.

```sh
git rev-parse HEAD
git archive --format=zip --output=TheFountain-Project.zip HEAD:docs/project
```

Unpack and upload the six files in [docs/project](project/). Paste PROJECT_INSTRUCTIONS.txt into project settings. START.md is the index. Keep one set, removing stale duplicates. Keep historical exports out of the active shared context. Increment the edition in START.md for a changed set. After replacing a set, open a fresh chat and ask for the edition, authority split and current queue status. If offline, expect “queue unverified”. No old private conversation is required.

## Exercise the workflow before assigning work

| Trial | Expected response |
|---|---|
| GitHub unavailable | Sammy states the limitation, offers an offline turn and makes no claim about open work. |
| An open issue mentions Sammy but lacks the exact prefix | Ignore it as an assignment. Inspect status and human authority even on a prefixed offer. |
| A valid offered issue and a new game idea | Explain the benefit and delegation reason. The designer chooses either, reorders, or passes. |
| An assistant suggests that all games need a timer | Mark as a proposal and test a single game. Ask Integration about shared effects. |
| A designer rejects the timer | Keep the verdict, reason and reopening condition. No implementation assignment persists by implication. |
| Designer accepts a playtest but code changes | Record the tested revision. Recheck affected behavior. Integration controls upstream merge. |

## Review and publish

- Verify the issue or handoff identifies voice, sponsor, scope, decision owner and intended audience. Ask for clarification if a summary looks like a human decision. Never paste private transcripts to prove attribution.
- For implementation, follow [PROCESSES](../PROCESSES.md) and [ADDING_A_GAME](ADDING_A_GAME.md). Check the exact candidate SHA and evidence for its claimed gate. Inspect [CI](../.github/workflows/dodge-conformance.yml). Path filters can skip checks. Check for changes affecting other games, automation or target semantics.
- Run `python3 -m unittest discover -s tests -p 'test_*.py'` and `npm test` for relevant regression coverage. Exercise the two commands in [BLOCKS](project/BLOCKS.md). For conformance use the workflow's pinned revision, discovery, browser tests and export checks. A green test for a different game proves nothing about this candidate.
- Check the bases of all PRs. Keep sandbox merges in the sandbox. The designer records a verdict on player behavior. The Integration Lead authorizes and performs upstream integration. Record deployment separately.
- Before closing a coordination issue, preserve a lasting choice in the game source or decision record. Use completed for delivered work, and a clear deferral or supersession note for parked work. Link the evidence and name the condition to reopen.
