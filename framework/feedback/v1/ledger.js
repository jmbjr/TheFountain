// Engineering records are appended separately from the original observation.
function exampleLedger(report, revisions) {
  const original = report.manifest.build;
  const observed = report.observations[0].id;
  const records = [];
  function record(from, kind, to, state, reason) {
    records.push({id: 'entry/' + (records.length + 1), from, kind, to, state, reason,
      owner: 'role/synthetic-reviewer', revision: report.manifest.source});
  }
  record(observed, 'interpreted-as', 'triage/layout', 'declared', 'Illustrative interpretation only');
  record('triage/layout', 'tracked-by', 'issue/example', 'declared', 'Synthetic work item');
  record('control/advance', 'dodge-semantic', null, 'inapplicable', 'Presentation-only fixture');
  if (original === revisions[0].build) {
    record('issue/example', 'addressed-by', 'change/reorder', 'declared', 'Rename and reverse slots');
    record('change/reorder', 'delivered-in', revisions[1].build, 'declared', 'Second fixture build');
    record('change/reorder', 'verified-by', 'verification/reopen', 'declared', 'Synthetic test case');
    record('verification/reopen', 'human-verdict', 'verdict/pending', 'unresolved', 'Awaiting human review');
  }
  return {version: 1, report: report.id, build: original, records};
}
