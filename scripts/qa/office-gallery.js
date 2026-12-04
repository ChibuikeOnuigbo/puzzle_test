"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { mkdirSync } = require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const root=process.env.HOUSE17_GALLERY_SHOTS||"artifacts/office-gallery";
async function run(browser,code,mode) {
  const touch=code%2===1;
  const ctx=await browser.newContext({viewport:touch?{width:360,height:800}:{width:1280,height:880},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const page=await ctx.newPage();
  const errors=[]; page.on("pageerror", e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const click=loc=>touch?loc.tap():loc.press("Enter");
  const hs=name=>page.locator(`#scene-holder .hotspot[data-hs="${name}"]`);
  const hit=name=>click(hs(name));
  const ready=name=>page.waitForFunction(value=>State.get().room===value&&!Rooms.transitioning(),name);
  const goal=()=>page.evaluate(()=>State.flag("office-gallery"));
  const board=page.locator(".office-gallery-bench");
  const button=name=>board.locator(`[data-gallery-action="${name}"]`);
  const act=name=>click(button(name));
  const close=()=>click(page.getByRole("button",{name:"Close",exact:true}));
  const shot=async name=>{if(code===3120||code===3121)await page.screenshot({path:`${root}/${code}-${name}.png`});};
  const reload=async ()=>{
    await page.reload();await page.locator("#loader").waitFor({state:"detached"});await click(page.locator("#btn-continue"));await ready("officegallery");
  };
  const go=async(name,dest)=>{await hit(name);await ready(dest);};
  try {
    await page.goto(url);
    await page.locator("#loader").waitFor({state:"detached"});
    await click(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({code, mode, touch})=>{
      for(const [k,v] of Object.entries({master:0,reducedMotion:true,quality:touch?"low":"high",fog:false,tiredness:false}))Settings.set(k,v);
      State.get().counts.code=String(code);
      if(mode==="legacy")delete State.get().flags.officeGalleryRequired;
      if(mode!=="before")State.setFlag("handoff-filed");
      State.setFlag("entered");State.setRoom("handoff");Rooms.render();Game.refreshHUD();
    },{code,mode,touch});
    if(mode!=="fresh"){
      assert.equal(await hs("office-gallery").count(),0);
      assert.equal(await page.evaluate(()=>OfficeGallery.pending()),false);
      assert.deepEqual(errors,[]);return;
    }
    await go("office-gallery","officegallery");
    await shot("entry");
    assert.equal(await page.locator('#scene-holder [data-hs^="gallery-lane"]').count(),0);
    await hit("gallery-visor");
    assert.equal(await board.locator(".puzzle-glance").count(),1);
    assert.equal(await board.locator(".puzzle-glance").isVisible(),true);
    assert.equal(await board.locator(".puzzle-glance").textContent(),"Look for two pieces that fit under the lamp.");
    await act("part0"); await close();
    assert.equal((await goal()).parts,1);
    await reload();await hit("gallery-visor");
    await act("part1");await act("join");
    assert.equal((await goal()).tool,true);
    assert.equal(await board.locator(".puzzle-glance").textContent(),"Watch what the real lamp leaves in shadow.");
    const expected=Number(await board.locator("[data-gallery-return]").getAttribute("data-gallery-return"));
    assert.equal(await board.locator("details").getAttribute("open"),null);
    await act(String((expected+1)%3));await act("test");
    assert.equal(await page.locator("[data-office-watched]").count(),3);
    for(let i=0;i<3;i++)await hit("gallery-lane-0");
    assert.equal((await goal()).held,true);
    assert.equal((await goal()).position,0);
    await shot("caught");
    await reload();await hit("gallery-cover");
    assert.equal((await goal()).attention,0);
    assert.equal((await goal()).tool,true);
    for(let i=0;i<2;i++){
      await hit("gallery-visor");
      const target=await board.locator("[data-gallery-return]").getAttribute("data-gallery-return");
      await act(target);await act("test");
      assert.equal(await page.locator("[data-office-watched]").count(),2);
      const lane=page.locator('#scene-holder .hotspot[data-hs^="gallery-lane"][aria-label$="shadow"]');
      assert.equal(await lane.count(),1);
      await shot("cover-"+i);
      if(i===1)await reload();
      await click(lane);
      assert.equal((await goal()).position,i+1);
    }
    await hit("gallery-roller");
    assert.equal(await page.locator("[data-gallery-filed]").getAttribute("data-gallery-filed"),"true");
    assert.match(await page.evaluate(()=>OfficeGallery.journal()),/never moved/);
    await shot("evidence");
    await reload();await go("gallery-back","handoff");
    assert.equal(await page.evaluate(()=>OfficeGallery.done()&&!OfficeGallery.pending()),true);
    assert.deepEqual(errors,[]);
    console.log(`PASS gallery ${code} ${touch?"360px native touch":"keyboard"}: watched crossing, saved cover recovery, two real shadows and permanent evidence`);
  } finally { await ctx.close(); }
}
(async()=>{
  mkdirSync(root,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try {
    for(let i=3120;i<3126;i++)await run(browser,i,"fresh");
    for(const mode of ["legacy","standard","before"])await run(browser,3126,mode);
    console.log("PASS Standard, legacy and unopened handoff never acquire a gallery requirement");
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
