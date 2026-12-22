import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {playRound, PAYLOAD_SHA256} from '../game/war/round.mjs';
const bytes = await readFile(new URL('../game/war/source/web.json', import.meta.url));
const scenario = JSON.parse(await readFile(new URL('../game/war/scenarios/scenario-01/scenario.json', import.meta.url)));
const deck = JSON.parse(bytes);
const run = async (s = scenario, b = bytes) => {
  const before = structuredClone(s), raw = Buffer.from(b);
  const trace = await playRound(b, s);
  assert.deepEqual(s, before);
  assert.deepEqual(b, raw);
  return trace;
};
const variant = (policy, a, b) => ({...scenario, ranking_policy: policy,
  reveals: [{owner:'A',source_ref:'cards:'+a},{owner:'B',source_ref:'cards:'+b}]});
const reject = async (s, code, b = bytes) => {
  const {result} = await run(s,b);
  assert.equal(result.ok,false); assert.equal(result.code,code);
  assert.ok(result.diagnostic); assert.equal('winner' in result,false);
};
test('only declared policy changes fixed reveal; catalog and lineage unchanged', async () => {
  const high = await run(), low = await run({...scenario,ranking_policy:'ace-low'});
  assert.equal(high.result.winner,'A'); assert.equal(low.result.winner,'B');
  assert.deepEqual(high.resolved.reveals.map(r=>r.comparisonRank),[14,13]);
  assert.deepEqual(low.resolved.reveals.map(r=>r.comparisonRank),[1,13]);
  assert.deepEqual(high.resolved.reveals.map(r=>[r.owner,r.card]),low.resolved.reveals.map(r=>[r.owner,r.card]));
  assert.deepEqual(high.resolved.reveals.map(r=>r.card.position),[0,3]);
  assert.equal(high.resolved.reveals[0].card.rank_order,1);
  assert.equal(high.resolved.payloadSha256,PAYLOAD_SHA256);
  assert.deepEqual(high.resolved.provenance,deck.provenance);
  assert.deepEqual(deck.cards.map(c=>c.source_ref),deck.provenance.lineage.selection);
  const invariant = ({policy,reveals,...rest})=>({...rest,reveals:reveals.map(({comparisonRank,...r})=>r)});
  assert.deepEqual(invariant(high.resolved),invariant(low.resolved));
  console.log('PAIRED TRACE '+JSON.stringify([high,low]));
});
test('ace high above king, ace low below 2; swapped sides and non-ace control', async () => {
  for (const policy of ['ace-high','ace-low']) {
    const hi=policy==='ace-high';
    assert.equal((await run(variant(policy,'ace-of-clubs','2-of-clubs'))).result.winner,hi?'A':'B');
    assert.equal((await run(variant(policy,'king-of-clubs','ace-of-clubs'))).result.winner,hi?'B':'A');
    assert.equal((await run(variant(policy,'queen-of-clubs','king-of-clubs'))).result.winner,'B');
  }
});
test('missing and unsupported policy', async()=>{
  const {ranking_policy,...missing}=scenario;
  await reject(missing,'ranking-policy');
  await reject({...scenario,ranking_policy:'joker-high'},'ranking-policy');
});
test('equal ranks rejected under both policies', async()=>{
  for(const p of ['ace-high','ace-low']) await reject(variant(p,'ace-of-clubs','ace-of-hearts'),'tie');
});
test('insufficient, unknown, repeated card and invalid ownership', async()=>{
  await reject({...scenario,reveals:scenario.reveals.slice(0,1)},'insufficient-cards');
  await reject(variant('ace-high','ace-of-clubs','joker'),'insufficient-cards');
  await reject(variant('ace-high','ace-of-clubs','ace-of-clubs'),'insufficient-cards');
  await reject({...scenario,reveals:scenario.reveals.map(r=>({...r,owner:'A'}))},'ownership');
});
test('altered, reordered, incompatible, truncated and whitespace changed payloads fail closed',async()=>{
  for (const change of [d=>d.cards[0].rank_order=14,d=>d.cards.reverse(),d=>d.format='other',d=>d.cards.pop(),d=>d.provenance.lineage.base_revision='other']) {
    const copy=structuredClone(deck);change(copy);
    await reject(scenario,'deck-digest',Buffer.from(JSON.stringify(copy,null,2)+'\n'));
  }
  await reject(scenario,'deck-digest',Buffer.concat([bytes,Buffer.from(' ')]));
});
