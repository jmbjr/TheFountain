import {publicClient} from './public.mjs';
import {systemReference} from '../game/spacetraders/universe.mjs';
import {systemMap} from '../game/spacetraders/system-map.mjs';

const client = publicClient();
const field = document.querySelector('#symbol');
const note = document.querySelector('#map-status');
const host = document.querySelector('#map');
let active, symbol, reset, view, generation = 0;
function pause() {
  generation++;
  if (active) view = active.snapshot();
  active?.close();
  active = null;
  client.cancel();
}
function forget() {
  pause();
  symbol = reset = view = undefined;
  field.value = '';
}
async function open() {
  pause();
  if (document.hidden || !symbol) return;
  const current = generation;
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
    active = systemMap(host, {client, status, symbol, view, refresh:open,
      valid:() => {
        if (Date.now() < status.next) return true;
        forget();
        note.textContent = 'Reset boundary reached · choose a current location.';
        return false;
      }});
  } catch {
    if (current === generation) note.textContent = client.wait()
      ? 'Reads paused · retry in '+client.wait()+'s.' : 'Public data unavailable · retry Locate on map.';
  }
}
document.querySelector('form').onsubmit = e => {
  e.preventDefault();
  const next = field.value.trim().toUpperCase();
  if (!systemReference(next)) {
    note.textContent = 'Enter a system (sector-system) or waypoint (sector-system-site).';
    return;
  }
  if (next !== symbol) { pause(); view = reset = undefined; }
  symbol = next;
  open();
};
// The parser can expose the form while its module graph is still loading.
document.querySelector('button[type="submit"]').disabled = false;
document.addEventListener('visibilitychange', () => document.hidden ? pause() : open());
window.addEventListener('pagehide', pause);
window.addEventListener('pageshow', e => { if (e.persisted) open(); });
const initial = new URLSearchParams(location.search).get('place');
if (initial && systemReference(initial)) { field.value = symbol = initial; open(); }
