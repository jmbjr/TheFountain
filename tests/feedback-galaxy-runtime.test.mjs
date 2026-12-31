import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {layerControls} from '../game/spacetraders/galaxy-layers.mjs';
import {galaxyProfile,freezeGalaxy} from '../game/spacetraders/feedback.mjs';
import {investigation} from '../framework/feedback/v2/scenes.mjs';
import {links,adjacent} from '../framework/feedback/v2/graph.js';
import {resolvePredecessor} from '../framework/feedback/v2/report.js';
import {validateLedger} from '../framework/feedback/v2/ledger.js';
import {inspect,encodings} from './fleet-evidence.mjs';

const profile=galaxyProfile(false);
const frame=[400,800];
const scene={frame,reset:'2030-01-01',camera:[0,0,2,1],plot:[20,50,360,300],omitted:0,
  stars:[['X1-ARC',0,0,true,false,''],['X1-A',0,0,false,false,''],['X1-B',100,0,false,true,'2']],
  items:[{key:'map',ref:'',box:[20,50,360,300],state:null},{key:'in',ref:'',box:[20,360,80,44],state:null}]};
const mark=(x,y)=>{const point=[x/400,y/800];return {id:'mark/'+crypto.randomUUID(),point,path:[point],
  frame,context:null,attachment:null,shape:'pin',...profile.hit(scene,point)};};
const note=(words,...marks)=>({scene,words,marks,id:'observation/'+crypto.randomUUID()});
function book() {
  const b=investigation(profile);
  b.start(frame);
  b.keep(note('Keep both stars visible.',mark(200,200),mark(300,200),mark(50,380),mark(0,0)));
  return b;
}
test('Galaxy · shared graph, historical bindings, typed triage and immutable transfer',async()=>{
  execFileSync('python3',['tools/stamp_galaxy_feedback.py']);
  const b=book();
  const first=await b.preview(), n=first.sealed.observations[0];
  assert.deepEqual(n.marks.map(m=>m.control),['control/group','control/star','control/in',null]);
  assert.match(first.text,/Overlapping stars/);
  const graph=links(first.sealed);
  let id=n.id;
  const path=[n.id];
  for (const kind of ['annotates','selects','instance-of','implemented-by','implemented-in']) {
    id=adjacent(graph,id).find(e=>e[1]===kind)[2];
    path.push(id);
  }
  assert.equal(id,'blob/'+profile.manifest.renderer.blob);
  while(path.length>1) {
    const here=path.pop();
    assert.ok(adjacent(graph,here,true).some(([from])=>from===path.at(-1)));
  }
  const ledger={version:2,report:first.sealed.id,revision:first.sealed.revision,build:profile.manifest.build,
    nodes:[{type:'role',id:'role/test'}],records:[{id:'entry/triage',kind:'interpreted-as',
      from:n.id,to:null,owner:'role/test',state:'unresolved',reason:'Synthetic exercise'}]};
  validateLedger(ledger,first.sealed,[]);
  b.commit(first);
  assert.equal((await b.preview()).text,first.text);
  const other=book();
  await other.read(first.text);
  other.keep({...n,words:'Two stars overlap.'});
  const next=await other.preview();
  assert.equal(next.sealed.predecessor,first.sealed.revision);
  assert.throws(()=>validateLedger(ledger,next.sealed,[]));
  assert.equal((await resolvePredecessor(next.sealed,[first.sealed],profile.render)).state,'resolved');
  assert.equal((await b.preview()).text,first.text);
  await assert.rejects(other.read(first.text+' '));
  await assert.rejects(investigation(galaxyProfile(true)).read(first.text));
  assert.equal((await other.preview()).text,next.text);
});
test('Galaxy · synthetic leakage rejection, closed geometry and no echo',async()=>{
  const b=book(), before=await b.preview();
  const marker=randomBytes(36).toString('base64url');
  for (const value of encodings(marker)) {
    assert.throws(()=>inspect([marker],[value]),/withheld/);
    assert.throws(()=>b.keep(note(value)),/private|sensitive/);
  }
  const altered=structuredClone(b.notes()[0]);
  altered.scene.items[0].secret=marker;
  assert.throws(()=>b.keep(altered));
  assert.throws(()=>b.keep(note('Swapped.',{...mark(300,200),control:'control/group'})));
  const after=await b.preview();
  inspect([marker],[after.text]);
  assert.equal(after.text,before.text);
});
test('Galaxy · dense sampling keeps the selected position, oversize rejection leaves a downloadable draft',async()=>{
  const b=book();
  const dense={...scene,stars:Array.from({length:7048},(_,i)=>['X1-S'+i,i%300-150,Math.floor(i/300),false,false,''])};
  const point=[(200+147)/400,(200-19)/800];
  const m={...mark(347,181),...profile.hit(dense,point)};
  const sampled=profile.compact(dense,[m]);
  assert.ok(sampled.omitted>6000 && sampled.stars.length<=300);
  assert.deepEqual(profile.hit(sampled,point),profile.hit(dense,point));
  b.keep({...note('Dense stars',m),scene:sampled});
  const valid=await b.preview();
  const huge=note('Test size',...Array.from({length:100},()=>{
    const m=mark(50,380);
    return {...m,shape:'freehand',path:[m.point,...Array(255).fill([.123456789012345,.97654321098765])]};
  }));
  assert.throws(()=>b.keep(huge),/bytes/);
  assert.equal((await b.preview()).text,valid.text);
  b.keep(note('Shorter.'));
  assert.ok(b.usage()<1000000);
});

