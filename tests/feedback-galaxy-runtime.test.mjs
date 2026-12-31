import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {galaxyProfile} from '../game/spacetraders/feedback.mjs';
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
