import {systemReference, maxPage, marketplace} from './universe.mjs';
import {distance, groups, joinPage, roles, markers} from './atlas.mjs';

const readable = s => s.replaceAll('_', ' ').toLowerCase();
const time = at => new Date(at).toISOString().slice(11, 19) + ' UTC';
const age = at => Math.max(0, Math.floor((Date.now() - at) / 1000));
const fresh = 120_000;
function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function button(name, act) {
  const n = el('button', name);
  n.type = 'button';
  n.onclick = act;
  return n;
}
function svg(tag, attrs) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) n.setAttribute(key, value);
  return n;
}

// One mount owns one foreground investigation. Its host owns reset/session validity.
export function systemMap(host, {client, status, symbol, context = {}, valid, refresh, wider, backToGalaxy, returnShip, view = {}}) {
  const system = systemReference(symbol);
  const good = context.good ?? 'IRON_ORE';
  if (view.system !== system || view.reset !== status.reset) view = {};
  const details = new Map(view.details), markets = new Map(view.markets);
  const refreshedDetails = new Map();
  let wantedPages = view.pages ?? 1;
  let chart = view.chart, page = 0, pages, busy = false, closed = false, message = '', drag;
  let factionEvidence = view.factionEvidence?.faction === context.faction ? view.factionEvidence : null;
  let factionHQ = context.factionHQ ?? factionEvidence?.headquarters;
  let selected = view.selected ?? (symbol !== system ? symbol : null);
  let zoom = view.zoom ?? 1, cx = view.cx, cy = view.cy, local = view.local ?? false;
  let history = [...(view.history ?? [])];
  let plotted = [], pendingTap;
  let nextCheck = Math.min(status.at, context.fleetAt ?? status.at) + fresh;
  const root = el('section', null, 'system-map');
  const title = el('h2', system);
  const location = el('p', '', 'map-meta'), privateFacts = el('p');
  const plot = svg('svg', {viewBox:'0 0 320 250', class:'map-plot', tabindex:0,
    role:'group', 'aria-label':'System chart. Arrow keys pan. Select a marked position to inspect.'});
  const tools = el('div', null, 'map-tools'), detail = el('div'), leads = el('div');
  const notice = el('p', '', 'map-meta'), stamp = el('p', '', 'map-meta');
  notice.setAttribute('role', 'status');
  const controls = el('div', null, 'map-tools');
  const legend = el('p',context.ships ? '▲ Selected ship · △ Fleet · ◆ Delivery · H Home · F Faction · + Possible source' : '× Co-located waypoints · + Possible source','map-meta');
  root.append(title, location, privateFacts, plot, legend, tools, detail, leads, notice, controls, stamp);
  host.replaceChildren(root);
  const alive = () => !closed && !document.hidden && valid();
  // In-memory only. Hosts clear this checkpoint on reset, disconnect or a new investigation.
  const snapshot = () => ({system, reset:status.reset, selected, zoom, cx, cy, local, chart,
    history:[...history], factionEvidence, pages:wantedPages, details:new Map(details), markets:new Map(markets)});
  const source = w => details.get(w.symbol) ?? w;
  const symbols = w => markers(w.symbol, {...context, factionHQ});
  const metric = w => distance(context.ship, chart.waypoints, w);
  const separation = w => {
    const d = metric(w);
    return d == null ? 'Distance from ship unknown' : d.toLocaleString('en-US', {maximumFractionDigits:1}) + ' units from ship';
  };
  function bounds() {
    const pts = chart?.waypoints ?? [];
    const xs = pts.map(w => w.x), ys = pts.map(w => w.y);
    const minX = Math.min(0,...xs), maxX = Math.max(0,...xs), minY = Math.min(0,...ys), maxY = Math.max(0,...ys);
    return {x:(minX + maxX)/2, y:(minY + maxY)/2, scale:Math.min(275/Math.max(1,maxX-minX), 205/Math.max(1,maxY-minY)) * zoom};
  }
  function center(w, level = 1) {
    zoom = level;
    cx = w?.x ?? bounds().x;
    cy = w?.y ?? bounds().y;
  }
  function pick(w, group = true) {
    if (selected !== w.symbol || local !== group) {
      history.push({selected, local, zoom, cx, cy});
      if (history.length > 20) history.shift();
    }
    selected = w.symbol;
    local = group;
    center(w, Math.max(2, zoom));
    draw();
    detail.scrollIntoView({block:'nearest'});
  }
  function pan(dx, dy) {
    cx += dx / bounds().scale;
    cy += dy / bounds().scale;
    paint();
  }
  plot.onkeydown = e => {
    const move = {ArrowLeft:[-40,0], ArrowRight:[40,0], ArrowUp:[0,40], ArrowDown:[0,-40]}[e.key];
    if (move && chart) { e.preventDefault(); pan(...move); }
  };
  function nearestWaypoint(clientX, clientY) {
    const transform = plot.getScreenCTM();
    if (!transform) return;
    let closest, radius = 22; // CSS pixels; empty space outside the hit radius stays empty.
    for (const {x, y, waypoint} of plotted) {
      const screen = new DOMPoint(x, y).matrixTransform(transform);
      const gap = Math.hypot(clientX-screen.x, clientY-screen.y);
      if (gap < radius) { closest = waypoint; radius = gap; }
    }
    return closest;
  }
  plot.onpointerdown = e => {
    if (!chart || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    // Resolve against the geometry the player touched, before native focus or scrolling.
    pendingTap = null;
    drag = {x:e.clientX, y:e.clientY, id:e.pointerId, moved:false,
      target:nearestWaypoint(e.clientX, e.clientY)};
    e.preventDefault();
    plot.focus({preventScroll:true});
    plot.setPointerCapture(e.pointerId);
  };
  plot.onpointermove = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 5) return;
    const unit = 320 / plot.getBoundingClientRect().width;
    pan(-dx*unit, dy*unit);
    Object.assign(drag, {x:e.clientX,y:e.clientY,moved:true});
  };
  plot.onpointerup = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const {x, y, target, moved} = drag;
    drag = null;
    pendingTap = !moved && Math.hypot(e.clientX-x, e.clientY-y) < 5 ? target : null;
  };
  plot.onclick = () => {
    // A touch also generates a click. Change layout/scroll only once the browser
    // has targeted that click; otherwise it can activate a newly revealed control.
    const target = pendingTap;
    pendingTap = null;
    if (target) pick(target);
  };
  plot.onpointercancel = e => {
    if (drag?.id === e.pointerId) drag = null;
    pendingTap = null;
  };
  function paint() {
    plotted = [];
    plot.replaceChildren();
    if (!chart) return;
    const b = bounds();
    cx ??= b.x; cy ??= b.y;
    const px = x => 160 + (x-cx)*b.scale, py = y => 125 - (y-cy)*b.scale;
    const line = (x1,y1,x2,y2) => svg('line',{x1,y1,x2,y2,stroke:'#364b5e'});
    // SVG hit testing needs a painted surface even between non-interactive marks.
    plot.append(svg('rect',{width:320,height:250,fill:'transparent','pointer-events':'all'}),
      line(px(0),0,px(0),250),line(0,py(0),320,py(0)));
    const label = (x,y,text) => { const n = svg('text',{x,y}); n.textContent=text; return n; };
    for (const g of groups(chart.waypoints)) {
      const x = px(g.x), y = py(g.y);
      if (x < 0 || y < 0 || x > 320 || y > 250) continue;
      const w = g.members.find(w => w.symbol === selected) ?? g.members[0];
      plotted.push({x, y, waypoint:w});
      const chosen = w.symbol === selected;
      const tags = g.members.flatMap(symbols);
      const mark = [tags.some(t => t.startsWith('Selected ship')) ? '▲' : tags.some(t => t.startsWith('Ship ')) ? '△' : '',
        tags.includes('Delivery target') ? '◆' : '',tags.includes('Personal HQ') ? 'H' : '',
        tags.includes('Faction HQ') ? 'F' : '',
        g.members.some(p => roles(source(p),markets.get(p.symbol),good).some(r=>r.startsWith('Possible source'))) ? '+' : ''].join('');
      const name = g.members.map(p => [p.symbol,...symbols(p)].join(' ')).join(', ');
      const node = svg('g', {role:'button',tabindex:0,'aria-label':name,'data-symbol':w.symbol});
      node.append(svg('circle',{cx:x,cy:y,r:chosen ? 7 : 4,fill:chosen ? '#ffd195' : '#83dfdc',stroke:'#0e1d27'}),
        label(x+8,y-6,mark + (g.members.length > 1 ? ' ×'+g.members.length : '') + (chosen ? ' '+w.symbol.split('-').at(-1) : '')));
      node.onkeydown = e => {
        if (['Enter',' '].includes(e.key)) { e.preventDefault(); pick(w); detail.querySelector('button')?.focus(); }
      };
      // Let the plot consume a pending pointer selection when the click bubbles.
      node.onclick = e => { if (!pendingTap && e.detail === 0) pick(w); };
      plot.append(node);
    }
    plot.append(label(8,238,'Local X/Y · ' + zoom.toFixed(1) + '×'));
  }
  function updateStamp() {
    const stamps = [status.at, chart?.at, ...[...details.values(), ...markets.values()].map(p => p.at),
      context.fleetAt, factionEvidence?.at].filter(Number.isFinite);
    const oldest = Math.min(...stamps);
    for (const note of root.querySelectorAll('[data-observed-at]')) {
      const at = Number(note.dataset.observedAt);
      const text = ' · ' + (Date.now()-at >= fresh ? 'Stale · observed ' : 'Observed ') + time(at);
      if (note.textContent !== text) note.textContent = text;
    }
    const wait = client.wait();
    if (wait) notice.textContent = 'Reads paused · retry in ' + wait + 's.';
    else if (notice.textContent.startsWith('Reads paused')) notice.textContent = 'Pause ended · refresh or retry the read.';
    for (const b of root.querySelectorAll('button[data-read]')) b.disabled = busy || wait > 0;
    stamp.textContent = 'Oldest visible evidence ' + time(oldest) + ' · ' + age(oldest) + 's ago' +
      (Date.now()-oldest >= fresh ? ' · refresh due' : '') +
      (chart ? ' · System observed ' + time(chart.at) : '') +
      (context.fleetAt ? ' · Fleet observed ' + time(context.fleetAt) : '');
  }
  function receipt(at) {
    const note = el('span', '', 'map-meta');
    note.dataset.observedAt = String(at);
    return note;
  }
  function draw() {
    if (!alive()) return;
    const focused = document.activeElement;
    const restore = root.contains(focused) && focused.tagName === 'BUTTON' ? focused.textContent : null;
    const pts = chart?.waypoints ?? [], w = pts.find(p => p.symbol === selected);
    const c = context.ship;
    location.textContent = 'Galaxy (' + (chart?.x ?? '?') + ', ' + (chart?.y ?? '?') + ') · ' +
      (status.systems?.toLocaleString() ?? 'Unknown') + ' systems / ' + (status.waypoints?.toLocaleString() ?? 'unknown') + ' waypoints universe-wide · ' +
      (chart ? pts.length + ' mapped here · ' + details.size + ' detailed' : 'System positions pending');
    privateFacts.textContent = [c && (c.id + ' · ' + (c.route ? 'In transit '+c.route.from+' → '+c.route.to+' · current position unknown' : readable(c.status)+' at '+c.place)),
      context.home && 'Personal HQ '+context.home, context.faction && 'Faction HQ '+(factionHQ ?? 'unknown'),
      context.targets?.length && 'Delivery '+context.targets.join(', ')].filter(Boolean).join(' · ');
    privateFacts.hidden = !privateFacts.textContent;
    paint();
    tools.replaceChildren();
    if (wider) tools.append(button(backToGalaxy ? 'Back to galaxy' : 'Zoom out to galaxy', wider));
    if (returnShip) tools.append(button('Return to ship', returnShip));
    if (chart) tools.append(button('− Zoom', () => {
      if (zoom <= 1 && wider) { wider(); return; }
      zoom = Math.max(.5, zoom / 1.6);
      if (zoom < 2) local = false;
      draw();
    }), button('+ Zoom', () => {
      zoom = Math.min(16, zoom * 1.6);
      if (w && zoom >= 2 && !local) { center(w, zoom); local = true; }
      draw();
    }),
      button('Recenter', () => { center(w, zoom); paint(); }),
      button('Whole system', () => { local=false; center(null); draw(); }));
    if (history.length) tools.append(button('Back one place', () => {
      ({selected, local, zoom, cx, cy} = history.pop());
      draw();
    }));
    for (const id of new Set([c?.route ? null : c?.place,...context.targets ?? []])) {
      const place = pts.find(p => p.symbol === id);
      if (place) tools.append(button((id === c?.place ? 'Locate ship · ' : 'Delivery · ') + id, () => pick(place)));
    }
    detail.replaceChildren();
    if (w) {
      const section = el('section', null, 'map-detail'), site = source(w);
      section.append(el('h3',w.symbol), el('p',[readable(w.type),'('+w.x+', '+w.y+')',...symbols(w)].join(' · ')));
      if (context.ship) section.append(el('p',separation(w)));
      const neighbors = pts.filter(p => p.x === w.x && p.y === w.y);
      if (local) {
        section.append(el('p','At these coordinates · '+neighbors.length+' waypoint'+(neighbors.length===1?'':'s')));
        const members = el('div',null,'map-members');
        for (const body of neighbors) {
          const b = button(body.symbol, () => pick(body));
          b.setAttribute('aria-pressed',String(body.symbol===selected));
          members.append(b);
        }
        section.append(members);
      } else section.append(button('Inspect local group', () => pick(w)));
      const parent = site.orbits ?? w.orbits, orbitals = site.orbitals ?? w.orbitals;
      section.append(el('p','Orbits '+(parent ?? 'unknown')+' · Orbitals '+(orbitals?.join(', ') || (orbitals ? 'none reported' : 'unknown')),'map-meta'),
        el('p',site.traits ? (site.traits.map(readable).join(' · ') || 'No listed traits') : 'Traits unknown · waypoint details incomplete'));
      if (details.has(w.symbol)) section.lastElementChild.append(receipt(site.at));
      const market = markets.get(w.symbol);
      if (marketplace(site) || market) section.append(button(market ? 'Recheck market' : 'Inspect market', () => run(() => readMarket(w))));
      if (market) {
        const listingNote = el('p',listing(w, market));
        listingNote.append(receipt(market.at));
        section.append(listingNote);
      }
      detail.append(section);
    } else if (selected && chart) detail.append(el('p',selected+' is absent from this system observation.'));
    leads.replaceChildren();
    if (chart) {
      const candidates = pts.map(source).filter(p => marketplace(p) || markets.has(p.symbol) || roles(p,null,good).length);
      candidates.sort((a,b) => (metric(a) ?? 0)-(metric(b) ?? 0) || a.symbol.localeCompare(b.symbol));
      leads.append(el('h3','Where to find '+readable(good)+'?'));
      const picks = el('div',null,'map-picks');
      for (const p of candidates) {
        const market = markets.get(p.symbol);
        const choice = button(p.symbol+' · '+listing(p,market)+(c?' · '+separation(p):''), () => pick(p));
        if (market) choice.append(receipt(market.at));
        picks.append(choice);
      }
      leads.append(picks,el('p','Listings and traits are leads. Stock, price, yield, fuel, reachability and travel time are unknown.','map-meta'));
      if (!candidates.length) leads.append(el('p','No leads in the loaded details.'));
      const unchecked = candidates.filter(p => marketplace(p) && !markets.has(p.symbol)).slice(0,3);
      if (unchecked.length) leads.append(button('Check '+unchecked.length+' nearby market'+(unchecked.length===1?'':'s'), () => run(async () => {
        for (const p of unchecked) await readMarket(p);
      })));
      // Native selector gives every plotted point a keyboard/touch alternative, including dense groups.
      const label=el('label','Inspect waypoint '), select=el('select');
      select.append(new Option('Choose waypoint',''));
      for (const p of pts) select.append(new Option(p.symbol+' · '+readable(p.type),p.symbol));
      select.value=w?.symbol ?? '';
      select.onchange=() => { const p=pts.find(p=>p.symbol===select.value); if(p) pick(p); };
      label.append(select); leads.append(label);
    }
    notice.textContent = message;
    controls.replaceChildren();
    if (chart && (pages == null || page < Math.min(pages,maxPage))) controls.append(button('Load more waypoint details', () => run(readPage)));
    if (pages > maxPage && page===maxPage) controls.append(el('p','Page limit reached · partial details'));
    controls.append(button('Refresh now',refresh));
    for (const b of root.querySelectorAll('button')) if (/^(Inspect market|Recheck market|Check \d|Load more|Refresh now)/.test(b.textContent)) b.dataset.read='';
    updateStamp();
    if (restore && !focused.isConnected) [...root.querySelectorAll('button')].find(b=>b.textContent===restore)?.focus({preventScroll:true});
  }
  function listing(w, market) {
    const r = roles(source(w),market,good);
    if (r.length) return r.join(' · ');
    if (!market) return 'Market listing unknown';
    return [market.imports,market.exports,market.exchange].every(Array.isArray)
      ? 'No '+readable(good)+' listed' : 'Incomplete market listing';
  }
  async function read(q) {
    if (!alive()) throw new Error('Paused');
    const result = await client.read(q,status.reset);
    if (!alive()) throw new Error('Paused');
    return result;
  }
  async function readMarket(w) {
    const result = await read({kind:'market',system,waypoint:w.symbol});
    markets.set(w.symbol,result);
  }
  async function readPage() {
    const result = await read({kind:'waypoints',system,page:page+1});
    // Validate duplicates across this pass independently of retained observations.
    joinPage(chart,refreshedDetails,result);
    for (const row of result.rows) {
      details.set(row.symbol, refreshedDetails.get(row.symbol));
      if (row.traits && !marketplace(row)) markets.delete(row.symbol);
    }
    pages = result.pages;
    page = result.page;
    wantedPages = Math.max(page, Math.min(wantedPages, pages));
  }
  async function run(fn) {
    if (busy || !alive()) return;
    busy=true; message='Reading public observations…'; draw();
    try { await fn(); message=''; }
    catch { message=client.wait() ? 'Reads paused · retry in '+client.wait()+'s.' : 'Read incomplete · last successful observations shown. Retry when available.'; }
    finally { busy=false; draw(); }
  }
  const timer=setInterval(() => {
    if (!alive()) return;
    updateStamp();
    if (!busy && Date.now() >= nextCheck && !client.wait()) {
      nextCheck=Date.now()+fresh;
      refresh();
    }
  },1000);
  void run(async () => {
    chart = await read({kind:'system',system});
    const positions = new Map(chart.waypoints.map(w => [w.symbol,w]));
    for (const [id, prior] of details) {
      const current = positions.get(id);
      if (!current || ['x','y','type'].some(key => prior[key] !== current[key])) {
        details.delete(id);
        markets.delete(id);
      }
    }
    history = history.filter(entry => !entry.selected || positions.has(entry.selected));
    draw();
    await readPage();
    while (page < Math.min(wantedPages, pages, maxPage)) await readPage();
    // Recheck the selected listing and rotate through the oldest other observations.
    const oldest = [...markets.values()].sort((a,b) => a.at-b.at).map(m => m.symbol);
    const priorities = new Set([selected, ...oldest]);
    const recheck = [...priorities].filter(id => markets.has(id)).slice(0,3);
    for (const id of recheck) await readMarket(positions.get(id));
    if (context.faction && !context.factionHQ) {
      const factions=await read({kind:'factions',page:1});
      const faction = factions.rows.find(f => f.symbol === context.faction);
      if (faction) {
        factionHQ = faction.headquarters;
        factionEvidence = {faction:context.faction, headquarters:factionHQ, at:factions.at};
      }
    }
  });
  return {snapshot, compare(ship) {
    context.ship = ship;
    const w = chart?.waypoints.find(w => !ship.route && w.symbol === ship.place);
    if (w) pick(w); else draw();
  }, close() {closed=true; clearInterval(timer); client.cancel(); host.replaceChildren();}};
}