test('Galaxy · age occurrences survive redraw, rotation and ageing, with reversible links',async()=>{
  const b=investigation(profile);
  b.start(frame);
  function capture(ref,state='recent',size=frame,reset=scene.reset) {
    const box=[size[0]/2-50,size[1]/2-10,100,20];
    const frozen={...scene,stars:[],frame:size,reset,items:[{key:'age',ref,state,box}]};
    const m={...mark(200,400),frame:size,...profile.hit(frozen,[.5,.5])};
    b.keep({...note('Move the freshness indicator.',m),scene:frozen});
    return m.target;
  }
  const a=capture('summary/X1-ARC'), other=capture('summary/X1-NEAR');
  assert.equal(a,'instance/age/2030-01-01/summary/x1-arc');
  assert.notEqual(a,other);
  assert.equal(a,capture('summary/X1-ARC','stale',[800,400]));
  assert.notEqual(a,capture('summary/X1-ARC','recent',frame,'2030-02-01'));
  const refs=['geometry/X1-ARC','geometry/X1-NEAR','waypoints/X1-ARC/1','waypoints/X1-ARC/2',
    'waypoints/X1-NEAR/1','market/X1-ARC-A','market/X1-ARC-B','gate/X1-ARC-A','gate/X1-ARC-B',
    'systems/1','systems/10','factions/1','factions/2','universe'];
  assert.equal(new Set(refs.map(ref=>capture(ref))).size,refs.length);
  assert.equal(capture('faction-hq'),null);
  for (const ref of ['summary-recent','summary','summary/X1-ARC/','geometry/X1','market/X1-ARC',
    'gate/null-ABC','waypoints/X1-ARC/0','systems/01','factions/11','universe/1','faction-hq/ABC']) {
    assert.throws(()=>capture(ref));
  }
  assert.throws(()=>capture('universe',true));
  const file=await b.preview();
  await b.read(file.text);
  const notes=b.notes(), edges=links(file.sealed);
  assert.match(notes.at(-1).marks[0].reason,/Unresolved/);
  assert.deepEqual(notes.slice(0,3).map(n=>n.scene.items[0].state),['recent','recent','stale']);
  for (const [target,indices] of [[a,[0,2]],[other,[1]]]) {
    assert.deepEqual(adjacent(edges,target),[[target,'instance-of','control/age']]);
    const ids=adjacent(edges,target,true).map(([mark])=>adjacent(edges,mark,true)[0][0]);
    assert.deepEqual(ids,indices.map(i=>notes[i].id));
    for (const i of indices) assert.deepEqual(adjacent(edges,notes[i].marks[0].id),
      [[notes[i].marks[0].id,'selects',target]]);
  }
});

