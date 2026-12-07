"use strict";
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const {chromium}=require("playwright-core");
const {readCradle,align}=require("../walk/wash-receipt-route");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const output=process.env.HOUSE17_STOCK_ART||"artifacts/wash-receipt";

async function casework(browser,n,touch){
 const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:720},
   isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const error=[];
 page.on("pageerror",e=>error.push(e.message));
 page.on("console",m=>{if(m.type()==="error")error.push(m.text());});
 await page.addInitScript(()=>window.__QA__=true);
 page.setDefaultTimeout(10000);
 const act=el=>touch?el.tap():el.press("Enter");
 const btn=n=>page.getByRole("button",{name:n,exact:true});
 const press=n=>act(btn(n));
 const spot=id=>page.locator(`.hotspot[data-hs="${id}"]`);
 const hit=id=>act(spot(id));
 const ready=room=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const go=async(id,room)=>{await hit(id);await ready(room);};
 const close=async()=>{await press("Close");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
 const resume=async room=>{await page.reload();await page.locator("#loader").waitFor({state:"detached"});await press("Continue");await ready(room);};
 const shot=async file=>{await page.locator(".popup-overlay.closing").last().waitFor({state:"hidden"});await page.screenshot({path:`${output}/${file}.png`});};
 const open=()=>page.evaluate(()=>!!State.flag("lockboxOpen"));
 const jam=()=>page.evaluate(()=>!!WashReceipt.get("jam"));
 const answer=async row=>{for(const id of row)await act(page.locator(`[data-stock-seal="${id}"]`));};
 const commit=()=>act(page.locator("[data-stock-test]"));
 try{
  await page.goto(url);await page.locator("#loader").waitFor({state:"detached"});await press("Full Survey");
  await page.evaluate(({n,touch})=>{
   for(const [k,v] of Object.entries({master:0,quality:touch?"low":"high",textSize:touch?1.35:1,reducedMotion:true,fog:false,tiredness:false}))Settings.set(k,v);
   State.get().counts.code=String(3600+n);State.setFlag("entered");
   delete State.get().flags.washReceiptOptional;State.setFlag("washReceiptRequired");
   State.setRoom("hallway");Rooms.render();Game.refreshHUD();
  },{n,touch});
  await go("gokitchen","kitchen");
  await page.evaluate(()=>{State.setFlag("falseKitchen");Rooms.render();});
  assert.equal(await spot("stock-entry").count(),0);
  await hit("lockbox");assert.match(await page.locator("#dialogue-text").innerText(),/copied kitchen/);
  await page.evaluate(()=>{Rooms.goto("stockpantry");});await ready("kitchen");
  await page.evaluate(()=>{State.setFlag("falseKitchen",false);Rooms.render();});
  const scale=spot("scale");
  assert.equal(await scale.count(),1);
  await hit("lockbox");
  assert.match(await page.getByRole("dialog",{name:"THE STEEL LOCKBOX"}).innerText(),/Cold Pantry/);
  assert.equal(await page.locator(".keypad-lock").count(),0);await close();
  await go("stock-entry","stockpantry");
  if(n===0){
    await shot("cold-pantry");
    await press("Mission notes");
    await act(page.locator(".house-plan summary"));
    assert.match(await page.locator(".house-plan").innerText(),/The Cold Pantry/);
    await close();
    assert.equal(await page.evaluate(()=>{
      for(let n=0;n<10000;n++){
        const d=WashReceipt.edition(n), indices=[0,1,2,3];let moves=0;
        for(const back of [false,true])for(let rotate=0;rotate<4;rotate++){
          const plat=WashReceipt.display(d,back,rotate);
          const row=indices.map(i=>plat.place[(d.dock+(d.reverse?-i:i)+4)%4]);
          if(WashReceipt.correct(d,back,rotate,row))moves++;
        }
        if(moves!==1)return n;
      }return -1;
    }),-1);
  }
  await hit("stock-clip");
  await hit("stock-ledger");await close();
  await go("stock-wash","stockwash");
  assert.equal(await page.locator("#v_stock-carrier [data-carrier-state]").getAttribute("data-carrier-state"),"empty");
  await hit("stock-carrier");assert.match(await page.locator("#dialogue-text").innerText(),/wet carbon/);
  await hit("stock-paper");
  await hit("stock-carrier");await press("Clip the wet carbon into its carrier");
  await hit("stock-carrier");assert.match(await page.locator("#dialogue-text").innerText(),/drain cradle/);
  await hit("stock-cradle");const cradle=await readCradle(page);
  assert.equal(await page.locator("[data-stock-cradle] [data-carrier-catch]").count(),1);
  await close();
  assert.equal(await page.locator('#v_stock-carrier [data-carrier-state="seated"] [data-receipt-face]').count(),1);
  await hit("stock-carrier");
  assert.equal(await page.locator("[data-stock-art] [data-carrier-wear]").count(),2);
  assert.equal(await page.locator("[data-stock-art] image").count(),0,"texture is native SVG");
  await answer([0,1,2]);
  assert.equal(await page.locator("[data-stock-stamps] svg").count(),3);
  assert.equal(await page.locator('[data-stock-seal="0"]').innerText(),"");
  assert.ok(await page.locator('[data-stock-seal="0"]').getAttribute("aria-label"));
  await commit();
  assert.match(await page.locator(".wash-board p[role=status]").innerText(),/all four/);
  assert.equal(await jam(),false);
  await answer([3]);await commit();
  assert.equal(await jam(),true);assert.equal(await open(),false);
  assert.equal(await spot("stock-carrier").count(),0);
  assert.equal(await page.locator('#v_stock-carrier [data-carrier-state="jammed"] [data-carrier-jam-shutter]').count(),1);
  if(n===0)await shot("washhouse-jammed");
  await resume("stockwash");assert.equal(await jam(),true);
  await go("stock-pantry","stockpantry");
  await hit("stock-muffler");await press("Close the muffler");
  assert.equal(await jam(),false);
  await go("stock-wash","stockwash");
  await hit("stock-carrier");
  const order=await align(page,cradle,act);
  await answer(order.slice().reverse());await commit();
  assert.equal(await jam(),true);
  await go("stock-pantry","stockpantry");await hit("stock-muffler");await press("Close the muffler");
  await go("stock-wash","stockwash");await hit("stock-carrier");
  assert.deepEqual(await align(page,cradle,act),order);
  await answer(order);
  if(n===0||n===3)await shot(touch?"receipt-phone":"receipt-desktop");
  await commit();assert.equal(await open(),true);
  assert.equal(await page.locator('#v_stock-carrier [data-carrier-state="filed"] [data-receipt-face]').count(),0);
  if(n===0)await shot("washhouse-filed");
  await resume("stockwash");
  assert.equal(await page.locator('#v_stock-carrier [data-carrier-state="filed"] [data-carrier-arm]').count(),1);
  await go("stock-pantry","stockpantry");await go("stock-kitchen","kitchen");
  assert.equal(await spot("stock-entry").count(),1,"optional Underpaint remains reachable after the receipt");
  assert.equal(await page.evaluate(()=>State.hasItem("studyKey")),false);
  await hit("lockbox");assert.equal(await page.evaluate(()=>State.hasItem("studyKey")),true);
  await go("goback","hallway");await go("goup","landing");await go("gostudy","study");
  assert.equal(await page.evaluate(()=>State.flag("studyUnlocked")),true);
  assert.ok(await page.evaluate(()=>State.get().chapterMs["The Washhouse Receipt"]>0));
  assert.deepEqual(error,[]);
  console.log(`PASS ${n}: ${touch?"muted 360px touch":"keyboard"}, copy denied, wrong face/order, saved jam, restored box and one-interaction Study key.`);
 }finally{await page.close();}
}
(async()=>{
 await mkdir(output,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [i,n] of [0,3,7,16,23,34].entries())await casework(browser,n,i%2===1);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
