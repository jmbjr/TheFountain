import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {start, describe, act} from '../game/spacetraders/mission.mjs';
import {headquarters} from '../game/spacetraders/observations.mjs';

const json = async path => JSON.parse(await readFile(new URL('../game/spacetraders/' + path, import.meta.url)));
const [mission, rules, sample] = await Promise.all([
  json('scenarios/first-delivery/scenario.json'), json('dodge/first-delivery.json'),
  json('sidecars/observations.json')
]);
const initial = () => start(mission, rules, sample);
const view = (state, index = 1) => describe(state).ships[index];
const attempt = (state, kind, ship = 'PILOT-2') => act(state, {ship, kind});
function change(edit) {
  const data = structuredClone(sample);
  edit(data.demo);
  return start(mission, rules, data);
}

test('historical system evidence stays unresolved even with a tempting first waypoint', () => {
  const {discovery, demo} = sample;
  assert.equal(discovery.recorded, '2026-12-24');
  assert.equal(discovery.faction.symbol, 'COSMIC');
  assert.equal(discovery.reset, null);
  assert.deepEqual(initial().discovery, {ref: 'X1-QS28', waypoint: null, evidence: 'system-only'});
  const system = {symbol: 'X1-QS28', waypoints: [{symbol: 'X1-QS28-A'}]};
  assert.equal(headquarters({...discovery, system}).waypoint, null);
  system.waypoints.push({symbol: system.symbol});
  assert.equal(headquarters({...discovery, system}).evidence, 'conflict');
  assert.equal(headquarters({}).evidence, 'unknown');
  assert.equal(headquarters({...demo, faction: {headquarters: 'OTHER-1'}}).evidence, 'unknown');
  assert.equal(headquarters(demo).waypoint, mission.depot);
});

test('single-trip requirement, quantity and observed capacity independently control the offer', () => {
  const state = initial();
  assert.equal(view(state, 0).action.requirement, 'single-trip');
  assert.match(view(state, 0).action.reason, /20 free slots.*40 ore.*one trip/);
  assert.equal(attempt(state, 'load', 'PILOT-1').ok, false);
  const smaller = structuredClone(rules);
  smaller.rules.requirements['single-trip'].condition.right = 20;
  const trial = start(mission, smaller, sample);
  assert.equal(view(trial, 0).action.label, 'Load 20 ore');
  assert.equal(describe(trial).remaining, 20);
  assert.equal(attempt(trial, 'load', 'PILOT-1').state.ships[0].ore, 20);
  const bigger = change(d => d.ships[0].cargo.capacity = 40);
  assert.equal(view(bigger, 0).action.label, 'Load 40 ore');
  assert.deepEqual(view(bigger), view(state));
  assert.equal(view(change(d => d.ships[1].cargo.capacity = 39)).action.status, 'Blocked');
});

test('only changing fuel to the route threshold removes the shortfall and charge', () => {
  const topped = change(d => d.ships[1].fuel.current = 8);
  assert.match(view(initial()).flight, /5 fuel short/);
  assert.match(view(topped).flight, /Enough fuel/);
  assert.deepEqual(view(topped).action, view(initial()).action);
  const loaded = attempt(topped, 'load').state;
  assert.equal(view(loaded).action.kind, 'fly');
  assert.equal(attempt(loaded, 'refuel').ok, false);
  const departed = attempt(loaded, 'fly').state;
  assert.equal(view(departed).fuel, 0);
  assert.equal(departed.credits, 25);
  assert.equal(view(change(d => d.agent.credits = 4)).action.status, 'Blocked');
});

test('missing readings stay unknown, malformed and conflicting data fail closed', () => {
  for (const edit of [
    s => delete s.fuel.current, s => delete s.cargo.capacity,
    s => delete s.cargo.inventory, s => delete s.cargo.units, s => delete s.fuel
  ]) {
    const state = change(d => edit(d.ships[1]));
    assert.equal(view(state).action.status, 'Unknown');
    assert.equal(attempt(state, 'load').ok, false);
  }
  for (const edit of [
    d => d.ships[0].cargo.capacity = '40', d => d.ships[1].fuel.current = -1,
    d => d.ships[1].fuel.current = 13, d => d.ships[0].cargo.units = 1,
    d => d.ships[0].cargo.inventory.push({units: 2}), d => d.agent.credits = 0.5,
    d => delete d.agent, d => delete d.contract.terms, d => d.ships.pop(),
    d => d.ships[1].symbol = d.ships[0].symbol, d => d.ships[0].nav.status = 'IN_TRANSIT',
    d => d.ships[1].nav.systemSymbol = 'UNKNOWN', d => d.faction.headquarters = 'DEMO-1',
    d => d.contract.factionSymbol = 'OTHER', d => d.system.waypoints.reverse().pop(),
    d => d.contract.terms.deliver[0].destinationSymbol = 'UNKNOWN',
    d => d.contract.terms.deliver[0].unitsRequiredRef = 'UNKNOWN',
    d => d.contract.terms.deliver[0].unitsFulfilled = 40
  ]) assert.throws(() => change(edit), /Invalid|Conflicting/);
});

