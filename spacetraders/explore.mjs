import {describePlace} from '../game/spacetraders/universe.mjs';
import {publicClient} from './public.mjs';

const client = publicClient();
const byId = id => document.getElementById(id);
const live = byId('live'), chart = byId('chart'), trail = byId('trail');
const launch = byId('launch'), practice = byId('practice-mode');
const element = (tag, text, style = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = style;
  return node;
};
function button(text, run, style = 'quiet') {
  const node = element('button', text, style);
  node.addEventListener('click', run);
  return node;
}

let status, trace, path = [], generation = 0, tick, stale = false;
const markets = new Map();
const observations = () => Array.from(markets.values(), entry => entry.market);
const first = {kind: 'factions', page: 1};
const sourceOf = n => n.source ?? n;
const time = at => new Date(at).toISOString().slice(11, 19) + ' UTC';
const age = at => Math.max(0, Math.floor((Date.now() - at) / 1000));
const expired = () => status && (Date.now() >= status.next || age(path[0]?.at ?? status.at) >= 300);

function interrupt() {
  generation++;
  client.cancel();
  clearInterval(tick);
}
function clearPath() {
  status = trace = null;
  markets.clear();
  path = [];
}
function stamp() {
  byId('stamp').textContent = status
    ? 'SpaceTraders ' + status.version + ' · Reset ' + status.reset + ' · Checked ' + time(status.at)
    : 'Source · SpaceTraders public API';
}
function focus() {
  // A completed read must not take the keyboard away from the persistent mode switch.
  if (document.activeElement === byId('practice')) return;
  const heading = chart.querySelector('h2');
  heading.tabIndex = -1;
  heading.focus({preventScroll: true});
  window.scrollTo(0, 0);
}
function navigation() {
  stamp();
  trail.replaceChildren();
  path.forEach((n, i) => {
    const text = n.page ? (n.kind === 'waypoints' ? 'Waypoints' : 'Factions') + ' ' + n.page : n.label;
    if (i < path.length - 1 && path[i + 1].kind === n.kind && n.page) return;
    trail.append(button(text, () => go({back: i})));
  });
  trail.append(button('Refresh universe', () => connect(true)));
}

function show(cached, view = describePlace(path, observations(), trace)) {
  navigation();
  const node = path.at(-1);
  const source = sourceOf(node);
  const evidence = element('p', '', 'muted');
  const root = element('section', '', 'focus-node');
  root.append(element('h2', view.title), evidence);
  for (const fact of view.facts) root.append(element('p', fact));
  const branches = element('div', '', 'connections');
  for (const {label, hint, target} of view.edges) {
    const edge = button('', () => go(target), 'edge');
    if (hint) edge.append(element('small', hint));
    edge.append(element('strong', label + ' →'));
    branches.append(edge);
  }
  if (node.kind === 'system' || node.kind === 'waypoint') {
    const link = element('a', 'Open system map →');
    link.href = './map.html?place=' + encodeURIComponent(node.item?.symbol ?? node.symbol);
    root.append(link);
  }
  chart.replaceChildren(root, branches);
  if (node.page > 1) chart.append(button('Previous page', () => go({back: path.length - 2})));
  function update() {
    if (expired()) return expire();
    evidence.textContent = (cached ? 'Cached' : 'Observed') + ' · ' + source.kind +
      (source.page ? ' ' + source.page + ' of ' + Math.max(1, source.pages) : '') +
      ' · ' + time(source.at) + ' · ' + age(source.at) + 's ago';
  }
  tick = setInterval(update, 1000); // Local clock only.
  update();
  focus();
}