test('Scene · repeat dispatch, expiry before dispatch, immutable successor and reopen',async()=>{
  const b=book(), first=await b.preview(), copies=[];
  const download=p=>b.commit(p,()=>copies.push(p.text));
  const n=b.notes()[0];
  assert.throws(()=>b.commit(first,()=>{throw Error('Blocked');}),/Blocked/);
  b.keep({...n,words:'Another wording.'});
  assert.equal((await b.preview()).sealed.predecessor,null);
  assert.throws(()=>download(first),/expired/);
  b.keep(n);
  const preview=await b.preview();
  download(preview);
  download(preview);
  assert.deepEqual(copies,[first.text,first.text]);
  assert.equal((await b.preview()).text,first.text);
  const inFlight=b.preview();
  b.keep({...n,words:'Give each star a different outline.'});
  const late=await inFlight;
  assert.throws(()=>download(late),/expired/);
  assert.throws(()=>download(preview),/expired/);
  const next=await b.preview();
  download(next);
  download(next);
  assert.deepEqual(copies,[first.text,first.text,next.text,next.text]);
  assert.equal(next.sealed.predecessor,first.sealed.revision);
  assert.notEqual(next.sealed.revision,first.sealed.revision);
  await b.read(first.text);
  assert.throws(()=>download(next),/expired/);
  assert.equal((await b.preview()).text,first.text);
  await b.read(next.text);
  assert.equal((await b.preview()).text,next.text);
  assert.equal((await resolvePredecessor(next.sealed,[first.sealed],profile.render)).state,'resolved');
});

// Exercise the actual producer, including editor registrations, without
// relying on the Python generator's taxonomy or its ownership table.
test('Galaxy · match registered layer producers and source blobs on both targets',t=>{
  const nodes=[];
  const rect=()=>({left:0,top:0,right:90,bottom:20});
  class Element {
    children=[];
    constructor() {nodes.push(this);}
    setAttribute() {}
    append(...children) {this.children.push(...children);}
    replaceChildren(...children) {this.children=children;}
    get lastChild() {return this.children.at(-1);}
    checkVisibility() {return true;}
    getBoundingClientRect() {return rect();}
  }
  Object.assign(globalThis,{innerWidth:400,innerHeight:800,Option:Element,
    document:{createElement:()=>new Element(),createTextNode:()=>new Element()}});
  t.after(()=>{for (const k of ['innerWidth','innerHeight','Option','document']) delete globalThis[k];});
  const layers=[], ui=layerControls(new Element(),layers,()=>{});
  ui.add(); ui.add();
  const root={getBoundingClientRect:rect,querySelector:()=>root,contains:()=>true,querySelectorAll:()=>nodes};
  const frozen=freezeGalaxy(root,{getBoundingClientRect:()=>({x:0,y:0}),clientWidth:300,clientHeight:300},
    scene.reset,{x:0,y:0,zoom:1},1,[],null);
  const registered=new Set(frozen.items.map(i=>'control/'+i.key));
  assert.ok(registered.has('control/filters'));
  const toggles=frozen.items.filter(i=>i.key==='visibility');
  assert.equal(new Set(toggles.map(i=>i.ref)).size,2);
  for (const isolated of [false,true]) {
    const p=galaxyProfile(isolated), {edges,source,nodes}=p.manifest;
    const bindings=id=>adjacent(edges,id).filter(e=>e[1]==='implemented-by').map(e=>e[2]);
    for (const {id} of nodes.filter(n=>n.type==='control')) {
      const expected=registered.has(id)?['binding/galaxy-layers']:['binding/galaxy-view'];
      if (['control/star','control/group'].includes(id)) expected.push('binding/feedback');
      assert.deepEqual(bindings(id),expected,id);
    }
    assert.deepEqual(new Set(adjacent(edges,'binding/galaxy-layers',true).map(e=>e[0])),registered);
    for (const {path,blob} of p.evidence.sources) {
      const bytes=readFileSync(path);
      assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),blob);
      const binding='binding/'+path.split('/').at(-1).replace('.mjs','');
      assert.deepEqual(adjacent(edges,binding),[[binding,'implemented-in','blob/'+blob],[binding,'built-from','source/'+source]]);
      assert.ok(adjacent(edges,'blob/'+blob,true).some(e=>e[0]===binding));
    }
  }
});
