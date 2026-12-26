import {inspect} from './fleet-evidence.mjs';

export const fleetAssets = ['spacetraders/fleet.html', 'spacetraders/fleet.css', 'spacetraders/fleet.mjs',
  'spacetraders/fleet-session.mjs', 'game/spacetraders/fleet.mjs', 'game/spacetraders/sidecars/fleet-sample.mjs'];

export async function investigateFleet(browser, home, width, height) {
  const touch = width === 390;
  const context = await browser.newContext({viewport: {width, height}, hasTouch: touch, isMobile: touch});
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  let stage = 'chooser', offline = false, attempts = 0, failed = false;
  const output = [], evidence = [], markers = [];
  const require = condition => { if (!condition) throw new Error('Check failed'); };
  const activate = locator => touch ? locator.tap() : locator.press('Enter');
  const choose = name => activate(page.getByRole('button', {name, exact: typeof name === 'string'}));
  const see = text => page.getByText(text).first().waitFor({state: 'visible'});
  page.on('console', msg => output.push(msg.text()));
  page.on('pageerror', error => output.push(error.message, error.stack));
  page.on('download', () => attempts++);
  page.on('websocket', () => attempts++);
  context.on('serviceworker', () => attempts++);
  await context.route('**/*', route => {
    const req = route.request();
    if (offline || !req.url().startsWith(home) || req.method() !== 'GET' || req.headers().authorization) {
      attempts++;
      return route.abort();
    }
    return route.continue();
  });
  // Test observer only. Capture entropy outside gameplay without modifying it.
  await page.exposeFunction('sampleBytes', bytes => markers.push('mock+/' + Buffer.from(bytes).toString('hex') + '='));
  await page.addInitScript(() => {
    const random = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = array => {
      const result = random(array);
      if (array.length === 24) window.sampleBytes([...array]);
      return result;
    };
  });
  async function checkpoint() {
    const result = await page.evaluate(async () => ({
      dom: document.documentElement.outerHTML, history: history.state, url: location.href,
      fits: document.documentElement.scrollWidth <= innerWidth,
      local: localStorage.length, session: sessionStorage.length, databases: (await indexedDB.databases()).length,
      caches: (await caches.keys()).length, workers: (await navigator.serviceWorker.getRegistrations()).length,
      forms: document.querySelectorAll('input,form,textarea,[contenteditable],a[download]').length
    }));
    evidence.push(result);
    require(result.fits && result.local + result.session + result.databases + result.caches +
      result.workers + result.forms === 0 && result.history === null && result.url === home + 'spacetraders/fleet.html');
    require((await context.cookies()).length === 0);
  }

  try {
    await page.clock.install();
    await page.goto(home + 'spacetraders/');
    await page.getByRole('button', {name: 'Play demo', exact: true}).waitFor();
    stage = 'open sample';
    await activate(page.getByRole('link', {name: /Explore a sample fleet/}));
    await page.waitForURL(home + 'spacetraders/fleet.html');
    stage = 'sample ready';
    await see('Who can deliver');
    offline = true;
    await context.setOffline(true);
    stage = 'agent';
    await choose(/DAWN/);
    await see('42,500 credits');
    stage = 'agent evidence';
    await checkpoint();
    stage = 'fleet provenance';
    const stamp = () => page.locator('.focus-node .observed').textContent();
    const edgeStamp = name => page.getByRole('button', {name}).locator('.observed').textContent();
    const summary = await stamp();
    require(/Observed agent · .*contract list · .*ship list · .* UTC/.test(summary));
    await see('Oldest fleet observation');
    const contractStamp = await edgeStamp(/FORGE/);
    const shipStamp = await edgeStamp(/DAWN-1/);
    const pair = contractStamp.replace(' UTC', '') + ' / ' + shipStamp.replace('Observed ', '');
    stage = 'contract';
    await choose(/FORGE/);
    await see('Accepted · Due');
    await choose(/18 iron ore/);
    await see('12 of 30 delivered · 18 remaining');
    await see('Ready · DAWN-1');
    await see('In transit');
    await see('Unknown · DAWN-4');
    require(await edgeStamp(/Ready · DAWN-1/) === pair);
    await checkpoint();
    stage = 'blockers';
    await choose(/Blocked · DAWN-2/);
    await see('Free 8 slots');
    await see('Tank empty');
    await see('mining laser');
    await see('90s');
    await checkpoint();
    stage = 'reverse';
    await choose(/Ready · RELIEF/);
    await see('6 of 16 delivered');
    await see('Docked at destination');
    await choose('← Back');
    await see('Free 8 slots');
    await choose('← Back');
    await see('Who can present');
    await choose('Fleet');
    await choose(/DAWN-1/);
    require(await edgeStamp(/Ready · FORGE/) === pair);
    await choose(/Ready · FORGE/);
    await see('18 aboard');
    stage = 'individual refresh';
    await choose('Refresh ship');
    await see(/Observed .*ship ·/);
    const refreshed = await stamp();
    require(refreshed !== pair && refreshed.startsWith(contractStamp.replace(' UTC', '') + ' / ship ·'));
    await choose(/Compare ships/);
    require(await edgeStamp(/Ready · DAWN-1/) === refreshed);
    await choose(/Ready · DAWN-1/);
    await see('18 aboard');
    await checkpoint();
    stage = 'age';
    await page.clock.fastForward(301000);
    await see('Stale observations cleared');
    require(await page.getByText(/FORGE/).count() === 0);
    await choose('Refresh fleet');
    await see('18 aboard');
    stage = 'expiry';
    await page.clock.fastForward(901000);
    await see('Session expired');
    await checkpoint();
    stage = 'empty';
    await choose(/DUSK/);
    await see('No ships reported');
    await see('No contracts reported');
    require(await page.getByText(/FORGE/).count() === 0);
    stage = 'empty list freshness';
    const before = await stamp();
    require(/contract list · .*ship list · /.test(before));
    await page.clock.fastForward(120000);
    await choose('Refresh agent');
    await see('No ships reported');
    const after = await stamp();
    require(before !== after && before.split(' / ').slice(1).join() === after.split(' / ').slice(1).join());
    await page.clock.fastForward(185000);
    await see('Stale observations cleared');
    require(await page.getByText(/No ships reported|No contracts reported/).count() === 0);
    await choose('Disconnect');
    await see('Observations cleared');
    stage = 'cancel';
    await choose(/DAWN/);
    await choose('Disconnect');
    await see('Observations cleared');
    stage = 'marker rotation';
    await checkpoint();
    require(markers.length === 3 && new Set(markers).size === 3);
    stage = 'failure diagnostics';
    // Run failure probes in the same offline browser, under the same diagnostic
    // and storage observers. Reuse the already-loaded session module.
    const failures = await page.evaluate(async () => {
      const {fleetSession, fixtureReply} = await import(new URL('./fleet-session.mjs', location.href).href);
      const results = [];
      for (const mode of ['throw', 'denied', 'invalid']) {
        let time = Date.now();
        const probe = fleetSession((fixture, query, request) => {
          if (query.kind === 'status') return fixtureReply(fixture, query);
          const header = request.headers.Authorization;
          const echo = [header, encodeURIComponent(header), btoa(header)];
          if (mode === 'throw') throw new Error(echo.join(' '));
          if (mode === 'denied') return {status: 403, body: echo};
          return {status: 200, body: {data: {symbol: header, debug: echo}}};
        }, () => time += 1100);
        await probe.connect('DAWN');
        results.push(probe.state());
      }
      return results;
    });
    evidence.push(failures);
    require(failures.every(v => !v.connected && !v.model && !v.records.length));
    require(failures[1].phase === 'Access denied');
    require(markers.length === 6 && new Set(markers).size === 6);
    stage = 'evidence';
  } catch {
    failed = true;
  } finally {
    // Withhold Playwright call logs, raw exceptions and evidence even on a failed journey.
    try {
      await checkpoint();
      await context.close();
      inspect(markers, [evidence, output]);
      if (!failed && attempts) stage = 'unexpected request';
      if (!failed && output.length) stage = 'unexpected diagnostic';
      require(!failed && attempts === 0 && output.length === 0);
    } catch {
      throw new Error('Synthetic fleet check failed · ' + width + ' · ' + stage);
    }
  }
  console.log('ST2B ' + width + '×' + height + ' PASS · both directions, mixed ages, DUSK expiry, refresh, cancellation, leak gate, zero requests');
}
