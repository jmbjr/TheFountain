import {act, describe, start} from '../game/spacetraders/mission.mjs';

const screen = document.querySelector('#screen');
const element = (tag, text, style = '') => {
  const node = document.createElement(tag);
  node.className = style;
  if (text != null) node.textContent = text;
  return node;
};
function button(text, click, style = '') {
  const node = element('button', text, style);
  node.addEventListener('click', click);
  return node;
}

function play(initial) {
  let state = initial, expanded = false, selected = null;
  const log = element('details');
  const reset = () => {
    document.querySelector('#launch').hidden = true;
    state = initial;
    expanded = false;
    selected = null;
    log.open = false;
    render('objective');
  };

  function render(focus) {
    const view = describe(state);
    const root = button(null, () => {
      expanded = !expanded;
      render('objective');
    }, 'root');
    root.id = 'objective';
    root.setAttribute('aria-expanded', String(expanded));
    root.append(element('span', expanded ? 'Objective · Hide ships −' : 'Objective · Choose a ship +', 'label'),
      element('strong', view.objective), element('small', view.supply));

    const bar = element('div', null, 'row');
    bar.append(element('strong', `${view.remaining} ore left · ${view.credits} credits`),
      button('Reset', reset, 'quiet'));
    screen.replaceChildren(bar, root);
    if (expanded) {
      const fleet = element('div', null, 'branches');
      for (const ship of view.ships) {
        const active = selected === ship.id;
        const choice = button(null, () => {
          selected = ship.id;
          render('decision');
        }, 'ship');
        choice.setAttribute('aria-pressed', String(active));
        choice.append(element('strong', ship.name),
          element('small', `${ship.free ?? '?'} free slots`),
          element('small', `Fuel ${ship.fuel ?? '?'}/${ship.tank ?? '?'}`),
          element('span', active ? 'Selected' : 'Inspect →'));
        fleet.append(choice);
      }
      screen.append(fleet);
    }

    const ship = view.ships.find(s => s.id === selected);
    const panel = element('section', null, 'panel');
    panel.id = 'decision';
    panel.tabIndex = -1;
    panel.setAttribute('aria-label', 'Mission update');
    if (view.complete) {
      panel.append(element('h2', 'Delivery complete!'), element('p', view.history.at(-1)),
        button('Try again', reset, 'primary'));
    } else if (expanded && ship) {
      const {action} = ship;
      panel.append(element('h2', `${ship.name} · ${ship.ore} ore aboard`),
        element('p', ship.location, 'muted'),
        element('p', action.status + ' · ' + action.reason, action.kind ? '' : 'warn'));
      if (ship.flight) panel.append(element('p', ship.flight, 'muted'));
      if (action.kind) {
        const snapshot = state;
        panel.append(button(action.label, () => {
          if (snapshot !== state || selected !== ship.id) return;
          const result = act(state, {ship: ship.id, kind: action.kind});
          if (!result.ok) return;
          state = result.state;
          render('decision');
        }, 'primary'));
      }
      if (view.history.length) panel.append(element('p', view.history.at(-1), 'result'));
    } else {
      panel.append(element('p', expanded ? 'Select a ship to check the load and fuel.' : 'Open the objective to compare ships.'));
    }
    screen.append(panel);
    if (view.history.length) {
      const list = element('ol');
      for (const line of view.history) list.append(element('li', line));
      log.replaceChildren(element('summary', `Flight log (${view.history.length})`), list);
      screen.append(log);
    }
    document.getElementById(focus).focus();
  }

  const intro = element('section', null, 'panel');
  intro.append(element('p', 'First Delivery · Offline practice', 'label'),
    element('h2', describe(initial).objective),
    element('p', 'Two ships. One trip. Choose a hold that fits the ore, then check your fuel.'),
    button('Play demo', reset, 'primary'));
  screen.replaceChildren(intro);
  document.querySelector('#practice').addEventListener('click', reset);
}

async function load(path) {
  const response = await fetch('../game/spacetraders/' + path, {credentials: 'omit', redirect: 'error'});
  if (!response.ok) throw new Error('Missing sample');
  return response.json();
}

try {
  play(start(...await Promise.all([
    load('scenarios/first-delivery/scenario.json'),
    load('dodge/first-delivery.json'),
    load('sidecars/observations.json')
  ])));
} catch {
  screen.textContent = 'Practice data unavailable. Refresh to retry.';
}
