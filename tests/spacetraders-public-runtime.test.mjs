import test from 'node:test';
import assert from 'node:assert/strict';
import {publicClient} from '../spacetraders/public.mjs';
import {describePlace, observe, systemReference} from '../game/spacetraders/universe.mjs';
import {epoch, status, factions, waypoints, system, buyer, seller, routes} from './spacetraders-public-fixture.mjs';

const origin = 'https://api.spacetraders.io/v2/';
const root = {kind: 'status'};
const list = {kind: 'factions', page: 1};
const star = {kind: 'system', system: 'Q1-LAMP'};
const sites = {...star, kind: 'waypoints', page: 1};
const market = {...star, kind: 'market', waypoint: 'Q1-LAMP-A'};
const reset = status.resetDate;
const sample = (q, body) => observe(q, body, epoch, reset);

test('only five public GET shapes dispatch, without credentials, redirect following or referrers', async () => {
  let now = epoch;
  const calls = [];
  const client = publicClient(async (url, options) => {
    calls.push([url, now]);
    const {signal, ...fields} = options;
    assert.ok(signal instanceof AbortSignal);
    assert.deepEqual(fields, {method: 'GET', credentials: 'omit', redirect: 'error',
      cache: 'no-store', referrerPolicy: 'no-referrer', mode: 'cors'});
    assert.ok(url.startsWith(origin));
    return Response.json(routes.get(url.slice(origin.length)));
  }, () => now, ms => { now += ms; });
  for (const bad of [
    {kind: 'my/agent'}, {kind: 'supply-chain'}, {...root, url: 'https://elsewhere.invalid'},
    {...list, page: 0}, {...list, page: 11}, {...sites, page: '1'}, {...sites, page: 1.5},
    {...list, limit: 100}, {...star, method: 'POST'}, {...root, headers: {}},
    {...star, system: ['Q1-LAMP']}, {...star, system: '../my/ships'},
    {...star, system: 'Q1-LAMP?x=1'}, {...market, waypoint: 'Q1-LAMP-A/../my/agent'},
    {...market, waypoint: 'Q1-OTHER-A'}, {...market, waypoint: 'Q1-LAMP-%2f'}
  ]) assert.throws(() => client.read(bad, reset), /Unsupported/);
  assert.equal(calls.length, 0);
  for (const q of [root, list, star, sites, market]) {
    const read = client.read(q, reset);
    assert.equal(read, client.read({...q}, reset));
    assert.equal((await read).reset, reset);
  }
  assert.deepEqual(calls, [...routes.keys()].slice(0, 5).map((path, i) => [origin + path, epoch + i * 1100]));
});

test('429 holds the whole client even after cancellation, with conservative fallback', async () => {
  for (const [headers, wait] of [[{}, 60], [{'Retry-After': '12'}, 12],
    [{'Retry-After': 'invalid'}, 60], [{'Retry-After': new Date(epoch + 5000).toUTCString()}, 5],
    [{'X-RateLimit-Reset': new Date(epoch + 9000).toISOString()}, 9]]) {
    let now = epoch, calls = 0;
    const client = publicClient(async () => ++calls === 1 ? new Response('', {status: 429, headers})
      : Response.json(status), () => now, ms => { now += ms; });
    await assert.rejects(client.read(list, reset));
    client.cancel();
    assert.equal(client.wait(), wait);
    await assert.rejects(client.read(root), /Rate limited/);
    assert.equal(calls, 1);
    now = epoch + wait * 1000;
    assert.equal((await client.read(root)).reset, reset);
  }
});

test('late completion cannot replace a new observation, even if transport ignores abort', async () => {
  const slow = Promise.withResolvers();
  let now = epoch, count = 0;
  const client = publicClient(() => ++count === 1 ? slow.promise : Response.json(status),
    () => now, ms => { now += ms; });
  const old = client.read(list, reset);
  const fresh = await client.read(root);
  slow.resolve(Response.json(factions));
  await assert.rejects(old, {name: 'AbortError'});
  assert.equal(fresh.at, now);
});

