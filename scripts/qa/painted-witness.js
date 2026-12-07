"use strict";
const assert=require("node:assert/strict");
const { chromium }=require("playwright-core");
const { paintedWitness }=require("../walk/routes");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const v=[1000,1001,1002,1003,1012,1015];

async function test(browser,mode,n=1000){
  const mobile=n===1012;
  const page=await browser.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},
    isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  page.setDefaultTimeout(12000);
  const errors=[]; page.on("pageerror",e=>errors.push(e.message));
  const act=el=>mobile?el.tap():el.press("Enter");
  const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit=async(_,id)=>{
    const el=hs(id);
    if(!mobile)return act(el);
    const x=await el.evaluate(e=>{
      const b=e.getBoundingClientRect();
      for(const f of [.5,.27,.73])for(const g of [.5,.27,.73]){
        const p=[b.x+b.width*f,b.y+b.height*g];if(document.elementFromPoint(...p)===e)return p;
      }
      return null;
    });
    assert.ok(x,"touch "+id);
    return page.touchscreen.tap(...x);
  };
  const ready=name=>page.waitForFunction(name=>State.get().room===name&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),name);
  const move=async(id,name)=>{await hit(page,id);await ready(name);};
  const panel=page.locator("[data-painted-witness]");
  const control=id=>panel.locator(`button[data-paint-act="${id}"]`);
  const button=id=>act(control(id));
  const close=async()=>{await page.keyboard.press("Escape");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const reload=async()=>{await page.reload();await act(page.locator("#btn-continue"));await ready("frontbedroom");await hit(page,"witnesses");};
  const end=()=>page.evaluate(()=>Boolean(State.flag("portraitSorted")));
  try{
    await page.goto(url);
    await act(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({n,mode,mobile})=>{
      for(const [k,val] of Object.entries({quality:mobile?"low":"high",reducedMotion:true,fog:false,tiredness:false,master:mobile?0:.8}))Settings.set(k,val);
      State.get().counts.code=String(n);
      if(mode==="legacy")delete State.get().flags.paintedWitnessRequired;
      State.setFlag("entered");State.setRoom("gallery");State.save();Rooms.render();Game.refreshHUD();
    },{n,mode,mobile});
    await move("gowest","frontbedroom");
    await hit(page,"witnesses");
    if(mode==="standard"||mode==="legacy"){
      assert.equal(await panel.count(),0);assert.equal(await page.locator("[data-forged]").count(),3);
      assert.deepEqual(errors,[]);return;
    }
    assert.equal(await panel.locator('[data-witness-gallery="inspect"] [data-witness-painted-inlay]').count(),3);
    assert.equal(await panel.locator('[data-witness-gallery="inspect"] image').count(),0,"art is inlined, not a file request");
    assert.equal(await panel.locator('[data-witness-gallery="inspect"] [data-witness-cast-shadow]').count(),0);
    assert.equal(await page.locator('#v_witnesses [data-witness-gallery="room"] [data-witness-painted-inlay]').count(),3);
    await button("fit");
    assert.match(await panel.getByRole("status").innerText(),/both needed/);
    assert.equal(await control("lift-0").count(),0);
    await close();
    assert.equal(await end(),false);
    await move("roomreturn","gallery");
    await move("linenentry","linenroom");
    await hit(page,"paint-pad");await page.getByRole("dialog",{name:"THE DRY LIFTING PAD"}).waitFor();await close();
    await move("backlanding","gallery");await move("gowest","frontbedroom");
    if(mode==="guide"){
      await paintedWitness(page,hit);
      assert.equal(await end(),true);
    }else{
      await hit(page,"paint-grip");await page.getByRole("dialog",{name:"THE BRASS GRIP"}).waitFor();await close();
      await hit(page,"witnesses");await button("fit");await button("light");
      const shadow=await panel.locator("[data-paint-shadows]").textContent();
      const forged=shadow.split(". ").findIndex(x=>x.includes("no cast shadow"));
      assert.equal(forged,n%3);assert.equal(shadow.match(/a shadow cast/g)?.length,2);
      const gallery = panel.locator('[data-witness-gallery="inspect"]');
      assert.equal(await gallery.locator('[data-witness-cast-shadow]').count(),2);
      assert.equal(await gallery.locator('[data-puzzle-material]').first().getAttribute("data-puzzle-material"),mobile?"low":"high");
      if(n===1000&&process.env.HOUSE17_PAINT_SHADOW) await page.screenshot({path:process.env.HOUSE17_PAINT_SHADOW});
      await button("lift-"+((forged+1)%3));
      assert.equal(await page.evaluate(()=>Boolean(State.flag("paint-erased"))),false);
      if(n===1000) await panel.locator(`svg [data-paint-act="lift-${forged}"]`).click();
      else await button("lift-"+forged);
      assert.equal(await end(),false);
      await reload();
      const paintedWall=page.locator('#v_witnesses [data-witness-gallery="room"]');
      assert.equal(await paintedWall.locator('[data-witness-lifted]').count(),1);
      assert.equal(await paintedWall.locator('[data-witness-painted-inlay]').count(),2);
      assert.ok(await panel.locator(".paint-cube").isVisible());
      assert.equal(await panel.locator(".paint-cube [data-witness-facet]").count(),3);
      const trace=(await panel.locator("[data-paint-tracing]").textContent()).match(/Put the (\w+) mark to the (left|right)\. The groove runs (.*)\./);
      assert.ok(trace);
      const [,mark,side,order]=trace;
      const faces=async()=>Object.fromEntries((await panel.locator("[data-paint-facets]").textContent()).split(". ").map(s=>{
        const [,p,c,g]=s.match(/(Left|Crown|Right): (\w+) \/ (\w+)/);
        return [p.toLowerCase(),{hue:c,mark:g.toLowerCase()}];
      }));
      const fill=async(list)=>{for(const hue of list)await act(panel.getByRole("button",{name:hue,exact:true}));};
      await button("file");
      assert.match(await panel.getByRole("status").textContent(),/Fill all/);
      const candidates=[];
      for(let i=0;i<4;i++){
        const colors=await faces();
        for(const facet of ["Left","Crown","Right"]){
          const d=panel.locator(`[data-witness-facet="${facet}"]`);
          const i=Number(await d.getAttribute("data-pigment-index"));
          assert.equal(["Vermilion","Cobalt","Jade","Ochre","Violet"][i],colors[facet.toLowerCase()].hue);
        }
        if(colors[side].mark===mark)candidates.push({i,key:order.split(" → ").map(k=>colors[k.toLowerCase()].hue)});
        await button("cw");
      }
      assert.deepEqual(candidates.map(c=>c.i),[2]);
      const key=candidates[0].key;
      await fill(key);
      assert.equal(await panel.locator(".puzzle-stamp-cell svg").count(), 3);
      assert.equal(await panel.getByRole("button", {name:key[0],exact:true}).innerText(), "");
      await button("file"); // Correct colors in a wrong physical orientation.
      assert.equal(await end(),false);
      await button("cw"); await button("cw");
      const aligned=await panel.locator(".paint-cube").getAttribute("data-witness-turn");
      await fill([...key].reverse()); await button("file"); // Right orientation, wrong direction/order.
      await control("rinse").waitFor();
      await reload(); await control("rinse").waitFor();
      const retained=await page.evaluate(()=>State.flag("paint-cube-draft").turn);
      assert.equal(String(retained),aligned,"the last selected orientation is saved while the lens is clouded");
      await button("rinse");
      assert.equal(await panel.locator(".paint-cube").getAttribute("data-witness-turn"),aligned,"one wipe tap must not also turn the redrawn cube");
      assert.equal(await page.evaluate(()=>State.flag("paint-cube-draft").turn),retained);
      assert.equal((await faces())[side].mark,mark);
      if(mobile&&process.env.HOUSE17_PAINT_CUBE)await page.screenshot({path:process.env.HOUSE17_PAINT_CUBE});
      await fill(key); await button("file");
      await page.getByRole("dialog",{name:"THE WEST DOORWAY"}).waitFor();await close();
    }
    assert.equal(await end(),true);
    await hit(page,"witnesses");await page.getByRole("dialog",{name:"THE RESTORED WITNESSES"}).waitFor();await close();
    await move("roomreturn","landing");await move("gogallery","gallery");await move("gowest","westbedroom");
    await hit(page,"register");await page.getByRole("dialog",{name:"THE VACANCY REGISTER"}).waitFor();
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    for(const n of v)await test(browser,"fresh",n);
    for(const mode of ["standard","legacy","guide"])await test(browser,mode);
    console.log("Painted Witness: six editions, emitted-light and erasure, distinct face/orientation/order checks, mouse and native 360px touch, reload and three-strike recovery, restored west room, older saves, and guided route verified.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
