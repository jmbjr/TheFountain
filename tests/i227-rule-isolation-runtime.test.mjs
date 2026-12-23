import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import {playRound} from '../game/war/round.mjs';
import {matchPair} from './fixtures/i227-match.mjs';

const bytes = await readFile(new URL('../game/war/source/web.json', import.meta.url));
const scenario = JSON.parse(await readFile(new URL('../game/war/scenarios/scenario-01/scenario.json', import.meta.url)));
const manifest = JSON.parse(await readFile(new URL('../game/war/source/build.json', import.meta.url)));
const deck = JSON.parse(bytes);
const original = Buffer.from(bytes);
const originalScenario = structuredClone(scenario);
const pairs = [
  {source_refs: ['cards:ace-of-clubs', 'cards:king-of-clubs'], rank: false, suit: true},
  {source_refs: ['cards:ace-of-clubs', 'cards:ace-of-hearts'], rank: true, suit: false}
];
const policies = ['ace-high', 'ace-low'];
const attributes = ['rank', 'suit'];
const facts = refs => refs.map(ref => deck.cards.find(c => c.source_ref === ref));
const hash = b => createHash('sha256').update(b).digest('hex');

async function checked(fn, b, input) {
  const before = structuredClone(input), raw = Buffer.from(b);
  const result = await fn(b, input);
  assert.deepEqual(input, before, 'caller rule/reference input changed');
  assert.deepEqual(b, raw, 'caller bytes changed');
  return result;
}

test('pinned payload identity, provenance and ordered source references', () => {
  assert.equal(hash(bytes), manifest.web_payload_sha256);
  assert.deepEqual(deck.identity, manifest.identity);
  assert.deepEqual(deck.provenance, manifest.provenance);
  assert.equal(deck.cards.length, 8);
  assert.deepEqual(deck.cards.map(c => c.source_ref), deck.provenance.lineage.selection);
  assert.deepEqual(deck.cards.map(c => c.position), [0,1,2,3,4,5,6,7]);
  assert.deepEqual(deck.cards.map(c => c.source_position), [0,1,11,12,26,27,37,38]);
  assert.deepEqual(scenario.reveals.map(r => r.source_ref), pairs[0].source_refs);
});

async function exercise(order, evaluate = matchPair) {
  const rows = new Map();
  for (const policy of policies) {
    for (const attribute of attributes) {
      const warInput = {...structuredClone(scenario), ranking_policy: policy};
      const matching = async () => {
        const results = [];
        for (const pair of pairs) {
          const input = {match_attribute: attribute, source_refs: [...pair.source_refs]};
          const m = await checked(evaluate, bytes, input);
          assert.equal(m.ok, true);
          assert.equal(m.attribute, attribute);
          assert.equal(m.matched, pair[attribute], 'declared attribute outcome');
          assert.deepEqual(m.cards, facts(pair.source_refs));
          assert.deepEqual(m.values, facts(pair.source_refs).map(c => c[attribute]));
          assert.equal(m.payloadSha256, manifest.web_payload_sha256);
          assert.deepEqual(m.provenance, deck.provenance);
          assert.deepEqual(m.identity, deck.identity);
          results.push(m);
        }
        return results;
      };
      const war = () => checked(playRound, bytes, warInput);
      let w, m;
      if (order === 'war-first') { w = await war(); m = await matching(); }
      else { m = await matching(); w = await war(); }
      assert.equal(w.resolved.ok, true);
      assert.deepEqual(w.result, {ok: true, winner: policy === 'ace-high' ? 'A' : 'B'});
      assert.deepEqual(w.resolved.reveals.map(r => r.card), facts(pairs[0].source_refs));
      assert.deepEqual(w.resolved.reveals.map(r => r.comparisonRank), policy === 'ace-high' ? [14,13] : [1,13]);
      assert.equal(w.resolved.payloadSha256, manifest.web_payload_sha256);
      assert.deepEqual(w.resolved.provenance, deck.provenance);
      assert.deepEqual(w.resolved.identity, deck.identity);
      rows.set(policy + '/' + attribute, {war: w, matching: m});
    }
  }
  for (const attribute of attributes)
    assert.deepEqual(rows.get('ace-high/'+attribute).matching,
      rows.get('ace-low/'+attribute).matching, 'War policy leaked into complete matching output');
  for (const policy of policies)
    assert.deepEqual(rows.get(policy+'/rank').war, rows.get(policy+'/suit').war,
      'match attribute leaked into complete War output');
  assert.deepEqual(bytes, original);
  assert.deepEqual(JSON.parse(bytes), deck);
  assert.deepEqual(scenario, originalScenario);
  return rows;
}

test('two-way isolation and both execution orders in one process', async () => {
  const first = await exercise('war-first');
  const second = await exercise('match-first');
  assert.deepEqual(first, second, 'execution order changed complete traces');
  assert.deepEqual(await exercise('war-first'), first, 'replay drift');
  for (const [rule, row] of first)
    console.log('ISOLATION', rule, 'winner='+row.war.result.winner,
      'A-clubs/K-clubs='+row.matching[0].matched, 'A-clubs/A-hearts='+row.matching[1].matched);
});

test('invalid inputs are diagnostics, not valid no-match or winner', async () => {
  const fixture = {match_attribute: 'rank', source_refs: [...pairs[0].source_refs]};
  const badBytes = Buffer.concat([bytes, Buffer.from(' ')]);
  for (const [b, input, code] of [
    [badBytes, fixture, 'deck-digest'],
    [bytes, {...fixture, source_refs: ['cards:ace-of-clubs','cards:joker']}, 'unknown-reference'],
    [bytes, {...fixture, source_refs: ['cards:ace-of-clubs','cards:ace-of-clubs']}, 'duplicate-reference'],
    [bytes, {source_refs: fixture.source_refs}, 'match-attribute'],
    [bytes, {...fixture, match_attribute: 'rank_order'}, 'match-attribute'],
    [bytes, {...fixture, source_refs: []}, 'card-references']
  ]) {
    const result = await checked(matchPair, b, input);
    assert.equal(result.ok, false);
    assert.equal(result.code, code);
    assert.ok(result.diagnostic);
    assert.equal('matched' in result, false);
  }
  const no = await checked(matchPair, bytes, fixture);
  assert.equal(no.ok, true);
  assert.equal(no.matched, false);
  for (const [b, input, code] of [
    [badBytes, scenario, 'deck-digest'],
    [bytes, {...scenario, ranking_policy: 'joker-high'}, 'ranking-policy'],
    [bytes, {...scenario, reveals: [{owner:'A',source_ref:'cards:ace-of-clubs'},{owner:'B',source_ref:'cards:joker'}]}, 'insufficient-cards'],
    [bytes, {...scenario, reveals: [{owner:'A',source_ref:'cards:ace-of-clubs'},{owner:'B',source_ref:'cards:ace-of-clubs'}]}, 'insufficient-cards']
  ]) {
    const {result} = await checked(playRound, b, input);
    assert.equal(result.ok, false);
    assert.equal(result.code, code);
    assert.ok(result.diagnostic);
    assert.equal('winner' in result, false);
  }
});

test('disposable negative control: ignored attribute fails the same exercise', async () => {
  const ignored = (b, input) => {
    const result = matchPair(b, {...input, match_attribute: 'rank'});
    return {...result, attribute: input.match_attribute};
  };
  for (const order of ['war-first','match-first'])
    await assert.rejects(() => exercise(order, ignored), /declared attribute outcome/);
  console.log('NEGATIVE CONTROL: ignored match attribute rejected in both orders');
  await exercise('match-first'); // normal path still passes after disposable control
});
