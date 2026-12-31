import {stamp} from './feedback-build.mjs';
import {sceneProfile, feedbackSession} from '../../framework/feedback/v2/scenes.mjs';
import {fields, requireValue} from '../../framework/feedback/v2/graph.js';
import {xml} from '../../framework/feedback/v2/report.js';
import {colors, shapes} from './galaxy-notebook.mjs';
import {systemId,systemReference,waypointId,maxPage} from './universe.mjs';

// Producer registration, never DOM text, attributes, form values or canvas pixels.
const registry=new WeakMap(), layers=new WeakMap();
export function register(element,key,ref='',state=null) {
  registry.set(element,{key,ref,state});
  return element;
}
export function layerKey(layer) {
  if (!layers.has(layer)) layers.set(layer,crypto.randomUUID());
  return layers.get(layer);
}

const labels=stamp.labels;
const number=n=>Number.isFinite(n) && Math.abs(n)<=1e15;
const round=x=>Math.round(x*100)/100;
const check=ok=>requireValue(ok,'Unsupported Galaxy evidence');
const layerKeys=['layer','visibility','edit','name','field','operator','value','color','shape','unknown','done','delete'];
const starKeys=['details','heading','sites','reload','derive','near','enter','neighbor','visited','overlap'];
const switches=['viewing','returning','visibility','unknown'];
const pageId=s=>Number.isInteger(Number(s)) && Number(s)>=1 && Number(s)<=maxPage && String(Number(s))===s;
function systemPage(parts) {
  return parts.length===2 && systemId(parts[0]) && pageId(parts[1]);
}
function ageRef(ref) {
  const [source,...parts]=ref.split('/');
  if (source==='waypoints') return systemPage(parts);
  if (source==='universe' || source==='faction-hq') return parts.length===0;
  if (parts.length!==1) return false;
  const [id]=parts;
  if (source==='geometry' || source==='summary') return systemId(id);
  if (source==='systems' || source==='factions') return pageId(id);
  if (source==='market' || source==='gate') {
    const system=systemReference(id);
    return system!==null && waypointId(id,system);
  }
  return false;
}
function validateScene(scene) {
  fields(scene,'frame reset camera plot stars omitted items');
  const {frame,reset,camera,plot,stars,omitted,items}=scene;
  check(Array.isArray(frame) && frame.length===2 && frame.every(n=>Number.isInteger(n)&&n>0&&n<20000));
  check(typeof reset==='string' && /^\d{4}-\d\d-\d\d$/.test(reset));
  check(Array.isArray(camera) && camera.length===4 && camera.every(number) && camera[2]>0 && camera[2]<=4096 && camera[3]>0);
  check(Array.isArray(plot) && plot.length===4 && plot.every(number) && plot[2]>0 && plot[3]>0);
  check(Array.isArray(stars) && stars.length<=300 && Number.isInteger(omitted) && omitted>=0 && omitted<=50000);
  const seen=new Set();
  for (const row of stars) {
    check(Array.isArray(row) && row.length===6);
    const [id,x,y,selected,hot,rings]=row;
    check(systemId(id) && !seen.has(id) && [x,y].every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e9)
      && typeof selected==='boolean' && typeof hot==='boolean' && typeof rings==='string' && /^[0-9a-e]{0,24}$/.test(rings));
    seen.add(id);
    const [u,v]=project(scene,row);
    check(u>=0 && v>=0 && u<=frame[0] && v<=frame[1] && inside(plot,u,v));
  }
  check(Array.isArray(items) && items.length>0 && items.length<=300);
  for (const item of items) {
    fields(item,'key ref box state');
    const {key,ref,box,state}=item;
    check(typeof key==='string' && Object.hasOwn(labels,key) && !['star','group'].includes(key));
    check(typeof ref==='string' && (layerKeys.includes(key)?/^[a-f0-9-]{36}$/.test(ref):
      starKeys.includes(key)?systemId(ref):key==='page'?pageId(ref):
      key==='read'?systemPage(ref.split('/')):key==='age'?ageRef(ref):ref===''));
    check(key==='age'?['recent','stale'].includes(state):switches.includes(key)?typeof state==='boolean':state===null);
    check(Array.isArray(box)&&box.length===4&&box.every(number)&&box[0]>=0&&box[1]>=0&&box[2]>0&&box[3]>0
      && box[0]+box[2]<=frame[0]+.02 && box[1]+box[3]<=frame[1]+.02);
  }
}
function inside([x,y,w,h],u,v) {return u>=x && u<=x+w && v>=y && v<=y+h;}
function project({plot:[x,y,w,h],camera:[cx,cy,,scale]},[,a,b]) {
  return [x+w/2+(a-cx)*scale,y+h/2-(b-cy)*scale];
}

