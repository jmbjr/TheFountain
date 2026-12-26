import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sample} from '../game/spacetraders/sidecars/fleet-sample.mjs';
import {assess, describeFleet} from '../game/spacetraders/fleet.mjs';
import {fleetSession, fixtureReply} from '../spacetraders/fleet-session.mjs';
import {encodings, inspect} from './fleet-evidence.mjs';

const epoch = Date.parse('2030-03-05T12:00:00Z');
const base = 'https://api.spacetraders.io/v2/';
const paths = ['', 'my/agent', 'my/contracts?page=1&limit=2', 'my/contracts?page=2&limit=2',
  'my/ships?page=1&limit=2', 'my/ships?page=2&limit=2'];
function rig(change = () => {}, clock) {
  let time = epoch;
  const calls = [], markers = [];
  const session = fleetSession((fixture, q, req) => {
    const {headers, signal, ...options} = req;
    const marker = headers.Authorization?.slice(7);
    const valid = q.kind === 'status' ? !Object.keys(headers).length :
      Object.keys(headers).length === 1 && /^Bearer mock\+\/[a-f0-9]{48}=$/.test(headers.Authorization);
    if (marker && !markers.includes(marker)) markers.push(marker);
    calls.push({options, valid, signal, time, id: fixture.agent.symbol});
    const reply = structuredClone(fixtureReply(fixture, q));
    return change(reply, q, marker, signal) ?? reply;
  }, clock ?? (() => { time += 1100; return time; }));
  return {session, calls, markers, advance: n => { time += n; }};
}

test('synthetic dispatch only · fixed GETs, no alternate destination, redirects or write intent', async () => {
  const {session, calls, markers} = rig();
  assert.ok(await session.connect('DAWN'));
  for (const intent of [
    {kind: 'ships', method: 'POST'}, {kind: 'ships', method: 'POST', path: '/my/ships'},
    {kind: 'agent', method: 'PUT'}, {kind: 'agent', url: 'https://other.invalid/my/agent'},
    {kind: 'all', headers: {}}, {kind: 'ships', redirect: 'follow'}, {kind: 'ships', page: 1},
    {kind: 'ship', ship: 'DUSK-1'}, {kind: 'ship', ship: 'DAWN-1/../agent'},
    {kind: 'ship', ship: 'DAWN-1', method: 'PATCH'}, {kind: 'ship', ship: 'DAWN-1%2fcargo'},
    {kind: 'contracts', path: 'my/ships'}, {kind: 'my/ships'}, {kind: 'shipyard'}
  ]) assert.equal(await session.refresh(intent), false);
  assert.equal(calls.length, 6);
  assert.ok(await session.refresh({kind: 'ship', ship: 'DAWN-2'}));
  assert.equal(markers.length, 1);
  assert.ok(calls.every(c => c.valid && c.signal instanceof AbortSignal));
  assert.deepEqual(calls.map(c => c.options), [...paths, '', 'my/ships/DAWN-2'].map(path => ({
    url: base + path, method: 'GET', credentials: 'omit', redirect: 'error',
    cache: 'no-store', referrerPolicy: 'no-referrer'
  })));
  assert.equal(session.state().model.ships[1].source.kind, 'ship');
  inspect(markers, [calls, session.state()]);
});

test('one requirement in both directions · capacity, carried stock, readiness, missing evidence and deadlines', async () => {
  const {session, markers} = rig();
  await session.connect('DAWN');
  const {model} = session.state();
  const [forge, relief, reserve] = model.contracts;
  const [a, b, c, d] = model.ships;
  const view = selection => describeFleet(model, selection, epoch);
  const target = view(view({}).edges[0].target).edges[0].target;
  const choices = view(target).edges;
  assert.deepEqual(choices.map(e => e.state), ['Ready', 'Blocked', 'Blocked', 'Unknown']);
  const check = (job, ship, now = epoch) => assess(job, job.lines[0], ship, now);
  assert.equal(check(forge, a, forge.deadline).status, 'Blocked');
  assert.equal(check({...forge, accepted: false}, a).status, 'Blocked');
  assert.equal(check(forge, {...a, status: 'IN_ORBIT'}).status, 'Blocked');
  assert.match(check(forge, b).reason, /Need 12 more.*Free 8 slots.*Tank empty.*mining laser/);
  assert.doesNotMatch(check(forge, {...b, capacity: 28}).reason, /Free 8/);
  assert.equal(check(relief, b).status, 'Ready');
  assert.equal(check(reserve, a).status, 'Covered');
  assert.equal(check(forge, d).unknowns.length, 1);
  assert.match(check(relief, c, c.route.arrival + 1).reason, /In transit/);
  assert.throws(() => check(forge, {...a, source: {...a.source, reset: 'old'}}));
  const match = view({shipId: b.id}).edges.find(e => e.state === 'Ready');
  assert.equal(match.target.contractId, relief.id);
  assert.equal(view(match.target).verdict, 'Ready');
  assert.deepEqual(view(choices[1].target).sources, [forge.source, b.source]);
  inspect(markers, [session.state(), choices, match, view(match.target), check(forge, b)]);
});

