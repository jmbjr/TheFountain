"""Behavioral regressions for #248. All inputs and rendered pixels are synthetic."""
import io
from pathlib import Path
from PIL import Image


def visual_evidence(browser, bench, directory):
    """Transfer the exact SVG into a new offline tab, then inspect its rendered pixels."""
    page = browser.new_page(viewport={"width": 390, "height": 810})
    page.goto(bench.as_uri())
    page.click("#begin")
    target = page.locator('[data-target="instance/north"]')
    frame = page.locator("#board").bounding_box()
    box = target.bounding_box()
    expected = [(box["x"] - frame["x"]) / frame["width"],
                (box["y"] - frame["y"]) / frame["height"],
                box["width"] / frame["width"], box["height"] / frame["height"]]
    target.click()
    page.fill("#words", "This button needs more room.")
    page.click("#add")
    page.set_viewport_size({"width": 844, "height": 390})
    page.locator("#board").focus()
    page.keyboard.press("Enter")
    page.fill("#words", "Keep this gap between the two controls.")
    page.click("#preview")
    page.wait_for_selector("#review:visible")
    assert page.evaluate("saved.observations[0].marks[0].context[0].box") == expected
    raw = page.locator("#payload").text_content()
    svg = directory / "feedback-review.svg"
    svg.write_bytes(raw.encode())
    sheet = browser.new_page()
    sheet.context.set_offline(True)
    sheet.goto(svg.as_uri())
    for width, height in [(840, 840), (390, 810), (844, 390)]:
        sheet.set_viewport_size({"width": width, "height": height})
        sheet.locator("svg").wait_for()
        # BBoxes measure actual glyph runs, including wrapped engineering identities.
        assert sheet.locator("text").evaluate_all("""xs=>xs.every(t=>{
          const b=t.getBBox(),v=t.ownerSVGElement.viewBox.baseVal;
          return b.x>=-.1 && b.x+b.width<=v.width+.1 && b.y>=0 && b.y+b.height<=v.height+.1;
        })""")
        board = sheet.locator('rect[fill="#cfe4de"]').first.bounding_box()
        image = sheet.locator("svg").screenshot()
        if width == 840:
            (directory / "feedback-review.png").write_bytes(image)
        pixels = Image.open(io.BytesIO(image)).convert("RGB")
        # Original DOM geometry, transformed only by the exported board's scale.
        x, y, w, h = expected
        def rgb(u, v):
            return pixels.getpixel((round(board["x"] + u * board["width"]),
                                    round(board["y"] + v * board["height"])))
        assert rgb(x+w*.15, y+h*.18) == (255, 255, 255)
        assert rgb(.5, .25) == (207, 228, 222)
        assert rgb(x+w/2, y+h/2) == (152, 56, 12)
        for label in ("Advance north", "Advance south"):
            bounds = sheet.get_by_text(label, exact=True).first.bounding_box()
            crop = pixels.crop((int(bounds["x"]), int(bounds["y"]),
                                int(bounds["x"]+bounds["width"]), int(bounds["y"]+bounds["height"])))
            assert sum(max(c)<100 for c in crop.getdata()) > 5, "Label pixels missing"
    page.close()
    sheet.close()


