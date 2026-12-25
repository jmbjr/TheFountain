// Runs in the existing conformance job, which provisions Playwright before npm test.
import {routes, epoch, status} from './spacetraders-public-fixture.mjs';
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
const index = path => path.endsWith('/') ? path + 'index.html' : path;
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const types = {'.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.mjs': 'text/javascript'};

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
  let browser;
  try {
    browser = await chromium.launch();
  } catch (error) {
    if (required || !error.message.includes("Executable doesn't exist")) throw error;
    return t.skip('Install Playwright Chromium to run the journey');
  }
  t.after(() => browser.close());
  const server = createServer(async (req, res) => {
    const path = index(new URL(req.url, 'http://localhost').pathname);
    const file = path.slice(prefix.length);
    if (req.method !== 'GET' || !path.startsWith(prefix) ||
        ![...assets, ...existing.map(index)].includes(file)) {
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
  let unexpected = 0, errors = 0, offline = false, changed = false, unavailable = false;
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
        const body = changed && !path ? {...status, resetDate: '2029-12-31'} : routes.get(path);
        return route.fulfill({status: unavailable ? 503 : 200, json: unavailable ? {} : body,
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
  await choose(/Q1-LAMP-B/);
  await choose(/Inspect marketplace/);
  await see('Exports');
  await choose('Waypoints 1');
  await choose(/Q1-LAMP-A/);
  await choose(/Inspect marketplace/);
  await see('Exports · Unknown');
  await see('A ship must be present');
  await choose(/Imports.*Food/);
  await see(/Hypothesis from an observed export/);
  await see('Stock, price and profit · Unknown');
  assert.deepEqual(calls, [...routes.keys()].slice(0, 4).concat([...routes.keys()].slice(4).reverse()));
  await choose(/Possible supplier/);
  await see('Cached · market');
  await see('Tracing Food from Q1-LAMP-A');
  await see('This market lists Food for export');
  assert.equal(calls.length, 6);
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
  unavailable = true;
  await choose('Retry');
  await see('Public data unavailable');
  unavailable = false;
  await choose('Retry');
  await see('Light Keepers');
  await page.clock.setFixedTime(new Date(epoch + 310000));
  await see('Stale observations cleared');
  await choose('Retry');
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
  console.log('SpaceTraders ' + width + ' fixture exploration PASS · reset, retry and offline fallback');
  await context.close();
}
