import {verifySelection} from './feedback-traversal.mjs';
import {execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {sample} from '../game/spacetraders/sidecars/fleet-sample.mjs';
import {fixtureReply} from '../spacetraders/fleet-session.mjs';
import {openPicker,selectIndex,visibility} from './galaxy-review-browser.mjs';
import {syntheticIndex, addNeighbor} from './galaxy-fixture.mjs';
import {orientationRoutes} from './spacetraders-public-fixture.mjs';
import {inspect} from './fleet-evidence.mjs';
import {investigation} from '../framework/feedback/v2/scenes.mjs';
import {galaxyProfile} from '../game/spacetraders/feedback.mjs';

export async function inspectPersonalFleet(browser) {
  const temp = await mkdtemp(join(tmpdir(), 'personal-fleet-'));
  const folder = join(temp, 'build');
  const site = 'https://thefountain-fleet.pages.dev', api = 'https://api.spacetraders.io/v2/';
  const context = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true,
    offline: true, serviceWorkers: 'block'});
  let stage = 'build', denied = 0, privateReads = 0;
  const diagnostics = [], key = [Buffer.from('{"alg":"HS256"}').toString('base64url'),
    Buffer.from('{"synthetic":true}').toString('base64url'), randomBytes(48).toString('base64url')].join('.');
  const check = ok => { if (!ok) throw Error('Check failed'); };
  try {
    execFileSync('python3', ['tools/build_personal_fleet.py', 'build', folder], {stdio: 'pipe'});
    const files = Object.fromEntries(await Promise.all(['index.html','404.html','fleet.js','_headers']
      .map(async name => [name, await readFile(join(folder, name), 'utf8')])));
    const policy = Object.fromEntries(files._headers.trim().split('\n').slice(1).map(line => {
      const [name, value] = line.trim().split(': ');
      return [name, value];
    }));
    const fixture = sample(Date.now());
    fixture.agent.credits = -42;
    const deadline = Date.now() + 120_000;
    fixture.contracts[0].terms.deadline = new Date(deadline).toISOString();
    const mapReads = orientationRoutes();
    addNeighbor(mapReads);
    const galaxy=syntheticIndex(fixture.status.resetDate,Date.now(),3500);
    mapReads.set('systems?page=1&limit=20',{meta:{page:1,limit:20,total:3500},
      data:galaxy.stars.slice(0,20).map(([symbol,x,y,type])=>({symbol,x,y,type}))});
    fixture.status.stats = {systems:3500,waypoints:80000};
    let empty = false, apiReads = 0, publicReads = 0, holdChart = false;
    let releaseChart;
    const delayed = new Promise(resolve => { releaseChart = resolve; });
    await context.route('**/*', async route => {
      const req = route.request(), url = req.url(), headers = await req.allHeaders();
      const deny = () => { denied++; return route.abort(); };
      if (req.method() !== 'GET' || headers.cookie) return deny();
      const path = new URL(url).pathname;
      if ([site, 'https://preview.example', 'https://jmbjr.github.io'].includes(new URL(url).origin)) {
        if (headers.authorization || !['/', '/fleet.js'].includes(path)) return deny();
        const js = path === '/fleet.js';
        return route.fulfill({contentType: js ? 'text/javascript' : 'text/html', headers: policy,
          body: files[js ? 'fleet.js' : 'index.html']});
      }
      if (url.startsWith(api) && mapReads.has(url.slice(api.length))) {
        if (headers.authorization || headers.referer) return deny();
        publicReads++;
        if (holdChart) await delayed;
        return route.fulfill({contentType:'application/json',headers:{'Access-Control-Allow-Origin':site},
          body:JSON.stringify(mapReads.get(url.slice(api.length)))});
      }
      if (!url.startsWith(api) || ![api, api + 'my/agent', api + 'my/ships/DAWN-1',
        ...['ships', 'contracts'].flatMap(k => [1, 2].map(p => api + 'my/' + k + '?page=' + p + '&limit=2'))].includes(url)) return deny();
      if (url === api ? headers.authorization : headers.authorization !== 'Bearer ' + key) return deny();
      apiReads++;
      if (url !== api) privateReads++;
      const page = Number(new URL(url).searchParams.get('page'));
      const kind = url === api ? 'status' : path.endsWith('/agent') ? 'agent' : page ? path.split('/').at(-1) : 'ship';
      const reply = fixtureReply(empty ? sample(Date.now(), true) : fixture, {kind, page, ship: 'DAWN-1'});
      return route.fulfill({contentType: 'application/json', headers: {'Access-Control-Allow-Origin': site},
        body: JSON.stringify(reply.body)});
    });
    const page = await context.newPage();
    page.setDefaultTimeout(18000);
    page.on('console', m => diagnostics.push(m.text()));
    page.on('pageerror', e => diagnostics.push(e.message));
    let expectView=false;
    page.on('download', () => { if (!expectView) denied++; });
    const see = text => page.getByText(text, {exact: false}).first().waitFor();
    const click = name => page.getByRole('button', {name, exact: typeof name === 'string'}).first().tap();
    async function connect() {
      await page.getByLabel('Agent token').fill(key);
      await click('Connect my agent');
    }
    stage = 'origin and entry';
    for (const wrong of ['https://jmbjr.github.io/', 'https://preview.example/', site + '/?unexpected']) {
      await page.goto(wrong);
      check(await page.locator('input').count() === 0);
    }
    await page.goto(site + '/');
    check(!await page.locator('.fb-entry').count());
    stage = 'connect';
    await connect();
    await see('-42 credits');
    check(await page.locator('input').count() === 0);
    stage = 'ship and contract';
    await click(/^DAWN-1/);
    await see('Fuel 23/60');
    await see('Hold 22/40');
    stage = 'system map from ship';
    await click('Locate ship on map');
    await see('Faction HQ X1-AWAY');
    await see('3,500 systems');
    await click('Inspect local group');
    await click('X1-ARC-M');
    await see('Orbits X1-ARC-A');
    await click('Check 3 nearby markets');
    await see('Possible source · exchange');
    await click(/^X1-ARC-B · Possible source/);
    await see('5 units from ship');
    await click(/^X1-ARC-E · Possible source/);
    await see('10 units from ship');
    await click('Back one place');
    await page.getByRole('heading',{name:'X1-ARC-B',exact:true}).waitFor();
    stage = 'ship to galaxy and neighboring system';
    await click('Zoom out to galaxy');
    await see('20 / 3,500 systems');
    stage = 'isolated picker across suspend and validated resume';
    const chooser=await openPicker(page);
    await visibility(page,true);
    check(!await page.locator('.galaxy').count() && !(await page.locator('main').textContent()).includes('DAWN-1'));
    await visibility(page,false);
    await see('20 / 3,500 systems');
    check(await chooser.element().evaluate(n=>n.isConnected));
    await selectIndex(chooser,galaxy);
    await see('Full coverage');
    await see('▲ DAWN-1 · X1-ARC-A');
    stage = 'isolated feedback · allowlisted geometry only';
    const filters=page.locator('.galaxy-sky h3').filter({hasText:'Filter layers'});
    await filters.evaluate(el=>el.scrollIntoView({block:'center'}));
    const rect=await filters.boundingBox(), viewport=page.viewportSize();
    await page.locator('.fb-entry').tap();
    const board=await page.locator('.fb-board > svg').boundingBox();
    const scale=Math.min(board.width/viewport.width,board.height/viewport.height);
    await page.touchscreen.tap(board.x+board.width/2+(rect.x+rect.width/2-viewport.width/2)*scale,
      board.y+board.height/2+(rect.y+rect.height/2-viewport.height/2)*scale);
    const words=page.getByLabel('Observation',{exact:true});
    await words.fill(key);
    await click('Keep note');
    check(await page.locator('.fb-status').isVisible());
    await words.fill('Make these map controls easier to reach.');
    await click('Keep note');
    await page.locator('.fb-entry').tap();
    await click('Review (1)');
    await click('Preview export');
    expectView=true;
    const downloadReport=async()=>{
      const report=page.waitForEvent('download');
      await click('Download SVG');
      const text=await readFile(await (await report).path(),'utf8');
      inspect([key,...key.split('.'),'DAWN-1','DAWN-2','FORGE','Authorization'],[text]);
      check((await page.locator('.fb-status').textContent()).includes('Download requested'));
      return text;
    };
    const sheet=await downloadReport();
    check(await downloadReport()===sheet);
    expectView=false;
    check(sheet.includes('spacetraders/galaxy/isolated'));
    const investigationFile=investigation(galaxyProfile(true));
    await investigationFile.read(sheet);
    const verified=(await investigationFile.preview()).sealed;
    verifySelection(verified,verified.observations[0],'instance/filters','control/filters','galaxy-layers');
    await click('Resume');
    stage = 'public galaxy during suspended private session';
    const returning=page.getByLabel('Refresh when I return');
    await returning.uncheck();
    const beforeSuspend=[apiReads,publicReads];
    const previousEntry=await page.locator('.fb-entry').elementHandle();
    await visibility(page,true);
    check(await previousEntry.evaluate(el=>!el.isConnected && el.onclick===null));
    await previousEntry.dispose();
    await visibility(page,false);
    await see('Full coverage');
    check(await page.locator('.fb-entry').textContent()==='Feedback · 1');
    stage = 'withhold suspended ship controls';
    check(!await page.getByLabel('Compare from ship').count());
    check(!(await page.locator('main').textContent()).includes('DAWN-1'));
    await page.waitForTimeout(1200);
    stage = 'no resume reads with return off';
    check(apiReads===beforeSuspend[0] && publicReads===beforeSuspend[1]);
    expectView=true;
    stage = 'download public-only view';
    const saved=page.waitForEvent('download'); await click('Save galaxy view');
    const json=await readFile(await (await saved).path(),'utf8'); expectView=false;
    stage = 'check exported synthetic markers';
    inspect([key,'DAWN-1','DAWN-2','FORGE','Authorization'],[json]);
    const restored=JSON.parse(json);
    check(restored.stars.length===3500);
    const savedSummary=restored.observations.find(r=>r.kind==='system' && r.symbol===restored.selected);
    savedSummary.name='Saved fixture observation'; savedSummary.at-=1000;
    await page.getByLabel('Open reset index').setInputFiles({name:'saved.json',mimeType:'application/json',
      buffer:Buffer.from(JSON.stringify(restored))});
    await see('Saved galaxy view restored.');
    await see('Name · Saved fixture observation');
    stage = 'explicit fleet revalidation';
    await click('Revalidate fleet');
    await see('▲ DAWN-1 · X1-ARC-A');
    await see('Name · Saved fixture observation');
    await returning.check();
    stage = 'validated ship and galaxy navigation';
    await click('Zoom to neighborhood');
    await click(/^X1-NEAR · /);
    await see('Gate connections unknown');
    const frame=await page.locator('.galaxy-plot + p').textContent();
    await click('Enter system chart');
    await see('1 mapped here · 1 detailed');
    await click('Back to galaxy');
    check(frame===await page.locator('.galaxy-plot + p').textContent());
    await see('under construction');
    await click('Check gate X1-NEAR-A');
    await see('X1-NEAR-A → X1-AWAY-G');
    await click('Return to ship');
    await page.getByRole('heading',{name:'X1-ARC-A',exact:true}).waitFor();
    await see('Faction HQ X1-AWAY');
    stage = 'compare ships and refresh';
    const beforeSwitch = publicReads;
    await page.getByLabel('Compare from ship').selectOption('DAWN-2');
    await see('Selected ship DAWN-2');
    await page.getByLabel('Compare from ship').selectOption('DAWN-3');
    await see('current position unknown');
    await page.getByLabel('Compare from ship').selectOption('DAWN-1');
    check(publicReads === beforeSwitch);
    await click('Refresh now');
    await page.getByRole('button',{name:'Refresh now',disabled:false}).waitFor();
    await page.getByRole('button',{name:'Back one place'}).waitFor();
    await see('Faction HQ X1-AWAY');
    await see('Possible source · exchange');
    check(publicReads > beforeSwitch);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const chartEvidence = await page.locator('.system-map').textContent();
    inspect([key], [chartEvidence,diagnostics]);
    await click('Back to inspection');
    await click('Refresh ship');
    await see('Fuel 23/60');
    await click('Back');
    await click(/^FORGE/);
    await see('12 of 30 delivered');
    await click('Refresh fleet');
    await see('12 of 30 delivered');
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    stage = 'contract deadline without input';
    await click(/^18 iron ore/);
    stage = 'contract destination map';
    await click('Map delivery destination');
    await see('Faction HQ X1-AWAY');
    await see('Delivery target');
    await click('Back to inspection');
    const ready = page.getByRole('button', {name: /^DAWN-1 · Ready/});
    await ready.focus();
    const before = apiReads;
    await page.clock.setFixedTime(deadline);
    const blocked = page.getByRole('button', {name: /^DAWN-1 · Blocked · Deadline passed/});
    await blocked.waitFor({timeout: 3000});
    check(before === apiReads && await blocked.evaluate(node => node === document.activeElement));
    await click('Back');
    await see('12 of 30 delivered');
    stage = 'leakage and reset';
    const evidence = await page.evaluate(async () => ({
      document: document.body.textContent, url: location.href, history: history.state,
      persisted: {...localStorage}, tab: {...sessionStorage}, cookies: document.cookie,
      databases: await indexedDB.databases(), caches: await caches.keys()
    }));
    check(Object.keys(evidence.persisted).join() === 'fleet-next-read-ms' &&
      /^\d+$/.test(evidence.persisted['fleet-next-read-ms']));
    check(!Object.keys(evidence.tab).length && !evidence.cookies && !evidence.databases.length && !evidence.caches.length);
    stage = 'disconnect with map read in flight';
    holdChart = true;
    const started = page.waitForRequest(api + 'systems/X1-ARC', {timeout:18000});
    await click(/^18 iron ore/);
    await click('Map delivery destination');
    await started;
    await click('Disconnect');
    releaseChart();
    holdChart = false;
    check(await page.getByLabel('Agent token').inputValue() === '');
    check(!(await page.locator('body').textContent()).includes('DAWN'));
    stage = 'disconnect with a file selected and resume status in flight';
    await connect();
    await see('-42 credits');
    await click(/^DAWN-1/);
    await click('Locate ship on map');
    await see('Faction HQ X1-AWAY');
    await click('Zoom out to galaxy');
    await see('20 / 3,500 systems');
    const pending=await openPicker(page);
    await visibility(page,true);
    await selectIndex(pending,galaxy);
    check(await pending.element().evaluate(n=>n.files.length===1));
    let releaseStatus, enteredStatus;
    const heldStatus=new Promise(resolve=>{releaseStatus=resolve;});
    const checking=new Promise(resolve=>{enteredStatus=resolve;});
    await page.route(api,async route=>{
      enteredStatus();
      await heldStatus;
      await route.fulfill({json:fixture.status,headers:{'Access-Control-Allow-Origin':site}});
    },{times:1});
    await visibility(page,false);
    await checking;
    await page.locator('.galaxy-plot').waitFor();
    check(!(await page.locator('main').textContent()).includes('DAWN-1'));
    await click('Disconnect');
    releaseStatus();
    check(await pending.element().evaluate(n=>!n.isConnected && n.files.length===0));
    empty = true;
    await connect();
    await see('No ships reported');
    await see('No contracts reported');
    check(!(await page.locator('body').textContent()).includes('DAWN'));
    const clearedOnExit = await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted: true}));
      return !document.body.textContent.includes('DUSK') && !document.querySelector('input');
    });
    check(clearedOnExit);
    await page.reload();
    await page.getByLabel('Agent token').waitFor();
    check(await page.getByLabel('Agent token').inputValue() === '' && !denied && privateReads > 5);
    inspect([key], [diagnostics, evidence, files, await page.locator('body').textContent()]);
  } catch { throw Error('Synthetic private phone check failed at ' + stage); }
  finally { await context.close(); await rm(temp, {recursive: true, force: true}); }
}
