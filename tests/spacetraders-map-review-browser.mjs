import assert from 'node:assert/strict';
import {epoch, status} from './spacetraders-public-fixture.mjs';

const system = 'Q2-DENSE';
const symbol = i => system + '-W' + i;
const ore = [{symbol:'IRON_ORE'}];

// Ten compact groups around the system, each with eight distinct nearby centers.
// One additional moon actually shares a planet's coordinates.
function denseRoutes() {
  const rows = Array.from({length:80}, (_, i) => {
    const angle = Math.floor(i / 8) * Math.PI / 5;
    const radius = 65 + 12 * (Math.floor(i / 8) % 3);
    return {symbol:symbol(i), systemSymbol:system, type:i % 8 ? 'ASTEROID' : 'PLANET',
      x:Math.round(radius * Math.cos(angle)) + (i % 4) * 4,
      y:Math.round(radius * Math.sin(angle)) + (Math.floor(i / 4) % 2) * 5,
      traits:i < 26 ? [{symbol:'MARKETPLACE'}] : []};
  });
  assert.equal(new Set(rows.map(w => [w.x,w.y].join(','))).size,80);
  rows.push({...rows[0], symbol:system+'-MOON', type:'MOON', traits:[], orbits:symbol(0)});
  const base = 'systems/'+system;
  const routes = new Map([['',status],[base,{data:{symbol:system,type:'RED_STAR',x:81,y:-12,waypoints:rows}}]]);
  for (let i=0; i<rows.length; i+=20) {
    const page = i/20+1;
    routes.set(base+'/waypoints?page='+page+'&limit=20',
      {data:rows.slice(i,i+20),meta:{limit:20,total:rows.length,page}});
  }
  rows.slice(0,26).forEach((w,i) => {
    routes.set(base+'/waypoints/'+w.symbol+'/market',{data:{symbol:w.symbol,imports:[],exchange:[],exports:[],
      [['imports','exchange','exports'][i%3]]:ore}});
  });
  return routes;
}

async function withChart(browser, home, exercise) {
  const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
    serviceWorkers:'block'});
  try {
    const page = await context.newPage(), routes = denseRoutes(), calls = [], denied = [];
    page.setDefaultTimeout(10000);
    await page.clock.setFixedTime(epoch);
    await context.route('**/*', async route => {
      const req = route.request(), url = req.url(), headers = await req.allHeaders();
      if (req.method() === 'GET' && !headers.authorization && !headers.cookie) {
        if (url.startsWith(home)) return route.continue();
        const api = 'https://api.spacetraders.io/v2/';
        const path = url.slice(api.length);
        if (url.startsWith(api) && routes.has(path) && !headers.referer) {
          calls.push(path);
          const body = routes.get(path);
          return route.fulfill({status:body ? 200 : 503,json:body ?? {},headers:{'Access-Control-Allow-Origin':'*'}});
        }
      }
      denied.push('unexpected request');
      return route.abort();
    });
    await page.goto(home+'spacetraders/map.html?place='+system);
    await page.getByText(/81 mapped here · 20 detailed/).waitFor();
    await exercise(page,calls,routes);
    assert.deepEqual(denied,[]);
  } finally { await context.close(); }
}

async function markerCenter(plot, id) {
  await plot.scrollIntoViewIfNeeded();
  return plot.locator('[data-symbol="'+id+'"] circle').first().evaluate(circle => {
    const point = new DOMPoint(circle.cx.baseVal.value,circle.cy.baseVal.value)
      .matrixTransform(circle.getScreenCTM());
    return {x:point.x,y:point.y};
  });
}