test('individual refresh replaces evidence and invalidates old selections without replay requests', async () => {
  let newer = false;
  const {session, calls} = rig(({body}, q) => {
    if (q.kind === 'ship') body.data.cargo = {units: 0, capacity: 40, inventory: []};
    if (newer && q.kind === 'contracts' && q.page === 1) body.data[0].terms.deliver[0].tradeSymbol = 'COPPER';
  });
  await session.connect('DAWN');
  const selected = {contractId: 'FORGE', lineId: 'FORGE/IRON_ORE/X1-ARC-A', shipId: 'DAWN-1'};
  const read = () => describeFleet(session.state().model, selected, epoch);
  assert.equal(read().verdict, 'Ready');
  await session.refresh({kind: 'ship', ship: 'DAWN-1'});
  assert.equal(read().verdict, 'Blocked');
  newer = true;
  await session.refresh({kind: 'contracts'});
  assert.equal(read().title, 'Observation changed');
  assert.equal(calls.length, 11);
});

test('fail closed on inconsistent identity, partial or duplicate pages, malformed counts and redirected replies', async () => {
  for (const tamper of [
    (body, q) => { if (q.kind === 'agent') body.data.symbol = 'DUSK'; },
    (body, q) => { if (q.kind === 'ships') body.data[0].symbol = 'DUSK-1'; },
    (body, q) => { if (q.kind === 'ships') body.data[0].cargo.units++; },
    (body, q) => { if (q.kind === 'ships' && q.page === 2) body.data[0].symbol = 'DAWN-1'; },
    (body, q) => { if (q.kind === 'contracts') body.data[0].terms.deliver[0].unitsFulfilled = 99; },
    (body, q) => { if (q.kind === 'contracts') body.data.pop(); },
    (body, q) => { if (q.kind === 'ships' && q.page === 2) body.meta.total--; },
    (body, q) => { if (q.kind === 'ships') body.meta.total = 1000; },
    (body, q) => { if (q.kind === 'status') body.version = 'unexpected'; }
  ]) {
    const {session} = rig(({body}, q) => { tamper(body, q); });
    assert.equal(await session.connect('DAWN'), false);
    assert.equal(session.state().model, null);
  }
  for (const response of [{status: 302}, {status: 200, redirected: true}, {status: 401}, {status: 403}]) {
    const {session, calls} = rig((r, q) => q.kind === 'agent' ? response : r);
    assert.equal(await session.connect('DAWN'), false);
    assert.equal(session.state().connected, false);
    assert.equal(calls.length, 2);
  }
});

test('shared pacing and pause survive disconnect, manual retry and profile switch', async t => {
  t.mock.timers.enable({apis: ['setTimeout', 'Date'], now: epoch});
  for (const [status, after, minimum] of [[429, null, 60], [429, '78', 78], [502, '1', 300]]) {
    const {session, calls} = rig((r, q) => q.kind === 'agent' ?
      {status, headers: new Headers(after ? {'Retry-After': after} : {})} : r, Date.now);
    const pending = session.connect('DAWN');
    await new Promise(resolve => setImmediate(resolve));
    t.mock.timers.tick(1099);
    assert.equal(calls.length, 1);
    t.mock.timers.tick(1);
    await pending;
    assert.equal(calls.length, 2);
    session.disconnect();
    assert.equal(session.state().wait, minimum);
    t.mock.timers.tick(minimum * 1000 - 1);
    assert.equal(await session.connect('DUSK'), false);
    t.mock.timers.tick(1);
    assert.equal(session.state().wait, 0);
    assert.equal(calls.length, 2);
    const retry = session.connect('DUSK');
    assert.equal(calls.length, 3);
    session.disconnect();
    await retry;
  }
});

