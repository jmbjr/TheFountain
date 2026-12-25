// Runs in the existing conformance job, which provisions Playwright before npm test.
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
    const source = await read(path);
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
  }
});
