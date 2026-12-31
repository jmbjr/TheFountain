import {clearFeedback} from '../game/spacetraders/feedback.mjs';
import {publicClient} from './public.mjs';
import {systemReference} from '../game/spacetraders/universe.mjs';
import {explorationMap} from '../game/spacetraders/exploration-map.mjs';

import {indexPicker} from '../game/spacetraders/index-picker.mjs';

const client = publicClient();
const field = document.querySelector('#symbol');
const note = document.querySelector('#map-status');
const host = document.querySelector('#map');
const retry = document.querySelector('#retry-map');
const wide = document.querySelector('#wide');
const lookup = document.querySelector('#lookup');
const picker = indexPicker(host.parentElement);
let startWide = false;
let lastStatus, active, symbol, reset, view, generation = 0;
function pause() {
  generation++;
  if (active) view = active.snapshot();
  active?.close();
  active = null;
  client.cancel();
}
function forget() {
  pause();
  picker.discard();
  lastStatus = symbol = reset = view = undefined;
  startWide = false;
  field.value = '';
  wide.hidden = false;
  lookup.open = true;
  retry.hidden = true;
}
function mount(status,deferPicker=false) {
    active = explorationMap(host, {client, picker, deferPicker, status, symbol, startWide, view, refresh:open, onReset:()=>{forget(); note.textContent='Universe reset · choose a new location.';},
      getIndex:async()=> (await import('../game/spacetraders/reset-index.mjs')).resetIndex,
      valid:() => {
        if (Date.now() < status.next) return true;
        forget();
        note.textContent = 'Reset boundary reached · choose a current location.';
        return false;
      }});
}
async function open() {
  if (active?.snapshot().mode==='galaxy') generation++;
  else pause();
  if (document.hidden || (!symbol && !startWide)) return;
  const current = generation;
  retry.hidden = true;
  note.textContent = 'Checking current universe…';
  try {
    const status = await client.read({kind:'status'});
    if (current !== generation) return;
    if (reset && reset !== status.reset) {
      forget();
      note.textContent = 'Universe reset · choose a new location.';
      return;
    }
    reset = status.reset;
    note.textContent = '';
    pause();
    lastStatus=status;
    mount(status);
  } catch {
    if (current === generation) {
      note.textContent = client.wait() ? 'Reads paused · retry in '+client.wait()+'s.' : 'Current universe unavailable · retry the chart.';
      if (active?.snapshot().mode==='galaxy' && lastStatus && Date.now()<lastStatus.next) {
        pause(); view.wide.recheck=false; mount(lastStatus);
      }
      retry.hidden = false;
    }
  }
}
document.querySelector('form').onsubmit = e => {
  e.preventDefault();
  const next = field.value.trim().toUpperCase();
  if (!systemReference(next)) {
    note.textContent = 'Enter a system (sector-system) or waypoint (sector-system-site).';
    return;
  }
  if (startWide || next !== symbol) { pause(); picker.discard(); view = reset = undefined; }
  startWide = false;
  wide.hidden = false;
  symbol = next;
  open();
};
// The parser can expose the form while its module graph is still loading.
document.querySelector('button[type="submit"]').disabled = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pause(); return; }
  if (view?.mode==='galaxy' && lastStatus && Date.now()<lastStatus.next) {
    view.wide.recheck=false;
    mount(lastStatus,view.wide.prefs.returning);
    if (!view.wide.prefs.returning) return;
  }
  void open();
});
window.addEventListener('pagehide', ()=>{clearFeedback(); forget();});
window.addEventListener('pageshow', e => { if (e.persisted) open(); });
const initial = new URLSearchParams(location.search).get('place');
if (initial && systemReference(initial)) { field.value = symbol = initial; open(); }

function openGalaxy() {
  forget();
  startWide = true;
  lookup.open = false;
  wide.hidden = true;
  open();
}
retry.onclick = open;
wide.onclick = openGalaxy;
if (!initial && new URLSearchParams(location.search).get('scale') === 'galaxy') openGalaxy();
