import {maxPage, pageSize, systemId, waypointId, observe} from '../game/spacetraders/universe.mjs';

const origin = 'https://api.spacetraders.io/v2/';
function pathFor(query) {
  const {kind, system, waypoint, page} = query;
  const keys = Object.keys(query).sort().join(',');
  const paged = Number.isInteger(page) && page > 0 && page <= maxPage;
  if (kind === 'status' && keys === 'kind') return '';
  if (kind === 'factions' && keys === 'kind,page' && paged)
    return 'factions?page=' + page + '&limit=' + pageSize.factions;
  if (kind === 'systems' && keys === 'kind,page' && paged)
    return 'systems?page=' + page + '&limit=' + pageSize.systems;
  if (systemId(system)) {
    const base = 'systems/' + system;
    if (kind === 'system' && keys === 'kind,system') return base;
    if (kind === 'waypoints' && keys === 'kind,page,system' && paged)
      return base + '/waypoints?page=' + page + '&limit=' + pageSize.waypoints;
    if (kind === 'gate' && keys === 'kind,system,waypoint' && waypointId(waypoint, system))
      return base + '/waypoints/' + waypoint + '/jump-gate';
    if (kind === 'market' && keys === 'kind,system,waypoint' && waypointId(waypoint, system))
      return base + '/waypoints/' + waypoint + '/market';
  }
  throw new Error('Unsupported read');
}

function retryAt(headers, now) {
  const after = headers.get('Retry-After')?.trim();
  const delay = /^\d+(\.\d+)?$/.test(after) ? now + Number(after) * 1000 : Date.parse(after);
  const reset = Date.parse(headers.get('X-RateLimit-Reset'));
  const until = Math.max(delay || 0, reset || 0);
  return until > now ? until : now + 60_000;
}

// One foreground investigation. Replace obsolete work instead of building a queue.
export function publicClient(send = globalThis.fetch, clock = Date.now,
  sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), budget) {
  let active, next = 0, blocked = 0, reason;
  const wait = () => Math.max(0, Math.ceil((blocked - clock()) / 1000));
  const cancel = () => {
    active?.controller.abort();
    active = null;
  };
  async function request(path, query, reset, controller) {
    const {signal} = controller;
    // Reject attempts made during a hold. Never schedule them for later.
    if (blocked > clock()) throw new Error('Rate limited');
    const due = Math.max(next, budget?.get() ?? 0);
    if (due - clock() > 1100) throw new Error('Reads paused');
    if (due > clock()) await sleep(due - clock());
    signal.throwIfAborted();
    if (blocked > clock()) throw new Error('Rate limited');
    if (budget && budget.get() > Math.max(clock(), due)) throw new Error('Reads paused');
    next = clock() + 1100;
    budget?.set(next);
    const timer = setTimeout(() => controller.abort(), 12_000);
    try {
      const response = await send(origin + path, {
        method: 'GET', credentials: 'omit', redirect: 'error', cache: 'no-store',
        referrerPolicy: 'no-referrer', mode: 'cors', signal
      });
      if (response.status === 429 || response.status === 502) {
        // Even late transport guidance may extend the hold, never shorten it.
        const now = clock();
        const minimum = response.status === 502 ? now + 5 * 60_000 : now;
        const until = Math.max(minimum, retryAt(response.headers, now));
        if (until > blocked) {
          blocked = until;
          reason = response.status;
          budget?.set(Math.max(budget.get(), until));
        }
      }
      if (response.status !== 200 || response.redirected) throw new Error('Read unavailable');
      const body = await response.json();
      signal.throwIfAborted();
      return observe(query, body, clock(), reset);
    } finally {
      clearTimeout(timer);
    }
  }
  function read(intent, reset) {
    const query = {...intent};
    const path = pathFor(query);
    if (active?.path === path && active.reset === reset) return active.promise;
    cancel();
    const controller = new AbortController();
    const promise = request(path, query, reset, controller).finally(() => {
      if (active?.controller === controller) active = null;
    });
    active = {controller, path, reset, promise};
    return promise;
  }
  return {read, cancel, wait, blockedBy: () => wait() ? reason : null};
}
