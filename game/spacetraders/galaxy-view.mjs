import {register, galaxyFeedback, freezeGalaxy} from './feedback.mjs';
import {extent, parseIndex, separation} from './galaxy.mjs';
import {systemReference, marketplace, maxPage} from './universe.mjs';
import {saveGalaxy, loadGalaxy, validateGalaxyGeometry, retain, starSources, matchStar, colors, palette} from './galaxy-notebook.mjs';
import {layerControls} from './galaxy-layers.mjs';
import {roles} from './atlas.mjs';

const stamp = at => new Date(at).toISOString().replace('T',' ').slice(0,19)+' UTC';
const pretty = code => code.replaceAll('_',' ').toLowerCase();
const since = at => {
  const minutes=Math.max(0,Math.floor((Date.now()-at)/60000));
  return minutes<60 ? minutes+' min ago' : Math.floor(minutes/60)+' h ago';
};
const units = n => Math.round(n).toLocaleString('en-US');
const fresh = 120000;
const observed = at => (Date.now()-at >= fresh ? 'stale · ' : '')+stamp(at);
function node(tag, value, cls) {
  const n = document.createElement(tag);
  if (value != null) n.textContent = value;
  if (cls) n.className = cls;
  return n;
}
function action(label, fn, key, ref) {
  const n = node('button',label);
  n.type = 'button';
  n.onclick = fn;
  if (key) register(n,key,ref);
  return n;
}

