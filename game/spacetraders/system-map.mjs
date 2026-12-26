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
export function systemMap(host, {client, status, symbol, context = {}, valid, refresh, view = {}}) {
  const system = systemReference(symbol);
  const good = context.good ?? 'IRON_ORE';
  const details = new Map(), markets = new Map();
  let chart, page = 0, pages, busy = false, closed = false, message = '', drag;
  let factionHQ = context.factionHQ;
  let selected = view.selected ?? (symbol !== system ? symbol : null);
  let zoom = view.zoom ?? 1, cx = view.cx, cy = view.cy, local = view.local ?? false;
  const history = [];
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
  const snapshot = () => ({selected, zoom, cx, cy, local, pages:page,
    markets:[...new Set([selected,...[...markets.keys()].reverse()])].filter(w => markets.has(w)).slice(0,3)});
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
  plot.onpointerdown = e => {
    if (!chart) return;
    drag = {x:e.clientX, y:e.clientY, target:e.target.closest('[data-symbol]')?.getAttribute('data-symbol'), moved:false};
    plot.setPointerCapture(e.pointerId);
  };
  plot.onpointermove = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 5) return;
    const unit = 320 / plot.getBoundingClientRect().width;
    pan(-dx*unit, dy*unit);
    Object.assign(drag, {x:e.clientX,y:e.clientY,moved:true});
  };
  plot.onpointerup = () => {
    const w = !drag?.moved && chart?.waypoints.find(w => w.symbol === drag?.target);
    drag = null;
    if (w) pick(w);
  };
  plot.onpointercancel = () => { drag = null; };
  function paint() {
    plot.replaceChildren();
    if (!chart) return;
    const b = bounds();
    cx ??= b.x; cy ??= b.y;
    const px = x => 160 + (x-cx)*b.scale, py = y => 125 - (y-cy)*b.scale;
    const line = (x1,y1,x2,y2) => svg('line',{x1,y1,x2,y2,stroke:'#364b5e'});
    plot.append(line(px(0),0,px(0),250),line(0,py(0),320,py(0)));
    const label = (x,y,text) => { const n = svg('text',{x,y}); n.textContent=text; return n; };
    for (const g of groups(chart.waypoints)) {
      const x = px(g.x), y = py(g.y);
      if (x < 0 || y < 0 || x > 320 || y > 250) continue;
      const w = g.members.find(w => w.symbol === selected) ?? g.members[0];
      const chosen = w.symbol === selected;
      const tags = g.members.flatMap(symbols);
      const mark = [tags.some(t => t.startsWith('Selected ship')) ? '▲' : tags.some(t => t.startsWith('Ship ')) ? '△' : '',
        tags.includes('Delivery target') ? '◆' : '',tags.includes('Personal HQ') ? 'H' : '',
        tags.includes('Faction HQ') ? 'F' : '',
        g.members.some(p => roles(source(p),markets.get(p.symbol),good).some(r=>r.startsWith('Possible source'))) ? '+' : ''].join('');
      const name = g.members.map(p => [p.symbol,...symbols(p)].join(' ')).join(', ');
      const node = svg('g', {role:'button',tabindex:0,'aria-label':name,'data-symbol':w.symbol});
      node.append(svg('circle',{cx:x,cy:y,r:14,fill:'transparent'}),
        svg('circle',{cx:x,cy:y,r:chosen ? 7 : 4,fill:chosen ? '#ffd195' : '#83dfdc',stroke:'#0e1d27'}),
        label(x+8,y-6,mark + (g.members.length > 1 ? ' ×'+g.members.length : '') + (chosen ? ' '+w.symbol.split('-').at(-1) : '')));
      node.onkeydown = e => {
        if (['Enter',' '].includes(e.key)) { e.preventDefault(); pick(w); detail.querySelector('button')?.focus(); }
      };
      node.onclick = e => { if (e.detail === 0) pick(w); };
      plot.append(node);
    }
    plot.append(label(8,238,'Local X/Y · ' + zoom.toFixed(1) + '×'));
  }
  function updateStamp() {
    const stamps = [status.at, chart?.at, ...[...details.values(), ...markets.values()].map(p => p.at),
      context.fleetAt].filter(Number.isFinite);
    const oldest = Math.min(...stamps);
    const wait = client.wait();
    if (wait) notice.textContent = 'Reads paused · retry in ' + wait + 's.';
    else if (notice.textContent.startsWith('Reads paused')) notice.textContent = 'Pause ended · refresh or retry the read.';
    for (const b of root.querySelectorAll('button[data-read]')) b.disabled = busy || wait > 0;
    stamp.textContent = 'Oldest visible evidence ' + time(oldest) + ' · ' + age(oldest) + 's ago' +
      (Date.now()-oldest >= fresh ? ' · refresh due' : '') +
      (chart ? ' · System observed ' + time(chart.at) : '') +
      (context.fleetAt ? ' · Fleet observed ' + time(context.fleetAt) : '');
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
    if (chart) tools.append(button('− Zoom', () => {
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
      const market = markets.get(w.symbol);
      if (marketplace(site)) section.append(button(market ? 'Recheck market' : 'Inspect market', () => run(() => readMarket(w))));
      if (market) section.append(el('p',listing(w, market)+' · observed '+time(market.at)));
      detail.append(section);
    } else if (selected && chart) detail.append(el('p',selected+' is absent from this system observation.'));
    leads.replaceChildren();
    if (chart) {
      const candidates = pts.map(source).filter(p => marketplace(p) || roles(p,null,good).length);
      candidates.sort((a,b) => (metric(a) ?? 0)-(metric(b) ?? 0) || a.symbol.localeCompare(b.symbol));
      leads.append(el('h3','Where to find '+readable(good)+'?'));
      const picks = el('div',null,'map-picks');
      for (const p of candidates) {
        picks.append(button(p.symbol+' · '+listing(p,markets.get(p.symbol))+(c?' · '+separation(p):''), () => pick(p)));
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
    joinPage(chart,details,result);
    pages=result.pages; page=result.page;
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
    chart=await read({kind:'system',system});
    draw();
    await readPage();
    while (page < Math.min(view.pages ?? 1, pages, maxPage)) await readPage();
    for (const id of view.markets ?? []) {
      const w = details.get(id);
      if (w && marketplace(w)) await readMarket(w);
    }
    if (context.faction && !factionHQ) {
      const factions=await read({kind:'factions',page:1});
      factionHQ=factions.rows.find(f=>f.symbol===context.faction)?.headquarters;
    }
  });
  return {snapshot, compare(ship) {
    context.ship = ship;
    const w = chart?.waypoints.find(w => !ship.route && w.symbol === ship.place);
    if (w) pick(w); else draw();
  }, close() {closed=true; clearInterval(timer); client.cancel(); host.replaceChildren();}};
}