test('unsupported declaration shapes and dangling references are rejected', () => {
  for (const edit of [
    r => r.actions['load-ore'].requirement_refs.push('missing'),
    r => delete r.resources['free-slots'], r => delete r.requirements['single-trip'],
    r => r.requirements['single-trip'].condition.left.ref = 'missing',
    r => r.requirements['single-trip'].condition.op = 'lt',
    r => r.requirements['single-trip'].condition.right = 0
  ]) {
    const doc = structuredClone(rules);
    edit(doc.rules);
    assert.throws(() => start(mission, doc, sample), /Unsupported/);
  }
  assert.throws(() => start({...mission, loadAction: 'missing'}, rules, sample), /Unsupported/);
});

test('ST-R1: reject extra loading semantics even when a reference resolves', () => {
  for (const [field, value] of Object.entries({
    condition_refs: ['missing-condition'],
    procedure_ref: 'missing-procedure',
    actor_tags: ['hauler'],
    costs: [{resource_ref: 'free-slots', amount: 1}],
    target: {relative: 'target'},
    effect_refs: ['missing-effect'],
    effects: [{op: 'subtract', target_ref: 'free-slots', value: 1}],
    extensions: {local: {extraRule: true}}
  })) {
    const doc = structuredClone(rules);
    doc.rules.actions[mission.loadAction][field] = value;
    assert.throws(() => start(mission, doc, sample), /Unsupported loading/, field);
  }

  const doc = structuredClone(rules);
  doc.rules.conditions = {never: {op: 'eq', left: 1, right: 0}};
  doc.rules.actions[mission.loadAction].condition_refs = ['never'];
  assert.throws(() => start(mission, doc, sample), /Unsupported loading/);
});

test('ST-R2: observed units can corroborate but never override the teaching quantity', () => {
  const observed = unitsRequired => {
    const data = structuredClone(sample);
    data.demo.contract.terms.deliver[0].unitsRequired = unitsRequired;
    return data;
  };
  for (const value of [20, 41, '40', null, -1, 40.5]) {
    assert.throws(() => start(mission, rules, observed(value)), /Invalid delivery facts/);
  }
  assert.deepEqual(start(mission, rules, observed(40)), initial());

  const smaller = structuredClone(rules);
  smaller.rules.requirements['single-trip'].condition.right = 20;
  assert.throws(() => start(mission, smaller, observed(40)), /Invalid delivery facts/);
  assert.deepEqual(start(mission, smaller, observed(20)), start(mission, smaller, sample));
});

test('only one valid transition per step, no overfill, duplicate spend or reward', () => {
  const sequence = ['load', 'refuel', 'fly', 'arrive', 'dock', 'deliver'];
  let state = initial();
  for (const [i, kind] of sequence.entries()) {
    const before = structuredClone(state);
    assert.equal(view(state).action.kind, kind);
    assert.equal(describe(state).remaining, 40);
    for (const other of [...sequence, 'invalid']) {
      if (other !== kind) assert.equal(attempt(state, other).ok, false);
      assert.equal(attempt(state, other, 'PILOT-1').ok, false);
    }
    assert.equal(attempt(state, kind, 'missing').ok, false);
    const result = attempt(state, kind);
    assert.equal(result.ok, true);
    assert.deepEqual(state, before);
    state = result.state;
    assert.equal(state.history.length, i + 1);
    assert.equal(view(state).free, kind === 'deliver' ? 40 : 0);
    assert.equal(view(state).fuel, [3, 12, 4, 4, 4, 4][i]);
    assert.equal(state.credits, [25, 20, 20, 20, 20, 80][i]);
    assert.equal(attempt(state, kind).ok, false);
  }
  for (const kind of sequence) assert.equal(attempt(state, kind).ok, false);
  assert.equal(describe(state).complete, true);
  assert.equal(describe(state).remaining, 0);
  assert.deepEqual(initial().history, []);
  assert.equal(view(initial()).ore, 0);
});

test('repeat and switch after loading even if both ships could carry it', () => {
  const trial = change(d => d.ships[0].cargo.capacity = 40);
  const loaded = attempt(trial, 'load').state;
  assert.deepEqual(attempt(trial, 'load').state, loaded);
  assert.equal(attempt(loaded, 'load', 'PILOT-1').ok, false);
  assert.match(view(loaded, 0).action.reason, /Atlas/);
  assert.equal(view(loaded).action.kind, 'refuel');
});
