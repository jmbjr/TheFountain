import {systemId, waypointId, systemReference, maxPage, observe} from './universe.mjs';
import {parseIndex} from './galaxy.mjs';

const numeric = ['x','y','waypoint count','waypoint x','waypoint y'];
export const fields = ['symbol','type','x','y','name','constellation','sector','factions','waypoint count',
  'waypoint symbol','waypoint type','waypoint x','waypoint y','waypoint orbits','waypoint orbitals',
  'trait','waypoint faction','construction','gate connection','market imports','market exports','market exchange'];
export const palette = ['amber','mint','violet','blue','pink'];
export const colors = ['#ffc26b','#72f2c9','#bb9cff','#79caff','#ff96c1'];
export const shapes = ['ring','cross','square'];
export function operators(field) {
  return numeric.includes(field) ? ['=','≥','≤'] : ['=','contains'];
}
function check(ok) { if (!ok) throw new Error('Invalid galaxy view'); }
const code = v => typeof v === 'string' && /^[A-Z0-9_]{1,64}$/.test(v);
const words = v => typeof v === 'string' && /^[\p{L}\p{N} .'’()_-]{1,100}$/u.test(v);
function layer(l) {
  check(words(l.name) && fields.includes(l.field) && operators(l.field).includes(l.op) &&
    (numeric.includes(l.field) ? Number.isSafeInteger(l.value) : words(l.value)) &&
    shapes.includes(l.shape) && palette.includes(l.color) && typeof l.enabled === 'boolean' && typeof l.showUnknown === 'boolean');
  const {name,field,op,value,shape,color,enabled,showUnknown}=l;
  return {name,field,op,value,shape,color,enabled,showUnknown};
}
function sourceKey(r) { return [r.kind,r.system ?? '',r.symbol ?? '',r.page ?? ''].join('/'); }
export function retain(records,r) {
  const id=sourceKey(r);
  if ((records.get(id)?.at ?? -1)<=r.at) records.set(id,r);
}
export function starSources(records) {
  const byStar=new Map();
  for (const r of records.values()) {
    const id=r.system ?? systemReference(r.symbol);
    if (!byStar.has(id)) byStar.set(id,[]);
    byStar.get(id).push(r);
  }
  return byStar;
}
// Existential rules: any witnessed value can prove a match. Missing pages or
// optional values leave a negative result unknown until coverage is complete.
export function matchStar(rule,star,observations=[]) {
  const field=rule.field;
  const summary=observations.find(r=>r.kind==='system');
  let values, complete=true;
  if (['symbol','type','x','y'].includes(field)) values=[star[field]];
  else if (['name','constellation','sector','factions'].includes(field)) values=[summary?.[field]].flat();
  else if (field==='waypoint count') values=[summary?.waypointsKnown ? summary.waypoints.length : null];
  else if (['trait','construction','waypoint faction'].includes(field)) {
    const rows=observations.filter(r=>r.kind==='waypoints').flatMap(r=>r.rows);
    const points=summary?.waypointsKnown ? rows.filter(p=>summary.waypoints.some(w=>w.symbol===p.symbol)) : rows;
    const key={trait:'traits',construction:'construction','waypoint faction':'faction'}[field];
    values=points.flatMap(p=>p[key]);
    complete=summary?.waypointsKnown && summary.waypoints.every(w=>points.some(p=>p.symbol===w.symbol));
  } else if (field.startsWith('waypoint ')) {
    values=summary?.waypoints.flatMap(p=>p[field.slice(9)]);
    complete=summary?.waypointsKnown;
  } else {
    const gate=field==='gate connection', kind=gate?'gate':'market';
    values=observations.filter(r=>r.kind===kind).flatMap(r=>r[gate?'connections':field.slice(7)]);
    const required=summary?.waypoints.filter(w=>!gate || w.type==='JUMP_GATE');
    complete=summary?.waypointsKnown && required.every(w=>observations.some(r=>r.kind===kind && r.symbol===w.symbol));
  }
  const equal=v=>String(v).toLowerCase()===String(rule.value).toLowerCase();
  if (values?.some(v=>v!=null && (rule.op==='≥' ? v>=rule.value : rule.op==='≤' ? v<=rule.value :
    rule.op==='contains' ? String(v).toLowerCase().includes(String(rule.value).toLowerCase()) : equal(v)))) return 'match';
  return complete && values && values.every(v=>v!=null) ? 'miss' : 'unknown';
}

// Reconstruct the reviewed public projection, even when the map also has a
// personal context. Never serialize the investigation, chart snapshot or model.
function projectRecord(r,reset,now) {
  check(r.reset===reset && Number.isSafeInteger(r.at) && r.at>=Date.parse(reset) && r.at<=now);
  const ids=list=>list==null ? null : list.map(symbol=>({symbol}));
  const point=w=>({symbol:w.symbol,type:w.type,x:w.x,y:w.y,orbits:w.orbits,orbitals:ids(w.orbitals),
    systemSymbol:r.system,traits:ids(w.traits),isUnderConstruction:w.construction,faction:w.faction && {symbol:w.faction}});
  let query, body;
  if (r.kind==='system') {
    check(systemId(r.symbol) && typeof r.waypointsKnown==='boolean');
    query={kind:'system',system:r.symbol};
    body={data:{symbol:r.symbol,type:r.type,x:r.x,y:r.y,name:r.name,constellation:r.constellation,sectorSymbol:r.sector,
      factions:ids(r.factions),waypoints:r.waypointsKnown ? r.waypoints.map(point) : null}};
  } else if (r.kind==='waypoints') {
    check(systemId(r.system) && Number.isInteger(r.page) && r.page>=1 && r.page<=maxPage);
    query={kind:r.kind,system:r.system,page:r.page};
    body={data:r.rows.map(point),meta:{limit:20,total:r.total,page:r.page}};
  } else if (r.kind==='systems' || r.kind==='factions') {
    check(Number.isInteger(r.page) && r.page>=1 && r.page<=maxPage);
    query={kind:r.kind,page:r.page};
    body={data:r.rows,meta:{limit:r.kind==='systems'?20:10,total:r.total,page:r.page}};
  } else if (r.kind==='gate' || r.kind==='market') {
    const system=systemReference(r.symbol);
    check(system && waypointId(r.symbol,system));
    query={kind:r.kind,system,waypoint:r.symbol};
    body={data:{symbol:r.symbol,connections:r.connections,imports:ids(r.imports),exports:ids(r.exports),exchange:ids(r.exchange)}};
  } else throw new Error('Unsupported observation');
  const projection=observe(query,body,r.at,reset);
  if (projection.system===undefined) delete projection.system;
  return projection;
}
function timestamp(value,status,now) {
  check(Number.isSafeInteger(value) && value>=Date.parse(status.reset) && value<=now);
  return value;
}
function encodeGalaxy(v,status,now) {
  const {x,y,zoom}=v.camera;
  check([x,y,zoom].every(Number.isFinite) && Math.abs(x)<=1e12 && Math.abs(y)<=1e12 && zoom>=1 && zoom<=4096);
  check(v.selected==null || systemId(v.selected));
  check(v.layers.length<=24 && typeof v.prefs.viewing==='boolean' && typeof v.prefs.returning==='boolean');
  const stars=[...v.stars.values()].map(s=>[s.symbol,s.x,s.y,s.type]);
  check(stars.length<=50000 && (v.total==null || (Number.isSafeInteger(v.total) && v.total>=stars.length && v.total<=50000)));
  if (stars.length) parseIndex({format:1,reset:status.reset,at:now,total:stars.length,stars},{...status,systems:null},now);
  check(v.filter==='' || ['hq','leads'].includes(v.filter) || code(v.filter));
  const observations=[...v.records.values()].map(r=>projectRecord(r,status.reset,now));
  check(observations.length<=10000);
  const hqs=[...v.factions].map(([id,f])=>{
    check(code(id) && systemId(f.hq)); return [id,f.hq,timestamp(f.at,status,now)];
  });
  return {format:'spacetraders.galaxy-view.v1',reset:status.reset,total:v.total ?? null,
    indexAt:v.indexAt==null?null:timestamp(v.indexAt,status,now),stars,
    geometryTimes:stars.map(([id])=>timestamp(v.indexAt ?? v.times.get(id),status,now)),
    camera:{x,y,zoom},selected:v.selected ?? null,filter:v.filter,layers:v.layers.map(layer),
    preferences:{viewing:v.prefs.viewing,returning:v.prefs.returning},observations,hqs};
}
function same(a,b) {
  if (a===b) return true;
  if (!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b)) return false;
  return Object.keys(a).length===Object.keys(b).length && Object.keys(a).every(k=>Object.hasOwn(b,k) && same(a[k],b[k]));
}
// Compare reset geometry from every public source. A missing coordinate is
// unknown and cannot erase an earlier known value for the same symbol.
export function validateGalaxyGeometry(stars, observations, complete) {
  const known=new Map(stars);
  function compare(row) {
    const prior=known.get(row.symbol);
    check(!complete || stars.has(row.symbol));
    if (!prior) { known.set(row.symbol,row); return; }
    for (const key of ['type','x','y']) {
      if (prior[key]!=null && row[key]!=null) check(prior[key]===row[key]);
    }
    if (prior.x==null || prior.y==null) known.set(row.symbol,{...prior,x:prior.x??row.x,y:prior.y??row.y});
  }
  for (const r of observations) {
    if (r.kind==='system') compare(r);
    if (r.kind==='systems') r.rows.forEach(compare);
  }
}
export function saveGalaxy(v,status,now=Date.now()) {
  const file=encodeGalaxy(v,status,now);
  // Exercise exactly the import contract before offering a download.
  loadGalaxy(file,status,now);
  return file;
}
export function loadGalaxy(file,status,now=Date.now()) {
  check(file?.format==='spacetraders.galaxy-view.v1' && file.reset===status.reset && now<status.next);
  check(status.systems==null || file.total==null || file.total===status.systems);
  check(Array.isArray(file.stars) && file.stars.length<=50000 && Array.isArray(file.observations) &&
    file.observations.length<=10000 && Array.isArray(file.layers) && file.layers.length<=24 && Array.isArray(file.hqs) && file.hqs.length<=500);
  const stars=new Map(file.stars.map(([symbol,x,y,type])=>[symbol,{symbol,x,y,type}]));
  const times=new Map(file.stars.map(([symbol],i)=>[symbol,file.geometryTimes[i]]));
  const records=new Map(), factions=new Map(file.hqs.map(([id,hq,at])=>[id,{hq,at}]));
  for (const r of file.observations) retain(records,projectRecord(r,status.reset,now));
  const state={stars,times,records,factions,prefs:file.preferences,layers:file.layers,camera:file.camera,selected:file.selected,
    indexAt:file.indexAt,total:file.total,filter:file.filter};
  check(!state.indexAt || stars.size===state.total);
  const complete=state.total!=null && stars.size===state.total;
  check(!complete || state.selected==null || stars.has(state.selected));
  validateGalaxyGeometry(stars,records.values(),complete);
  check(same(file,encodeGalaxy(state,status,now)));
  return state;
}
