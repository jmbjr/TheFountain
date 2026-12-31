// Exercise the actual offline v2 implementation on trusted, generated fixture data.
// Only repository scripts enter the VM. The JSON input is never treated as code.
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';

const source = file => readFileSync(new URL('../../feedback/v2/' + file, import.meta.url), 'utf8');
const v2 = runInNewContext([
  source('report.js'),
  source('graph.js').replace('/* RELATIONS */', source('relations.json')),
  source('ledger.js'),
  '({startReport, validate, digestRevision, documentText, reopen, validateLedger, reportEdges})'
].join('\n'), {crypto: webcrypto, TextEncoder});

function ledgerFor(report, role) {
  const records = [];
  const owner = 'role/synthetic-review';
  function add(from, kind, to, state, reason) {
    records.push({from, kind, to, state, reason, owner, id: 'entry/' + (records.length + 1)});
  }
  const ids = [owner, 'triage/interval', 'issue/' + role, 'change/' + role,
    'verification/recheck', 'verdict/pending'];
  const nodes = ids.map(id => ({id, type: id.split('/')[0]}));
  add(report.observations[0].id, 'interpreted-as', ids[1], 'declared', 'Synthetic interpretation');
  add(ids[1], 'tracked-by', ids[2], 'declared', 'Synthetic issue');
  add(ids[2], 'addressed-by', ids[3], 'declared', 'Proposed correction only');
  add(ids[3], 'delivered-in', null, 'missing', 'No delivered fix');
  add(ids[3], 'verified-by', ids[4], 'declared',
    role === 'editor' ? 'Reopen interval inspector' : 'Replay reuse boundary');
  add(ids[4], 'human-verdict', ids[5], 'unresolved', 'Human review outstanding');
  const control = report.manifest.edges.find(edge => edge[1] === 'instance-of')[2];
  add(control, 'dodge-semantic', null, role === 'editor' ? 'inapplicable' : 'unresolved',
    role === 'editor' ? 'Editor presentation' : 'No complete DODGE scenario mapping');
  return {version: 2, report: report.id, revision: report.revision,
    build: report.manifest.build, nodes, records};
}

async function exercise({manifest, role, words, uuid}) {
  const catalog = [manifest];
  const draft = v2.startReport('synthetic', manifest, [390, 200]);
  draft.id = 'report/' + uuid; // Stable identity of this synthetic observation.
  draft.role = role;
  const target = manifest.presentation[0].target;
  const mark = {id: 'mark/one', target, reason: null, point: [0.5, 0.5], path: [[0.5, 0.5]],
    shape: 'pin', frame: draft.viewport, attachment: null,
    context: [{target, box: [0.1, 0.25, 0.8, 0.5]}]};
  draft.observations.push({id: 'observation/one', words, marks: [mark]});
  v2.validate(draft, catalog);
  draft.revision = await v2.digestRevision(draft);
  const svg = v2.documentText(draft);
  const report = await v2.reopen(svg, catalog);
  const ledger = v2.validateLedger(ledgerFor(report, role), report, catalog);
  return {svg, report, ledger, edges: v2.reportEdges(report)};
}

const inputs = JSON.parse(readFileSync(0, 'utf8'));
async function reopenSaved({svg, ledger, manifest}) {
  const catalog = [manifest];
  const report = await v2.reopen(svg, catalog);
  return {report, ledger: v2.validateLedger(ledger, report, catalog)};
}

const result = Array.isArray(inputs) ? await Promise.all(inputs.map(exercise)) : await reopenSaved(inputs);
process.stdout.write(JSON.stringify(result));
