import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import test from 'node:test';
import {personalSession} from '../game/spacetraders/personal/session.mjs';
import {sample} from '../game/spacetraders/sidecars/fleet-sample.mjs';
import {fixtureReply} from '../spacetraders/fleet-session.mjs';
import {describeFleet} from '../game/spacetraders/fleet.mjs';
import {encodings, inspect} from './fleet-evidence.mjs';

const api = 'https://api.spacetraders.io/v2/';
const epoch = Date.parse('2030-03-05T12:00:00Z');
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
function syntheticKey(claims = {}) {
  return [encode({alg: 'HS256'}), encode(claims), randomBytes(48).toString('base64url')].join('.');
}

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return {promise, resolve};
}

function rig(change = () => {}, claims = {}) {
  let time = epoch, hold = 0;
  const key = syntheticKey(claims), calls = [];
  const fixture = sample(epoch);
  const session = personalSession({
    now: () => time, sleep: async ms => { time += ms; },
    budget: {get: () => hold, set: n => { hold = n; }},
    send: async (url, options) => {
      const path = url.slice(api.length);
      const page = Number(new URL(url).searchParams.get('page'));
      const kind = path === '' ? 'status' : path === 'my/agent' ? 'agent' :
        page ? path.slice(3, path.indexOf('?')) : 'ship';
      const q = {kind, page, ship: kind === 'ship' ? path.slice(9) : undefined};
      if (!url.startsWith(api) || ![ '', 'my/agent', 'my/ships/DAWN-1',
        'my/ships?page=1&limit=2', 'my/ships?page=2&limit=2',
        'my/contracts?page=1&limit=2', 'my/contracts?page=2&limit=2'].includes(path) ||
        options.method !== 'GET' || options.redirect !== 'error' || options.credentials !== 'omit' ||
        options.referrerPolicy !== 'no-referrer' || options.cache !== 'no-store' || options.mode !== 'cors' ||
        options.body || Object.keys(options.headers).length !== Number(Boolean(path)) ||
        (path && options.headers.Authorization !== 'Bearer ' + key)) throw Error('Unexpected dispatch');
      calls.push(path);
      const {body} = fixtureReply(fixture, q);
      const reply = {url, status: 200, headers: new Headers({'Content-Type': 'application/json'}), json: async () => body};
      return await change({q, reply, body, key, signal: options.signal}) ?? reply;
    }
  });
  return {key, calls, session, fixture, advance: ms => { time += ms; }, wait: () => hold - time};
}

test('personal phone observations, identity, safe display and closed dispatch', async () => {
  const {session, fixture, key, calls} = rig();
  fixture.agent.credits = -41;
  fixture.ships[0].modules.push(fixture.ships[0].modules[0]);
  fixture.contracts[0].id = 'cm_2-opaque';
  delete fixture.contracts[0].terms.deliver;
  fixture.contracts[0].terms.deadline = '2030-03-05T15:00:00.123456+01:00';
  assert.ok(await session.connect(key));
  const {model} = session.state();
  assert.equal(model.agent.credits, -41);
  assert.equal(model.ships[0].modules.length, 2);
  assert.match(describeFleet(model, {contractId: 'cm_2-opaque'}, epoch).facts.join(' '), /No delivery goods/);
  const count = calls.length;
  for (const arg of [{method: 'POST'}, 'DAWN-1/../agent', 'https://example.invalid/', 'DUSK-1'])
    assert.equal(await session.refresh(arg), false);
  assert.equal(count, calls.length);
  assert.ok(await session.refresh('DAWN-1'));
  assert.equal(session.state().model.ships[0].source.kind, 'ship');
  assert.deepEqual(calls.slice(-3), ['', 'my/agent', 'my/ships/DAWN-1']);
  inspect([key], [calls, session.state()]);
  session.disconnect();
  assert.equal(session.state().model, null);
  assert.equal(await session.refresh(), false);
});

