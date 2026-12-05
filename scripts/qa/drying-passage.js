"use strict";
const a=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {join}=require("node:path");
const {chromium}=require("playwright-core");
const capture=process.env.HOUSE17_DRYING_CAPTURE;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function visit(b,edition,via,input,standard=false){
  const mobile=input==="touch";
  const page=await b.newPage({viewport:{width:mobile?390:1280,height:mobile?844:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const click=loc=>mobile?loc.tap():input==="key"?loc.press("Enter"):loc.click();
  const locate=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit=id=>click(locate(id));
  const here=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,to)=>{await hit(id);await here(to);};
  const progress=()=>page.evaluate(()=>State.flag("drying-passage"));
  const shot=async tag=>{if(capture&&input==="mouse"&&edition===0){await page.evaluate(()=>document.activeElement?.blur?.());await page.mouse.move(1279,1);await page.waitForTimeout(375);await page.screenshot({path:join(capture,tag+".png")});}};
  const resume=async room=>{await page.reload();await click(page.locator("#btn-continue"));await here(room);};
  try{
    await page.goto(url);await click(page.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
    await page.evaluate(({edition,mobile})=>{
      State.get().counts.code=String(3204+edition);
      Settings.set("quality",mobile?"low":"high");Settings.set("fog",false);Settings.set("tiredness",false);
      State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
    },{edition,mobile});
    await go("door","hallway");a.equal(await page.evaluate(()=>State.hasItem("houseKey")),false);
    if(standard){await page.evaluate(()=>Rooms.goto("dryinggallery"));await here("hallway");a.equal(await progress(),undefined);a.deepEqual(errors,[]);return;}
    await go("leave","porch");await go("rain-bench-side","rainbench");await go("sill-entry","greensill");
    a.equal(await page.locator('[data-sill-bolt="up"] path[stroke="#8d9b81"][d*="470V419"]').count(),2);
    await go("sill-hide","sillalcove");await hit("sill-listen");await go("sill-unhide","greensill");
    await hit("sill-bolt-"+(1-edition));await go("sill-cross","sillwitness");
    const start=await page.evaluate(()=>State.get().playMs);
    await go("drying-entry","dryinggallery");await shot("before-cover");
    a.equal(await page.locator('[data-doorway-projection="dryingservice"]').count(),1);
    await page.evaluate(()=>Rooms.goto("dryingdrop"));await here("dryinggallery");
    await hit("drying-shade");await here("dryinggallery");a.equal(await progress(),undefined);
    if(via==="shade"){
      await hit("drying-stop-"+(edition===0?2:0));await hit("drying-shade");
      await here("dryinggallery");a.equal((await progress()).route,null);
      await hit("drying-stop-"+(edition===0?0:2));await shot("covered");
      if(input==="mouse")await resume("dryinggallery");
      await go("drying-shade","dryingdrop");
    }else{
      await go("drying-service","dryingservice");await shot("metal");
      a.equal(await page.locator('[data-doorway-projection="dryingdrop"]').count(),1);
      await hit("drying-quiet");await here("dryingservice");a.equal(await progress(),undefined);
      await hit("drying-felt");await shot("felt");a.equal((await progress()).mat,true);
      await hit("drying-felt");a.equal((await progress()).mat,false);
      await hit("drying-felt");
      if(input==="mouse")await resume("dryingservice");
      await go("drying-quiet","dryingdrop");
    }
    a.equal((await progress()).route,via);a.equal((await progress()).passed,false);
    await shot("drop");await hit("drying-send");a.equal((await progress()).passed,true);
    a.equal(await locate("drying-send").count(),0);
    if(input==="mouse")await resume("dryingdrop");
    a.ok(await page.evaluate(()=>State.get().chapterMs["The Blanket Drop"]>0));
    const parent=via==="shade"?"dryinggallery":"dryingservice";
    await go("drying-return",parent);
    if(via==="quiet")await go("drying-back","dryinggallery");
    await go("drying-out","sillwitness");await go("sill-return","greensill");
    await go("sill-out","rainbench");await go("rain-back","porch");await go("door","hallway");
    a.ok(await page.evaluate(v=>State.get().playMs>v,start));
    a.match(await page.evaluate(()=>DryingPassageRoom.journal()),/They took the blanket/);
    a.equal(await page.evaluate(()=>State.flag("green-sill").filed),undefined);
    a.deepEqual(errors,[]);
    console.log("PASS",via,input,edition,"screen or grate, safe denial, blanket handoff and return");
  }finally{await page.close();}
}
(async()=>{
 if(capture)mkdirSync(capture,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{
   for(const [i,via,input] of [[0,"shade","mouse"],[0,"quiet","mouse"],[1,"quiet","touch"],[1,"shade","key"],[0,"shade","touch"],[1,"quiet","key"]])
     await visit(b,i,via,input);
   await visit(b,0,"shade","mouse",true);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
