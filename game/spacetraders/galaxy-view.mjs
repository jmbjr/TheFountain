import {extent, parseIndex, separation} from './galaxy.mjs';
import {systemReference, marketplace, maxPage} from './universe.mjs';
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
function action(label, fn) {
  const n = node('button',label);
  n.type = 'button';
  n.onclick = fn;
  return n;
}

export function galaxyView(host, {client,status,valid,refresh,context,view,place,charts,enter,back,ship,getIndex,picker}) {
  let stars = view.stars ?? new Map(), indexAt = view.indexAt, page = view.page ?? 0;
  let total = status.systems ?? view.total, listAt = view.listAt;
  const gates = new Map(view.gates), sites = new Map(view.sites), leads = new Map();
  const factions = new Map(view.factions);
  const shipId = systemReference(context.ship?.place), transit = context.ship?.route;
  const home = systemReference(context.home), targets = new Set(context.targets?.map(systemReference));
  const original = systemReference(place);
  let geometryConflict = Boolean(indexAt && total!=null && total!==stars.size);
  for (const [id, snapshot] of charts) {
    const chart = snapshot.chart;
    if (!chart || chart.reset !== status.reset) continue;
    if (Number.isFinite(chart.x) && Number.isFinite(chart.y)) {
      const old=stars.get(id);
      if (indexAt && (!old || ['x','y','type'].some(k=>old[k]!==chart[k]))) geometryConflict=true;
      stars.set(id,chart);
    }
    sites.set(id,chart.waypoints.filter(w=>w.type === 'JUMP_GATE').map(w=>snapshot.details.get(w.symbol) ?? w));
    const evidence = [];
    for (const w of snapshot.details.values()) {
      const market = snapshot.markets.get(w.symbol);
      if (marketplace(w)) evidence.push({label:'Marketplace · '+w.symbol,at:w.at});
      const good = context.good ?? 'IRON_ORE';
      if (market) {
        for (const role of roles({},market,good)) evidence.push({label:role+' · '+w.symbol,at:market.at});
      }
      for (const role of roles(w,null,good)) evidence.push({label:role+' · '+w.symbol,at:w.at});
    }
    if (evidence.length) leads.set(id,evidence);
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
  const fingers = new Map();
  let pinch;
  let nextCheck = Math.min(status.at, context.fleetAt ?? status.at)+fresh;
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
  function renderOpportunities() {
    const evidence = leads.get(selected);
    const text = evidence ? evidence.slice(0,4).map(({label,at})=>label+' · '+observed(at)).join(' · ')
      : 'Markets and resources unobserved here.';
    if (opportunityNote.textContent !== text) opportunityNote.textContent = text;
  }
  const coverage=node('p',null,'map-meta');
  root.append(title,anchor,coverage,plot,coordinate,tools,detail,highlights,legend,neighbors,notice,source,reads);
  host.replaceChildren(root);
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
    remember(); selected=id; draw();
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
    for (const s of stars.values()) {
      const [x,y]=screen(s);
      if (x<0 || x>w || y<0 || y>h) continue;
      const hot=highlightsStar(s);
      ink.fillStyle=hot?'#ffc974':filter?'#527283':'#9ec9d6';
      const radius=hot?2.5:camera.zoom>2?2:1;
      ink.fillRect(x-radius,y-radius,2*radius,2*radius);
      if (hot) ink.fillRect(x-.7,y-4,1.4,8);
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
  function draw() {
    if (!alive()) return;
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
    tools.replaceChildren(action('− Zoom',()=>zoom(.5)),action('+ Zoom',()=>zoom(2)),
      action('Whole galaxy',()=>{remember(); fit(); draw();}),
      action('Recenter',()=>region(stars.get(shipId) ?? stars.get(selected) ?? box,camera.zoom)));
    if (ship) tools.append(action('Return to ship',ship));
    if (trail.length) tools.append(action('Back one view',()=>{({camera,selected}=trail.pop()); draw();}));
    if (back) tools.append(action('Back to system chart',back));
    detail.replaceChildren(); neighbors.replaceChildren();
    const s=stars.get(selected);
    if (s) {
      const tags=[s.symbol===shipId?(transit?'Observed route endpoint':'Selected ship'):null,s.symbol===home?'Personal HQ':null,
        targets.has(s.symbol)?'Delivery target':null,...[...factions].filter(([,f])=>f.hq===s.symbol).map(([f,evidence])=>f+' faction HQ · '+observed(evidence.at))].filter(Boolean);
      detail.append(node('h3',s.symbol),node('p',[pretty(s.type),'('+s.x+', '+s.y+')',...tags].join(' · ')));
      if (origin && origin.symbol!==s.symbol) detail.append(node('p',separation(origin,s)+' from '+origin.symbol));
      detail.append(action('Zoom to neighborhood',()=>region(s,Math.max(8,camera.zoom*2))),action('Enter system chart',()=>enter(s.symbol)));
      const coincident=[...stars.values()].filter(n=>n.symbol!==s.symbol && n.x===s.x && n.y===s.y);
      if (coincident.length) {
        const group=node('label','At these coordinates '), select=node('select');
        select.append(new Option(s.symbol,s.symbol),...coincident.map(n=>new Option(n.symbol,n.symbol)));
        select.onchange=()=>choose(select.value); group.append(select); detail.append(group);
      }
      const reports=[...gates.values()].filter(g=>systemReference(g.symbol)===s.symbol || g.connections.some(w=>systemReference(w)===s.symbol));
      detail.append(node('p',reports.length?'Reported gate links · travel availability unknown':'Gate connections unknown · nearby stars may have no link.'));
      for (const g of reports) detail.append(node('p',g.symbol+' → '+(g.connections.join(', ') || 'none reported')+' · observed '+observed(g.at),'map-meta'));
      if (!sites.has(s.symbol)) {
        const check=action('Inspect gate sites',()=>run(async()=>{
          const chart=await client.read({kind:'system',system:s.symbol},status.reset);
          if (alive()) sites.set(s.symbol,chart.waypoints.filter(w=>w.type==='JUMP_GATE'));
        }));
        check.disabled=busy || client.wait()>0; detail.append(check);
      } else if (!sites.get(s.symbol).length) detail.append(node('p','No gate site in the observed system summary.','map-meta'));
      for (const gate of sites.get(s.symbol) ?? []) {
        detail.append(node('p',gate.symbol+' · '+(gate.construction===true?'under construction':gate.construction===false?'no construction reported':'construction unknown')));
        const b=action('Check gate '+gate.symbol,()=>run(async()=>{
          const result=await client.read({kind:'gate',system:s.symbol,waypoint:gate.symbol},status.reset);
          if (alive()) gates.set(gate.symbol,result);
        }));
        b.disabled=busy || client.wait()>0; detail.append(b);
      }
      renderOpportunities();
      detail.append(opportunityNote);
      const nearby=[...stars.values()].filter(other=>other.symbol!==s.symbol)
        .sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y) || a.symbol.localeCompare(b.symbol)).slice(0,6);
      neighbors.append(node('h3',complete()?'Nearest systems':'Nearest among plotted systems'));
      const list=node('div',null,'map-picks');
      for (const n of nearby) list.append(action(n.symbol+' · '+separation(s,n)+' · '+pretty(n.type),()=>choose(n.symbol)));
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
    reads.replaceChildren(action('Refresh now',renew));
    if (!complete() && page<maxPage) reads.append(action(page?'Add public systems':'Read public systems',loadPage));
    reads.append(action('Check faction headquarters',()=>run(async()=>{
      const result=await client.read({kind:'factions',page:1},status.reset);
      if (!alive()) return;
      factions.clear();
      for (const f of result.rows) if (systemReference(f.headquarters)) factions.set(f.symbol,{hq:systemReference(f.headquarters),at:result.at});
      hqSystems=new Set([...factions.values()].map(f=>f.hq));
      message='Faction HQ observations '+stamp(result.at)+' · page 1 of '+result.pages+'.';
    })));
    for (const b of reads.children) b.disabled=busy || client.wait()>0;
    waiting=client.wait();
    notice.textContent=waiting?'Reads paused · retry in '+waiting+'s.':message;
    paint();
    if (focusName && !focused.isConnected) [...root.querySelectorAll('button')].find(b=>b.textContent===focusName)?.focus({preventScroll:true});
  }
  choice.onchange=()=>{filter=choice.value; paint();};
  async function run(task) {
    if (!alive() || busy || client.wait()) return;
    busy=true; message='Reading public observations…'; draw();
    try { message=''; await task(); }
    catch { message='Read incomplete · last successful observations shown.'; }
    finally { busy=false; draw(); }
  }
  function loadPage() {
    return run(async()=>{
      const result=await client.read({kind:'systems',page:page+1},status.reset);
      if (!alive()) return;
      if (indexAt) return;
      if (total!=null && total!==result.total) throw new Error('Population changed');
      for (const row of result.rows) stars.set(row.symbol,row);
      total=result.total; page=result.page; listAt=result.at;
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
      box=extent(stars); fit(); trail=[]; message='Reset index loaded.';
  }
  let recheck = false;
  function renew() { recheck=true; refresh(); }
  const resize=new ResizeObserver(paint); resize.observe(plot);
  const timer=setInterval(()=>{
    if (!alive()) return;
    if (opportunityNote.isConnected) renderOpportunities();
    const wait=client.wait();
    if (wait!==waiting) { waiting=wait; draw(); }
    if (!busy && !wait && Date.now()>=nextCheck) { nextCheck=Date.now()+fresh; renew(); }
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
          stars.set(chart.symbol,chart); box=extent(stars); fit();
        }
      });
    }
    if (alive() && id===loadId && !client.wait()) await loadPage();
  }
  if (view.recheck) {
    const gate=[...gates.values()].find(g=>systemReference(g.symbol)===selected);
    if (gate) void run(async()=>{
      const result=await client.read({kind:'gate',system:selected,waypoint:gate.symbol},status.reset);
      if (alive()) gates.set(gate.symbol,result);
    });
    else if (!indexAt && !page) void initialIndex();
  } else if (!indexAt && !page && (!view.attempted || geometryConflict)) void initialIndex();
  picker.attach(status.reset,alive,text=>{
    ++loadId;
    try { installIndex(JSON.parse(text),'Local reset index'); }
    catch { message='Index unavailable · check the reset, population and coordinates.'; }
    draw();
  });
  return {snapshot:()=>({stars,indexAt,indexSource,page,total,listAt,selected,camera:{...camera},trail:[...trail],filter,gates,sites,factions,recheck,attempted:true}),
    close(){closed=true; picker.suspend(); clearInterval(timer); resize.disconnect(); client.cancel(); host.replaceChildren();}};
}
