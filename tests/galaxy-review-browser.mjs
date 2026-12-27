import assert from 'node:assert/strict';
import {epoch,status,orientationRoutes} from './spacetraders-public-fixture.mjs';
import {syntheticIndex} from './galaxy-fixture.mjs';

export function visibility(page,hidden) {
  return page.evaluate(value=>{
    Object.defineProperty(document,'hidden',{configurable:true,value});
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
}

export async function openPicker(page) {
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.getByLabel('Open reset index').click()]);
  return chooser;
}

export function selectIndex(chooser,index) {
  return chooser.setFiles({name:'reset.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(index))});
}

export async function publicPicker(browser,home) {
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  page.setDefaultTimeout(6000);
  try {
    await page.clock.setFixedTime(epoch);
    const pack=syntheticIndex(status.resetDate,epoch), calls=[];
    let reset=status.resetDate;
    await page.route('https://api.spacetraders.io/v2/**',route=>{
      const path=route.request().url().split('/v2/')[1]; calls.push(path);
      assert.ok(!route.request().headers().authorization);
      const data=path ? {meta:{total:pack.total,page:1,limit:20},
        data:pack.stars.slice(0,20).map(([symbol,x,y,type])=>({symbol,x,y,type}))}
        : {...status,resetDate:reset,stats:{systems:pack.total}};
      return route.fulfill({json:data,headers:{'Access-Control-Allow-Origin':'*'}});
    });
    await page.goto(home+'spacetraders/map.html?scale=galaxy');
    await page.getByText(/Partial galaxy · 20 of/).waitFor();
    const chooser=await openPicker(page);
    await visibility(page,true);
    assert.equal(await page.locator('.galaxy').count(),0);
    assert.ok(await chooser.element().evaluate(n=>n.isConnected),'native picker target must survive suspension');
    const before=calls.length;
    await selectIndex(chooser,pack);
    assert.equal(calls.length,before);
    await visibility(page,false);
    await page.getByText(/Full galaxy · 7,048/).waitFor();
    // Hide after the native read has started, before it can deliver its result.
    await page.evaluate(()=>{
      const read=FileReader.prototype.readAsText;
      FileReader.prototype.readAsText=function(...args) {
        FileReader.prototype.readAsText=read;
        read.apply(this,args);
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
      };
    });
    const interrupted=await openPicker(page);
    await selectIndex(interrupted,{...pack,at:epoch-10000});
    assert.equal(await page.locator('.galaxy').count(),0);
    await visibility(page,false);
    await page.getByText(/Local reset index · 2030-01-01 11:59:50 UTC/).waitFor();
    const late=await openPicker(page);
    await visibility(page,true);
    await selectIndex(late,pack);
    reset='2029-12-31';
    await visibility(page,false);
    await page.getByText('Universe reset · choose a new location.').waitFor();
    assert.ok(await late.element().evaluate(n=>!n.isConnected && n.files.length===0));
    assert.deepEqual(calls,['','systems?page=1&limit=20','','','']);
  } finally {await page.close();}
}

export async function opportunityFreshness(browser,home) {
  const page=await browser.newPage();
  page.setDefaultTimeout(6000);
  try {
    const routes=orientationRoutes();
    routes.set('',status);
    routes.get('systems/X1-ARC/waypoints?page=1&limit=20').data[0].traits.push({symbol:'COMMON_METAL_DEPOSITS'});
    routes.set('systems?page=1&limit=20',{data:[routes.get('systems/X1-ARC').data],meta:{total:1,page:1,limit:20}});
    await page.route('https://api.spacetraders.io/v2/**',route=>route.fulfill({
      json:routes.get(route.request().url().split('/v2/')[1]),headers:{'Access-Control-Allow-Origin':'*'}}));
    await page.clock.setFixedTime(epoch);
    await page.goto(home+'spacetraders/map.html?place=X1-ARC-A');
    await page.getByText(/4 mapped here · 4 detailed/).waitFor();
    await page.clock.setFixedTime(epoch+60000);
    await page.getByRole('button',{name:'Inspect market',exact:true}).click();
    await page.getByRole('button',{name:'Recheck market'}).waitFor();
    await page.getByRole('button',{name:'Zoom out to galaxy'}).click();
    await page.getByText(/Marketplace · X1-ARC-A · /).waitFor();
    // Renew the status separately so a passive remount cannot refresh these observations.
    await page.clock.setFixedTime(epoch+90000);
    await page.getByRole('button',{name:'Refresh now',disabled:false}).click();
    const leads=page.locator('.galaxy .map-detail p').filter({hasText:'Marketplace · X1-ARC-A'});
    await leads.waitFor();
    const labels=['Marketplace','Possible mining site · common metals','Importer · demand'];
    async function expectAges(ages) {
      const value=await leads.textContent();
      for (const [i,label] of labels.entries()) {
        const timestamp=new Date(epoch+(i===2?60000:0)).toISOString().replace('T',' ').slice(0,19)+' UTC';
        assert.ok(value.includes(label+' · X1-ARC-A · '+(ages[i]?'stale · ':'')+timestamp),label);
      }
    }
    await page.clock.setFixedTime(epoch+119999); await expectAges([false,false,false]);
    await page.clock.setFixedTime(epoch+120000);
    await page.getByRole('button',{name:'Whole galaxy'}).click(); await expectAges([true,true,false]);
    await page.clock.setFixedTime(epoch+180000);
    await page.getByText(/Importer · demand · X1-ARC-A · stale/).waitFor(); // idle chart
    await expectAges([true,true,true]);
  } finally {await page.close();}
}
