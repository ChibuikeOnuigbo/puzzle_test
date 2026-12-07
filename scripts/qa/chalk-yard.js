"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {join}=require("node:path");
const {chromium}=require("playwright-core");
const {visitStoneStayed}=require("../walk/stone-stayed");
const root=process.env.HOUSE17_CHALK_CAPTURE;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function visit(browser,edition,standard=false){
  const touch=edition%2===1,keyboard=edition===2,w=touch?360:1280;
  const page=await browser.newPage({viewport:{width:w,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const click=loc=>touch?loc.tap():keyboard?loc.press("Enter"):loc.click();
  const hit=id=>click(page.locator(`#scene-holder [data-hs="${id}"]`));
  const here=id=>page.waitForFunction(v=>State.get().room===v&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,d)=>{await hit(id);await here(d);};
  const check=()=>page.evaluate(()=>State.flag("chalk-yard"));
  const exit=async()=>{await page.keyboard.press("Escape");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const save=async room=>{await page.reload();await click(page.locator("#btn-continue"));await here(room);};
  const shot=async name=>{if(!root||edition>1)return;await page.mouse.move(w-2,2);await page.screenshot({path:join(root,`${name}-${w}.png`)});};
  try{
    await page.goto(url);
    await click(page.locator(standard?"#btn-new":"#btn-full-survey"));
    await here("porch");
    await page.evaluate(({edition,touch})=>{
      for(const [k,v] of Object.entries({quality:touch?"low":"high",reducedMotion:true,tiredness:false,master:0,fog:false}))Settings.set(k,v);
      State.get().counts.code=String(3204+edition);
      State.setFlag("surveyGate","delivery");State.addItem("houseKey");State.save();Rooms.render();Dialogue.clear();
    },{edition,touch});
    await go("door","hallway");
    assert.equal(await page.evaluate(()=>State.hasItem("houseKey")),false);
    await hit("leave");
    if(standard){await here("hallway");assert.equal((await check()),undefined);return;}
    await here("porch");
    assert.equal(await page.evaluate(()=>!!State.flag("act2")),false);
    await go("rain-bench-side","rainbench");
    await go("chalk-to-yard","chalkyard");
    await shot("bank");
    assert.equal(await page.locator("[data-hs=chalk-cross]").count(),0);
    assert.equal(await page.locator("[data-doorway-projection=chalkstore]").count(),1);
    assert.equal(await page.locator("[data-doorway-projection=chalkstore] [data-hs]").count(),0);
    if(edition===0||edition===1){
      await hit("chalk-description");
      await page.getByRole("dialog",{name:"THE CHANNEL SEATS"}).waitFor();
      const seats=await page.getByRole("dialog").locator("li").allTextContents();
      assert.match(seats[edition%3],/near seat intact; far seat intact/);
      await exit();
    }
    await hit("chalk-lift");
    assert.equal((await check()).carry,true);
    const expected=edition%3;
    for(const bad of [(expected+1)%3,(expected+2)%3]){
      await hit("chalk-place-"+bad);
      assert.equal((await check()).board,bad);
      await hit("chalk-cross");
      await here("chalkyard");assert.equal((await check()).tilted,true);
      assert.equal(await page.locator("[data-chalk-board=tilted]").count(),1);
      assert.equal(await page.locator("[data-hs=chalk-cross]").count(),0);
      if(edition===0&&bad===1){await save("chalkyard");assert.equal((await check()).tilted,true);}
      await hit("chalk-lift");assert.equal((await check()).carry,true);
    }
    await hit("chalk-place-"+expected);
    assert.equal((await check()).board,expected);
    await shot("board");
    await go("chalk-cross","chalkstore");
    await hit("chalk-cover");assert.equal((await check()).uncovered,true);
    await shot("store");
    assert.equal(await page.locator("#scene-holder [data-hs=ss-entry]").count(),0);
    await hit("chalk-card");await page.getByRole("dialog",{name:"THE SHELTER CARD"}).waitFor();
    assert.equal((await check()).filed,true);
    await exit();await save("chalkstore");
    assert.equal((await check()).filed,true);
    if(edition<=2){
      const old=await page.evaluate(()=>State.flag("playerBookPassages")||[]);
      await visitStoneStayed(page,hit,shot,{beforeWash:()=>save("stonebond"),afterWash:()=>save("stonebond"),clip:edition===2});
      const afterward=await page.evaluate(()=>State.flag("playerBookPassages")||[]);
      assert.equal(afterward.length,old.length+(edition===2?1:0));
      if(edition===2)assert.ok(afterward.some(x=>x.id==="stone-stayed:proof"));
      assert.equal(await page.evaluate(()=>State.flag("stone-stayed")?.proof),true);
      assert.ok(await page.evaluate(()=>State.get().chapterMs["The Stone That Stayed"]>0));
    }
    await go("chalk-bank","chalkyard");
    await go("chalk-home","rainbench");
    await go("rain-back","porch");
    await go("door","hallway");
    assert.match(await page.evaluate(()=>ChalkYard.journal()),/occupied blankets/);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Chalk Yard"]>0));
    assert.deepEqual(errors,[]);
    console.log("Chalk Yard edition",edition,touch?"touch":keyboard?"keyboard":"pointer","passed two wrong bearings, recovery, shelter and both returns");
  }finally{await page.close();}
}
(async()=>{
 if(root)mkdirSync(root,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{for(let i=0;i<6;i++)await visit(b,i);await visit(b,0,true);
      console.log("Chalk Yard: six early front-door routes, safe-bridge guard, two independent failures, both saved rooms and Standard exclusion passed");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