export function zeroDetailTap(browser,home) {
  return withChart(browser,home,async page => {
    const plot = page.locator('.map-plot');
    await plot.evaluate(chart => {
      // Keep the real touch down/up and native click target. Vary only the click count.
      chart.addEventListener('click', event => Object.defineProperty(event,'detail',{value:0}),
        {capture:true,once:true});
      window.openedPlaces = [];
      new MutationObserver(records => {
        for (const record of records) for (const node of record.addedNodes) {
          if (node.matches?.('section.map-detail')) window.openedPlaces.push(node.querySelector('h3').textContent);
        }
      }).observe(chart.closest('.system-map'),{childList:true,subtree:true});
    });
    const tap = await markerCenter(plot,symbol(0));
    await page.touchscreen.tap(tap.x,tap.y);
    await page.getByRole('heading',{name:symbol(0),exact:true}).waitFor();
    // The pending target is single-use. A second bare click cannot reopen the detail.
    await plot.dispatchEvent('click',{detail:0});
    const second = await markerCenter(plot,symbol(1));
    await page.mouse.click(second.x,second.y);
    await page.getByRole('heading',{name:symbol(1),exact:true}).waitFor();

    const third = await markerCenter(plot,symbol(2));
    await page.mouse.move(third.x,third.y);
    await page.mouse.down();
    await page.mouse.move(third.x+20,third.y,{steps:3});
    const shifted = await markerCenter(plot,symbol(2));
    assert.ok(shifted.x-third.x > 10,'drag must pan the chart');
    await page.mouse.move(third.x,third.y,{steps:3});
    await page.mouse.up();
    await plot.dispatchEvent('click',{detail:0});
    assert.deepEqual(await page.evaluate(()=>window.openedPlaces),[symbol(0),symbol(1)]);

    // A zero-detail click on a marker can also bubble to the plot. The stored pointer
    // target wins even if the event is delivered to an overlapping neighbor.
    await plot.evaluate((chart,id) => {
      chart.addEventListener('click', event => {
        event.stopImmediatePropagation();
        chart.querySelector('[data-symbol="'+id+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:0}));
      },{once:true,capture:true});
    },symbol(3));
    const next = await markerCenter(plot,symbol(2));
    await page.touchscreen.tap(next.x,next.y);
    await page.getByRole('heading',{name:symbol(2),exact:true}).waitFor();
    await plot.locator('[data-symbol="'+symbol(3)+'"]').press('Enter');
    await page.getByRole('heading',{name:symbol(3),exact:true}).waitFor();
    assert.deepEqual(await page.evaluate(()=>window.openedPlaces),[0,1,2,3].map(symbol));
  });
}

export function denseTouches(browser,home) {
  return withChart(browser,home,async page => {
    const plot = page.locator('.map-plot'), misses = [];
    // Diagnostics are confined to this anonymous, synthetic fixture.
    await page.evaluate(() => {
      window.touchSample = [];
      for (const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click']) {
        document.addEventListener(type,e => {
          window.touchSample.push([type,e.pointerType,e.pointerId,e.button,e.isPrimary,
            e.target.tagName,Math.round(e.clientX),Math.round(e.clientY),scrollY,
            document.querySelector('.map-plot')?.getBoundingClientRect().y,
            document.querySelector('.map-detail h3')?.textContent,
            e.target.tagName==='BUTTON' ? e.target.textContent : null]);
          if (window.touchSample.length > 12) window.touchSample.shift();
        },true);
      }
    });
    for (let i=0; i<80; i++) {
      await page.getByRole('button',{name:'Whole system'}).click();
      const id = symbol(i);
      const center = await markerCenter(plot,id);
      await page.touchscreen.tap(center.x,center.y);
      // Wait for a committed DOM selection before comparing the identity; never retry a tap.
      await page.locator('.map-detail h3').waitFor({timeout:1500}).catch(() => {});
      const [selected] = await page.locator('.map-detail h3').allTextContents();
      if (selected !== id) {
        const first = misses.length === 0;
        misses.push({id,selected, ...(first ? {center,events:await page.evaluate(()=>window.touchSample)} : {})});
      }
    }
    assert.deepEqual(misses,[], 'Wrong waypoint at a plotted center');
    await page.getByLabel('Inspect waypoint').selectOption(symbol(0));
    await page.getByRole('button',{name:system+'-MOON',exact:true}).tap();
    await page.getByRole('heading',{name:system+'-MOON',exact:true}).waitFor();
    await page.getByText(/Orbits Q2-DENSE-W0/).waitFor();
  });
}