test('fail closed on fixture errors, echoed markers, pagination, redirect, denial and unsafe int64', async () => {
  for (const mode of ['extra', '401', '403', '429', '502', 'redirect', 'url', 'type', 'bad-json', 'unsafe', 'partial', 'dupe']) {
    const {session, key, advance, wait} = rig(({reply, body, key, q}) => {
      if (q.kind === 'agent') {
        body.data.extra = encodings(key);
        if (/^\d+$/.test(mode)) {
          reply.status = Number(mode);
          reply.headers.set('Retry-After', '400');
          reply.json = () => { throw Error('Error body was read'); };
        }
        if (mode === 'url') reply.url = api + 'unexpected';
        if (mode === 'redirect') reply.redirected = true;
        if (mode === 'type') reply.headers.set('Content-Type', 'text/html');
        if (mode === 'bad-json') reply.json = () => { throw Error(key); };
        if (mode === 'unsafe') body.data.credits = Number.MAX_SAFE_INTEGER + 1;
      }
      if (q.kind === 'ships' && q.page === 2) {
        if (mode === 'partial') body.data.pop();
        if (mode === 'dupe') body.data[0].symbol = 'DAWN-1';
      }
    });
    assert.equal(await session.connect(key), mode === 'extra');
    inspect([key], session.state());
    if (mode === '429' || mode === '502') {
      assert.equal(wait(), 400000);
      session.disconnect();
      advance(399000 - 1000);
      assert.equal(await session.connect(key), false);
    }
  }
});

test('late body cannot restore old observations after disconnect, expiry, suspension or timeout', async t => {
  t.mock.timers.enable({apis: ['setTimeout']});
  for (const reason of ['disconnect', 'expiry', 'suspend', 'timeout']) {
    const ready = deferred(), release = deferred();
    const {session, key, advance} = rig(({q, reply, body}) => {
      if (q.kind === 'agent') reply.json = () => { ready.resolve(); return release.promise.then(() => body); };
    });
    const pending = session.connect(key);
    await ready.promise;
    if (reason === 'timeout') t.mock.timers.tick(12000);
    else if (reason === 'expiry') { advance(900000); session.state(); }
    else session[reason]();
    release.resolve();
    assert.equal(await pending, false);
    assert.equal(session.state().model, null);
    assert.equal(session.state().connected, reason === 'suspend');
    inspect([key], session.state());
  }
});

test('resume clears stale collections, rejects reset and agent changes, expiry wins before dispatch', async () => {
  for (const kind of ['reset', 'agent']) {
    const {session, fixture, key, advance} = rig();
    assert.ok(await session.connect(key));
    advance(300000);
    assert.equal(session.state().model, null);
    if (kind === 'reset') fixture.status.resetDate = '2030-03-04';
    else fixture.agent.symbol = 'DUSK';
    assert.equal(await session.refresh(), false);
    assert.equal(session.state().connected, false);
  }
  const {session, calls, key} = rig(undefined, {exp: epoch / 1000});
  for (const value of [key, 'wrong input', 'x.y.z']) assert.equal(await session.connect(value), false);
  assert.deepEqual(calls, []);
});

test('full refresh rejects a five-ship agent paired with an empty fleet', async () => {
  const {session, fixture, key} = rig();
  fixture.agent.shipCount = 5;
  fixture.ships = [];
  assert.equal(await session.connect(key), false);
  assert.equal(session.state().model, null);
});

test('ship refresh rejects a new count inconsistent with retained list membership', async () => {
  const {session, fixture, key} = rig();
  fixture.agent.shipCount = fixture.ships.length;
  assert.ok(await session.connect(key));
  fixture.agent.shipCount++;
  assert.equal(await session.refresh('DAWN-1'), false);
  assert.equal(session.state().model, null);
});

test('fleet count must be a nonnegative safe integer and agree with every completed page', async () => {
  for (const count of [undefined, null, -1, 1.5, '4', Number.MAX_SAFE_INTEGER + 1, 3, 5]) {
    const {session, fixture, key} = rig();
    fixture.agent.shipCount = count;
    assert.equal(await session.connect(key), false);
    assert.equal(session.state().model, null);
  }
  const {session, fixture, key} = rig();
  assert.ok(await session.connect(key));
  assert.equal(session.state().model.agent.shipCount, 4);
  fixture.agent.shipCount = 0;
  fixture.ships = [];
  assert.ok(await session.refresh());
  assert.equal(session.state().model.agent.shipCount, 0);
  assert.equal(session.state().model.ships.length, 0);
});
