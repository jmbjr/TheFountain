import {clearFeedback} from '../feedback.mjs';
import {personalSession} from './session.mjs';
import {describeFleet} from '../fleet.mjs';

import {publicClient} from '../../../spacetraders/public.mjs';
import {systemReference} from '../universe.mjs';
import {explorationMap} from '../exploration-map.mjs';

import {galaxyView} from '../galaxy-view.mjs';
import {indexPicker} from '../index-picker.mjs';
import {resetIndex} from '../reset-index.mjs';

const origin = 'https://thefountain-fleet.pages.dev';

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function button(text, action) {
  const node = element('button', text);
  node.type = 'button';
  node.onclick = action;
  return node;
}

async function start() {
  const main = document.getElementById('fleet');
  if (!main || location.href !== origin + '/' || !isSecureContext || top !== self || opener ||
      !navigator.locks || !navigator.serviceWorker || (await navigator.serviceWorker.getRegistrations()).length ||
      navigator.serviceWorker.controller) return;
  await navigator.locks.request('personal-fleet', {ifAvailable: true}, async lock => {
    if (!lock) {
      main.textContent = 'The fleet is open in another tab. Close that tab and reload here.';
      return;
    }
    const slot = 'fleet-next-read-ms';
    const budget = {
      get() {
        const value = localStorage.getItem(slot);
        if (value === null) return 0;
        const deadline = Number(value);
        if (!Number.isSafeInteger(deadline) || deadline < 0) throw new Error('Budget unavailable');
        return deadline;
      },
      set(value) { localStorage.setItem(slot, String(Math.ceil(value))); }
    };
    budget.get();
    function send(url, options) {
      if (location.href !== origin + '/' || document.hidden || navigator.serviceWorker.controller)
        throw new Error('Fleet unavailable');
      return fetch(url, options);
    }
    const session = personalSession({send, budget});
    const publicReads = publicClient((url, options) => {
      const state=session.state();
      if (!state.model && !(publicWide && state.phase!=='Reading fleet' && !document.hidden && Date.now()<galaxyStatus.next))
        throw new Error('Map unavailable');
      return send(url, options);
    }, Date.now, undefined, budget);
    const picker = indexPicker(main);
    let mapRoute, atlas, mapView, mapSystem, galaxyStatus, preview, publicWide;
    let manualValidation=false, previewEpoch=0;
    function unmount() {
      previewEpoch++;
      if (preview) {
        publicWide=preview.snapshot(); preview.close(); preview=null;
        if (mapView) mapView={...mapView,wide:publicWide};
      }
      if (atlas) mapView = atlas.snapshot();
      atlas?.close();
      atlas = null;
    }
    function leaveMap() {
      unmount();
      picker.discard();
      mapRoute = mapView = mapSystem = galaxyStatus = publicWide = null; manualValidation=false;
    }
    function openMap(route) {
      leaveMap();
      mapRoute = route;
      render();
    }
    const note = element('p', '');
    note.setAttribute('role', 'status');
    const panel = element('section', '');
    const leave = button('Disconnect', () => { session.disconnect(); render(); });
    main.replaceChildren(element('h1', 'My fleet'), note, leave, panel);
    let trail = [], last, field, updateTimedView;
    let nextDeadline = Infinity;
    const clearField = () => { if (field) field.value = ''; field = null; };
    async function run(operation) { render(); await operation; render(); }
    function viewingRefreshAllowed() {
      const current=atlas?.snapshot() ?? mapView;
      if (current?.mode!=='galaxy') return true;
      return preview?.snapshot().prefs.viewing ?? current.wide.prefs.viewing;
    }
    function renewMap() {
      if (publicReads.wait() || document.hidden) return;
      unmount(); cacheGalaxy();
      void run(session.refresh());
    }
    function cacheGalaxy() {
      if (mapView) publicWide=mapView.mode==='galaxy' ? mapView.wide : null;
    }
    function showPublicGalaxy() {
      const holder=element('div',''); panel.append(holder);
      const generation=previewEpoch;
      const valid=()=>generation===previewEpoch && Date.now()<galaxyStatus.next;
      async function refreshPublic() {
        try {
          const s=await publicReads.read({kind:'status'});
          if (!valid()) return;
          if (s.reset!==galaxyStatus.reset) { session.disconnect(); leaveMap(); render(); return; }
          galaxyStatus=s; render();
        } catch { if (valid()) note.textContent='Public refresh incomplete · cached galaxy shown.'; }
      }
      preview=galaxyView(holder,{client:publicReads,status:galaxyStatus,picker,context:{},charts:[],
        view:{...publicWide,recheck:false,attempted:true},valid,refresh:refreshPublic,onReset:()=>{session.disconnect(); leaveMap(); render();},
        deferPicker:session.state().phase==='Reading fleet',passive:session.state().phase==='Reading fleet'});
    }
    function drawMap(model) {
      galaxyStatus=model.status;
      const ship = model.ships.find(s => s.id === mapRoute.shipId);
      const job = model.contracts.find(j => j.id === mapRoute.contractId);
      const line = job?.lines.find(l => l.id === mapRoute.lineId);
      panel.append(button('Back to inspection', () => { leaveMap(); render(); }));
      if ((mapRoute.shipId && !ship) || (mapRoute.lineId && !line)) {
        picker.discard();
        panel.append(element('p','Selection absent from current fleet observations.'));
        return;
      }
      const anchor = mapRoute.destination ? line?.destination : ship?.place;
      if (!anchor) return;
      const system = systemReference(anchor);
      if (mapSystem !== system) { picker.discard(); mapView = null; }
      mapSystem = system;
      const ships = element('label','Compare from ship ');
      const select = element('select','');
      select.append(new Option('Choose ship',''));
      for (const s of model.ships) select.append(new Option(s.id,s.id));
      select.value = ship?.id ?? '';
      select.onchange = () => {
        const next = model.ships.find(s => s.id === select.value);
        if (!next) { select.value = mapRoute.shipId ?? ''; return; }
        if (systemReference(next.place) === system) {
          mapRoute = {...mapRoute,shipId:next.id};
          atlas.compare(next);
        } else openMap({...mapRoute,shipId:next.id,destination:false});
      };
      ships.append(select);
      panel.append(ships);
      const holder = element('div','');
      panel.append(holder);
      const targets = line ? [line.destination] : [...new Set(model.contracts.flatMap(j =>
        j.lines.filter(l => l.remaining).map(l=>l.destination)))];
      atlas = explorationMap(holder, {client:publicReads, picker, getIndex:()=>resetIndex, status:model.status, symbol:anchor,
        context:{ship, ships:model.ships, targets, home:model.agent.headquarters, faction:model.agent.faction,
          good:line?.good, fleetAt:model.oldest}, view:mapView ?? {}, refresh:renewMap, onReset:()=>{session.disconnect(); leaveMap(); render();},
        valid:() => session.state().model === model});
    }
    function render() {
      unmount();
      cacheGalaxy();
      clearField();
      const {phase, model, connected} = session.state();
      last = phase;
      updateTimedView = null;
      nextDeadline = Infinity;
      note.textContent = phase;
      panel.replaceChildren();
      leave.hidden = !connected;
      if (!connected) {
        clearFeedback();
        trail=[];
        const keepPublic=publicWide && ['Observation unavailable','Reads paused','Read timed out'].includes(phase) &&
          Date.now()<galaxyStatus.next;
        if (keepPublic) { mapView=mapRoute=mapSystem=null; } else leaveMap();
      }
      if (document.hidden) return;
      if (!model && publicWide && Date.now()<galaxyStatus.next) {
        showPublicGalaxy();
        if (connected && phase==='Refresh required') panel.append(button('Revalidate fleet',()=>{
          manualValidation=false; renewMap();
        }));
        if (!connected) panel.append(button('Return to connection',()=>{leaveMap(); render();}));
        return;
      }
      if (!connected) {
        const paused = Math.ceil((budget.get() - Date.now()) / 1000);
        if (phase === 'Reads paused' && paused > 0) {
          panel.append(element('p', 'Wait ' + paused + ' seconds before reconnecting.'),
            button('Check wait', render));
          return;
        }
        panel.append(element('p', 'In the official SpaceTraders dashboard, select your agent and choose Generate Token. Use your agent token here. Keep your account token and password private.'),
          element('p', 'This client can only inspect. Anyone holding the agent token may control the fleet. Disconnect or reload to forget it.'));
        const dashboard = element('a', 'Open SpaceTraders dashboard');
        dashboard.href = 'https://my.spacetraders.io/';
        dashboard.target = '_blank';
        dashboard.rel = 'noopener noreferrer';
        const label = element('label', 'Agent token');
        field = element('input', '');
        field.type = 'password';
        field.autocomplete = 'off';
        field.autocapitalize = 'none';
        field.spellcheck = false;
        field.maxLength = 8192;
        label.append(field);
        panel.append(dashboard, label, button('Connect my agent', () => {
          let value = field.value;
          clearField();
          try { const pending = session.connect(value); value = ''; void run(pending); }
          catch { value = ''; session.disconnect(); render(); }
        }));
      } else if (model) {
        if (mapRoute) { drawMap(model); return; }
        const selection = trail.at(-1) ?? {};
        const now = Date.now();
        const view = describeFleet(model, selection, now);
        panel.append(element('h2', view.title));
        if (trail.length) panel.append(button('Back', () => { trail.pop(); render(); }));
        const facts = view.facts.map(text => element('p', text));
        panel.append(...facts);
        panel.append(element('p', 'Oldest observation · ' + new Date(model.oldest).toISOString()));
        const label = edge => [edge.label, edge.state, edge.hint].filter(Boolean).join(' · ');
        const edges = view.edges.map(edge => button(label(edge),
          () => { trail = [...trail.slice(-19), edge.target]; render(); }));
        if (selection.shipId) panel.append(button('Locate ship on map', () => openMap({...selection,destination:false})));
        if (selection.lineId) panel.append(button('Map delivery destination', () => openMap({...selection,destination:true})));
        panel.append(...edges);
        const upcoming = at => Math.min(...model.contracts.map(job => job.deadline).filter(due => due > at));
        nextDeadline = upcoming(now);
        updateTimedView = at => {
          // Passing a deadline changes descriptions only. Keep buttons, focus and trail intact.
          const current = describeFleet(model, selection, at);
          current.facts.forEach((text, i) => { if (facts[i].textContent !== text) facts[i].textContent = text; });
          current.edges.forEach((edge, i) => {
            const text = label(edge);
            if (edges[i].textContent !== text) edges[i].textContent = text;
          });
          nextDeadline = upcoming(at);
        };
        if (selection.shipId) panel.append(button('Refresh ship', () => run(session.refresh(selection.shipId))));
        panel.append(button('Refresh fleet', () => run(session.refresh())));
      } else if (phase === 'Refresh required') {
        if (mapRoute && publicReads.wait()) {
          panel.append(element('p','Map reads paused until ' +
            new Date(budget.get()).toISOString().slice(11,19) + ' UTC.'));
        } else panel.append(button('Refresh fleet', () => run(session.refresh())));
      }
    }
    function visibility() {
      if (document.hidden) session.suspend();
      render();
      if (!document.hidden && session.state().phase === 'Refresh required') {
        manualValidation=Boolean(publicWide && !publicWide.prefs.returning);
        if (manualValidation) return;
        if (mapRoute) renewMap();
        else void run(session.refresh());
      }
    }
    const stop = () => { clearField(); session.disconnect(); render(); };
    const closeOnNavigation = () => { stop(); location.reload(); };
    window.addEventListener('hashchange', closeOnNavigation, {once: true});
    window.addEventListener('popstate', closeOnNavigation, {once: true});
    navigator.serviceWorker.addEventListener('controllerchange', closeOnNavigation, {once: true});
    document.addEventListener('visibilitychange', visibility);
    const clock = setInterval(() => {
      const phase = session.state().phase;
      if (publicWide && Date.now()>=galaxyStatus.next) { leaveMap(); render(); }
      else if (mapRoute && phase === 'Refresh required' && !document.hidden && !publicReads.wait() &&
          !manualValidation && viewingRefreshAllowed()) renewMap();
      else if (phase !== last) render();
      else if (Date.now() >= nextDeadline) updateTimedView?.(Date.now());
    }, 250);
    render();
    await new Promise(resolve => window.addEventListener('pagehide', () => {
      // Clear before a mobile browser freezes the page in its back/forward cache.
      leaveMap();
      clearFeedback();
      clearInterval(clock);
      updateTimedView = null;
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('hashchange', closeOnNavigation);
      window.removeEventListener('popstate', closeOnNavigation);
      navigator.serviceWorker.removeEventListener('controllerchange', closeOnNavigation);
      clearField();
      session.disconnect();
      trail = [];
      panel.replaceChildren();
      main.textContent = 'Fleet disconnected. Reload to start a new session.';
      resolve();
    }, {once: true}));
  });
}
start().catch(() => { document.getElementById('fleet')?.replaceChildren('Fleet unavailable.'); });