test('offline, denied, unavailable, redirected, malformed and unsupported results fail closed', async () => {
  for (const send of [() => Promise.reject(new Error('offline')),
    ...[302, 401, 403, 404, 500, 503].map(code => () => new Response('', {status: code})),
    () => ({status: 200, redirected: true, json: () => status}), () => new Response('{'),
    () => Response.json({...status, version: 'v3'}), () => Response.json({...status, resetDate: null})])
    await assert.rejects(publicClient(send, () => epoch).read(root));
  assert.throws(() => observe(root, status, Date.parse(status.serverResets.next)));
  assert.throws(() => sample(star, {data: {...system.data, symbol: 'Q2-LAMP'}}));
  assert.throws(() => sample(market, seller));
  assert.throws(() => sample(market, {data: {...buyer.data, imports: 'FOOD'}}));
  assert.throws(() => sample(sites, {...waypoints, data: waypoints.data.map(w => ({...w, systemSymbol: 'Q2-LAMP'}))}));
  assert.throws(() => sample(star, {data: {...system.data, waypoints: Array(2).fill(system.data.waypoints[0])}}));
});

test('bounded pages and unresolved references never promote the first waypoint', () => {
  const last = {data: factions.data, meta: {page: 2, total: 13, limit: 10}};
  assert.throws(() => sample(list, last));
  assert.equal(sample({...list, page: 2}, last).pages, 2);
  assert.throws(() => sample(list, {...factions, meta: {...factions.meta, total: 11}}));
  assert.equal(systemReference('Q1-LAMP-B'), 'Q1-LAMP');
  assert.equal(systemReference('Q1-LAMP-B-C'), null);
  const page = sample(list, factions);
  const [a,b,c] = describePlace([page], []).edges.map(e => e.target);
  const starNode = sample(star, system);
  const facts = f => describePlace([page, f, starNode], []).facts.join(' ');
  assert.match(facts(a), /waypoint · Unknown/);
  assert.match(facts(b), /matches Q1-LAMP-B/);
  assert.match(facts(c), /Unknown/);
  assert.equal(describePlace([page,c], []).edges[0].target.kind, 'alternatives');
  const points = sample(sites, waypoints);
  const path = [page,a,starNode,points];
  const uncharted = describePlace(path, []).edges[2].target;
  assert.deepEqual(describePlace([...path,uncharted], []).edges, []);
  points.rows[0].x++;
  assert.throws(() => describePlace(path, []));
});

test('unknown market fields stay distinct from empty lists and hypotheses require same-reset exports', () => {
  const purchase = sample(market, buyer);
  const supply = sample({...market, waypoint: seller.data.symbol}, seller);
  const marketView = describePlace([purchase], []);
  assert.ok(marketView.facts.includes('Exports · Unknown'));
  assert.deepEqual(marketView.edges.map(e => e.hint), ['Imports', 'Exchange']);
  const product = marketView.edges[0].target;
  const path = [sample(star, system), sample(sites, waypoints), purchase, product];
  const candidates = m => describePlace(path, [m]).edges.filter(e => e.label.includes('Possible supplier'));
  assert.equal(candidates(supply).length, 1);
  for (const change of [{reset: '2029-12-01'}, {system: 'Q2-LAMP'}, {exports: []}, {exports: null}])
    assert.equal(candidates({...supply, ...change}).length, 0);
});

test('a stalled read aborts after the deadline without an automatic retry', async t => {
  t.mock.timers.enable({apis: ['setTimeout']});
  let count = 0;
  const client = publicClient((url, {signal}) => new Promise((resolve, reject) => {
    count++;
    signal.addEventListener('abort', () => reject(signal.reason));
  }));
  const result = assert.rejects(client.read(root), {name: 'AbortError'});
  t.mock.timers.tick(12000);
  await result;
  assert.equal(count, 1);
});