export function marketContinuity(browser,home) {
  return withChart(browser,home,async (page,calls,routes) => {
    const button = name => page.getByRole('button',{name,exact:typeof name==='string'});
    await button('Load more waypoint details').tap();
    await page.getByText(/81 mapped here · 40 detailed/).waitFor();
    for (let n=26; n>0; n-=3) {
      const count = Math.min(n,3);
      await button('Check '+count+' nearby markets').tap();
      await page.waitForFunction(expected => document.querySelectorAll('.map-picks button').length === 26 &&
        [...document.querySelectorAll('.map-picks button')].filter(b=>!b.textContent.includes('unknown')).length === expected,26-n+count);
    }
    for (const i of [5,8,1]) await page.getByLabel('Inspect waypoint').selectOption(symbol(i));
    const picks = page.locator('.map-picks button');
    async function retained() {
      assert.equal(await picks.count(),26);
      for (let i=0; i<26; i++) {
        const expected = ['Importer · demand','Possible source · exchange','Possible source · export'][i%3];
        assert.match(await picks.filter({hasText:new RegExp('^'+symbol(i)+' · ')}).innerText(),new RegExp(expected));
      }
      await page.getByRole('heading',{name:symbol(1),exact:true}).waitFor();
      assert.ok(await button('Back one place').isVisible());
    }
    for (const [mode,offset] of [['manual',60000],['passive',181000],['resume',200000]]) {
      const start = calls.length;
      const done = page.waitForResponse(r=>r.url()==='https://api.spacetraders.io/v2/');
      if (mode === 'resume') {
        await page.evaluate(() => {
          Object.defineProperty(document,'hidden',{configurable:true,value:true});
          document.dispatchEvent(new Event('visibilitychange'));
        });
        assert.equal(await page.locator('.map-plot').count(),0);
      }
      await page.clock.setFixedTime(epoch+offset);
      if (mode === 'manual') await button('Refresh now').tap();
      if (mode === 'resume') await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await done;
      await page.locator('.system-map button[data-read]:enabled').filter({hasText:'Refresh now'}).waitFor();
      const reads = calls.slice(start);
      assert.equal(reads.filter(p=>p.endsWith('/market')).length,3,mode);
      assert.equal(reads.length,7,mode+' must bound status, system, pages and markets');
      await retained();
      if (mode !== 'manual') assert.ok(await picks.filter({hasText:/stale/i}).count() >= 20);
    }
    await button('Back one place').tap();
    await page.getByRole('heading',{name:symbol(8),exact:true}).waitFor();
    await button('Back one place').tap();
    await page.getByRole('heading',{name:symbol(5),exact:true}).waitFor();
    // A failed read keeps the last successful observation. A changed listing replaces it.
    const path = 'systems/'+system+'/waypoints/'+symbol(5)+'/market';
    const previous = routes.get(path).data;
    routes.set(path,null);
    await button('Refresh now').tap();
    await page.getByText(/Read incomplete/).waitFor();
    assert.match(await picks.filter({hasText:symbol(5)+' · '}).innerText(),/Possible source · export/);
    routes.set(path,{data:{...previous,exports:[],imports:ore}});
    await button('Recheck market').tap();
    const revised = picks.filter({hasText:symbol(5)+' · '});
    await revised.filter({hasText:/Importer · demand/}).waitFor();
    assert.doesNotMatch(await revised.innerText(),/Possible source · export/);
    const pageOne = routes.get('systems/'+system+'/waypoints?page=1&limit=20');
    pageOne.data.find(w=>w.symbol===symbol(5)).traits=[];
    await button('Refresh now').tap();
    await page.getByRole('button',{name:'Refresh now',disabled:false}).waitFor();
    assert.equal(await revised.count(),0,'new waypoint evidence withdrew the market');
    routes.set('',{...status,resetDate:'2029-12-31'});
    await button('Refresh now').tap();
    await page.getByText('Universe reset · choose a new location.').waitFor();
    assert.equal(await picks.count(),0);
  });
}