export function galaxyView(host, {client,status,valid,refresh,context,view,place,charts,enter,back,ship,getIndex,picker,onReset,passive=false,deferPicker=false}) {
  let stars = view.stars ?? new Map(), indexAt = view.indexAt, page = view.page ?? 0;
  let total = status.systems ?? view.total, listAt = view.listAt;
  let records=new Map(view.records), times=new Map(view.times);
  const layers=[...(view.layers ?? [])], prefs={viewing:true,returning:true,...view.prefs};
  let byStar, matches, unknownMarks;
  function invalidate() { byStar=matches=null; }
  function keep(r) { retain(records,r); invalidate(); }
  const gates = new Map(view.gates), sites = new Map(view.sites), leads = new Map();
  const factions = new Map(view.factions);
  const shipId = systemReference(context.ship?.place), transit = context.ship?.route;
  const home = systemReference(context.home), targets = new Set(context.targets?.map(systemReference));
  const original = systemReference(place);
  let geometryConflict = Boolean(indexAt && total!=null && total!==stars.size);
  for (const [id, snapshot] of charts) {
    const chart = snapshot.chart;
    if (!chart || chart.reset !== status.reset) continue;
    keep(chart);
    for (const m of snapshot.markets.values()) keep(m);
    if (Number.isFinite(chart.x) && Number.isFinite(chart.y)) {
      const old=stars.get(id);
      if (indexAt && (!old || ['x','y','type'].some(k=>old[k]!==chart[k]))) geometryConflict=true;
      times.set(id,times.get(id) ?? chart.at); stars.set(id,chart);
    }
    sites.set(id,chart.waypoints.filter(w=>w.type === 'JUMP_GATE').map(w=>snapshot.details.get(w.symbol) ?? w));
    const f = snapshot.factionEvidence;
    if (f?.headquarters) factions.set(f.faction,{hq:systemReference(f.headquarters),at:f.at});
  }
  if (geometryConflict) {
    stars=new Map([...charts].map(([id,v])=>[id,v.chart]).filter(([,c])=>c && Number.isFinite(c.x) && Number.isFinite(c.y)));
    indexAt=listAt=undefined; page=0;
  }
  let selected = view.selected ?? original ?? shipId;
  let box = extent(stars);
  let camera = {...(view.camera ?? {x:box.x,y:box.y,zoom:1})};
  let trail = [...(view.trail ?? [])], filter = view.filter ?? '';
  let hqSystems = new Set([...factions.values()].map(f=>f.hq));
  let busy = false, closed = false, drag, pending, message = '';
  let indexSource = view.indexSource, loadId = 0, waiting = 0;
  let statusReceipt=view.statusReceipt?.at>status.at ? view.statusReceipt : status;
  const fingers = new Map();
  let pinch;
  let nextCheck = Date.now()+fresh;
  const alive = () => !closed && !document.hidden && valid();
  const root = node('section',null,'system-map galaxy');
  const title = node('h2','Galaxy');
  const anchor = node('p',null,'galaxy-anchor');
  const plot = node('canvas',null,'galaxy-plot');
  plot.tabIndex = 0;
  plot.setAttribute('role','group');
  plot.setAttribute('aria-label','Galaxy map. Arrows pan, plus and minus zoom, Enter inspects the nearest visible star. Nearby systems are also listed below.');
  const coordinate = node('p',null,'map-meta'), tools = node('div',null,'map-tools');
  const detail = node('section',null,'map-detail'), neighbors = node('section');
  const notice = node('p','','map-meta'); notice.setAttribute('role','status');
  const legend = node('p','○ Inspecting · ▲ Ship · H Personal HQ · F Faction HQ · ◆ Delivery · × Observed gate link','map-meta');
  if (transit) legend.textContent='○ Inspecting · ↗ ↘ Route endpoints · H Personal HQ · F Faction HQ · ◆ Delivery · × Observed gate link';
  if (!context.ship && !context.home) legend.textContent = '○ Inspecting · F Faction HQ · × Observed gate link';
  const highlights = node('label','Highlight '), choice = node('select');
  highlights.append(choice);
  const source = node('p',null,'map-meta'), reads = node('div',null,'map-tools');
  const opportunityNote = node('p',null,'map-meta');
  function rebuildLeads() {
    leads.clear();
    for (const [id,group] of starSources(records)) {
      const evidence=[];
      for (const p of group.filter(r=>r.kind==='waypoints')) for (const w of p.rows) {
        if (marketplace(w)) evidence.push({label:'Marketplace · '+w.symbol,at:p.at});
        for (const role of roles(w,null,'IRON_ORE')) evidence.push({label:role+' · '+w.symbol,at:p.at});
      }
      for (const market of group.filter(r=>r.kind==='market')) {
        for (const role of roles({},market,'IRON_ORE')) evidence.push({label:role+' · '+market.symbol,at:market.at});
      }
      if (evidence.length) leads.set(id,evidence);
    }
  }
  function renderOpportunities() {
    const evidence = leads.get(selected);
    const text = evidence ? evidence.map(({label,at})=>label+' · '+observed(at)).join(' · ')
      : 'Markets and resources unobserved here.';
    if (opportunityNote.textContent !== text) opportunityNote.textContent = text;
  }
  const ageLine=node('p',null,'map-meta'), layerHost=node('section'), counts=node('p',null,'map-meta');
  const toggles=node('div',null,'map-tools'), inspector=node('section',null,'star-inspector');
  const sky=node('div',null,'galaxy-sky'), workspace=node('div',null,'galaxy-workspace');
  const checks={};
  for (const [key,label] of [['viewing','Auto-refresh while viewing'],['returning','Refresh when I return']]) {
    const wrap=node('label',label), input=node('input'); input.type='checkbox'; input.checked=prefs[key];
    input.onchange=()=>{prefs[key]=input.checked; nextCheck=Date.now()+fresh;};
    register(wrap,key,'',()=>input.checked); wrap.prepend(input); toggles.append(wrap); checks[key]=input;
  }
  const controls=layerControls(layerHost,layers,()=>{invalidate(); draw();});
  const coverage=node('p',null,'map-meta');
  sky.append(plot,coordinate,tools,layerHost,counts);
  inspector.append(detail); workspace.append(sky,inspector);
  root.append(title,anchor,coverage,workspace,highlights,legend,neighbors,notice,source,ageLine,toggles,reads);
  register(plot,'map');
  register(coordinate,'position');
  register(coverage,'coverage');
  register(highlights,'highlight');
  register(source,'source');
  register(counts,'counts');
  host.replaceChildren(root);
  const feedback=galaxyFeedback();
  feedback.mount(root,()=>{
    if (!alive() || !root.isConnected || document.querySelector('input[type=password]')) throw Error();
    evaluateLayers();
    return freezeGalaxy(root,plot,status.reset,camera,scale(),stars,selected,highlightsStar,matches,palette);
  });
  const ink = plot.getContext('2d');
  const size = () => ({w:plot.clientWidth,h:plot.clientHeight});
  function scale() {
    const {w,h} = size();
    return Math.min((w-36)/box.width,(h-36)/box.height)*camera.zoom;
  }
  function remember() {
    trail.push({camera:{...camera},selected});
    if (trail.length > 24) trail.shift();
  }
  function fit() { camera={x:box.x,y:box.y,zoom:1}; }
  function region(s, multiplier) {
    if (!s) return;
    remember();
    camera={x:s.x,y:s.y,zoom:Math.min(4096,Math.max(1,multiplier))};
    draw();
  }
  function zoom(by) {
    const focus = stars.get(selected) ?? camera;
    if (camera.zoom*by <= 1) { remember(); fit(); draw(); }
    else region(by>1 ? focus : camera,camera.zoom*by);
  }
  function choose(id) {
    if (!stars.has(id)) return;
    remember(); selected=id; draw(); inspect(id);
  }
  let pendingRead, errorFor, deferredStar=view.deferredStar;
  function sources(id) { byStar ??= starSources(records); return byStar.get(id) ?? []; }
  async function inspect(id,kind='system',pageNumber=1,force=false) {
    if (!alive() || client.wait()) return;
    if (passive) { if (kind==='system') deferredStar=id; return; }
    const key=[id,kind,pageNumber].join('/');
    const cached=sources(id).find(r=>r.kind===kind && (kind!=='waypoints' || r.page===pageNumber));
    if ((!force && cached) || pendingRead===key) return;
    const epoch=loadId;
    pendingRead=key; errorFor=null; draw();
    try {
      const query={kind,system:id};
      if (kind==='waypoints') query.page=pageNumber;
      const r=await client.read(query,status.reset);
      if (alive() && epoch===loadId) {
        keep(r);
        if (r.kind==='system' && r.waypointsKnown) sites.set(id,r.waypoints.filter(w=>w.type==='JUMP_GATE'));
      }
    } catch { if (alive() && pendingRead===key) errorFor=id; }
    finally { if (pendingRead===key) pendingRead=null; if (alive()) draw(); }
  }
  function evaluateLayers() {
    if (matches) return;
    matches=new Map(); unknownMarks=new Map();
    const totals=[];
    for (const rule of layers.filter(l=>l.enabled)) {
      let hits=0,miss=0;
      for (const s of stars.values()) {
        const verdict=matchStar(rule,s,sources(s.symbol));
        if (verdict==='match') {
          hits++; const marks=matches.get(s.symbol) ?? []; marks.push(rule); matches.set(s.symbol,marks);
        } else if (verdict==='miss') miss++;
        else if (rule.showUnknown) unknownMarks.set(s.symbol,rule.color);
      }
      totals.push(rule.name+' · '+hits+' matches · '+miss+' nonmatches · '+(stars.size-hits-miss)+' unknown');
    }
    counts.textContent=totals.join(' | ');
  }
  function highlightsStar(s) {
    if (!filter) return false;
    if (filter === 'hq') return hqSystems.has(s.symbol);
    if (filter === 'leads') return leads.has(s.symbol);
    return s.type === filter;
  }
  function paint() {
    const {w,h} = size();
    if (w <= 36 || h <= 36) return;
    const dpr = Math.min(2,window.devicePixelRatio || 1);
    const width = Math.round(w*dpr), height = Math.round(h*dpr);
    if (plot.width !== width || plot.height !== height) { plot.width=width; plot.height=height; }
    ink.setTransform(dpr,0,0,dpr,0,0);
    ink.clearRect(0,0,w,h);
    const k=scale();
    const screen = s => [w/2+(s.x-camera.x)*k,h/2-(s.y-camera.y)*k];
    const [ox,oy]=screen({x:0,y:0});
    ink.strokeStyle='#273f50'; ink.lineWidth=1;
    ink.beginPath(); ink.moveTo(ox,0); ink.lineTo(ox,h); ink.moveTo(0,oy); ink.lineTo(w,oy); ink.stroke();
    const badge=(s,text,color,offset=0) => {
      if (!s) return;
      const [x,y]=screen(s);
      if (x<0 || x>w || y<0 || y>h) return;
      ink.font='bold 13px system-ui'; ink.textAlign=x>w-80?'right':'left';
      const tx=x+(x>w-80?-8:8), ty=Math.max(15,Math.min(h-4,y+offset));
      ink.lineWidth=3; ink.strokeStyle='#06111b'; ink.strokeText(text,tx,ty);
      ink.fillStyle=color; ink.fillText(text,tx,ty);
    };
    evaluateLayers();
    for (const s of stars.values()) {
      const [x,y]=screen(s);
      if (x<0 || x>w || y<0 || y>h) continue;
      const hot=highlightsStar(s);
      ink.fillStyle=hot?'#ffc974':filter?'#527283':'#9ec9d6';
      const radius=hot?2.5:camera.zoom>2?2:1;
      ink.fillRect(x-radius,y-radius,2*radius,2*radius);
      if (hot) ink.fillRect(x-.7,y-4,1.4,8);
      if (unknownMarks.has(s.symbol)) {
        ink.strokeStyle=colors[palette.indexOf(unknownMarks.get(s.symbol))]; ink.lineWidth=1;
        ink.beginPath(); ink.moveTo(x-2,y+2); ink.lineTo(x+2,y-2); ink.stroke();
      }
      for (const [i,rule] of (matches.get(s.symbol) ?? []).entries()) {
        const r=3+2*i; ink.strokeStyle=colors[palette.indexOf(rule.color)]; ink.lineWidth=1.5;
        ink.beginPath();
        if (rule.shape==='ring') ink.arc(x,y,r,0,2*Math.PI);
        else if (rule.shape==='square') ink.rect(x-r,y-r,r*2,r*2);
        else { ink.moveTo(x-r,y); ink.lineTo(x+r,y); ink.moveTo(x,y-r); ink.lineTo(x,y+r); }
        ink.stroke();
      }
    }
    // Draw only the inspected system's observed gate reports. A line never represents proximity.
    ink.strokeStyle='#67d7ba'; ink.lineWidth=1.5; ink.setLineDash([5,4]);
    for (const gate of gates.values()) {
      const a=stars.get(systemReference(gate.symbol));
      if (!a) continue;
      for (const end of gate.connections) {
        const b=stars.get(systemReference(end));
        if (!b || (a.symbol!==selected && b.symbol!==selected)) continue;
        ink.beginPath(); ink.moveTo(...screen(a)); ink.lineTo(...screen(b)); ink.stroke();
        badge(b,'×','#8de4ca',-8);
      }
    }
    ink.setLineDash([]);
    for (const {hq} of factions.values()) badge(stars.get(hq),'F','#dec9fd',-12);
    for (const id of targets) badge(stars.get(id),'◆','#e8c6eb',14);
    badge(stars.get(home),'H','#ffd195',2);
    const sel=stars.get(selected);
    if (sel) {
      ink.strokeStyle='#fff1d2'; ink.lineWidth=2; ink.beginPath(); ink.arc(...screen(sel),7,0,2*Math.PI); ink.stroke();
    }
    const shipStar=stars.get(shipId);
    if (transit) {
      badge(stars.get(systemReference(transit.from)),'↗ Route origin','#ffd195',-8);
      badge(shipStar,'↘ Route end','#ffd195',12);
    } else if (shipStar) {
      const [x,y]=screen(shipStar);
      ink.strokeStyle='#ffbd65'; ink.lineWidth=3; ink.beginPath();
      ink.moveTo(x,y-12); ink.lineTo(x+10,y+8); ink.lineTo(x-10,y+8); ink.closePath(); ink.stroke();
      badge(shipStar,'My ship','#ffd195',-8);
    }
    ink.textAlign='left'; ink.fillStyle='#d4e4ee'; ink.font='12px system-ui';
    ink.fillText('N ↑',8,17);
    const bar=10**Math.floor(Math.log10(100/k)), length=bar*k;
    ink.fillRect(10,h-10,length,2); ink.fillText(bar.toLocaleString('en-US')+' gu',10,h-16);
    coordinate.textContent=(camera.zoom===1?'Galaxy':'Region')+' · '+units(w/k)+' galactic units across · center ('+
      units(camera.x)+', '+units(camera.y)+')';
  }
  function nearest(x,y,limit) {
    const {w,h}=size(), k=scale();
    let nearest=null, best=limit;
    for (const s of stars.values()) {
      const px=w/2+(s.x-camera.x)*k, py=h/2-(s.y-camera.y)*k;
      if (px<0 || px>w || py<0 || py>h) continue;
      const d=Math.hypot(px-x,py-y);
      if (d<best) { nearest=s; best=d; }
    }
    return nearest;
  }
  function pair() {
    const [a,b]=[...fingers.values()];
    const rect=plot.getBoundingClientRect();
    return {x:(a.x+b.x)/2-rect.left-rect.width/2, y:(a.y+b.y)/2-rect.top-rect.height/2,
      gap:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  plot.onpointerdown=e=>{
    if (e.button!==0) return;
    if (e.pointerType==='touch' && fingers.size<2) {
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if (fingers.size===2) {
        plot.setPointerCapture(e.pointerId);
        const mid=pair();
        remember();
        pinch={gap:mid.gap, zoom:camera.zoom, x:camera.x+mid.x/scale(), y:camera.y-mid.y/scale()};
        drag=pending=null; e.preventDefault(); return;
      }
    }
    if (!e.isPrimary) return;
    const rect=plot.getBoundingClientRect();
    pending=null;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,target:nearest(e.clientX-rect.left,e.clientY-rect.top,22)};
    plot.setPointerCapture(e.pointerId); plot.focus({preventScroll:true}); e.preventDefault();
  };
  plot.onpointermove=e=>{
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if (pinch && fingers.size===2) {
      const mid=pair();
      camera.zoom=Math.max(1,Math.min(4096,pinch.zoom*mid.gap/pinch.gap));
      camera.x=pinch.x-mid.x/scale(); camera.y=pinch.y+mid.y/scale();
      paint(); return;
    }
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<5) return;
    camera.x-=dx/scale(); camera.y+=dy/scale();
    Object.assign(drag,{x:e.clientX,y:e.clientY,moved:true}); paint();
  };
  // Consuming a dragged touch prevents Chromium treating the next control tap
  // as a request to stop kinetic scrolling. Leave a stationary tap native.
  plot.addEventListener('touchmove',e=>{if (drag?.moved || pinch) e.preventDefault();},{passive:false});
  plot.onpointerup=e=>{
    fingers.delete(e.pointerId);
    if (pinch) { pinch=null; if (camera.zoom===1) fit(); draw(); return; }
    if (drag?.id!==e.pointerId) return;
    pending=!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5 ? drag.target : null;
    drag=null;
  };
  plot.onpointercancel=()=>{fingers.clear(); pinch=drag=pending=null;};
  plot.onclick=()=>{const s=pending; pending=null; if (s) choose(s.symbol);};
  plot.onkeydown=e=>{
    const delta={ArrowLeft:[-48,0],ArrowRight:[48,0],ArrowUp:[0,48],ArrowDown:[0,-48]}[e.key];
    if (delta) { e.preventDefault(); camera.x+=delta[0]/scale(); camera.y+=delta[1]/scale(); paint(); }
    if (e.key==='Enter') { e.preventDefault(); const s=nearest(size().w/2,size().h/2,Infinity); if(s) choose(s.symbol); }
    if (['+','=','-'].includes(e.key)) {e.preventDefault(); zoom(e.key==='-'?.5:2);}
  };
  const complete = ()=>total != null && stars.size===total;
  function age(label,at) {
    const el=node('time'); el.dataset.at=at; el.dataset.label=label; updateAge(el);
    const source={'Geometry':'geometry','System':'summary','Waypoint':'waypoints','Market':'market',
      'Gate':'gates','Universe':'universe','Systems':'systems','Faction':'faction'}[label.split(' ')[0]] ?? 'other';
    return register(el,'age',()=>source+(Date.now()-at>=fresh?'-stale':'-recent'));
  }
  function updateAge(el) {
    const at=Number(el.dataset.at);
    el.textContent=el.dataset.label+' · '+since(at).replace('ago','old')+' · '+stamp(at);
  }
  function renderInspector(s) {
    const data=sources(s.symbol), summary=data.find(r=>r.kind==='system'), pages=data.filter(r=>r.kind==='waypoints').sort((a,b)=>a.page-b.page);
    for (const rule of layers.filter(l=>l.enabled)) {
      const verdict={match:'matches',miss:'does not match',unknown:'unknown'};
      detail.append(node('p',rule.name+' · '+verdict[matchStar(rule,s,data)],'map-meta'));
    }
    const geometryAt=indexAt ?? times.get(s.symbol);
    if (geometryAt) detail.append(age('Geometry',geometryAt));
    const button=(text,fn,key)=>{const b=action(text,fn,key,key?s.symbol:undefined); b.disabled=passive || client.wait()>0; detail.append(b);};
    button('Refresh star details',()=>inspect(s.symbol,'system',1,true),'reload');
    if (pendingRead?.startsWith(s.symbol+'/')) detail.append(node('p','Reading public star data…'));
    if (errorFor===s.symbol) detail.append(node('p','Read incomplete · retry when available. Cached observations retained.'));
    if (!summary) detail.append(node('p','System summary unknown.'));
    else {
      detail.append(age('System summary',summary.at));
      for (const field of ['name','constellation','sector','factions']) {
        const v=summary[field];
        detail.append(node('p',field[0].toUpperCase()+field.slice(1)+' · '+(Array.isArray(v)?v.join(', ')||'None listed':v??'Unknown')));
      }
      const rows=node('div',null,'waypoint-list');
      for (const w of summary.waypoints) rows.append(node('p',w.symbol+' · '+pretty(w.type)+' · ('+w.x+', '+w.y+') · orbits '+(w.orbits??'unknown')+
        ' · orbitals '+((w.orbitals?.join(', ') ?? 'unknown') || 'none')));
      detail.append(register(node('h4',summary.waypointsKnown ? summary.waypoints.length+' waypoint summaries':'Waypoint summaries unknown'),'sites',s.symbol),rows);
    }
    button('Layer from '+s.type,()=>controls.add('type',s.type),'derive');
    for (const p of pages) {
      detail.append(age('Waypoint details · page '+p.page+' of '+p.pages,p.at));
      button('Refresh waypoint page '+p.page,()=>inspect(s.symbol,'waypoints',p.page,true));
      const rows=node('div',null,'waypoint-list');
      for (const w of p.rows) rows.append(node('p',w.symbol+' · '+(w.traits?.join(', ')??'Traits unknown')+' · faction '+(w.faction??'unknown')+
        ' · construction '+(w.construction??'unknown')));
      detail.append(rows);
    }
    const next=(pages.at(-1)?.page??0)+1;
    if (next<=Math.min(maxPage,pages.at(-1)?.pages??1)) button('Read waypoint details · page '+next,()=>inspect(s.symbol,'waypoints',next),'read');
    for (const r of data.filter(r=>r.kind==='market')) {
      detail.append(age('Market '+r.symbol,r.at));
      for (const k of ['imports','exports','exchange']) detail.append(node('p',k+' · '+(r[k]?.join(', ')??'unknown')));
      button('Refresh listing '+r.symbol,()=>run(async()=>{
        const m=await client.read({kind:'market',system:s.symbol,waypoint:r.symbol},status.reset);
        if (alive()) keep(m);
      }));
    }
  }
  function draw() {
    if (!alive()) return;
    if (!byStar) rebuildLeads();
    const focused=document.activeElement, focusName=root.contains(focused) && focused.tagName==='BUTTON' ? focused.textContent : null;
    title.textContent=camera.zoom===1?'Galaxy':'Region';
    const origin=stars.get(shipId ?? original);
    anchor.textContent=transit ? context.ship.id+' · in transit '+transit.from+' → '+transit.to+' · current position unknown' :
      context.ship ? '▲ '+context.ship.id+' · '+context.ship.place : original ? 'Viewing from '+original : 'Public galaxy chart';
    if (origin) {
      const radius=Math.hypot(origin.x,origin.y);
      anchor.textContent+=' · '+units(radius)+' gu from center (0, 0) · '+
        (box.rim ? Math.round(100*radius/box.rim)+'% of the plotted outer radius' : 'outer radius unknown');
    }
    tools.replaceChildren(action('− Zoom',()=>zoom(.5),'out'),action('+ Zoom',()=>zoom(2),'in'),
      action('Whole galaxy',()=>{remember(); fit(); draw();},'whole'),
      action('Recenter',()=>region(stars.get(shipId) ?? stars.get(selected) ?? box,camera.zoom),'center'));
    if (ship) tools.append(action('Return to ship',ship));
    if (trail.length) tools.append(action('Back one view',()=>{({camera,selected}=trail.pop()); draw();},'back'));
    if (back) tools.append(action('Back to system chart',back,'chart'));
    detail.replaceChildren(); neighbors.replaceChildren();
    const s=stars.get(selected);
    register(detail,'summary');
    if (s) {
      const tags=[s.symbol===shipId?(transit?'Observed route endpoint':'Selected ship'):null,s.symbol===home?'Personal HQ':null,
        targets.has(s.symbol)?'Delivery target':null,...[...factions].filter(([,f])=>f.hq===s.symbol).map(([f,evidence])=>f+' faction HQ · '+observed(evidence.at))].filter(Boolean);
      register(detail,'details',s.symbol);
      detail.append(register(node('h3',s.symbol),'heading',s.symbol),node('p',[pretty(s.type),'('+s.x+', '+s.y+')',...tags].join(' · ')));
      if (origin && origin.symbol!==s.symbol) detail.append(node('p',separation(origin,s)+' from '+origin.symbol));
      renderInspector(s);
      detail.append(action('Zoom to neighborhood',()=>region(s,Math.max(8,camera.zoom*2)),'near',s.symbol),...(enter?[action('Enter system chart',()=>enter(s.symbol),'enter',s.symbol)]:[]));
      const coincident=[...stars.values()].filter(n=>n.symbol!==s.symbol && n.x===s.x && n.y===s.y);
      if (coincident.length) {
        const group=node('label','At these coordinates '), select=node('select');
        select.append(new Option(s.symbol,s.symbol),...coincident.map(n=>new Option(n.symbol,n.symbol)));
        select.onchange=()=>choose(select.value); group.append(select); detail.append(register(group,'overlap',s.symbol));
      }
      const reports=[...gates.values()].filter(g=>systemReference(g.symbol)===s.symbol || g.connections.some(w=>systemReference(w)===s.symbol));
      detail.append(node('p',reports.length?'Reported gate links · travel availability unknown':'Gate connections unknown · nearby stars may have no link.'));
      for (const g of reports) detail.append(node('p',g.symbol+' → '+(g.connections.join(', ') || 'none reported'),'map-meta'),age('Gate report',g.at));
      if (!sites.has(s.symbol)) {
        const check=action('Inspect gate sites',()=>run(async()=>{
          const chart=sources(s.symbol).find(r=>r.kind==='system') ?? await client.read({kind:'system',system:s.symbol},status.reset);
          if (alive()) { keep(chart); if (chart.waypointsKnown) sites.set(s.symbol,chart.waypoints.filter(w=>w.type==='JUMP_GATE')); }
        }));
        check.disabled=passive || busy || client.wait()>0; detail.append(check);
      } else if (!sites.get(s.symbol).length) detail.append(node('p','No gate site in the observed system summary.','map-meta'));
      const siteDetails=sources(s.symbol).filter(r=>r.kind==='waypoints').flatMap(r=>r.rows);
      for (const site of sites.get(s.symbol) ?? []) {
        const gate=siteDetails.find(w=>w.symbol===site.symbol) ?? site;
        detail.append(node('p',gate.symbol+' · '+(gate.construction===true?'under construction':gate.construction===false?'no construction reported':'construction unknown')));
        const b=action('Check gate '+gate.symbol,()=>run(async()=>{
          const result=await client.read({kind:'gate',system:s.symbol,waypoint:gate.symbol},status.reset);
          if (alive()) { gates.set(gate.symbol,result); keep(result); }
        }));
        b.disabled=passive || busy || client.wait()>0; detail.append(b);
      }
      renderOpportunities();
      detail.append(opportunityNote);
      const nearby=[...stars.values()].filter(other=>other.symbol!==s.symbol)
        .sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y) || a.symbol.localeCompare(b.symbol)).slice(0,6);
      neighbors.append(node('h3',complete()?'Nearest systems':'Nearest among plotted systems'));
      const list=node('div',null,'map-picks');
      for (const n of nearby) list.append(action(n.symbol+' · '+separation(s,n)+' · '+pretty(n.type),()=>choose(n.symbol),'neighbor',n.symbol));
      neighbors.append(list);
    } else detail.append(node('p',selected ? selected+' · galactic coordinates unknown' : 'Tap a star to inspect its neighborhood.'));
    const types=[...new Set([...stars.values()].map(s=>s.type))].sort();
    choice.replaceChildren(new Option('All systems',''),new Option('Observed faction headquarters','hq'),new Option('Observed opportunities','leads'),
      ...types.map(t=>new Option(pretty(t),t)));
    choice.value=filter;
    source.textContent=(complete()?'Full coverage':'Partial coverage')+' · '+units(stars.size)+' / '+(total==null?'unknown':units(total))+
      ' systems · reset '+status.reset+' · '+(indexAt?indexSource+' · '+stamp(indexAt)+' ('+since(indexAt)+')':'Public API observations'+(listAt?' · '+stamp(listAt):''))+
      '. Distances use galactic units (gu). The outermost observed radius is measured from (0, 0).';
    coverage.textContent=(complete()?'Full galaxy':'Partial galaxy')+' · '+units(stars.size)+' of '+(total==null?'unknown':units(total))+' systems';
    if (!complete()) coverage.textContent+=' · Open a reset index below for the full chart.';
    reads.replaceChildren(action('Refresh now',renew,'refresh'));
    ageLine.replaceChildren(age('Universe status',statusReceipt.at));
    reads.append(action('Refresh universe status',()=>run(async()=>{
      const r=await client.read({kind:'status'});
      if (!alive()) return;
      if (r.reset!==status.reset) { onReset(); return; }
      statusReceipt=r;
    }),'status'));
    for (const r of records.values()) {
      if (r.kind==='systems') {
        ageLine.append(age('Systems page '+r.page,r.at));
        reads.append(action('Refresh systems page '+r.page,()=>loadPage(r.page),'page',String(r.page)));
      } else if (r.kind==='factions') ageLine.append(age('Faction page '+r.page,r.at));
    }
    for (const f of factions.values()) { ageLine.append(age('Faction headquarters',f.at)); break; }
    if (!complete() && page<maxPage) reads.append(action(page?'Add public systems':'Read public systems',loadPage));
    reads.append(action('Check faction headquarters',()=>run(async()=>{
      const result=await client.read({kind:'factions',page:1},status.reset);
      if (!alive()) return;
      keep(result); factions.clear();
      for (const f of result.rows) if (systemReference(f.headquarters)) factions.set(f.symbol,{hq:systemReference(f.headquarters),at:result.at});
      hqSystems=new Set([...factions.values()].map(f=>f.hq));
      message='Faction HQ observations '+stamp(result.at)+' · page 1 of '+result.pages+'.';
    })));
    for (const b of reads.children) b.disabled=passive || busy || client.wait()>0;
    reads.append(action('Save galaxy view',download,'save'),action('Open saved view',()=>picker.open(),'open'));
    waiting=client.wait();
    notice.textContent=waiting?'Reads paused · retry in '+waiting+'s.':message;
    paint();
    const inspected=[...records.values()].filter(r=>r.kind==='system' && stars.has(r.symbol));
    if (inspected.length) {
      neighbors.append(node('h3','Visited stars'));
      const row=node('div',null,'map-tools');
      for (const r of inspected) row.append(action('Revisit '+r.symbol,()=>choose(r.symbol),'visited',r.symbol));
      neighbors.append(row);
    }
    if (focusName && !focused.isConnected) [...root.querySelectorAll('button')].find(b=>b.textContent===focusName)?.focus({preventScroll:true});
  }
  choice.onchange=()=>{filter=choice.value; paint();};
  async function run(task) {
    if (!alive() || passive || busy || client.wait()) return;
    busy=true; message='Reading public observations…'; draw();
    try { message=''; await task(); }
    catch { message='Read incomplete · last successful observations shown.'; }
    finally { busy=false; draw(); }
  }
  function loadPage(number=page+1) {
    if (typeof number!=='number') number=page+1;
    return run(async()=>{
      const result=await client.read({kind:'systems',page:number},status.reset);
      if (!alive()) return;
      keep(result);
      if (indexAt) return;
      if (total!=null && total!==result.total) throw new Error('Population changed');
      for (const row of result.rows) { stars.set(row.symbol,row); times.set(row.symbol,result.at); }
      invalidate();
      total=result.total; page=Math.max(page,result.page); listAt=result.at;
      selected ??= result.rows[0]?.symbol;
      box=extent(stars); if (camera.zoom===1) fit();
    });
  }
  function installIndex(data,source) {
      const imported=parseIndex(data,status);
      for (const [id,old] of stars) {
        const current=imported.get(id);
        if (!current || ['x','y','type'].some(k=>current[k]!==old[k])) throw new Error('Conflicting index');
      }
      stars=imported; total=data.total; indexAt=data.at; indexSource=source; selected ??= stars.keys().next().value;
      invalidate(); box=extent(stars); fit(); trail=[]; message='Reset index loaded.';
  }
  let recheck = false;
  function renew() { if (!passive) { recheck=true; refresh(); } }
  const resize=new ResizeObserver(paint); resize.observe(plot);
  const timer=setInterval(()=>{
    if (!alive()) return;
    if (opportunityNote.isConnected) renderOpportunities();
    const wait=client.wait();
    if (wait!==waiting) { waiting=wait; draw(); }
    for (const el of root.querySelectorAll('time[data-at]')) updateAge(el);
    if (!feedback.active() && prefs.viewing && !passive && !busy && !pendingRead && !wait && Date.now()>=nextCheck) { nextCheck=Date.now()+fresh; renew(); }
  },1000);
  draw();
  async function initialIndex() {
    const id=loadId;
    try {
      const data=await getIndex?.();
      if (!alive() || id!==loadId) return;
      if (data && data.reset===status.reset) {installIndex(data,'Release reset index'); draw(); return;}
    } catch { /* An unavailable or mismatched pack leaves the live chart usable. */ }
    if (!alive() || id!==loadId) return;
    if (selected && !stars.has(selected)) {
      await run(async()=>{
        const chart=await client.read({kind:'system',system:selected},status.reset);
        if (alive() && Number.isFinite(chart.x) && Number.isFinite(chart.y)) {
          keep(chart); times.set(chart.symbol,chart.at); stars.set(chart.symbol,chart); invalidate(); box=extent(stars); fit();
        }
      });
    }
    if (alive() && id===loadId && !client.wait()) await loadPage();
  }
  if (passive) { /* Wait for the owner's refresh choice. */ } else if (view.recheck) {
    const gate=[...gates.values()].find(g=>systemReference(g.symbol)===selected);
    if (gate) void run(async()=>{
      const result=await client.read({kind:'gate',system:selected,waypoint:gate.symbol},status.reset);
      if (alive()) { gates.set(gate.symbol,result); keep(result); }
    });
    else if (!indexAt && !page) void initialIndex();
  } else if (!indexAt && !page && (!view.attempted || geometryConflict)) void initialIndex();
  if (!passive && deferredStar===selected && deferredStar) { deferredStar=null; void inspect(selected); }
  if (!deferPicker) picker.attach(status.reset,alive,text=>{
    try {
      const file=JSON.parse(text);
      if (file?.format==='spacetraders.galaxy-view.v1') {
        const v=loadGalaxy(file,status);
        for (const [id,row] of v.stars) {
          const known=stars.get(id);
          if ((indexAt && !known) || (known && ['x','y','type'].some(k=>row[k]!==known[k]))) throw new Error('Different geometry');
        }
        validateGalaxyGeometry(stars,v.records.values(),Boolean(indexAt));
        ++loadId;
        client.cancel(); pendingRead=null; deferredStar=null; errorFor=null; recheck=false;
        stars=v.stars; records=v.records; times=v.times; selected=v.selected; camera=v.camera; total=v.total;
        indexAt=v.indexAt; indexSource='Saved view index'; listAt=undefined; page=0; trail=[]; filter=v.filter; box=extent(stars);
        sites.clear(); gates.clear(); leads.clear(); factions.clear();
        for (const r of records.values()) {
          if (r.kind==='gate') gates.set(r.symbol,r);
          if (r.kind==='system' && r.waypointsKnown) sites.set(r.symbol,r.waypoints.filter(w=>w.type==='JUMP_GATE'));
        }
        for (const [id,f] of v.factions) factions.set(id,f);
        hqSystems=new Set([...factions.values()].map(f=>f.hq));
        Object.assign(prefs,v.prefs); for (const k of Object.keys(checks)) checks[k].checked=prefs[k];
        page=Math.max(0,...[...records.values()].filter(r=>r.kind==='systems').map(r=>r.page));
        layers.splice(0,layers.length,...v.layers); controls.render(); invalidate(); nextCheck=Date.now()+fresh;
        message='Saved galaxy view restored.';
      } else { installIndex(file,'Local reset index'); ++loadId; }
    }
    catch { message='Index unavailable or invalid saved view · check the reset, population and coordinates.'; }
    draw();
  });
  function download() {
    try {
      const publicView=saveGalaxy({stars,total,indexAt,times,records,factions,camera,selected,filter,layers,prefs},status);
      const blob=new Blob([JSON.stringify(publicView)],{type:'application/json'});
      if (blob.size>8000000) throw new Error('View too large');
      const link=node('a'); link.href=URL.createObjectURL(blob); link.download='galaxy-view-'+status.reset+'.json';
      link.click(); setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      message='Public galaxy view saved.';
    } catch { message='Cannot save this view · check observation consistency and file limits.'; }
    draw();
  }
  return {snapshot:()=>({statusReceipt,deferredStar,stars,times,records,layers,prefs,indexAt,indexSource,page,total,listAt,selected,camera:{...camera},trail:[...trail],filter,gates,sites,factions,recheck,attempted:true}),
    close(){closed=true; feedback.unmount(); picker.suspend(); clearInterval(timer); resize.disconnect(); client.cancel(); host.replaceChildren();}};
}
