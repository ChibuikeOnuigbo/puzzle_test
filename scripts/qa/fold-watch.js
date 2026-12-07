/* Rendering checks through actual trigger, recovery, reload and restored passage. */
"use strict";
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const output=process.env.HOUSE17_WATCH_ART||"artifacts/fold-watch";

async function watch(browser, options) {
  const {touch=false,appReduced=false,systemReduced=false,name}=options;
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:720},
    isMobile:touch,hasTouch:touch,reducedMotion:systemReduced?"reduce":"no-preference"});
  const errors=[], runtimeImages=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(r.resourceType()==="image")runtimeImages.push(r.url());});
  await page.addInitScript(()=>window.__QA__=true);
  const hit=id=>act(page.locator(`.hotspot[data-hs="${id}"]`));
  const act=el=>touch?el.tap():el.press("Enter");
  const btn=name=>page.getByRole("button",{name,exact:true});
  const scene=page.locator("#scene-holder");
  const effect=kind=>scene.locator(`[data-fold-effect="${kind}"]`);
  const until=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const shot=async label=>{
    await page.locator(".popup-overlay:not(.closing)").last().waitFor({state:"hidden"});
    await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
    await page.locator("#loader").waitFor({state:"detached"});
    await page.screenshot({path:`${output}/${label}.png`});
  };
  try {
    await page.goto(url);
    await page.locator("#loader").waitFor({state:"detached"});
    await act(btn("Full Survey"));
    await page.evaluate(({appReduced,touch})=>{
      for(const [key,value] of Object.entries({master:0,fog:false,tiredness:false,reducedMotion:appReduced,quality:touch?"low":"high"})){
        Settings.set(key,value);
      }
      State.get().counts.code="3600";
      for(const key of ["annexProof","signalRunComplete","blank-track-filed","signalReturnComplete",
        "fold-stair-fitted","fold-stair-fork","fold-stair-shoe","fold-stair-under"])State.setFlag(key);
      State.setRoom("foldcourt");Dialogue.clear();Rooms.render();
    },{appReduced,touch});
    const reduced=appReduced||systemReduced;
    const right=await page.evaluate(()=>FoldStair.edition().right);
    await hit("fold-jamb-"+((right+1)%3));await act(btn("Sound this jamb"));
    await scene.locator('[data-fold-phase="shut"]').waitFor();
    const watcher=scene.locator("[data-fold-watcher]"), test=(selector)=>watcher.locator(selector).count();
    assert.equal(await watcher.count(),1);
    assert.equal(await test("[data-fold-head] [data-fold-crack]"),1);
    assert.equal(await test("[data-fold-cast]"),1);
    assert.equal(await test("[data-fold-contact]"),1);
    assert.equal(await test("[data-fold-crazing]"),touch?0:1);
    assert.equal(await test("[data-fold-fine-stitches]"),touch?0:1);
    assert.equal(await test("filter,image"),0);
    assert.ok(await watcher.locator("path,circle").count()<60);
    const body=await watcher.locator("[data-fold-body]").boundingBox();
    const contact=await watcher.locator("[data-fold-contact]").boundingBox();
    assert.ok(Math.abs(body.y+body.height-contact.y)<13,"boots must meet the shadow plane");
    assert.equal(await effect("collapse").count(),reduced?0:1);
    assert.equal(await scene.locator("[data-fold-dust]").count(),!reduced&&!touch?1:0);
    const canUseSideDoor=await scene.locator('[data-hs="fold-relay"]').evaluate(el=>{
      const b=el.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el;
    });
    assert.equal(canUseSideDoor,true);
    assert.equal(await scene.locator('[data-hs="fold-face"]').count(),0);
    if(name==="desktop"){
      await page.waitForTimeout(520);
      await shot("watcher-desktop");
    }
    if(name==="mobile"){
      await page.waitForTimeout(520);
      await shot("watcher-mobile");
    }
    // Re-render/reload are not new chimes even when room state still says shut.
    await page.evaluate(()=>Rooms.render());
    assert.equal(await effect("collapse").count(),0);
    await page.reload();
    await page.locator("#loader").waitFor({state:"detached"});
    await act(btn("Continue"));await until("foldcourt");
    assert.equal(await watcher.count(),1);
    assert.equal(await effect("collapse").count(),0);
    await hit("fold-relay");await until("foldrelay");
    await hit("fold-hide");await act(btn("Pull the counterweight"));
    assert.equal(await effect("rewind").count(),reduced?0:1);
    assert.equal(await scene.locator('[data-hs="fold-back"]').count(),1);
    await hit("fold-court");await until("foldcourt");
    assert.equal(await watcher.count(),0);
    await hit("fold-jamb-"+right);await act(btn("Sound this jamb"));
    assert.equal(await effect("restore").count(),reduced?0:1);
    await hit("fold-stair");await until("foldstair");
    assert.equal(await page.evaluate(()=>FoldStair.mode()),"open");
    assert.equal(await scene.locator("[data-fold-effect]").count(),0);
    assert.deepEqual(errors,[]);
    assert.deepEqual(runtimeImages,[]);
    console.log(`PASS ${name}: planted feet, tiered original art, one-shot effects, no input lock or reload replay.`);
  } finally {await page.close();}
}

(async()=>{
  await mkdir(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try {
    for(const options of [{name:"desktop"},{name:"mobile",touch:true},
       {name:"game Reduced Motion",appReduced:true},{name:"OS Reduced Motion",systemReduced:true}]){
      await watch(browser,options);
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
