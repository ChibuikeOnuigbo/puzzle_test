"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {join}=require("node:path");
const {chromium}=require("playwright-core");
const root=process.env.HOUSE17_SILL_CAPTURE;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function visit(browser,edition,input,standard=false){
  const touch=input==="touch", w=touch?390:1280;
  const page=await browser.newPage({viewport:{width:w,height:touch?844:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const click=loc=>touch?loc.tap():input==="key"?loc.press("Enter"):loc.click();
  const hit=id=>click(page.locator(`#scene-holder [data-hs="${id}"]`));
  const here=id=>page.waitForFunction(v=>State.get().room===v&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,d)=>{await hit(id);await here(d);};
  const state=()=>page.evaluate(()=>State.flag("green-sill"));
  const depth=()=>page.locator('[data-sill-depth="room"]').getAttribute("data-sill-opening");
  const close=async()=>{await page.keyboard.press("Escape");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const resume=async id=>{await page.reload();await click(page.locator("#btn-continue"));await here(id);};
  const shot=async name=>{
    if(!root||input!=="pointer")return;
    await page.mouse.move(1278,4);
    await page.screenshot({path:join(root,`${name}-${edition}.png`)});
  };
  async function report(found,other){
    await page.evaluate(()=>{
      State.get().investigation.encounter="restored";
      for(const flag of ["basementPower","annexProof","signalReturnComplete","report-filed"])State.setFlag(flag);
      State.setRoom("basement");Rooms.render();Game.refreshHUD();
    });
    await here("basement");await resume("basement");await hit("office-line");
    const report=page.getByRole("dialog",{name:"THE LOST ADDRESS"});
    await report.waitFor();const appendix=report.locator("[data-green-sill-receipt]");
    assert.equal(await appendix.count(),found?1:0);
    if(found){
      assert.match(await appendix.locator("svg").getAttribute("aria-label"),/beds 1, 2 and 3 assigned.*vacant/);
      assert.match(await appendix.innerText(),/assigned three beds.*listed none/);
      assert.equal((await appendix.innerText()).includes("Dry Store"),other);
      assert.equal(await report.locator(".popup-body").evaluate(n=>n.scrollWidth<=n.clientWidth),true);
    }
    assert.equal((await page.evaluate(()=>OfficeReport.checks())),1);
    await close();
  }
  try{
    await page.goto(url);await click(page.locator(standard?"#btn-new":"#btn-full-survey"));
    await here("porch");
    await page.evaluate(({edition,touch})=>{
      for(const [k,v] of Object.entries({quality:touch?"low":"high",reducedMotion:true,tiredness:false,master:0,fog:false}))Settings.set(k,v);
      State.get().counts.code=String(3204+edition);
      State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
    },{edition,touch});
    await go("door","hallway");
    assert.equal(await page.evaluate(()=>State.hasItem("houseKey")),false);
    if(standard){
      await page.evaluate(()=>Rooms.goto("greensill"));await here("hallway");
      assert.equal(await state(),undefined);assert.deepEqual(errors,[]);return;
    }
    await go("leave","porch");await go("rain-bench-side","rainbench");
    if(edition===2&&input==="key"){
      assert.equal(await state(),undefined);await report(false,false);assert.deepEqual(errors,[]);return;
    }
    const start=Date.now();
    await go("sill-entry","greensill");
    const a=edition%2,b=1-a;
    assert.equal(await depth(),String(a));
    await shot("unshifted");
    await page.evaluate(()=>Rooms.goto("sillwitness"));await here("greensill");
    await hit("sill-bolt-"+a);assert.equal(await state(),undefined);
    await go("sill-hide","sillalcove");
    await shot("wash-recess");
    await hit("sill-listen");
    assert.deepEqual(await state(),{shifted:true});
    if(edition===0&&input==="pointer")await resume("sillalcove");
    await go("sill-unhide","greensill");
    assert.equal(await depth(),String(b));
    assert.equal(await page.locator("[data-doorway-projection=sillwitness]").count(),1);
    assert.equal(await page.locator("[data-doorway-projection=sillwitness] [data-hs]").count(),0);
    await shot("shifted");
    await hit("sill-bolt-"+a);assert.deepEqual(await state(),{shifted:true});
    assert.equal(await page.locator("[data-hs=sill-cross]").count(),0);
    if(!touch){
      await hit("sill-describe");
      assert.match(await page.getByRole("dialog",{name:"THE TWO JAMBS"}).innerText(),new RegExp(b?"right jamb":"left jamb"));
      await close();
    }
    await hit("sill-bolt-"+b);
    assert.deepEqual(await state(),{shifted:true,braced:true});
    await go("sill-cross","sillwitness");
    await shot("night-room");
    await hit("sill-slate");await page.getByRole("dialog",{name:"THE NIGHT SLATE"}).waitFor();
    assert.equal((await state()).filed,true);await close();
    if(edition===1&&input==="pointer"){
      const saved=await page.evaluate(()=>State.get().chapterMs["The Green Sill"]);
      assert.ok(saved>0);await resume("sillwitness");
      assert.ok(await page.evaluate(v=>State.get().chapterMs["The Green Sill"]>=v,saved));
    }
    await go("sill-return","greensill");await go("sill-out","rainbench");
    const elapsed=Date.now()-start;
    await go("rain-back","porch");await go("door","hallway");
    assert.match(await page.evaluate(()=>GreenSillRoom.journal()),/three missing names/);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Green Sill"]>0));
    if(edition===0&&input==="touch"){
      await go("leave","porch");await go("rain-bench-side","rainbench");
      await go("chalk-to-yard","chalkyard");await hit("chalk-lift");
      await hit("chalk-place-"+(3204%3));await go("chalk-cross","chalkstore");
      await hit("chalk-cover");await hit("chalk-card");await close();
      await report(true,true);
    }
    if(edition===0&&input==="pointer")await report(true,false);
    assert.deepEqual(errors,[]);
    console.log(`Green Sill edition ${edition}, ${input}: safe wrong bolt, observed shift, receipt and return; ${elapsed} ms scripted wall incl. checks/capture`);
  }finally{await page.close();}
}
(async()=>{
  if(root)mkdirSync(root,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    for(const input of ["pointer","touch","key"])for(let ed=0;ed<2;ed++)await visit(b,ed,input);
    await visit(b,2,"key");
    await visit(b,0,"pointer",true);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