export function freezeGalaxy(root,plot,reset,camera,scale,stars,selected,hot,matches,palette) {
  const frame=[innerWidth,innerHeight], items=[];
  const area=plot.getBoundingClientRect(), clip=root.querySelector('.star-inspector');
  const scene={frame,reset,camera:[camera.x,camera.y,camera.zoom,scale],
    plot:[area.x,area.y,plot.clientWidth,plot.clientHeight],stars:[],omitted:0,items};
  const outer=root.getBoundingClientRect();
  const rect=clip.getBoundingClientRect();
  for (const element of root.querySelectorAll('canvas,button,p,h3,h4,label,time,span,select,input,section')) {
    const registration=registry.get(element);
    if (!registration || !element.checkVisibility({visibilityProperty:true,opacityProperty:true})) continue;
    const b=element.getBoundingClientRect(), limit=clip.contains(element)?rect:outer;
    const left=Math.max(0,b.left,limit.left), top=Math.max(0,b.top,limit.top);
    const width=Math.min(frame[0],b.right,limit.right)-left, height=Math.min(frame[1],b.bottom,limit.bottom)-top;
    if (width<1 || height<1) continue;
    const {key,ref,state}=registration;
    items.push({key,ref:typeof ref==='function'?ref():ref,state:typeof state==='function'?state():state,box:[left,top,width,height].map(round)});
  }
  if (items.some(i=>i.key==='map')) {
    for (const {symbol,x,y,type} of stars.values()) {
      const row=[symbol,x,y,symbol===selected,hot({symbol,type}),
        (matches.get(symbol)??[]).map(rule=>(5*shapes.indexOf(rule.shape)+palette.indexOf(rule.color)).toString(16)).join('')];
      const [u,v]=project(scene,row);
      if (inside(scene.plot,u,v) && inside([0,0,...frame],u,v)) scene.stars.push(row);
    }
  }
  return scene;
}