def limits_and_revisions(browser, bench):
    page = browser.new_page()
    page.goto(bench.as_uri())
    page.click("#begin")
    page.locator('[data-target="instance/north"]').click()
    page.fill("#words", "Original words")
    page.click("#preview")
    page.wait_for_selector("#review:visible")
    page.evaluate("window.first=structuredClone(saved);window.original=documentText(saved)")
    page.click("#save")
    page.click("#preview")
    page.wait_for_selector("#review:visible")
    assert page.evaluate("saved.revision===first.revision && !el('review').hidden")
    assert page.evaluate("documentText(saved)===original")
    page.click("#edit")
    page.fill("#words", "Corrected words")
    page.click("#preview")
    page.wait_for_selector("#review:visible")
    assert page.evaluate("saved.revision!==first.revision")
    assert page.evaluate("""async()=>saved.id===first.id && saved.predecessor===first.revision &&
      saved.observations[0].id===first.observations[0].id &&
      (await resolvePredecessor(saved,[first])).report.observations[0].words==='Original words' &&
      (await resolvePredecessor(saved,[])).state==='unavailable' &&
      exampleLedger(saved,manifests).revision!==exampleLedger(first,manifests).revision""")
    page.click("#save")
    page.evaluate("window.second=structuredClone(saved)")
    page.locator('[data-target="instance/south"]').click()
    page.fill("#words","A second observation")
    page.click("#preview")
    page.wait_for_selector("#review:visible")
    assert page.evaluate("saved.predecessor===second.revision")
    page.click("#save")
    page.evaluate("window.third=structuredClone(saved)")
    page.locator("#notes").select_option(index=1)
    page.click("#remove")
    page.click("#preview")
    page.wait_for_selector("#review:visible")
    assert page.evaluate("saved.predecessor===third.revision")
    assert page.evaluate("""async()=>saved.revision!==second.revision &&
      (await resolvePredecessor(saved,[third])).report.observations.length===2 &&
      (await reopen(original,manifests,approvedAssets)).observations[0].words==='Original words'""")
    # Re-hash deliberately invalid inputs so digest checking cannot mask a type error.
    result = page.evaluate("""async()=>{
      const r=structuredClone(saved), m=r.manifest, l=exampleLedger(r,manifests);
      const rejects=fn=>{try{fn();return false}catch{return true}};
      const cases=[rejects(()=>validate(r,[m,m],approvedAssets))];
      for(const mutate of [v=>v.observations[0].id='control/advance',
          v=>v.observations[0].marks[0].id=v.observations[0].id,
          v=>v.observations[0].marks[0].target='instance/missing']){
        const v=structuredClone(r);mutate(v);v.revision=await digestRevision(v);
        try{await reopen(documentText(v),manifests,approvedAssets);cases.push(false)}
        catch{cases.push(true)}
      }
      for(const mutate of [v=>v.nodes.push(v.nodes[0]),v=>v.nodes[0].type='control',
        v=>v.edges[0][2]='requirement/one-step',v=>v.edges[0][0]='instance/absent',
        v=>v.edges[0][1]='unknown',v=>{v.nodes.push({id:'control/other',type:'control'});
          v.edges.push(['instance/north','instance-of','control/other'])}]){
        const v=structuredClone(m);mutate(v);cases.push(rejects(()=>manifestIndex(v)));
      }
      for(const mutate of [v=>v.revision=first.revision,v=>v.records[0].to='issue/example',
        v=>v.records[0].from='observation/absent',v=>v.nodes.push(v.nodes[0]),
        v=>v.records[0].kind='invented',v=>v.records[0].owner='control/advance']){
        const v=structuredClone(l);mutate(v);cases.push(rejects(()=>validateLedger(v,r,manifests)));
      }
      const multi=structuredClone(m);
      multi.nodes.push({id:'control/alt',type:'control'},{id:'capability/alt',type:'capability'});
      multi.edges.push(['control/alt','expresses','capability/advance'],['control/advance','expresses','capability/alt']);
      manifestIndex(multi);
      cases.push(adjacent(multi.edges,'control/advance').filter(e=>e[1]==='expresses').length===2 &&
        adjacent(multi.edges,'capability/advance',true).filter(e=>e[1]==='expresses').length===2);
      return cases;
    }""")
    assert all(result), result
    page.click("#cancel")
    page.click("#begin")
    page.evaluate("""()=>{
      const path=Array.from({length:256},(_,i)=>[(i+.73)/257,(i+.82)/258]);
      for(let i=0;i<100;i++){
        mark(null,path);marks[0].shape='freehand';el('words').value='Room '.repeat(120);
        const count=draft.observations.length;
        try{keep()}catch(error){
          if(!error.message.includes('bytes') || count!==draft.observations.length)throw error;
          window.fit=count;return;
        }
      }
      throw Error('Expected size rejection');
    }""")
    assert page.evaluate("fit>10 && measured(draft)<=byteLimit && marks.length===1")
    # Construct an actual valid freehand SVG at the byte ceiling. Vary the last
    # stroke's sample count, then use note text and the viewport digit for fine steps.
    boundary = page.evaluate("""async()=>{
      const r=structuredClone(draft), last=structuredClone(r.observations.at(-1));
      last.id=uid('observation');last.marks[0].id=uid('mark');
      r.observations.push(last);
      const stroke=last.marks[0], samples=stroke.path;
      const size=()=>utf8.encode(documentText(r)).length;
      last.words='a';r.viewport[0]=9;
      let low=1,high=samples.length;
      while(low<high){
        const mid=Math.ceil((low+high)/2);stroke.path=samples.slice(0,mid);
        if(size()<=byteLimit-70)low=mid;else high=mid-1;
      }
      stroke.path=samples.slice(0,low);
      low=1;high=2000;
      while(low<high){
        const mid=Math.ceil((low+high)/2);last.words='a'.repeat(mid);
        if(size()<=byteLimit)low=mid;else high=mid-1;
      }
      last.words='a'.repeat(low);
      const gap=byteLimit-size(), chars=Math.floor(gap/2);
      const first=r.observations[0];
      if(chars>first.words.length)throw Error('Insufficient text padding');
      first.words='é'.repeat(chars)+first.words.slice(chars);
      r.viewport[0]=gap%2?90:9;
      r.revision=await digestRevision(r);
      validate(r,manifests,approvedAssets);
      const exact=measured(r);
      await reopen(documentText(r),manifests,approvedAssets);
      r.viewport[0]*=10;r.revision=await digestRevision(r);
      validate(r,manifests,approvedAssets);
      const over=size();
      try{measured(r)}catch{return [exact,over]}
      throw Error('Accepted an oversized document');
    }""")
    assert boundary == [1000000, 1000001], boundary
    page.click("#add")
    assert "bytes" in page.locator("#status").text_content()
    page.click("#discard")
    page.click("#preview")
    page.wait_for_selector("#review:visible")
    assert page.evaluate("saved.observations.length===fit")
    page.click("#remove")
    page.locator('[data-target="instance/south"]').click()
    page.fill("#words", "Continued after recovery")
    page.click("#preview")
    page.wait_for_selector("#review:visible")
    assert page.evaluate("saved.observations.at(-1).words==='Continued after recovery'")
    assert page.evaluate("saved.observations.length===fit")
    page.close()
