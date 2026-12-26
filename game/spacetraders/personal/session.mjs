import {limit, pageCap, project} from '../fleet.mjs';

const api = 'https://api.spacetraders.io/v2/';
const ttl = 15 * 60_000;
const fresh = 5 * 60_000;
const unavailable = () => { throw new Error('Observation unavailable'); };

// A JWT claim can shorten local custody. Only the API authenticates the agent.
function lifetime(value, now) {
  if (typeof value !== 'string' || value.length > 8192 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(value)) return 0;
  try {
    const object = part => JSON.parse(atob(part.replaceAll('-', '+').replaceAll('_', '/')));
    const [header, payload] = value.split('.');
    const {alg} = object(header);
    const claims = object(payload);
    if (typeof alg !== 'string' || !alg || alg.toLowerCase() === 'none' ||
        !claims || typeof claims !== 'object' || Array.isArray(claims)) return 0;
    if (claims.exp === undefined) return now + ttl;
    return Number.isSafeInteger(claims.exp) ? Math.min(now + ttl, claims.exp * 1000) : 0;
  } catch { return 0; }
}

function pauseUntil(response, now) {
  const retry = response.headers.get('Retry-After');
  const after = /^\d+(\.\d+)?$/.test(retry) ? now + Number(retry) * 1000 : Date.parse(retry);
  const reset = Date.parse(response.headers.get('X-RateLimit-Reset'));
  return Math.max(after || 0, reset || 0, now + (response.status === 502 ? fresh : 60_000));
}

function delay(ms, signal) {
  signal.throwIfAborted();
  return new Promise(resolve => {
    function done() {
      clearTimeout(timer);
      signal.removeEventListener('abort', done);
      resolve();
    }
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done, {once: true});
  });
}

// The UI holds an exclusive origin lock. Only the next permitted request time
// crosses a page lifetime. The player key, agent, data and headers stay in RAM.
export function personalSession({send, budget, now = Date.now, sleep = delay}) {
  let key, expires, reset, profile, nextReset, active, snapshot, phase = 'Welcome';
  function cancel() {
    active?.abort();
    active = null;
    snapshot = null;
  }
  function disconnect(reason = 'Disconnected') {
    key = profile = reset = nextReset = expires = null;
    cancel();
    phase = reason;
  }
  function suspend() {
    if (key) {
      cancel();
      phase = 'Refresh required';
    }
  }
  function state() {
    if (key && now() >= expires) disconnect('Expired');
    else if (key && nextReset && now() >= nextReset) disconnect('Universe reset');
    else if (snapshot && now() - snapshot.oldest >= fresh) suspend();
    return {phase, model: snapshot, connected: Boolean(key)};
  }

  async function refresh(ship) {
    state();
    if (!key || active || (ship !== undefined && !snapshot?.ships.some(s => s.id === ship))) return false;
    const previous = ship === undefined ? null : snapshot;
    snapshot = null;
    active = new AbortController();
    const {signal} = active;
    phase = 'Reading fleet';
    async function read(kind, page) {
      const paths = {status: '', agent: 'my/agent', ships: 'my/ships', contracts: 'my/contracts'};
      let path;
      if (kind === 'ship' && ship && previous.ships.some(s => s.id === ship)) path = 'my/ships/' + ship;
      else if (Object.hasOwn(paths, kind)) path = paths[kind];
      else unavailable();
      if (page !== undefined) {
        if (!['ships', 'contracts'].includes(kind) || !Number.isInteger(page) || page < 1 || page > pageCap) unavailable();
        path += '?page=' + page + '&limit=' + limit;
      }
      const due = budget.get();
      const waiting = due - now();
      if (waiting > 1100) throw new Error('Reads paused');
      if (waiting > 0) await sleep(waiting, signal);
      state();
      signal.throwIfAborted();
      if (budget.get() > Math.max(now(), due)) {
        disconnect('Reads paused');
        unavailable();
      }
      budget.set(now() + 1100);
      const timer = setTimeout(() => {
        if (active?.signal === signal) disconnect('Read timed out');
      }, 12_000);
      try {
        const url = api + path;
        const reply = await send(url, {method: 'GET', mode: 'cors', credentials: 'omit',
          redirect: 'error', referrerPolicy: 'no-referrer', cache: 'no-store', signal,
          headers: kind === 'status' ? {} : {Authorization: 'Bearer ' + key}});
        state();
        signal.throwIfAborted();
        if (reply.redirected || reply.url !== url) unavailable();
        if (reply.status === 429 || reply.status === 502) {
          budget.set(Math.max(budget.get(), pauseUntil(reply, now())));
          disconnect('Reads paused');
          unavailable();
        }
        if (reply.status === 401 || reply.status === 403) {
          disconnect('Access denied');
          unavailable();
        }
        if (reply.status !== 200 || reply.headers.get('Content-Type')?.split(';')[0] !== 'application/json') unavailable();
        const body = await reply.json();
        state();
        signal.throwIfAborted();
        const agent = profile ?? (kind === 'agent' ? body?.data?.symbol : undefined);
        return project({kind, page, ship: kind === 'ship' ? ship : undefined}, body, now(), reset, agent);
      } finally { clearTimeout(timer); }
    }

    async function list(kind) {
      const rows = [], pages = [];
      let total;
      for (let page = 1; page <= pageCap; page++) {
        const result = await read(kind, page);
        signal.throwIfAborted();
        if (page > 1 && result.total !== total) unavailable();
        total = result.total;
        rows.push(...result.rows);
        pages.push(result.source);
        if (rows.length === total) {
          if (new Set(rows.map(r => r.id)).size !== total) unavailable();
          return {rows, source: {agent: profile, reset, kind, pages, at: pages[0].at}};
        }
      }
      unavailable();
    }

    try {
      const status = await read('status');
      signal.throwIfAborted();
      if (reset && status.reset !== reset) { disconnect('Universe reset'); return false; }
      reset = status.reset;
      nextReset = status.next;
      const agent = await read('agent');
      signal.throwIfAborted();
      profile = agent.id;
      let model;
      if (previous) {
        if (agent.shipCount !== previous.ships.length) unavailable();
        const detail = await read('ship');
        model = {...previous, status, agent, ships: previous.ships.map(s => s.id === ship ? detail : s)};
      } else {
        const ships = await list('ships');
        if (agent.shipCount !== ships.rows.length) unavailable();
        const contracts = await list('contracts');
        model = {status, agent, ships: ships.rows, contracts: contracts.rows,
          collections: {ships: ships.source, contracts: contracts.source}};
      }
      signal.throwIfAborted();
      model.oldest = Math.min(agent.source.at, model.collections.ships.at, model.collections.contracts.at);
      snapshot = model;
      phase = 'Inspect';
      return Boolean(state().model);
    } catch {
      if (!signal.aborted) disconnect('Observation unavailable');
      return false;
    } finally {
      if (active?.signal === signal) active = null;
    }
  }

  function connect(value) {
    disconnect();
    const until = lifetime(value, now());
    if (until <= now()) {
      phase = 'Use an agent token';
      return false;
    }
    if (budget.get() - now() > 1100) { phase = 'Reads paused'; return false; }
    key = value;
    expires = until;
    return refresh();
  }
  return {state, disconnect: () => disconnect(), suspend, refresh, connect};
}
