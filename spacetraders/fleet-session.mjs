import {limit, pageCap, project} from '../game/spacetraders/fleet.mjs';
import {sample} from '../game/spacetraders/sidecars/fleet-sample.mjs';

// Logical addresses for the mock only. No network implementation or player input.
const base = 'https://api.spacetraders.io/v2/';
const shipId = /^[A-Z][A-Z0-9_]{0,31}-[A-Z0-9]{1,8}$/;
function pathFor(q) {
  const keys = Object.keys(q).sort().join(',');
  if (keys === 'kind' && q.kind === 'status') return '';
  if (keys === 'kind' && q.kind === 'agent') return 'my/agent';
  if (keys === 'kind,page' && ['contracts', 'ships'].includes(q.kind) &&
      Number.isInteger(q.page) && q.page > 0 && q.page <= pageCap)
    return 'my/' + q.kind + '?page=' + q.page + '&limit=' + limit;
  if (keys === 'kind,ship' && q.kind === 'ship' && typeof q.ship === 'string' && shipId.test(q.ship))
    return 'my/ships/' + q.ship;
  throw new Error('Unsupported mock read');
}

export function fixtureReply(fixture, query) {
  const {kind, ship, page} = query;
  const value = fixture[kind];
  const body = kind === 'status' ? value : kind === 'ship' ?
    {data: fixture.ships.find(s => s.symbol === ship)} :
    page ? {data: value.slice((page - 1) * limit, page * limit), meta: {page, limit, total: value.length}} :
    {data: value};
  return {status: 200, body};
}

function mock(fixture, query, request) {
  if (Boolean(request.headers.Authorization) !== (query.kind !== 'status')) return {status: 401};
  return fixtureReply(fixture, query);
}

const minute = 60_000;
function pause(response, now) {
  const after = response.headers?.get('Retry-After');
  const until = /^\d+(\.\d+)?$/.test(after) ? now + Number(after) * 1000 : Date.parse(after);
  const reset = Date.parse(response.headers?.get('X-RateLimit-Reset'));
  const deadline = Math.max(until || 0, reset || 0);
  return Math.max(deadline > now ? deadline : now + minute, response.status === 502 ? now + 5 * minute : 0);
}

