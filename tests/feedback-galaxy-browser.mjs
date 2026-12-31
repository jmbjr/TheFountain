import {verifySelection} from './feedback-traversal.mjs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {epoch,status,orientationRoutes} from './spacetraders-public-fixture.mjs';
import {syntheticIndex,addNeighbor} from './galaxy-fixture.mjs';
import {visibility} from './galaxy-review-browser.mjs';
import {galaxyProfile} from '../game/spacetraders/feedback.mjs';
import {investigation} from '../framework/feedback/v2/scenes.mjs';
import {inspect} from './fleet-evidence.mjs';

export async function feedbackJourney(browser,home,touch,t,manual=false) {
  const viewport=touch?{width:390,height:844}:{width:1280,height:900};
  const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch});
  const index=syntheticIndex(status.resetDate,epoch), routes=orientationRoutes(), calls=[], errors=[];
  addNeighbor(routes);
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(e.name));
  try {
    await page.clock.setFixedTime(epoch);
    await page.route('**/reset-index.mjs',route=>route.fulfill({contentType:'text/javascript',body:'export const resetIndex = '+JSON.stringify(index)}));
    await page.route('https://api.spacetraders.io/v2/**',route=>{
      const req=route.request(), path=req.url().split('/v2/')[1];
      assert.ok(req.method()==='GET' && !req.headers().authorization);
      calls.push(path);
      const data=path?routes.get(path):{...status,stats:{systems:index.total}};
      return data?route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:data}):route.abort();
    });
    const act=l=>touch?l.tap():l.click();
    const click=name=>act(page.getByRole('button',{name,exact:typeof name==='string'}).first());
    const enter=()=>act(page.locator('.fb-entry'));
    const keep=async words=>{
      await page.getByLabel('Observation',{exact:true}).fill(words);
      await click('Keep note');
      await page.locator('dialog.fb').waitFor({state:'detached'});
    };
    const review=async()=>{await enter();await click(/^Review/);};
    const download=async(repeat=false)=>{
      if (!repeat) await click('Preview export');
      const wait=page.waitForEvent('download');
      await click('Download SVG');
      const file=await wait, path=await file.path();
      assert.match(await page.locator('.fb-status').textContent(),/Download requested/);
      const text=await readFile(path,'utf8');
      assert.equal(text,await page.locator('.fb-list details pre').textContent());
      return {file,path,text};
    };
    async function annotate(target,shape='pin') {
      await target.evaluate(el=>el.scrollIntoView({block:'center'}));
      const rect=await target.boundingBox();
      await enter();
      await page.getByLabel('Mark tool').selectOption(shape);
      const board=await page.locator('.fb-board > svg').boundingBox();
      const k=Math.min(board.width/viewport.width,board.height/viewport.height);
      const x=board.x+board.width/2+(rect.x+rect.width/2-viewport.width/2)*k;
      const y=board.y+board.height/2+(rect.y+rect.height/2-viewport.height/2)*k;
      if (shape==='pin') {
        if (touch) await page.touchscreen.tap(x,y); else await page.mouse.click(x,y);
      } else {
        await page.mouse.move(x-40,y-36); await page.mouse.down();
        await page.mouse.move(x,y,{steps:6}); await page.mouse.up();
      }
    }
    await page.goto(home+'spacetraders/');
    await act(page.getByRole('link',{name:'Explore the galaxy →'}));
    await page.getByText(/Full galaxy · 7,048/).waitFor();
    await click(/^X1-NEAR · /);
    await page.locator('time[data-label="System summary"]').waitFor();
    if (manual) {await page.pause();return;}
    const heading=page.locator('.map-detail h3');
    await annotate(heading,'arrow');
    await keep('Put the age of the star summary next to its name.');
    await click('Zoom to neighborhood');
    const canvas=page.locator('.galaxy-plot');
    await canvas.press('ArrowRight'); await canvas.press('ArrowLeft');
    const before=await page.locator('canvas + p').textContent(), count=calls.length;
    await annotate(canvas);
    await keep('These two stars are hard to tell apart. Give the selected one a clearer outline.');
    assert.equal(await page.locator('canvas + p').textContent(),before);
    assert.equal(calls.length,count);
    await click('Add layer');
    await page.getByLabel('Layer name').fill('PrivateLayerExample');
    await page.getByLabel('Layer name').press('Tab');
    await click('Done');
    const toggle=page.locator('.layer-chip button').first();
    await act(toggle);
    await annotate(toggle);
    await keep('Make it clearer when this layer is off.');
    assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    await enter();
    await keep('Leave more breathing room between the map and filter controls.');
    await annotate(toggle);
    await keep('Give the visibility switch a larger touch target.');
    await annotate(page.locator('.galaxy-sky h3').filter({hasText:'Filter layers'}));
    await keep('Show how many layers are visible beside this heading.');
    const age=page.locator('time[data-label="System summary"]');
    await annotate(age);
    await keep('Make the time easier to read on a small screen.');
    await page.getByLabel('Auto-refresh while viewing').uncheck();
    await click(/^X1-ARC · /);
    await age.waitFor();
    assert.equal(await heading.textContent(),'X1-ARC');
    await annotate(age);
    await keep('Show the system name beside the age when the heading scrolls away.');
    await click('Revisit X1-NEAR');
    assert.equal(await heading.textContent(),'X1-NEAR');
    await page.clock.setFixedTime(epoch+121000);
    await click('+ Zoom');
    // A translated label must have no influence on target resolution.
    await age.evaluate(el=>{el.dataset.label='Résumé du système'; el.textContent=el.dataset.label;});
    await annotate(page.locator('time[data-label="Résumé du système"]'));
    await keep('Once the summary is stale, highlight the age.');
    await enter(); await page.locator('.fb-board').press('Enter');
    await click('Undo'); await keep('Remove this temporary observation.');
    await page.getByLabel('Refresh when I return').uncheck();
    await page.setViewportSize({width:viewport.height,height:viewport.width});
    await visibility(page,true); await visibility(page,false);
    await page.locator('.fb-entry').waitFor();
    await review();
    await page.getByRole('button',{name:'Edit',exact:true}).first().click();
    await page.getByLabel('Observation',{exact:true}).fill('Show the summary age beside the star name so I can see when to refresh.');
    await click('Keep note');
    await page.getByRole('button',{name:'Remove',exact:true}).last().click();
    const first=await download();
    assert.equal((await download(true)).text,first.text);
    const book=investigation(galaxyProfile(false));
    await book.read(first.text);
    const report=(await book.preview()).sealed;
    execFileSync('python3',['tests/check_galaxy_report.py'],{input:JSON.stringify(report)});
    const notes=book.notes();
    assert.equal(notes.length,9);
    assert.deepEqual(notes.map(n=>n.marks[0]?.control),['control/heading','control/star','control/visibility',undefined,
      'control/visibility','control/filters','control/age','control/age','control/age']);
    verifySelection(report,notes[5],'instance/filters','control/filters','galaxy-layers');
    for (const [i,system,state] of [[6,'X1-NEAR','recent'],[7,'X1-ARC','recent'],[8,'X1-NEAR','stale']]) {
      const ref='summary/'+system;
      verifySelection(report,notes[i],'instance/age/2030-01-01/'+ref.toLowerCase(),'control/age','galaxy-view');
      assert.equal(notes[i].scene.items.find(item=>item.key==='age' && item.ref===ref).state,state);
    }
    assert.equal(notes[2].marks[0].target,notes[4].marks[0].target);
    assert.equal(notes[1].scene.camera[2],8);
    assert.ok(notes.every(n=>n.scene.frame[0]===viewport.width));
    inspect(['PrivateLayerExample'],[first.text]);
    const viewer=await browser.newPage({offline:true,viewport:{width:880,height:960}});
    try {
      // Downloads have UUID paths. Preserve the extension for native browser dispatch.
      const safe=join(first.path+'-review.svg');
      await first.file.saveAs(safe);
      await viewer.goto(pathToFileURL(safe).href);
      assert.equal(await viewer.locator('svg > svg, svg > g > svg').count(),9);
      const check=await viewer.evaluate(()=>Array.from(document.querySelectorAll('g > svg')).map(svg=>
        Array.from(svg.querySelectorAll('circle[fill="#ff9966"]'),c=>c.nextElementSibling.textContent)));
      assert.deepEqual(check,[['1'],['2'],['3'],[],['4'],['5'],['6'],['7'],['8']]);
      assert.ok(await viewer.locator('text').count()>40);
      for (const [i,n] of notes.entries()) {
        const panel=viewer.locator('g > svg').nth(i);
        assert.equal(await panel.getAttribute('viewBox'),'0 0 '+n.scene.frame.join(' '));
        if (!n.marks.length) continue;
        const mark=n.marks[0], p=mark.shape==='arrow'?mark.path.at(-1):mark.point;
        const center=await panel.locator('circle[r="6"]').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
        assert.ok(center.every((v,j)=>Math.abs(v-p[j]*n.scene.frame[j])<.01));
      }
      if (touch && process.env.GALAXY_EVIDENCE_DIR) {
        const dir=process.env.GALAXY_EVIDENCE_DIR;
        await mkdir(dir,{recursive:true});
        await writeFile(join(dir,'galaxy.svg'),first.text);
        // Headless fullPage screenshots can hang on a standalone SVG. Rasterize
        // these exact, verified synthetic bytes with Chromium's SVG decoder.
        const png=await viewer.evaluate(async text=>{
          const url=URL.createObjectURL(new Blob([text],{type:'image/svg+xml'}));
          try {
            const image=new Image();
            image.src=url;
            await image.decode();
            const canvas=document.createElementNS('http://www.w3.org/1999/xhtml','canvas');
            canvas.width=image.naturalWidth; canvas.height=image.naturalHeight;
            const ctx=canvas.getContext('2d');
            ctx.drawImage(image,0,0);
            const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
            let ink=0;
            for (let i=0;i<pixels.length;i+=4)
              if (pixels[i]===255 && pixels[i+1]===153 && pixels[i+2]===102) ink++;
            if (ink<100) throw Error('Missing callout pixels');
            return canvas.toDataURL('image/png').split(',')[1];
          } finally {URL.revokeObjectURL(url);}
        },first.text);
        await writeFile(join(dir,'galaxy.png'),Buffer.from(png,'base64'));
      }
    } finally {await viewer.close();}
    await click('Resume');
    await enter(); await keep('Also show a compact legend.');
    await review();
    const second=await download();
    assert.equal((await download(true)).text,second.text);
    const prior=(await book.preview()).sealed;
    await book.read(second.text);
    assert.equal((await book.preview()).sealed.predecessor,prior.revision);
    assert.equal(await readFile(first.path,'utf8'),first.text);
    await click('Resume');
    await page.reload();
    await page.getByText(/Full galaxy · 7,048/).waitFor();
    await review();
    const input=page.locator('dialog input[type=file]');
    await visibility(page,true);
    await input.setInputFiles({name:'feedback.svg',mimeType:'image/svg+xml',buffer:Buffer.from(first.text)});
    await visibility(page,false);
    await page.getByRole('button',{name:'Preview export'}).waitFor();
    const copy=await download();
    assert.equal(copy.text,first.text);
    assert.deepEqual(errors,[]);
    t.diagnostic('Nine synthetic observations · '+Buffer.byteLength(first.text)+' bytes · '+prior.manifest.source);
  } finally {await page.close();}
}
