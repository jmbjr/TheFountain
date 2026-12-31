import {feedbackJourney} from './feedback-galaxy-browser.mjs';
import {exploreStars,partialSavedView} from './galaxy-exploration-browser.mjs';
// Runs in the existing conformance job, which provisions Playwright before npm test.
import {galaxyJourney,partialGalaxy} from './galaxy-browser.mjs';
import {publicPicker,opportunityFreshness} from './galaxy-review-browser.mjs';
import {denseTouches, marketContinuity, zeroDetailTap} from './spacetraders-map-review-browser.mjs';
import {inspectPersonalFleet} from './personal-fleet-browser.mjs';
import {fleetAssets, investigateFleet} from './fleet-browser.mjs';
import {routes as singlePage, splitMarkets, buyer, epoch, status} from './spacetraders-public-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';

const prefix = '/TheFountain/';
const existing = ['the-fountain/', 'wretched-demesne/', 'dirps/', 'wretched-demesne/beta/',
  'war/', 'war/learn.html'];
const assets = [
  'spacetraders/public.mjs', 'spacetraders/explore.mjs', 'game/spacetraders/universe.mjs',
  'index.html', 'style.css', 'spacetraders/portal.css', 'spacetraders/index.html',
  'spacetraders/style.css', 'spacetraders/app.mjs', 'game/spacetraders/mission.mjs',
  'game/spacetraders/observations.mjs', 'game/spacetraders/rules.mjs',
  'game/spacetraders/sidecars/observations.json', 'game/spacetraders/dodge/first-delivery.json',
  'game/spacetraders/scenarios/first-delivery/scenario.json'
];
const mapAssets = ['framework/feedback/v2/relations.json','framework/feedback/v2/report.js',
  'framework/feedback/v2/graph.js','framework/feedback/v2/scenes.mjs','game/spacetraders/feedback-build.mjs',
  'game/spacetraders/feedback.mjs','game/spacetraders/galaxy-notebook.mjs','game/spacetraders/galaxy-layers.mjs','game/spacetraders/index-picker.mjs','game/spacetraders/galaxy.mjs','game/spacetraders/galaxy-view.mjs','game/spacetraders/exploration-map.mjs','game/spacetraders/reset-index.mjs','game/spacetraders/map.css','game/spacetraders/atlas.mjs','game/spacetraders/system-map.mjs',
  'spacetraders/map.mjs','spacetraders/map.html'];
const index = path => path.endsWith('/') ? path + 'index.html' : path;
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const types = {'.js':'text/javascript','.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.mjs': 'text/javascript'};

test('portal routes resolve and practice assets have no remote destinations or credential intake', async () => {
  const html = await read('index.html');
  for (const route of [...existing, 'spacetraders/']) {
    assert.ok(html.includes('href="' + route + '"'));
    assert.match(await read(index(route)), /<title/i);
  }
  assert.match(await read('spacetraders/index.html'), /href="\.\.\/"/);
  for (const path of assets.filter(p => p.includes('spacetraders/'))) {
    let source = await read(path);
    if (path === 'spacetraders/index.html' || path === 'spacetraders/public.mjs') {
      const api = 'https://api.spacetraders.io/v2/';
      assert.equal(source.split(api).length, 2);
      if (path.endsWith('.html')) assert.ok(source.includes("connect-src 'self' " + api + ";"));
      source = source.replace(api, '');
    }
    assert.doesNotMatch(source, /https?:|<input|<form|authorization|bearer|password|api[_-]?key|localStorage|sessionStorage|indexedDB|serviceWorker|document\.cookie|sendBeacon|WebSocket|XMLHttpRequest|console\./i, path);
  }
});