// A single foreground budget spans every list, detail, reset check and reconnection.
// The only built-in receiver is a synchronous, in-process fixture lookup.
export function fleetSession(receive = mock, now = Date.now) {
  let active, session, snapshot, next = 0, blocked = 0, phase = 'Welcome';
  let records = [];
  const wait = () => Math.max(0, Math.ceil((blocked - now()) / 1000));

  function cancel() {
    active?.abort();
    active = null;
  }
  function disconnect(reason = 'Disconnected') {
    cancel();
    if (session) session.marker = null;
    snapshot = session = null;
    records = [];
    phase = reason;
  }
  function checkTime() {
    if (!session) return;
    if (now() >= session.expires) disconnect('Expired');
    else if (now() >= session.status?.next) disconnect('Reset');
    else if (snapshot && now() - snapshot.oldest >= 5 * minute) suspend();
  }
  function suspend() {
    if (!session) return;
    cancel();
    snapshot = null;
    phase = 'Stale';
  }
  function state() {
    checkTime();
    return {phase, model: snapshot, records: [...records], wait: wait(), connected: Boolean(session)};
  }

  async function read(query, signal) {
    const path = pathFor(query);
    if (wait()) throw new Error();
    const delay = next - now();
    if (delay > 0) await new Promise(resolve => {
      const timer = setTimeout(resolve, delay);
      signal.addEventListener('abort', () => { clearTimeout(timer); resolve(); }, {once: true});
    });
    checkTime();
    signal.throwIfAborted();
    if (wait()) throw new Error();
    next = now() + 1100;
    let abort;
    const timed = new Promise(resolve => {
      abort = () => resolve(null);
      signal.addEventListener('abort', abort, {once: true});
    });
    const timer = setTimeout(() => {
      if (active?.signal === signal) disconnect('Timed out');
    }, 12_000);
    try {
      const reply = await Promise.race([timed, receive(session.fixture, query, {
        url: base + path, method: 'GET', credentials: 'omit', redirect: 'error', cache: 'no-store',
        referrerPolicy: 'no-referrer', signal,
        headers: path ? {Authorization: 'Bearer ' + session.marker} : {}
      })]);
      signal.throwIfAborted();
      checkTime();
      signal.throwIfAborted();
      if (reply.status === 429 || reply.status === 502) {
        blocked = Math.max(blocked, pause(reply, now()));
        disconnect('Paused');
        throw new Error();
      }
      if (reply.status === 401 || reply.status === 403) {
        disconnect('Access denied');
        throw new Error();
      }
      if (reply.status !== 200 || reply.redirected) throw new Error();
      const result = project(query, reply.body, now(), session.status?.reset, session.profile);
      records = [...records.slice(-19), {operation: query.kind, status: 200, at: now()}];
      return result;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    }
  }

  async function list(kind, signal) {
    const rows = [], pages = [];
    let total;
    for (let page = 1; page <= pageCap; page++) {
      phase = 'Reading ' + kind + ' · ' + page;
      const result = await read({kind, page}, signal);
      signal.throwIfAborted();
      if (total !== undefined && total !== result.total) throw new Error();
      total = result.total;
      pages.push(result.source);
      rows.push(...result.rows);
      if (rows.length === total && new Set(rows.map(v => v.id)).size === total) {
        // Membership (including an empty list) is evidence even after every
        // visible row has been refreshed separately.
        const {agent, reset} = result.source;
        return {rows, source: {kind, agent, reset, pages, at: Math.min(...pages.map(p => p.at))}};
      }
      if (rows.length >= total) break;
    }
    throw new Error();
  }

  async function refresh(intent = {kind: 'all'}) {
    checkTime();
    const target = {...intent};
    if (!session || active || wait()) return false;
    const full = target.kind === 'all' && Object.keys(target).length === 1;
    if (!full) {
      if (!snapshot || !['agent', 'ship', 'contracts', 'ships'].includes(target.kind)) return false;
      if (target.kind === 'ship') {
        if (!snapshot.ships.some(v => v.id === target.ship)) return false;
      } else if (Object.keys(target).length !== 1) return false;
      try { pathFor(['ships','contracts'].includes(target.kind) ? {...target, page: 1} : target); }
      catch { return false; }
    }
    // A full replacement depends on the session and reset only. Detach
    // the old snapshot before its freshness timer can abort the new reads.
    if (full) snapshot = null;
    active = new AbortController();
    const {signal} = active;
    phase = 'Checking reset';
    try {
      const status = await read({kind: 'status'}, signal);
      signal.throwIfAborted();
      if (session.status && status.reset !== session.status.reset) {
        disconnect('Reset');
        return false;
      }
      session.status = status;
      const model = {...snapshot, status, collections: {...snapshot?.collections}};
      for (const kind of full ? ['agent', 'contracts', 'ships'] : [target.kind]) {
        phase = 'Reading ' + kind;
        if (kind === 'ship') {
          const detail = await read(target, signal);
          model.ships = model.ships.map(row => row.id === detail.id ? detail : row);
        } else if (kind === 'agent') model.agent = await read({kind}, signal);
        else {
          const {rows, source} = await list(kind, signal);
          model[kind] = rows;
          model.collections[kind] = source;
        }
        signal.throwIfAborted();
      }
      model.oldest = Math.min(model.agent.source.at, model.collections.ships.at,
        model.collections.contracts.at, ...model.ships.map(s => s.source.at));
      snapshot = model;
      phase = 'Inspect';
      checkTime();
      return !signal.aborted && Boolean(snapshot);
    } catch {
      if (!signal.aborted) disconnect('Observation unavailable');
      return false;
    } finally {
      if (active?.signal === signal) active = null;
    }
  }

  function connect(profile) {
    disconnect();
    if (!['DAWN', 'DUSK'].includes(profile) || wait()) {
      phase = wait() ? 'Paused' : 'Unavailable';
      return false;
    }
    // Deliberately outside the allowed observation alphabets. Never accepted as input.
    const marker = 'mock+/' + Array.from(crypto.getRandomValues(new Uint8Array(24)),
      n => n.toString(16).padStart(2, '0')).join('') + '=';
    session = {marker, profile, fixture: sample(now(), profile === 'DUSK'), expires: now() + 15 * minute};
    return refresh();
  }
  return {connect, refresh, state, suspend, disconnect: () => disconnect()};
}