// Keep all public points while aiming. Retain the nearest neighborhoods first,
// then a bounded sample for context. No raw index or hidden star is exported.
function compact(scene,marks) {
  if (scene.stars.length<=300) return scene;
  const keep=new Set(scene.stars.filter(s=>s[3]));
  for (const m of marks.slice(0,100)) {
    const [a,b]=m.shape==='arrow'?m.path.at(-1):m.point;
    const nearby=nearest(scene,a*scene.frame[0],b*scene.frame[1]);
    for (const s of nearby.slice(0,2)) keep.add(s);
  }
  const step=Math.max(1,Math.ceil(scene.stars.length/(300-keep.size)));
  for (let i=0;i<scene.stars.length && keep.size<300;i+=step) keep.add(scene.stars[i]);
  return {...scene,stars:scene.stars.filter(s=>keep.has(s)),omitted:scene.stars.length-keep.size};
}
function nearest(scene,u,v) {
  const distances=[];
  for (const row of scene.stars) {
    const [x,y]=project(scene,row);
    const d=Math.hypot(u-x,v-y);
    if (d<=9) distances.push([row,d]);
  }
  return distances.sort((a,b)=>a[1]-b[1]).map(pair=>pair[0]);
}
function hit(scene,[a,b]) {
  const [u,v]=[a*scene.frame[0],b*scene.frame[1]];
  const item=scene.items.findLast(i=>inside(i.box,u,v));
  if (!item) return {control:null,target:null,reason:'Unbound layout region or missing control'};
  let {key,ref}=item;
  // The headquarters row can originate from private fleet context.
  if (key==='age' && ref==='faction-hq') {
    return {control:null,target:null,reason:'Unresolved faction headquarters age · object identity withheld'};
  }
  if (key==='map') {
    const [one,two]=nearest(scene,u,v);
    if (one) {
      key=two && one[1]===two[1] && one[2]===two[2]?'group':'star';
      ref=key==='star'?one[0]:one[1]+'/'+one[2];
    }
  }
  return {control:'control/'+key,target:'instance/'+key+(ref?'/'+scene.reset+'/'+ref.toLowerCase():''),reason:null};
}
function title(item) {
  if (item.key==='age') return labels.age+' · '+item.ref.replaceAll('/',' ')+' · '+item.state;
  return labels[item.key]+(starKeys.includes(item.key) || ['read','page'].includes(item.key)?' '+item.ref:'')+
    (item.state===null?'':item.state?' · on':' · off');
}
function draw(scene) {
  let content='<rect width="100%" height="100%" fill="#101d2b"/>';
  for (const item of scene.items) {
    const {key,box:[x,y,w,h]}=item;
    const backdrop=['details','layer','map'].includes(key);
    content+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+
      (backdrop?'#081520':item.state===true?'#155957':'#1b3843')+'" stroke="#557884"/>';
    if (key==='details' && h>32) content+='<path d="M'+x+' '+y+' v'+h+'" stroke="#ffc88c" stroke-width="3"/>';
    if (backdrop || w<10 || h<8) continue;
    const text=title(item), size=Math.min(15,h*.65,w/(text.length*.56));
    content+='<text x="'+(x+w/2)+'" y="'+(y+h/2+size*.32)+'" text-anchor="middle" font-family="system-ui" font-size="'+size+'" fill="#e3f6fa">'+xml(text)+'</text>';
  }
  for (const row of scene.stars) {
    const [x,y]=project(scene,row);
    const [, , ,selected,hot,rings]=row;
    content+='<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+(hot?2.5:1.7)+'" fill="'+(hot?'#ffc974':'#9ec9d6')+'"/>';
    if (selected) content+='<circle cx="'+round(x)+'" cy="'+round(y)+'" r="9" fill="none" stroke="#fff"/>';
    // Bound the vector expansion even when all 24 layers match every star.
    for (const [i,code] of [...rings.slice(0,3)].entries()) {
      const marker=parseInt(code,16), shape=shapes[Math.floor(marker/5)], r=3+i*2;
      const path=shape==='ring' ? '<circle r="'+r+'"' : shape==='square'
        ? '<rect x="'+(-r)+'" y="'+(-r)+'" width="'+(2*r)+'" height="'+(2*r)+'"'
        : '<path d="M-'+r+' 0H'+r+'M0 -'+r+'V'+r+'"';
      content+=path+' transform="translate('+round(x)+' '+round(y)+')" fill="none" stroke="'+colors[marker%5]+'"/>';
    }
  }
  return content;
}
export function galaxyProfile(isolated) {
  const manifest={...stamp.manifest,...(isolated?stamp.isolated:stamp.public)};
  const evidence={
    method:'registered reconstruction',coordinates:'CSS px from viewport top left, annotation paths normalized',
    camera:['center x (gu)','center y (gu)','zoom','CSS px per gu'],orientation:'north up, east right',
    selection:'observed geometry',bindings:'declared',canonical:'inapplicable',dodge:'inapplicable',
    reason:'Presentation sidecar, no gameplay definition',triage:'unresolved',acceptance:'unresolved',
    sources:stamp.producers
  };
  return sceneProfile({manifest,evidence,title:'SpaceTraders / Galaxy · '+(isolated?'isolated':'public'),
    disclosure:'Public geometry and control labels only. Private overlays, names and values omitted. First three matching markers only.',
    paths:stamp.producers.map(({path,blob})=>path+' · '+blob),
    mapping:'Bindings declared. DODGE and canonical gameplay definitions inapplicable. Triage and human acceptance unresolved.',
    validateScene,hit,draw,compact,
    describe:m=>m.target?labels[m.control.slice(8)]+' · '+m.target.slice(9):m.reason,
    caption:s=>'Reset '+s.reset+' · zoom '+round(s.camera[2])+'× · '+s.omitted+' visible stars omitted'});
}

let session;
export function galaxyFeedback() {
  session??=feedbackSession(galaxyProfile(location.origin==='https://thefountain-fleet.pages.dev'));
  return session;
}
export function clearFeedback() {session?.clear();}
