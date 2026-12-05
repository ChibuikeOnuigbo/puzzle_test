"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {mkdirSync}=require("node:fs");
const {join}=require("node:path");
const output=process.env.HOUSE17_RAIN_BENCH_CAPTURE;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function check(browser,edition,standard=false){
  const touch=edition%2===1, width=touch?360:1280;
  const page=await browser.newPage({viewport:{width,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  const act=loc=>touch?loc.tap():loc.click();
  const hit=id=>act(page.locator(`#scene-holder [data-hs="${id}"]`));
  const where=where=>page.waitForFunction(v=>State.get().room===v&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),where);
  const gone=async()=>{await page.keyboard.press("Escape");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const go=async(id,room)=>{await hit(id);await where(room);};
  const read=()=>page.evaluate(()=>State.flag("rain-bench"));
  const shot=async tag=>{
    if(!output||edition>1)return;
    await page.mouse.move(width-2,2);
    await page.screenshot({path:join(output,`rain-bench-${tag}-${width}.png`)});
  };
  try{
    await page.goto(url);
    await act(page.locator(standard?"#btn-new":"#btn-full-survey"));
    await where("porch");
    assert.equal(await page.locator("[data-hs=rain-bench-side]").count(),0);
    await page.evaluate(({touch,edition})=>{
      for(const [k,v] of Object.entries({reducedMotion:true,quality:touch?"low":"high",fog:false,master:0,tiredness:false}))Settings.set(k,v);
      State.get().counts.code=String(3102+edition);
      State.setFlag("entered");State.save();Dialogue.clear();Rooms.render();
    },{touch,edition});
    if(standard){
      assert.equal(await page.locator("[data-hs=rain-bench-side]").count(),0);
      await page.evaluate(()=>Rooms.goto("rainbench"));
      await where("porch");
      return;
    }
    if(edition===5){
      await page.evaluate(()=>{State.setFlag("lanternCutEnabled");State.setFlag("sluice-escaped");Rooms.render();});
      const a=await page.locator("[data-hs=lantern-out]").boundingBox();
      const b=await page.locator("[data-hs=rain-bench-side]").boundingBox();
      assert.ok(a&&b&&b.x+b.width<=a.x,"Both optional paths have unobstructed target areas after the Sluice");
    }
    const ghostRain=page.locator("[data-hs=rain-bench-side]");
    await ghostRain.waitFor();
    assert.equal(await ghostRain.evaluate(el=>{
      const a=el.getBoundingClientRect();return document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)===el;
    }),true);
    await go("rain-bench-side","rainbench");
    assert.equal(await page.locator("#hotspots [data-hs^=rain-tray-]").count(),0);
    assert.equal(await page.locator("[data-hs=rain-sill]").count(),0);
    await hit("rain-model");
    await page.getByRole("dialog",{name:"THE WET IMPRESSIONS"}).waitFor();
    assert.match(await page.getByRole("dialog").innerText(),/too shallow/);
    await gone();
    await hit("rain-lamp");
    assert.equal(await page.locator("#v_rain-lamp").getAttribute("data-rain-lamp"),"low");
    assert.equal(await page.locator("#hotspots [data-hs^=rain-tray-]").count(),3);
    await shot("low");
    const expected=edition%3;
    if(edition===0||edition===3){
      await hit("rain-model");
      const desc=page.getByRole("dialog",{name:"THE WET IMPRESSIONS"});
      const data=await desc.locator("li").allTextContents();
      assert.equal(data.length,3);
      assert.match(data[expected],/toward the sill/);
      assert.match(data[(expected+1)%3],/back toward the lamp/);
      await gone();
    }
    await hit("rain-tray-"+((expected+1)%3));
    await page.waitForFunction(()=>document.getElementById("dialogue-text").textContent.includes("toes point back"));
    assert.equal((await read()).trail,undefined);
    await hit("rain-tray-"+((expected+2)%3));
    await page.waitForFunction(()=>document.getElementById("dialogue-text").textContent.includes("other edge"));
    assert.equal((await read()).trail,undefined);
    await hit("rain-tray-"+expected);
    assert.equal((await read()).trail,expected);
    await page.reload();await act(page.locator("#btn-continue"));await where("rainbench");
    await shot("trail");
    await hit("rain-sill");
    await page.getByRole("dialog",{name:"MARA’S DAMP SLEEVE"}).waitFor();
    assert.equal((await read()).filed,true);
    await gone();
    assert.match(await page.evaluate(()=>RainBench.journal()),/outside copy/);
    assert.equal(await page.locator("[data-hs=rain-sill]").count(),0);
    await go("rain-back","porch");
    await go("rain-bench-side","rainbench");
    assert.equal((await read()).filed,true);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Rain Bench"]>0));
    if(edition===0||edition===1){
      // Set only late-game prerequisites. Recovered evidence still comes from
      // completing the Rain Bench through its actual props and controls above.
      await page.evaluate(()=>{State.get().investigation.encounter="restored";
        for(const f of ["basementPower","annexProof","signalReturnComplete","report-filed"])State.setFlag(f);
        State.setRoom("basement");Rooms.render();Game.refreshHUD();});
      await where("basement");
      await hit("office-line");
      const report=page.getByRole("dialog",{name:"THE LOST ADDRESS"});
      await report.waitFor();
      const appendix=report.locator("[data-rain-bench-receipt]");
      assert.equal(await appendix.count(),1);
      assert.match(await appendix.innerText(),/real print points out/);
      assert.match(await appendix.locator("svg").getAttribute("aria-label"),/opposite directions/);
      await gone();
      await page.evaluate(()=>{delete State.get().flags["rain-bench"];Rooms.render();});
      await hit("office-line");await report.waitFor();
      assert.equal(await appendix.count(),0);
      await gone();
    }
    assert.deepEqual(errors,[]);
    console.log("Rain Bench",edition,touch?"touch":"desktop","passed");
  }finally{await page.close();}
}
(async()=>{
 if(output)mkdirSync(output,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{
   for(let i=0;i<6;i++)await check(b,i);
   await check(b,0,true);
   console.log("Rain Bench: six independent sole/direction cases, both wrong clues, reload, proof, passage and Standard exclusion");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
