import assert from 'node:assert/strict';
import {epoch,status,orientationRoutes} from './spacetraders-public-fixture.mjs';
import {syntheticIndex,addNeighbor} from './galaxy-fixture.mjs';
import {gzipSync} from 'node:zlib';

export async function galaxyJourney(browser,home,touch,t) {
  const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:900},hasTouch:touch,isMobile:touch});
  try {
    const page=await context.newPage(), calls=[];
    page.setDefaultTimeout(7000);
    const index=syntheticIndex(status.resetDate,epoch);
    const source=JSON.stringify(index), routes=orientationRoutes(), failures=[];
    let changed=false;
    addNeighbor(routes);
    page.on('pageerror',e=>failures.push(e.name));
    await page.clock.setFixedTime(epoch);
    await context.route('**/*',async route=>{
      const req=route.request(), url=req.url();
      if (url===home+'game/spacetraders/reset-index.mjs')
        return route.fulfill({contentType:'text/javascript',body:'export const resetIndex = '+source});
      if (url.startsWith(home)) return route.continue();
      const base='https://api.spacetraders.io/v2/', path=url.slice(base.length);
      calls.push(path);
      assert.ok(url.startsWith(base) && req.method()==='GET' && !req.headers().authorization && !req.headers().cookie);
      const data=path?routes.get(path):{...status,stats:{systems:index.total},resetDate:changed?'2029-12-31':index.reset};
      if (!data) return route.abort();
      return route.fulfill({contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(data)});
    });
    const act=async name=>{
      const b=page.getByRole('button',{name,exact:typeof name==='string'});
      if (touch) await b.tap(); else await b.press('Enter');
    };
    await page.goto(home+'spacetraders/');
    const start=performance.now(), link=page.getByRole('link',{name:'Explore the galaxy →'});
    if (touch) await link.tap(); else await link.press('Enter');
    await page.getByText(/Full coverage · 7,048 \/ 7,048/).waitFor();
    t.diagnostic('Synthetic '+(touch?'touch':'keyboard')+' · '+gzipSync(source).length+' gzip bytes · '+Math.round(performance.now()-start)+' ms landing to full index · '+calls.length+' API GET');
    assert.deepEqual(calls,['']);
    assert.ok(await page.locator('#wide').isHidden() && await page.locator('#retry-map').isHidden());
    const canvas=page.locator('.galaxy-plot'), frame=page.locator('.galaxy-plot + p');
    const heading=page.locator('.galaxy .map-detail h3');
    assert.equal(await heading.textContent(),'X1-ARC');
    await act('Zoom to neighborhood');
    await act(/^X1-NEAR · /);
    assert.equal(await heading.textContent(),'X1-NEAR');
    const before=await frame.textContent();
    await act('Enter system chart');
    await page.getByText(/1 mapped here · 1 detailed/).waitFor();
    await act('Back to galaxy');
    assert.equal(await frame.textContent(),before);
    assert.equal(await heading.textContent(),'X1-NEAR');
    await act('Recenter');
    if (touch) {
      await canvas.scrollIntoViewIfNeeded();
      const point=await canvas.boundingBox();
      // Recenter puts the inspected star exactly at canvas center.
      const x=point.x+point.width/2,y=point.y+point.height/2;
      await page.touchscreen.tap(x,y);
      await act('Back one view');
      assert.equal(await frame.textContent(),before.replace(/center \(.+\)/,'center (-123, 61)'));
      // Drag away and back: selection and Back history must not change.
      await canvas.scrollIntoViewIfNeeded();
      const cdp=await context.newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+30,y}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await act('Back one view');
      await page.waitForFunction(expected=>document.querySelector('.galaxy-plot + p').textContent===expected,before);
      await canvas.scrollIntoViewIfNeeded();
      const r=await canvas.boundingBox(), cx=r.x+r.width/2, cy=r.y+r.height/2;
      const fingers=d=>[{x:cx-d,y:cy,id:1},{x:cx+d,y:cy,id:2}];
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers(20)});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:fingers(40)});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      assert.notEqual(await frame.textContent(),before);
      await act('Back one view');
      await page.waitForFunction(expected=>document.querySelector('.galaxy-plot + p').textContent===expected,before);
    } else {
      await canvas.focus(); await canvas.press('ArrowRight'); assert.notEqual(await frame.textContent(),before);
      await canvas.press('Enter'); await canvas.press('+'); await canvas.press('-');
    }
    await act('Whole galaxy');
    await page.getByRole('heading',{name:'Galaxy',exact:true}).waitFor();
    await page.getByLabel('Highlight').selectOption('NEUTRON_STAR');
    await act('Refresh now'); await page.waitForFunction(()=>document.querySelector('#map-status').textContent==='');
    await page.getByText(/Full coverage/).waitFor();
    assert.equal(calls.filter(p=>!p).length,2);
    assert.ok(!calls.some(p=>p.startsWith('systems?')));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    changed=true; await act('Refresh now');
    await page.getByText('Universe reset · choose a new location.').waitFor();
    assert.equal(await canvas.count(),0);
    assert.deepEqual(failures,[]);
  } finally {await context.close();}
}