test('suspension, age, expiry and reset recheck invalidate the session or snapshot before reuse', async () => {
  let changed = false;
  const {session, calls, markers, advance} = rig(({body}, q) => {
    if (changed && q.kind === 'status') body.resetDate = '2030-03-04';
  });
  await session.connect('DAWN');
  session.suspend();
  assert.equal(session.state().model, null);
  await session.refresh();
  assert.equal(calls[6].options.url, base);
  advance(300_000);
  assert.equal(session.state().phase, 'Stale');
  assert.equal(await session.refresh({kind: 'agent'}), false);
  changed = true;
  await session.refresh();
  assert.equal(session.state().phase, 'Reset');
  assert.equal(calls.length, 13);
  changed = false;
  await session.connect('DAWN');
  advance(900_000);
  assert.equal(session.state().phase, 'Expired');
  assert.equal(await session.refresh(), false);
  assert.ok(await session.connect('DUSK'));
  assert.deepEqual(session.state().model.ships, []);
  assert.deepEqual(session.state().model.contracts, []);
  assert.equal(markers.length, 3);
  inspect(markers, session.state());
});

test('uncooperative receiver · cancellation, late completion, timeout, expiry, switch and no marker reuse', async t => {
  t.mock.timers.enable({apis: ['setTimeout']});
  for (const reason of ['disconnect', 'timeout', 'expiry', 'switch', 'suspend']) {
    const slow = Promise.withResolvers(), reached = Promise.withResolvers();
    const {session, calls, markers, advance} = rig((reply, q, marker, signal) => {
      if (q.kind === 'agent' && reply.body.data.symbol === 'DAWN') {
        reached.resolve(signal);
        return slow.promise;
      }
    });
    const old = session.connect('DAWN');
    const signal = await reached.promise;
    if (reason === 'timeout') t.mock.timers.tick(12_000);
    if (reason === 'expiry') { advance(900_000); session.state(); }
    if (reason === 'disconnect') session.disconnect();
    if (reason === 'suspend') session.suspend();
    const fresh = session.connect('DUSK');
    assert.equal(session.state().model, null);
    assert.ok(signal.aborted);
    assert.equal(await old, false);
    assert.ok(await fresh);
    const before = session.state();
    slow.resolve(fixtureReply(sample(epoch), {kind: 'agent'}));
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(session.state(), before);
    assert.equal(before.model.agent.id, 'DUSK');
    assert.equal(calls.length, 6);
    assert.equal(markers.length, 2);
    inspect(markers, before);
  }
});

test('raw and encoded echoes stay outside state and diagnostics, planted leaks block the entire evidence batch', async () => {
  for (const mode of ['extra', 'malformed', 'exception', 'denied', 'throttled']) {
    const {session, markers} = rig((reply, q, marker) => {
      if (!marker) return;
      const echoes = encodings(marker);
      if (mode === 'exception') throw new Error(echoes.join(' '));
      if (mode === 'denied' || mode === 'throttled') return {status: mode === 'denied' ? 401 : 429, body: echoes};
      if (mode === 'malformed') reply.body.data.symbol = marker;
      reply.body.extra = echoes;
      reply.body.data.debug = echoes;
    });
    assert.equal(await session.connect('DAWN'), mode === 'extra');
    const evidence = session.state();
    inspect(markers, evidence);
    let uploads = 0;
    for (const planted of encodings(markers[0])) {
      let error;
      try { inspect(markers, [evidence, {artifact: planted}], () => uploads++); }
      catch (e) { error = e; }
      assert.ok(error?.message === 'Unsafe synthetic evidence withheld');
      inspect(markers, [error.message, error.stack]);
    }
    assert.equal(uploads, 0);
  }
});