function message(title, text, retry) {
  const heading = element('h2', title);
  heading.setAttribute('role', 'status');
  chart.replaceChildren(heading, element('p', text));
  if (retry) chart.append(button('Retry', retry, 'primary'));
  focus();
}
function expire() {
  interrupt();
  clearPath();
  navigation();
  if (client.blockedBy() === 502) return failed(() => connect(true));
  message('Stale observations cleared', 'Check the universe again before following these links.', () => connect(true));
}
function failed(retry) {
  if (expired()) return expire();
  if (client.blockedBy() === 502) {
    message('Gateway unavailable (502)', '', retry);
    const guidance = chart.querySelector('p');
    const update = () => {
      if (expired()) return expire();
      const seconds = client.wait();
      const remaining = seconds >= 60 ? Math.ceil(seconds / 60) + ' min' :
        seconds + (seconds === 1 ? ' second' : ' seconds');
      guidance.textContent = (seconds ? 'Live reads paused. Wait ' + remaining + ' before retrying.'
        : 'The pause is over. Choose Retry to check again.') + ' Play demo works offline now.';
      if (!seconds && !status) clearInterval(tick);
    };
    tick = setInterval(update, 1000);
    update();
    return;
  }
  if (status) tick = setInterval(() => { if (expired()) expire(); }, 1000);
  const wait = client.wait();
  message(wait ? 'Traffic limit reached' : 'Public data unavailable',
    (wait ? 'Wait ' + wait + ' seconds before trying again.' :
      'Check your connection and retry. The service may be busy, blocked or returning unfamiliar data.') +
      ' Or choose Play demo for offline practice.', retry);
}

async function go(target) {
  if (expired()) return expire();
  interrupt();
  const current = generation;
  if (target.trace) trace = target.trace;
  if (target.supplier) {
    // Keep this investigation's system, then restore the supplier's pages and waypoint.
    const {route, market} = markets.get(target.supplier.symbol);
    path = path.slice(0, path.findLastIndex(n => n.kind === 'system') + 1);
    path.push(...route, market);
    return show(true);
  }
  if (target.back != null) {
    path = path.slice(0, target.back + 1);
    if (!path.some(n => n.kind === 'waypoints')) trace = null;
    return show(true);
  }
  try {
    let node = target;
    if (!target.source) {
      navigation();
      message('Following the signal…', 'Reading public ' + target.kind + ' data.');
      node = await client.read(target, status.reset);
      if (current !== generation) return;
      if (expired() || status.reset !== node.reset) return expire();
    }
    const view = describePlace([...path, node], observations(), trace);
    const place = {...node, label: view.label};
    if (node.kind === 'market') {
      trace = view.trace;
      const route = path.slice(path.findLastIndex(n => n.kind === 'system') + 1);
      markets.set(node.symbol, {route, market: place});
    }
    path.push(place);
    show(Boolean(target.source), view);
  } catch {
    if (current === generation) failed(() => go(target));
  }
}

async function connect(fresh) {
  interrupt();
  const current = generation;
  if (fresh) clearPath();
  trail.replaceChildren();
  stamp();
  message('Checking the universe…', 'Confirming the current reset.');
  try {
    const check = await client.read({kind: 'status'});
    if (current !== generation) return;
    const changed = status && (check.reset !== status.reset || expired());
    if (changed) clearPath();
    status = check;
    if (changed) {
      stamp();
      message('Reset or stale observations', 'Old connections cleared. Begin a new investigation.', () => go(first));
    } else if (path.length) show(true);
    else await go(first);
  } catch {
    if (current !== generation) return;
    clearPath();
    stamp();
    failed(() => connect(true));
  }
}

byId('explore').addEventListener('click', () => {
  stale = false;
  launch.hidden = practice.hidden = true;
  live.hidden = false;
  connect(true);
});
byId('practice').addEventListener('click', () => {
  interrupt();
  clearPath();
  chart.replaceChildren();
  trail.replaceChildren();
  byId('stamp').textContent = '';
  live.hidden = true;
  practice.hidden = false;
  byId('objective')?.focus();
});
function suspend() {
  if (live.hidden) return;
  interrupt();
  stale = true;
  trail.replaceChildren();
  message('Stale · paused', 'Recheck the reset on return.');
}
function resume() {
  if (!live.hidden && stale && !document.hidden) {
    stale = false;
    connect(false);
  }
}
document.addEventListener('visibilitychange', () => document.hidden ? suspend() : resume());
window.addEventListener('pagehide', suspend);
window.addEventListener('pageshow', resume);
