import test from 'node:test';
import assert from 'node:assert/strict';
import {observe} from '../game/spacetraders/universe.mjs';
import {groups, joinPage, distance, roles, markers} from '../game/spacetraders/atlas.mjs';
import {publicClient} from '../spacetraders/public.mjs';
import {epoch, orientationRoutes, status} from './spacetraders-public-fixture.mjs';

const system = 'X1-ARC', reset = status.resetDate, routes = orientationRoutes();
const star = observe({kind:'system',system},routes.get('systems/'+system),epoch,reset);
const page = observe({kind:'waypoints',system,page:1},routes.get('systems/'+system+'/waypoints?page=1&limit=20'),epoch+1000,reset);
test('local/galactic frames, explicit orbitals, ship positions and source roles', () => {
  const [a,m,b,e] = star.waypoints;
  assert.deepEqual([star.x,star.y],[-125,60]);
  assert.deepEqual(groups(star.waypoints)[0].members,[a,m]);
  assert.equal(m.orbits,a.symbol);
  const ship = {id:'DAWN-2',place:b.symbol};
  assert.equal(distance(ship,star.waypoints,a),5);
  assert.equal(distance(ship,star.waypoints,m),5);
  assert.equal(distance({...ship,route:{to:b.symbol}},star.waypoints,b),null);
  assert.equal(distance({...ship,place:'X1-AWAY-A'},star.waypoints,a),null);
  const context = {ship,ships:[ship,{id:'DAWN-3',place:b.symbol,route:{to:b.symbol}}],
    targets:[b.symbol],home:a.symbol,factionHQ:'X1-AWAY'};
  assert.deepEqual(markers(b.symbol,context),['Selected ship DAWN-2','Delivery target']);
  assert.deepEqual(markers(a.symbol,context),['Personal HQ']);
  assert.deepEqual(markers(m.symbol,context),[]);
  for (const [w,label] of [[a,'Importer · demand'],[b,'Possible source · export'],[e,'Possible source · exchange']]) {
    const market = observe({kind:'market',system,waypoint:w.symbol},
      routes.get('systems/'+system+'/waypoints/'+w.symbol+'/market'),epoch,reset);
    assert.deepEqual(roles(w,market,'IRON_ORE'),[label]);
  }
  assert.deepEqual(roles(page.rows[3],null,'IRON_ORE'),['Possible mining site · common metals']);
  assert.deepEqual(roles(page.rows[3],null,'FOOD'),[]);
});

test('partial and conflicting joins preserve the last successful details atomically', () => {
  const details = new Map();
  for (const broken of [{...page,total:99},{...page,reset:'different'},
    {...page,rows:[page.rows[0],{...page.rows[1],x:99}]}]) {
    assert.throws(()=>joinPage(star,details,broken));
    assert.equal(details.size,0);
  }
  joinPage(star,details,page);
  assert.equal(details.get('X1-ARC-M').at,epoch+1000);
  assert.throws(()=>joinPage(star,details,page));
  assert.equal(details.size,4);
});

test('isolated public reader shares dispatch and provider holds without adding a header', async () => {
  let now=epoch, due=epoch+1000, calls=0;
  const budget={get:()=>due,set:n=>{due=n;}};
  const client=publicClient(async (url,options)=>{
    calls++;
    assert.equal(options.headers,undefined);
    assert.equal(options.credentials,'omit');
    assert.equal(now,epoch+1000);
    return new Response('',{status:502});
  },()=>now,ms=>{now+=ms;},budget);
  await assert.rejects(client.read({kind:'system',system},reset));
  assert.equal(due,now+300000);
  await assert.rejects(client.read({kind:'status'}));
  assert.equal(calls,1);
});

test('ST2C-R3 · stripped common metals qualify mining evidence independently of market evidence', () => {
  const site = {traits:['COMMON_METAL_DEPOSITS','STRIPPED']};
  assert.deepEqual(roles(site,null,'IRON_ORE'),['Depleted site · stripped common metals']);
  assert.deepEqual(roles(site,{exchange:['IRON_ORE']},'IRON_ORE'),
    ['Possible source · exchange','Depleted site · stripped common metals']);
  assert.deepEqual(roles(site,null,'FOOD'),[]);
});