test('SpaceTraders Chromium · 390 × 844 touch and 1280 × 900 keyboard · offline delivery', async t => {
  const required = process.env.CI || process.env.ST_BROWSER;
  let chromium;
  try {
    ({chromium} = createRequire(import.meta.url)('playwright'));
  } catch (error) {
    if (required || error.code !== 'MODULE_NOT_FOUND') throw error;
    return t.skip('Playwright missing. See game/spacetraders/HANDOFF.md');
  }
  const manual=!process.env.CI && process.env.GALAXY_REVIEW==='1';
  let browser;
  try {
    browser = await chromium.launch({headless:!manual});
  } catch (error) {
    if (required || !error.message.includes("Executable doesn't exist")) throw error;
    return t.skip('Install Playwright Chromium to run the journey');
  }
  t.after(() => browser.close());
  if (!manual)
    await t.test('isolated personal fleet · offline synthetic phone', () => inspectPersonalFleet(browser));
  const server = createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/cors-fixture') {
      res.writeHead(200, {'Content-Type': 'text/html'}).end('<title>Loopback fixture</title>');
      return;
    }
    const path = index(new URL(req.url, 'http://localhost').pathname);
    const file = path.slice(prefix.length);
    if (req.method !== 'GET' || !path.startsWith(prefix) ||
        ![...assets, ...fleetAssets, ...mapAssets, ...existing.map(index)].includes(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {'Content-Type': types[extname(file)]}).end(await read(file));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const home = origin + prefix;

  if (manual)
    return feedbackJourney(browser,home,true,t,true);
  for (const touch of [true,false]) await t.test('Feedback · Galaxy '+(touch?'touch':'desktop'),t=>feedbackJourney(browser,home,touch,t));
  await t.test('ST2E partial saved investigation with an unplotted selection',()=>partialSavedView(browser,home));
  for (const touch of [true,false]) await t.test('ST2E five stars · '+(touch?'touch':'desktop'),t=>exploreStars(browser,home,touch,t));
  await t.test('ST2D · partial data, rate hold, failed status, retry and reset on resume',()=>partialGalaxy(browser,home));
  await t.test('ST2D-R1 · native file selection across suspend and reset',()=>publicPicker(browser,home));
  await t.test('ST2D-R2 · opportunity ages cross independent receipt deadlines',()=>opportunityFreshness(browser,home));
  for (const touch of [true,false])
    await t.test('ST2D · dense anonymous galaxy '+(touch?'touch':'keyboard'), t=>galaxyJourney(browser,home,touch,t));
  await t.test('ST2C-R1 · touch all 80 dense plotted centers', () => denseTouches(browser,home));
  await t.test('ST2C-R1 · zero-detail pointer activation, drag cancellation and single selection', () => zeroDetailTap(browser,home));
  await t.test('ST2C-R2 · retain 26 markets and trail on refresh, foreground tick and resume', () => marketContinuity(browser,home));
  await t.test('public symbol lookup, partial chart, keyboard selection and reset on resume', async () => {
    const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
    try {
      const page = await context.newPage();
      await page.clock.setFixedTime(epoch);
      let releaseModule;
      const moduleGate = new Promise(resolve => { releaseModule = resolve; });
      const routes = splitMarkets(), calls = [];
      let deny = 0, unavailable = false, changed = false;
      await context.route('**/*', async route => {
        const req = route.request(), url = req.url();
        if (url === home+'spacetraders/map.mjs') await moduleGate;
        if (url.startsWith(home)) return route.continue();
        const api = 'https://api.spacetraders.io/v2/', path = url.slice(api.length);
        if (!url.startsWith(api) || req.method() !== 'GET' || req.headers().authorization ||
            req.headers().cookie || !routes.has(path)) { deny++; return route.abort(); }
        calls.push(path);
        const body = !path && changed ? {...status,resetDate:'2029-12-31'} : routes.get(path);
        return route.fulfill({status:unavailable ? 503 : 200, contentType:'application/json',
          headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(body)});
      });
      await page.goto(home+'spacetraders/');
      const navigation = page.getByRole('link',{name:/Find a system/}).tap();
      const locate = page.getByRole('button',{name:'Locate on map'});
      try {
        await locate.waitFor();
        await page.getByLabel('System or waypoint symbol').fill('q1-lamp-b');
        assert.ok(await locate.isDisabled(),'HTML must not submit before the module handles Enter');
      } finally { releaseModule(); await navigation; }
      await page.getByRole('button',{name:'Locate on map',disabled:false}).press('Enter');
      await page.getByText(/21 mapped here · 20 detailed/).waitFor();
      assert.deepEqual(calls,['','systems/Q1-LAMP','systems/Q1-LAMP/waypoints?page=1&limit=20']);
      unavailable = true;
      await page.getByRole('button',{name:'Load more waypoint details'}).press('Enter');
      await page.getByText(/Read incomplete/).waitFor();
      unavailable = false;
      await page.getByRole('button',{name:'Load more waypoint details'}).press('Enter');
      await page.getByText(/21 mapped here · 21 detailed/).waitFor();
      await page.getByRole('button',{name:'Inspect local group'}).press('Enter');
      await page.getByRole('button',{name:'Q1-LAMP-A',exact:true}).press('Enter');
      await page.getByRole('heading',{name:'Q1-LAMP-A',exact:true}).waitFor();
      const chart = page.getByRole('group',{name:/System chart/});
      await chart.focus();
      await chart.press('ArrowLeft');
      const passive = page.waitForResponse(r => r.url().endsWith('/waypoints?page=2&limit=20'));
      await page.clock.setFixedTime(epoch+121000);
      await passive;
      await page.getByText(/21 mapped here · 21 detailed/).waitFor();
      assert.equal(calls.filter(p => p === '').length,2);
      // Simulate mobile visibility transitions without recording any session.
      await page.evaluate(() => {
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      assert.equal(await page.locator('.map-plot').count(),0);
      const paused = calls.length;
      await page.clock.setFixedTime(epoch+250000);
      assert.equal(calls.length,paused);
      changed=true;
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.getByText('Universe reset · choose a new location.').waitFor();
      assert.equal(await page.getByLabel('System or waypoint symbol').inputValue(),'');
      assert.equal(await page.locator('.map-plot').count(),0);
      assert.equal(deny,0);
    } finally { await context.close(); }
  });

  await t.test('native CORS preflight on two loopback origins', async () => {
    // Only these loopback fixtures participate. Never point this browser fetch at the API.
    const calls = [];
    const api = createServer((req, res) => {
      calls.push([req.method, req.url, req.headers.origin, req.headers['access-control-request-method'],
        req.headers['access-control-request-headers'], req.headers.authorization, req.headers.cookie]);
      res.writeHead(204, {
        'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': req.url === '/allowed' ? 'Authorization' : 'Content-Type'
      }).end();
    });
    api.listen(0, '127.0.0.1');
    await once(api, 'listening');
    const context = await browser.newContext({serviceWorkers: 'block'});
    try {
      const page = await context.newPage();
      // An inert local document has no app CSP or unrelated app requests.
      let localNetworkDenied = false;
      page.on('console', message => {
        if (message.type() === 'error' && /address space|local network/i.test(message.text())) localNetworkDenied = true;
      });
      await page.goto(origin + '/cors-fixture');
      const result = await page.evaluate(async port => {
        const statuses = [];
        for (const path of ['allowed', 'denied']) {
          try {
            const response = await fetch('http://127.0.0.1:' + port + '/' + path, {
              method: 'GET', credentials: 'omit', redirect: 'error', headers: {Authorization: ''}
            });
            statuses.push(response.status);
          } catch {
            statuses.push('blocked');
          }
        }
        return statuses;
      }, api.address().port);
      assert.deepEqual(calls, [
        ['OPTIONS', '/allowed', origin, 'GET', 'authorization', undefined, undefined],
        ['GET', '/allowed', origin, undefined, undefined, '', undefined],
        ['OPTIONS', '/denied', origin, 'GET', 'authorization', undefined, undefined]
      ], localNetworkDenied ?
        'Browser local-network policy blocked the loopback fixture' : 'Loopback wire sequence');
      assert.deepEqual(result, [204, 'blocked']);
    } finally {
      await context.close();
      api.closeAllConnections();
      await new Promise(resolve => api.close(resolve));
    }
  });

  for (const [width, height] of [[390, 844], [1280, 900]]) {
    const touch = width === 390;
    const context = await browser.newContext({viewport: {width, height}, hasTouch: touch,
      isMobile: touch, serviceWorkers: 'block'});
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    let offline = false, unexpected = 0, errors = 0;
    page.on('pageerror', () => errors++);
    page.on('console', msg => { if (msg.type() === 'error') errors++; });
    page.on('websocket', () => unexpected++);
    await context.route('**/*', route => {
      const req = route.request();
      if (offline || !req.url().startsWith(home) || req.method() !== 'GET' ||
          req.headers().authorization) {
        unexpected++;
        return route.abort();
      }
      return route.continue();
    });
    await page.goto(home);
    const fits = async () => assert.ok(await page.evaluate(() =>
      document.documentElement.scrollWidth <= window.innerWidth));
    await fits();
    // Smoke linked HTML destinations without booting any other game or its dependencies.
    for (const target of existing) {
      const link = page.locator('a[href="' + target + '"]');
      assert.ok(await link.isVisible());
      const url = await link.evaluate(a => a.href);
      assert.equal(url, home + target);
      assert.equal((await context.request.get(url, {maxRedirects: 0})).status(), 200);
    }
    const activate = locator => touch ? locator.tap() : locator.press('Enter');
    const choose = name => activate(page.getByRole('button', {name, exact: typeof name === 'string'}));
    const see = async text => page.getByText(text, {exact: true}).waitFor({state: 'visible'});
    const started = Date.now();
    await activate(page.getByRole('link', {name: /SpaceTraders/}));
    await page.waitForURL(home + 'spacetraders/');
    await see('Play demo');
    await fits();
    assert.equal(await page.locator('input, form, textarea').count(), 0);
    offline = true;
    await context.setOffline(true);
    await choose('Play demo');
    await choose(/Choose a ship/);
    await choose(/Swift/);
    await see(/Blocked · Only 20 free slots.*40 ore in one trip/);
    assert.ok(Date.now() - started < 60_000);
    await fits();
    await choose(/Atlas/);
    await see(/5 fuel short/);
    await choose('Load 40 ore');
    await see('Atlas · 40 ore aboard');
    await choose(/Hide ships/);
    await choose(/Choose a ship/);
    await see('Atlas · 40 ore aboard');
    await choose(/Refuel · 5 credits/);
    await see('40 ore left · 20 credits');
    await see('Fuel 12/12');
    await choose('Fly to Halo Refinery');
    await see('Flying to Halo Refinery');
    await see('Fuel 4/12');
    await choose('Arrive');
    await see('In orbit at Halo Refinery');
    await choose('Dock');
    await see('Docked at Halo Refinery');
    await choose('Deliver 40 ore');
    await see('Delivery complete!');
    await see('0 ore left · 80 credits');
    await fits();
    await activate(page.locator('summary'));
    assert.equal(await page.locator('li:visible').count(), 6);
    await choose('Try again');
    await see('40 ore left · 25 credits');
    await choose(/Choose a ship/);
    await choose(/Atlas/);
    await choose('Load 40 ore');
    await choose('Reset');
    await see('40 ore left · 25 credits');
    assert.equal(await page.locator('summary').count(), 0);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
    assert.equal((await context.cookies()).length, 0);
    await context.setOffline(false);
    offline = false;
    await page.reload();
    await see('Play demo');
    await activate(page.getByRole('link', {name: /Forbidden Places/}));
    await page.waitForURL(home);
    assert.equal(unexpected, 0);
    assert.equal(errors, 0);
    console.log(`SpaceTraders ${width}×${height} PASS · zero gameplay requests · reset, reload and return`);
    await context.close();
    await investigate(browser, home, width, height);
    await investigateFleet(browser, home, width, height);
  }
});

// Every external request is intercepted. Only the exact fixture routes may succeed.
async function investigate(browser, home, width, height) {
  const touch = width === 390;
  const context = await browser.newContext({viewport: {width, height}, hasTouch: touch,
    isMobile: touch, serviceWorkers: 'block'});
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  await page.clock.setFixedTime(new Date(epoch));
  let unexpected = 0, errors = 0, offline = false, changed = false, unavailable = 0;
  let holdFactions;
  const routes = touch ? splitMarkets() : new Map(singlePage);
  const calls = [];
  const api = 'https://api.spacetraders.io/v2/';
  page.on('pageerror', () => errors++);
  page.on('websocket', () => unexpected++);
  await context.route('**/*', async route => {
    const req = route.request();
    const headers = await req.allHeaders();
    const url = req.url();
    if (!offline && req.method() === 'GET' && !headers.authorization && !headers.cookie) {
      if (url.startsWith(home)) return route.continue();
      const path = url.slice(api.length);
      if (url.startsWith(api) && routes.has(path) && !headers.referer) {
        calls.push(path);
        if (holdFactions && path.startsWith('factions?')) await holdFactions;
        const body = changed && !path ? {...status, resetDate: '2029-12-31'} : routes.get(path);
        return route.fulfill({status: unavailable || 200, json: unavailable ? {} : body,
          headers: {'Access-Control-Allow-Origin': '*'}});
      }
    }
    unexpected++;
    return route.abort();
  });
  const use = locator => touch ? locator.tap() : locator.press('Enter');
  const choose = name => use(page.getByRole('button', {name, exact: typeof name === 'string'}));
  const see = async text => {
    await page.getByText(text).first().waitFor({state: 'visible'});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  };
  await page.goto(home);
  await use(page.getByRole('link', {name: /SpaceTraders/}));
  await page.getByRole('button', {name: 'Play demo', exact: true}).waitFor();
  assert.deepEqual(calls, []);
  await choose('Explore live universe');
  await see('Light Keepers');
  await choose(/Mist Walkers/);
  await see('No clear system link');
  await choose(/Other systems/);
  await see('Independent leads');
  await choose('Factions 1');
  await choose(/Light Keepers/);
  await choose(/Investigate Q1-LAMP/);
  await see('Headquarters waypoint · Unknown');
  await choose(/Explore waypoints/);
  await choose(/Q1-LAMP-C/);
  await see('No marketplace confirmed');
  await choose('Waypoints 1');
  await see('Cached · waypoints');
  if (touch) await choose(/Next page/);
  await choose(/Q1-LAMP-B/);
  await choose(/Inspect marketplace/);
  await see('Exports');
  const supplierPage = touch ? 'Waypoints 2' : 'Waypoints 1';
  await choose(supplierPage);
  if (touch) await choose('Previous page');
  await choose(/Q1-LAMP-A/);
  await choose(/Inspect marketplace/);
  await see('Exports · Unknown');
  await see('A ship must be present');
  await choose(/Imports.*Food/);
  await see(/Hypothesis from an observed export/);
  await see('Stock, price and profit · Unknown');
  const expected = [...singlePage.keys()].slice(0, 4);
  if (touch) expected.push('systems/Q1-LAMP/waypoints?page=2&limit=20');
  const buyerPath = 'systems/Q1-LAMP/waypoints/Q1-LAMP-A/market';
  expected.push('systems/Q1-LAMP/waypoints/Q1-LAMP-B/market', buyerPath);
  assert.deepEqual(calls, expected);
  await choose(/Possible supplier/);
  await see('Cached · market');
  await see('Tracing Food from Q1-LAMP-A');
  await see('This market lists Food for export');
  // ST2A-R3: restore the supplier's own page and waypoint without another GET.
  assert.equal(await page.getByRole('button', {name: supplierPage, exact: true}).count(), 1);
  await choose('Q1-LAMP-B');
  await see('Traits · Marketplace');
  await choose(supplierPage);
  await see('Cached · waypoints');
  if (touch) await choose('Previous page');
  await see('Tracing Food from Q1-LAMP-A');
  assert.deepEqual(calls, expected);

  // ST2A-R2: re-inspect the origin after it stops importing food.
  routes.set(buyerPath, {data: {...buyer.data, imports: []}});
  await choose(/Q1-LAMP-A/);
  await choose(/Inspect marketplace/);
  await see('Imports · None listed');
  await see('Trace ended');
  await see('Fuel');
  await choose('Waypoints 1');
  assert.equal(await page.getByText(/Tracing Food/).count(), 0);
  assert.deepEqual(calls, [...expected, buyerPath]);
  await choose('Q1-LAMP');
  await see('Cached · system');

  // A mobile resume must check the reset before restoring a single cached link.
  changed = true;
  await page.clock.setFixedTime(new Date(epoch + 2000));
  await page.evaluate(() => {
    window.dispatchEvent(new Event('pagehide'));
    window.dispatchEvent(new Event('pageshow'));
  });
  await see('Old connections cleared');
  assert.equal(calls.at(-1), '');
  assert.equal(await page.getByText(/Q1-LAMP/).count(), 0);
  unavailable = 503;
  await choose('Retry');
  await see('Public data unavailable');
  unavailable = 0;
  await choose('Retry');
  await see('Light Keepers');
  await page.clock.setFixedTime(new Date(epoch + 310000));
  await see('Stale observations cleared');
  let releaseFactions;
  if (!touch) holdFactions = new Promise(resolve => { releaseFactions = resolve; });
  await choose('Retry');
  if (touch) {
    // ST2A-R1: all entry points use one client. No five-minute wall-clock sleep.
    await choose(/Light Keepers/);
    unavailable = 502;
    await choose(/Investigate Q1-LAMP/);
    await see('Gateway unavailable');
    await see('5 min');
    const blocked = calls.length;
    unavailable = 0;
    await choose('Retry');
    await see('Gateway unavailable');
    await choose('Factions 1');
    await choose(/Dark Sky/);
    await choose(/Investigate Q1-LAMP/);
    await see('Gateway unavailable');
    await choose('Refresh universe');
    await see('Gateway unavailable');
    await page.clock.setFixedTime(new Date(epoch + 609000));
    await page.evaluate(() => {
      window.dispatchEvent(new Event('pagehide'));
      window.dispatchEvent(new Event('pageshow'));
    });
    await see('Gateway unavailable');
    await see('1 second');
    assert.equal(calls.length, blocked);
    await page.clock.setFixedTime(new Date(epoch + 610000));
    await see('The pause is over');
    assert.equal(calls.length, blocked);
    unavailable = 502;
    await choose('Retry');
    await see('5 min');
    assert.deepEqual(calls.slice(blocked), ['']);
    console.log('ST2A-R1 PASS · retry, navigation, refresh and resume held until the deadline');
  } else {
    const fallback = page.getByRole('button', {name:'Play demo · offline'});
    await fallback.focus();
    releaseFactions();
    await see('Light Keepers');
    assert.ok(await fallback.evaluate(node => node === document.activeElement),
      'A public read stole focus from the offline fallback');
  }
  await choose('Play demo · offline');
  offline = true;
  await context.setOffline(true);
  for (const name of [/Choose a ship/, /Atlas/, /Load 40/, /Refuel ·/, /Fly to/, 'Arrive', 'Dock', 'Deliver 40 ore'])
    await choose(name);
  await see('Delivery complete!');
  await see('0 ore left · 80 credits');
  await page.waitForTimeout(1200); // Let a cancelled budget wait finish.
  assert.equal(await page.locator('#live').isVisible(), false);
  assert.equal(await page.locator('#chart').innerText(), '');
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  assert.equal((await context.cookies()).length, 0);
  assert.equal(unexpected, 0);
  assert.equal(errors, 0);
  console.log('ST2A-R2/R3 PASS · trace ended and cached supplier restored on ' + supplierPage);
  console.log('SpaceTraders ' + width + ' fixture exploration PASS · reset, retry and offline fallback');
  await context.close();
}
