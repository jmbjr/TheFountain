import assert from 'node:assert/strict';
import test from 'node:test';
import {parseIndex,extent,separation} from '../game/spacetraders/galaxy.mjs';
import {observe} from '../game/spacetraders/universe.mjs';
import {publicClient} from '../spacetraders/public.mjs';
import {syntheticIndex} from './galaxy-fixture.mjs';
import {epoch,status} from './spacetraders-public-fixture.mjs';

const current={reset:status.resetDate,next:epoch+86400000,systems:7048};
test('complete reset geometry is bounded, projected, and tied to live status',()=>{
  const pack=syntheticIndex(current.reset,epoch), stars=parseIndex(pack,current,epoch);
  assert.equal(stars.size,7048);
  const bounds=extent(stars);
  assert.ok(bounds.rim>2000 && bounds.width>3900);
  assert.equal(separation(stars.get('X1-ARC'),stars.get('X1-NEAR')),'2.2 gu NE');
  const row=pack.stars[0];
  for (const update of [{format:0},{at:epoch+1},{at:Date.parse(current.reset)-1},{reset:'2029-12-31'},
      {total:9999},{stars:[]},{stars:[row,...pack.stars.slice(0,-1)]}])
    assert.throws(()=>parseIndex({...pack,...update},current,epoch));
  assert.throws(()=>parseIndex(pack,current,current.next));
  for (const bad of [['X1-ARC',1,NaN,'RED_STAR'],['/other',1,2,'RED_STAR'],[...row,'extra']])
    assert.throws(()=>parseIndex({...pack,stars:[bad,...pack.stars.slice(1)]},current,epoch));
});
test('public geometry and gate reads omit credentials, reject malformed evidence, honor a shared hold',async()=>{
  const data={symbol:'X1-ARC-G',connections:['X1-AWAY-G']};
  const query={kind:'gate',system:'X1-ARC',waypoint:data.symbol};
  const seen=observe(query,{data},epoch,current.reset);
  assert.deepEqual(seen.connections,data.connections);
  for (const body of [{...data,symbol:'X1-OTHER-X'},{...data,connections:['X1-ARC']},{...data,connections:null}])
    assert.throws(()=>observe(query,{data:body},epoch,current.reset));
  let calls=0, clock=epoch;
  const client=publicClient(async(url,options)=>{
    ++calls;
    assert.equal(options.headers,undefined);
    assert.equal(options.redirect,'error'); assert.equal(options.credentials,'omit');
    if (calls===1) {
      assert.ok(url.endsWith('/systems/X1-ARC/waypoints/X1-ARC-G/jump-gate'));
      return Response.json({data});
    }
    assert.ok(url.endsWith('/systems?page=1&limit=20'));
    return new Response('',{status:429,headers:{'Retry-After':'90'}});
  },()=>clock,ms=>{clock+=ms;});
  await client.read(query,current.reset);
  await assert.rejects(client.read({kind:'systems',page:1},current.reset));
  await assert.rejects(client.read(query,current.reset));
  assert.equal(client.wait(),90); assert.equal(calls,2);
  for (const extra of [{...query,waypoint:'X1-OTHER-G'},{...query,method:'GET'},{kind:'systems',page:11}])
    assert.throws(()=>client.read(extra,current.reset));
});

test('public typed filters preserve unknown, empty lists, zero, false and partial page evidence',async()=>{
  const {matchStar}=await import('../game/spacetraders/galaxy-notebook.mjs');
  const star={symbol:'X1-ARC',x:0,y:3,type:'RED_STAR'};
  const waypoint={symbol:'X1-ARC-A',type:'MOON',x:0,y:2,orbitals:[],orbits:null};
  const summary={kind:'system',waypointsKnown:true,waypoints:[waypoint],factions:[],name:null};
  const details={kind:'waypoints',rows:[{...waypoint,construction:false,traits:null}]};
  const rule=(field,value,op='=',observations=[summary,details])=>matchStar({field,value,op},star,observations);
  assert.equal(rule('x',0,'≤'),'match');
  assert.equal(rule('name','Sol'),'unknown');
  assert.equal(rule('factions','X'),'miss');
  assert.equal(rule('waypoint orbitals','X1-ARC-B'),'miss');
  assert.equal(rule('waypoint orbits','X1-ARC-B'),'unknown');
  assert.equal(rule('construction','false'),'match');
  assert.equal(rule('trait','MARKETPLACE'),'unknown');
  assert.equal(rule('construction','true','=',[summary]),'unknown');
  assert.equal(rule('waypoint count',1,'≥'),'match');
  assert.equal(rule('waypoint count',0,'=',[{...summary,waypointsKnown:false,waypoints:[]}]),'unknown');
  assert.equal(rule('waypoint x',0),'match');
});