export async function partialGalaxy(browser,home) {
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  try {
    const page=await context.newPage(), calls=[];
    await page.clock.setFixedTime(epoch);
    const pack=syntheticIndex(status.resetDate,epoch);
    let outage=false, reset=false;
    await context.route('https://api.spacetraders.io/v2/**',async route=>{
      const path=route.request().url().split('/v2/')[1]; calls.push(path);
      const headers={'Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'Retry-After','Retry-After':'5'};
      let data,code=200;
      if (!path) {
        if (outage) code=503;
        data={...status,resetDate:reset?'2029-12-31':status.resetDate,stats:{systems:pack.total}};
      } else if (path==='systems?page=1&limit=20') {
        data={meta:{total:pack.total,page:1,limit:20},data:pack.stars.slice(0,20).map(([symbol,x,y,type])=>({symbol,x,y,type}))};
      } else if (path==='systems?page=2&limit=20') code=429;
      else throw Error('Unexpected read');
      return route.fulfill({status:code,contentType:'application/json',headers,body:JSON.stringify(data??{})});
    });
    await page.goto(home+'spacetraders/map.html?scale=galaxy');
    await page.getByText('Partial galaxy · 20 of 7,048 systems',{exact:false}).waitFor();
    const file=page.getByLabel('Open reset index');
    await file.setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...pack,reset:'2020-01-01'}))});
    await page.getByText(/Index unavailable/).waitFor();
    await page.getByRole('button',{name:'Zoom to neighborhood'}).tap();
    const frame=await page.locator('.galaxy-plot + p').textContent();
    await page.getByRole('button',{name:'Add public systems'}).tap();
    await page.getByText(/Reads paused/).waitFor();
    assert.ok(await page.getByRole('button',{name:'Refresh now'}).isDisabled());
    await page.clock.setFixedTime(epoch+6000);
    await page.getByRole('button',{name:'Refresh now',disabled:false}).waitFor();
    outage=true;
    await page.getByRole('button',{name:'Refresh now'}).tap();
    await page.getByRole('button',{name:'Retry chart'}).waitFor();
    outage=false;
    await page.getByRole('button',{name:'Retry chart'}).tap();
    await page.waitForFunction(()=>document.querySelector('#map-status').textContent==='');
    await page.getByText(/Partial galaxy · 20 of/).waitFor();
    assert.equal(await page.locator('.galaxy-plot + p').textContent(),frame);
    const hidden=flag=>page.evaluate(value=>{
      Object.defineProperty(document,'hidden',{configurable:true,value});
      document.dispatchEvent(new Event('visibilitychange'));
    },flag);
    await hidden(true);
    assert.equal(await page.locator('.galaxy-plot').count(),0);
    const before=calls.length;
    await page.clock.setFixedTime(epoch+250000);
    assert.equal(calls.length,before);
    reset=true; await hidden(false);
    await page.getByText('Universe reset · choose a new location.').waitFor();
    assert.deepEqual(calls,['','systems?page=1&limit=20','systems?page=2&limit=20','','','']);
  } finally {await context.close();}
}