test('sample release inputs have no transport, recording, token entry, storage, logging or exports', async () => {
  for (const path of ['spacetraders/fleet.html', 'spacetraders/fleet.css', 'spacetraders/fleet.mjs',
    'spacetraders/fleet-session.mjs', 'game/spacetraders/fleet.mjs', 'game/spacetraders/sidecars/fleet-sample.mjs']) {
    const source = await readFile(new URL('../' + path, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /\bfetch\b|<input|<textarea|<form|password|storage|indexedDB|serviceWorker|document\.cookie|sendBeacon|WebSocket|XMLHttpRequest|console\.|innerHTML|postMessage|URL\.createObjectURL|download=|import\(/i);
    if (path.endsWith('.html')) assert.match(source, /connect-src 'none'/);
  }
});

test('scheduled reset cuts off an active ship refresh and cannot restore the old snapshot', async () => {
  const slow = Promise.withResolvers(), reached = Promise.withResolvers();
  const {session, advance, markers, calls} = rig((reply, q, marker, signal) => {
    if (q.kind === 'status') reply.body.serverResets.next = new Date(epoch + 120_000).toISOString();
    if (q.kind === 'ship') {
      reached.resolve(signal);
      return slow.promise;
    }
  });
  assert.ok(await session.connect('DAWN'));
  const pending = session.refresh({kind: 'ship', ship: 'DAWN-2'});
  const signal = await reached.promise;
  advance(120_000);
  assert.equal(session.state().phase, 'Reset');
  assert.ok(signal.aborted);
  slow.resolve({status: 200, body: {data: sample(epoch).ships[1]}});
  assert.equal(await pending, false);
  assert.equal(await session.refresh(), false);
  assert.equal(calls.length, 8);
  assert.equal(session.state().model, null);
  inspect(markers, session.state());
});

// Advance exactly one dispatch interval per step, including the microtasks
// between pages. Keep observation receipt times independent of state() calls.
function timedFleet(t, change) {
  t.mock.timers.enable({apis: ['setTimeout', 'Date'], now: epoch});
  const {session, calls} = rig(change, Date.now);
  const tick = ms => t.mock.timers.tick(ms);
  async function complete(pending, intervals) {
    for (let i = 0; i < intervals; i++) {
      await new Promise(resolve => setImmediate(resolve));
      tick(1100);
    }
    const deadline = new Promise(resolve => setImmediate(() => resolve(false)));
    assert.ok(await Promise.race([pending, deadline]), "Read missed the expected dispatch interval");
  }
  return {session, calls, tick, complete, model: () => session.state().model};
}

test('ST2B-R1 · empty DUSK collections survive agent refresh only until their own five-minute boundary', async t => {
  const {session, calls, tick, complete, model} = timedFleet(t);
  await complete(session.connect('DUSK'), 3);
  tick(120_000);
  await complete(session.refresh({kind: 'agent'}), 1);
  const emptyContractAt = epoch + 2200;
  assert.equal(model().oldest, emptyContractAt);
  assert.equal(model().collections.contracts.at, emptyContractAt);
  assert.equal(model().collections.ships.at, epoch + 3300);
  const view = describeFleet(model(), {}, Date.now());
  assert.deepEqual(view.sources.map(v => [v.kind, v.at]), [
    ['agent', Date.now()], ['contracts', emptyContractAt], ['ships', epoch + 3300]
  ]);
  tick(emptyContractAt + 299_999 - Date.now());
  assert.equal(session.state().phase, 'Inspect');
  tick(1);
  assert.equal(session.state().phase, 'Stale');
  assert.equal(model(), null);
  assert.equal(await session.refresh({kind: 'agent'}), false);
  assert.equal(calls.length, 6);
});

test('ST2B-R1 · mixed ages follow the contributing page or detail in both directions', async t => {
  const {session, calls, tick, complete, model} = timedFleet(t);
  await complete(session.connect('DAWN'), 5);
  const initial = model();
  tick(60_000);
  await complete(session.refresh({kind: 'agent'}), 1);
  assert.equal(model().oldest, epoch + 2200);
  tick(60_000);
  await complete(session.refresh({kind: 'ship', ship: 'DAWN-1'}), 1);
  const detail = model().ships[0].source;
  assert.equal(detail.at, Date.now());
  assert.deepEqual(model().collections, initial.collections);
  const view = selection => describeFleet(model(), selection, Date.now());
  const home = view({});
  assert.deepEqual(home.edges.find(e => e.label === 'DAWN-1').sources, [detail]);
  const forge = initial.contracts[0];
  const compare = () => view({contractId: forge.id, lineId: forge.lines[0].id});
  assert.deepEqual(compare().edges[0].sources, [forge.source, detail]);
  assert.deepEqual(compare().edges[3].sources, [forge.source, initial.ships[3].source]);
  assert.deepEqual(view({shipId: 'DAWN-1'}).edges[0].sources, [forge.source, detail]);
  tick(60_000);
  await complete(session.refresh({kind: 'contracts'}), 2);
  assert.equal(model().oldest, epoch + 4400);
  assert.equal(model().collections.contracts.at, Date.now() - 1100);
  assert.deepEqual(compare().edges[0].sources, [model().contracts[0].source, detail]);
  assert.equal(calls.length, 13);
});

test('ST2B-R1 · refreshing the only ship does not redetermine fleet membership', async t => {
  const {session, tick, complete, model} = timedFleet(t, ({body}, q) => {
    if (q.kind === 'ships') {
      body.data.length = body.meta.total = 1;
    }
  });
  await complete(session.connect('DAWN'), 4);
  tick(30_000);
  await complete(session.refresh({kind: 'agent'}), 1);
  await complete(session.refresh({kind: 'contracts'}), 3);
  await complete(session.refresh({kind: 'ship', ship: 'DAWN-1'}), 2);
  assert.equal(model().oldest, epoch + 4400);
  assert.equal(model().collections.ships.at, epoch + 4400);
  await complete(session.refresh({kind: 'ships'}), 2);
  assert.equal(model().collections.ships.at, Date.now());
  assert.equal(model().oldest, model().agent.source.at);
});

test('ST2B-R1 · full refresh starts 1 ms before expiry and atomically replaces the old snapshot', async t => {
  const {session, tick, complete, model} = timedFleet(t);
  await complete(session.connect('DAWN'), 5);
  tick(model().oldest + 299_999 - Date.now());
  assert.equal(session.state().phase, 'Inspect');
  const started = Date.now();
  const pending = session.refresh();
  tick(1);
  const during = session.state();
  await complete(pending, 5);
  assert.equal(during.model, null);
  assert.equal(session.state().phase, 'Inspect');
  assert.ok(model().oldest > started);
  assert.equal(model().ships.length, 4);
  assert.equal(model().contracts.length, 3);
});

test('ST2B-R2 · 10 slots cannot cover 18 even when inventory is unknown, in either direction', async () => {
  const {session} = rig(({body}, q) => {
    if (q.kind === 'ships' && q.page === 2) body.data[1].cargo.capacity = 10;
  });
  assert.ok(await session.connect('DAWN'));
  const {model} = session.state();
  const job = model.contracts[0], line = job.lines[0], ship = model.ships[3];
  const result = assess(job, line, ship, epoch);
  assert.equal(result.status, 'Blocked');
  assert.match(result.blockers.join(' '), /10.*18/);
  assert.match(result.unknowns.join(' '), /Cargo unknown/);
  const view = selection => describeFleet(model, selection, epoch);
  const fromLine = view({contractId: job.id, lineId: line.id}).edges.find(e => e.label === ship.id);
  const fromShip = view({shipId: ship.id}).edges.find(e => e.target.lineId === line.id);
  for (const edge of [fromLine, fromShip]) {
    assert.equal(edge.state, 'Blocked');
    assert.match(edge.hint, /10.*18.*Cargo unknown/);
    assert.equal(view(edge.target).verdict, 'Blocked');
    assert.match(view(edge.target).facts.join(' '), /10.*18.*Cargo unknown/);
  }
  assert.equal(assess(job, line, {...ship, capacity: 18}, epoch).status, 'Unknown');
});

test('ST2B-R1 · full replacement still enforces reset and session expiry, partial reads cannot revive old evidence', async t => {
  const {session, tick, complete, model} = timedFleet(t, ({body}, q) => {
    if (q.kind === 'status' && Date.now() < epoch + 60_000)
      body.serverResets.next = new Date(epoch + 60_000).toISOString();
  });
  await complete(session.connect('DUSK'), 3);
  tick(epoch + 59_999 - Date.now());
  const reset = session.refresh();
  tick(1);
  assert.equal(session.state().phase, 'Reset');
  assert.equal(await reset, false);

  tick(1100); // Reconnection shares the previous dispatch budget.
  const start = Date.now();
  await complete(session.connect('DUSK'), 3);
  tick(model().oldest + 299_999 - Date.now());
  const partial = session.refresh({kind: 'agent'});
  tick(1);
  assert.equal(session.state().phase, 'Stale');
  assert.equal(await partial, false);
  assert.equal(model(), null);

  tick(start + 899_999 - Date.now());
  const expired = session.refresh();
  tick(1);
  assert.equal(session.state().phase, 'Expired');
  assert.equal(await expired, false);
  assert.equal(model(), null);
});
