import {fleetSession} from './fleet-session.mjs';
import {describeFleet} from '../game/spacetraders/fleet.mjs';

const session = fleetSession();
const map = document.querySelector('#map');
const leave = document.querySelector('#leave');
const status = document.querySelector('#status');
const reasons = {
  'Disconnected': 'Observations cleared. Choose a new sample when ready.',
  'Expired': 'Session expired. Start a fresh sample to continue.',
  'Reset': 'Universe reset. Old observations cleared. Start a new sample.',
  'Timed out': 'Read timed out. Start a new sample to retry.',
  'Observation unavailable': 'Incomplete or unfamiliar data. Sample cleared. Try again.',
  'Access denied': 'Sample access denied. Start a new session.',
  'Paused': 'Reads paused. Retry manually when the wait ends.'
};
let trail = [], lastPhase, deadline;

function el(tag, text, style = '') {
  const node = document.createElement(tag);
  node.className = style;
  node.textContent = text;
  return node;
}
function button(text, run, style = 'quiet') {
  const node = el('button', text, style);
  node.addEventListener('click', run);
  return node;
}
function update() {
  const {phase, model, wait, connected} = session.state();
  leave.hidden = !connected;
  status.textContent = phase === 'Inspect' ? model.agent.id + ' · Reset ' + model.status.reset :
    wait ? 'Wait ' + wait + 's to retry' : phase === 'Welcome' ? 'Connect My Fleet · Simulation' : phase;
  if (phase !== lastPhase || (phase === 'Inspect' && Date.now() >= deadline)) render();
}

function render() {
  const {phase, model, connected} = session.state();
  lastPhase = phase;
  map.replaceChildren();
  if (!connected) {
    trail = [];
    const root = el('section', '', 'focus-node');
    root.append(el('h1', 'Who can deliver the ore?'),
      el('p', reasons[phase] ?? 'Follow a contract to its cargo, or start with a ship and find a job that fits.'),
      el('p', 'Open a fictional shift. All reads happen on this device.', 'muted'));
    const profiles = el('div', '', 'connections');
    for (const [id, label] of [['DAWN', 'DAWN · Four ships, three contracts'], ['DUSK', 'DUSK · Empty fleet']])
      profiles.append(button(label + ' →', () => run(session.connect(id)), 'edge'));
    map.append(root, profiles);
  } else if (phase !== 'Inspect') {
    map.append(el('h1', phase === 'Stale' ? 'Stale observations cleared' : 'Checking this shift…'),
      el('p', 'Reset and fleet observations must agree before inspection.'));
    if (phase === 'Stale') map.append(button('Refresh fleet', () => run(session.refresh()), 'primary'));
  } else {
    const now = Date.now();
    deadline = Math.min(...model.contracts.map(j => j.deadline).filter(d => d > now));
    const selection = trail.at(-1) ?? {};
    const view = describeFleet(model, selection, now);
    const nav = el('nav', '');
    nav.setAttribute('aria-label', 'Investigation trail');
    if (trail.length) nav.append(button('← Back', () => { trail.pop(); render(); }),
      button('Fleet', () => { trail = []; render(); }));
    const root = el('section', '', 'focus-node');
    root.append(el('p', selection.shipId ? 'Ship · Opportunities' :
      selection.lineId ? 'Requirement · Compare ships' : selection.contractId ? 'Contract · Select cargo' :
      'Agent · Choose a contract or ship', 'label'), el('h1', view.title));
    for (const fact of view.facts) root.append(el('p', fact));
    const sources = view.sources.map(s => s.kind + (s.page ? ' p' + s.page : '') +
      ' · ' + new Date(s.at).toISOString().slice(11, 19));
    root.append(el('small', 'Observed ' + sources.join(' / ') + ' UTC'));
    const branches = el('div', '', 'connections');
    for (const {label, target, hint, state} of view.edges) {
      const edge = button('', () => {
        trail = [...trail.slice(-19), target];
        render();
      }, 'edge');
      const title = el('strong', label + ' →');
      if (state) {
        edge.dataset.state = state;
        title.prepend(el('span', state + ' · ', state === 'Blocked' ? 'warn' : ''));
      }
      edge.append(title, el('small', hint));
      branches.append(edge);
    }
    const article = el('article', '');
    article.append(root, branches);
    const actions = el('div', '', 'row');
    actions.append(button('Refresh ' + view.refresh.kind, () => run(session.refresh(view.refresh))),
      button('Refresh fleet', () => run(session.refresh())));
    map.append(nav, article, actions, el('p', 'Ready means the ship appears equipped to hand over this load here. No delivery is confirmed.', 'muted'));
  }
  const heading = map.querySelector('h1');
  heading.tabIndex = -1;
  heading.focus({preventScroll: true});
  window.scrollTo(0, 0);
}

async function run(operation) {
  update();
  await operation;
  update();
}
leave.addEventListener('click', () => { session.disconnect(); update(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) session.suspend();
  else if (session.state().phase === 'Stale') return run(session.refresh());
  update();
});
window.addEventListener('pagehide', () => { session.disconnect(); update(); });
setInterval(update, 250);
update();
