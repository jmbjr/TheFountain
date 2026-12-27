import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {epoch,status} from './spacetraders-public-fixture.mjs';
import {syntheticIndex} from './galaxy-fixture.mjs';
import {visibility} from './galaxy-review-browser.mjs';

export async function exploreStars(browser,home,touch,t) {
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:900},hasTouch:touch,isMobile:touch});
  const pack=syntheticIndex(status.resetDate,epoch), selected=[], calls=[], errors=[];
  let now=epoch, hold, backoff=false, siteType='MOON';
  page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  try {
    await page.clock.setFixedTime(now);
    await page.route('**/reset-index.mjs',route=>route.fulfill({contentType:'text/javascript',body:'export const resetIndex = '+JSON.stringify(pack)}));
    await page.route('https://api.spacetraders.io/v2/**',async route=>{
      const req=route.request(), path=req.url().split('/v2/')[1];
      assert.equal(req.method(),'GET'); assert.ok(!req.headers().authorization && !req.headers().cookie);
      calls.push(path);
      const reply=json=>route.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}});
      if (!path) return reply({...status,stats:{systems:pack.total}});
      const [,id,sub]=path.split('/'), star=pack.stars.find(s=>s[0]===id);
      const [symbol,x,y,type]=star;
      const waypoint={symbol:id+'-A',systemSymbol:id,type:siteType,x:1,y:2,traits:[{symbol:'MARKETPLACE'}],orbitals:[]};
      if (sub) return reply({data:[waypoint],meta:{page:1,total:1,limit:20}});
      if (hold) { const wait=hold; hold=null; await wait; }
      if (backoff) return route.fulfill({status:429,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'Retry-After','Retry-After':'3'},json:{}});
      return reply({data:{symbol,x,y,type,name:'Star '+symbol,sectorSymbol:'X1',waypoints:[waypoint],
        factions:[],extra:'SYNTHETIC_PRIVATE_MARKER'}});
    });
    const act=async locator=>touch?locator.tap():locator.press('Enter');
    const button=name=>page.getByRole('button',{name,exact:true});
    const inspect=id=>act(page.locator('.map-picks button').filter({hasText:new RegExp('^'+id+' ·')}));
    const heading=page.locator('.map-detail h3');
    const summary=page.locator('time[data-label="System summary"]');
    const exportView=async()=>{
      const wait=page.waitForEvent('download'); await act(button('Save galaxy view'));
      const d=await wait;
      return JSON.parse(await readFile(await d.path(),'utf8'));
    };
    await page.goto(home+'spacetraders/map.html?scale=galaxy');
    await page.getByText(/Full galaxy · 7,048/).waitFor();
    const map=await page.locator('canvas').boundingBox(), side=await page.locator('.star-inspector').boundingBox();
    assert.ok(touch ? side.y>=map.y+map.height : side.x>=map.x+map.width);
    for (let i=0;i<5;i++) {
      const choices=await page.locator('.map-picks button').allTextContents();
      const id=choices.map(s=>s.split(' · ')[0]).find(id=>!selected.includes(id));
      if (i) { now+=10000; await page.clock.setFixedTime(now); }
      await inspect(id); await summary.waitFor(); selected.push(id);
    }
    const received=await exportView();
    assert.equal(received.observations.filter(r=>r.kind==='system').length,5);
    assert.equal(calls.length,6);
    await act(button('Revisit '+selected[0])); assert.equal(await heading.textContent(),selected[0]);
    assert.equal(calls.length,6);
    now+=70000; await page.clock.setFixedTime(now);
    await act(button('Refresh star details'));
    await page.waitForFunction(at=>document.querySelector('time[data-label="System summary"]')?.dataset.at===String(at),now);
    const refreshed=await exportView();
    const times=v=>v.observations.filter(r=>r.kind==='system').map(r=>r.at);
    assert.deepEqual(times(refreshed).slice(1),times(received).slice(1));
    assert.equal(times(refreshed)[0],now);
    await act(button('Read waypoint details · page 1')); await page.locator('time[data-label^="Waypoint details"]').waitFor();
    await act(page.getByRole('button',{name:/^Layer from /})); await act(button('Done'));
    await act(button('Add layer')); await page.getByLabel('Filter field').selectOption('waypoint type');
    await page.getByLabel('Filter value').fill('MOON');
    await page.getByLabel('Layer name').fill('Moons'); await page.getByLabel('Layer name').press('Tab');
    await page.getByLabel('Mark unknowns with a slash').check();
    await act(button('Done'));
    await page.getByText(/Moons · 5 matches · 0 nonmatches · 7043 unknown/).waitFor();
    await act(page.getByRole('button',{name:/^[+○□] Moons$/}));
    await act(button('Zoom to neighborhood'));
    const file=await exportView();
    assert.equal(file.layers.length,2); assert.equal(file.layers[1].enabled,false); assert.equal(file.layers[1].showUnknown,true);
    assert.ok(!JSON.stringify(file).includes('SYNTHETIC_PRIVATE_MARKER'));
    const load=async v=>page.getByLabel('Open reset index').setInputFiles({name:'view.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});
    await page.reload(); await page.getByText(/Full galaxy/).waitFor(); await load(file);
    await page.getByText('Saved galaxy view restored.').waitFor();
    assert.deepEqual(await exportView(),file);
    // A later chart visit must not become a second source on future galaxy mounts.
    now+=10000; await page.clock.setFixedTime(now); siteType='PLANET';
    await act(button('Enter system chart'));
    await page.getByText(/1 mapped here · 1 detailed/).waitFor();
    await act(button('Back to galaxy'));
    assert.equal((await exportView()).observations.find(r=>r.symbol===file.selected && r.kind==='system').at,now);
    siteType='MOON';
    const frozen=structuredClone(file);
    frozen.preferences={viewing:false,returning:false}; frozen.layers[1].enabled=true;
    await load(frozen); await page.getByText('Saved galaxy view restored.').waitFor();
    const beforeResume=calls.length;
    await visibility(page,true); await visibility(page,false);
    assert.equal(calls.length,beforeResume);
    assert.equal((await exportView()).observations.find(r=>r.symbol===file.selected && r.kind==='system').at,
      frozen.observations.find(r=>r.symbol===file.selected && r.kind==='system').at);
    await page.getByText(/Moons · 5 matches · 0 nonmatches · 7043 unknown/).waitFor();
    assert.deepEqual(await exportView(),frozen);
    await load(file); await page.getByText('Saved galaxy view restored.').waitFor();
    const conflict=structuredClone(file);
    conflict.observations.find(r=>r.kind==='system').x+=1000;
    for (const bad of [conflict,{...file,reset:'2020-01-01'},{...file,credentials:'SYNTHETIC_PRIVATE_MARKER'}]) {
      await load(bad); await page.getByText(/invalid saved view/).waitFor();
      assert.deepEqual(await exportView(),file);
    }
    // A late read cannot repaint another selected star's inspector.
    let release; hold=new Promise(resolve=>{release=resolve;});
    const inflight=page.waitForRequest(r=>r.url().endsWith('/systems/'+selected[0]));
    await act(button('Refresh star details')); await inflight;
    await act(button('Revisit '+selected[1])); release();
    await page.getByText('Name · Star '+selected[1],{exact:true}).waitFor();
    backoff=true; await act(button('Refresh star details')); await page.getByText(/Reads paused · retry/).waitFor();
    assert.equal(await heading.textContent(),selected[1]);
    now+=5000; await page.clock.setFixedTime(now); backoff=false;
    await page.getByRole('button',{name:'Refresh star details',disabled:false}).waitFor(); await act(button('Refresh star details'));
    await page.waitForFunction(at=>document.querySelector('time[data-label="System summary"]')?.dataset.at===String(at),now);
    const viewing=page.getByLabel('Auto-refresh while viewing'), returning=page.getByLabel('Refresh when I return');
    for (const foreground of [false,true]) for (const resume of [false,true]) {
      await viewing.setChecked(foreground); await returning.setChecked(resume);
      const before=calls.length; await visibility(page,true);
      now+=180000; await page.clock.setFixedTime(now); await visibility(page,false);
      await heading.waitFor(); await page.waitForTimeout(1650);
      assert.equal(calls.length,before+Number(resume));
      assert.ok(await viewing.isChecked()===foreground && await returning.isChecked()===resume);
      now+=125000; await page.clock.setFixedTime(now); await page.waitForTimeout(1650);
      assert.equal(calls.length,before+Number(resume)+Number(foreground));
    }
    assert.equal(await heading.textContent(),selected[1]); assert.deepEqual(errors,[]);
    t.diagnostic('7,048 plotted, five system GETs, revisit zero, targeted re-read one; four refresh combinations and JSON round trip.');
  } finally { await page.close(); }
}

export async function partialSavedView(browser,home) {
  const page=await browser.newPage();
  const id='X1-UNPLOTTED', calls=[];
  const data=syntheticIndex(status.resetDate,epoch,20).stars.map(([symbol,x,y,type])=>({symbol,x,y,type}));
  try {
    await page.clock.setFixedTime(epoch);
    await page.route('https://api.spacetraders.io/v2/**',route=>{
      const path=route.request().url().split('/v2/')[1]; calls.push(path);
      assert.ok(!route.request().headers().authorization);
      const headers={'Access-Control-Allow-Origin':'*'};
      if (!path) return route.fulfill({headers,json:{...status,stats:{systems:7048}}});
      if (path==='systems/'+id) return route.fulfill({headers,status:404,json:{}});
      assert.equal(path,'systems?page=1&limit=20');
      return route.fulfill({headers,json:{data,meta:{total:7048,page:1,limit:20}}});
    });
    await page.goto(home+'spacetraders/map.html?place='+id);
    await page.getByText(/Read incomplete/).waitFor();
    await page.getByRole('button',{name:'Zoom out to galaxy'}).click();
    await page.getByText(/Partial galaxy · 20 of/).waitFor();
    const before=calls.length;
    const download=page.waitForEvent('download');
    await page.getByRole('button',{name:'Save galaxy view'}).click();
    const buffer=await readFile(await (await download).path());
    const file=JSON.parse(buffer);
    assert.equal(file.selected,id); assert.equal(file.stars.length,20);
    assert.ok(!file.stars.some(row=>row[0]===id));
    await page.getByLabel('Open reset index').setInputFiles({name:'partial.json',mimeType:'application/json',buffer});
    await page.getByText('Saved galaxy view restored.').waitFor();
    await page.getByText(id+' · galactic coordinates unknown').waitFor();
    assert.equal(calls.length,before);
  } finally { await page.close(); }
}
