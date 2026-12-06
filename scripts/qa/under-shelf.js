"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {verify}=require("../../src/engine/DoorwayFit");
const {chromium}=require("playwright-core");
const out=process.env.HOUSE17_SHELF_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function run(browser,index,mode){
 const touch=mode==="touch",standard=mode==="standard",quality=touch?"low":mode==="keyboard"?"medium":"high";
 const page=await browser.newPage({viewport:touch?{width:index===4?320:360,height:790}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const loc=n=>page.locator('#hotspots [data-hs="'+n+'"]');
 const act=el=>touch?el.tap():mode==="keyboard"?el.press("Enter"):el.click();
 const hit=n=>act(loc(n));
 const wait=r=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(n,r)=>{await hit(n);await wait(r);};
 const cont=async r=>{await page.reload();await page.locator("#loader").waitFor({state:"hidden"});await act(page.locator("#btn-continue"));await wait(r);};
 const s=()=>page.evaluate(()=>UnderShelf.restore(State.flag("under-shelf"),UnderShelfGeometry.layout(State.get().counts.code)));
 const shot=async(name)=>{if(out&&(index===3||index===4)){
   await page.mouse.move(1268,746);await page.screenshot({path:out+"/"+mode+"-"+name+".png",animations:"disabled"});
 }};
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
   await act(page.locator(standard?"#btn-new":"#btn-full-survey"));
   await page.evaluate(({index,quality,touch})=>{
     Settings.set("quality",quality);Settings.set("reducedMotion",touch);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.setFlag("wash-receipt-filed");
     State.get().counts.code=String(384+index).padStart(4,"0");
     const d=ServiceCourt.design(State.get().counts.code);
     State.setFlag("service-court",{screen:d.trail,side:d.trail,filed:true,gate:true});
     State.setRoom("keeperback");State.save();Rooms.render();Game.refreshHUD();
   },{index,quality,touch});
   await wait("keeperback");
   if(standard){
     assert.equal(await loc("kb-shelf").count(),0);
     await page.evaluate(()=>Rooms.goto("undershelf"));await wait("keeperback");
     assert.deepEqual(errors,[]);
     return;
   }
   const preview=page.locator('[data-doorway-projection="undershelf"]');
   assert.equal(await preview.count(),1);
   assert.equal(await preview.locator('[role="img"],[data-hs],[data-under-shelf-crawler]').count(),0);
   assert.equal(await page.evaluate(()=>State.flag("keeper-bolt")),undefined);
   await go("kb-shelf","undershelf");
   assert.equal(await page.getByRole("dialog").count(),0);
   assert.equal(await loc("us-take").count(),0);
   assert.equal(await loc("us-approach").count(),0);
   assert.equal(await page.locator('[data-under-shelf-crawler]').count(),0);
   const read=await page.locator('[role="img"]').evaluateAll(els=>els.map(e=>e.getAttribute("aria-label")));
   assert.equal(read.filter(x=>x.includes("continues through")).length,1);
   assert.equal(read.filter(x=>x.includes("folded wax sleeve")).length,1);
   const frames=await page.locator("#scene-holder>svg").evaluate(e=>({wall:e.dataset.doorWall,frame:e.querySelector('[data-wall-frame]').dataset.wallFrame}));
   const [left,top,right,floor]=frames.wall.split(",").map(Number),[x,y,width,height]=frames.frame.split(",").map(Number);
   assert.deepEqual(verify({x,y,width,height},{left,top,right,floor}),[]);
   const correct=await page.evaluate(()=>{const d=UnderShelfGeometry.layout(State.get().counts.code);
     return UnderShelfGeometry.rails.findIndex((_,i)=>UnderShelf.sheltered(d,i));});
   const wrong=(correct+1)%3;
   await go("us-out","keeperback");
   await go("kb-shelf","undershelf");
   await hit("us-cart"+wrong);
   await hit("us-plate");
   assert.equal((await s()).phase,"waiting");
   assert.equal(await page.locator('[data-under-shelf-crawler]').count(),1);
   assert.equal(await page.locator(".us-creature-neck").evaluate(el=>getComputedStyle(el).animationName),touch?"none":"under-shelf-neck");
   const gait=page.locator("[data-us-last-step]");
   assert.equal(await gait.getAttribute("data-us-last-step"),"yes");
   assert.equal(await gait.evaluate(n=>getComputedStyle(n).animationName),touch?"none":"us-final-step");
   assert.equal(await gait.locator("[data-us-leg]").count(),8);
   assert.equal(await gait.locator("[data-us-mouth-seep]").count(),1);
   assert.ok(await gait.evaluate(n=>[...n.querySelectorAll("[data-us-leg]")].every(
     g=>g.querySelector("[data-us-step-contact]").dataset.usStepContact===g.dataset.usLeg)));
   if(!touch){
      const offsets=await gait.locator("[data-us-leg]").evaluateAll(nodes=>nodes.map(n=>n.style.getPropertyValue("--us-step-delay")));
      assert.equal(new Set(offsets).size,8);
   }
   await shot("watching");
   await hit("us-approach");
   assert.deepEqual(await s(),{cart:wrong,phase:"quiet"});
   assert.equal(await loc("us-take").count(),0);
   assert.match(await page.locator("#room-feedback").innerText(),/saw my ankles/);
   await hit("us-cart"+correct);
   await hit("us-plate");
   await cont("undershelf");
   assert.deepEqual(await s(),{cart:correct,phase:"waiting"});
   assert.equal(await page.locator("[data-us-last-step]").getAttribute("data-us-last-step"),"no","Continue must not replay the reveal");
   await hit("us-approach");
   assert.equal((await s()).phase,"close");
   await shot("covered");
   await hit("us-retreat");
   assert.equal((await s()).phase,"waiting");
   await hit("us-approach");
   await cont("undershelf");
   assert.equal((await s()).phase,"close");
   await hit("us-take");
   assert.equal((await s()).phase,"filed");
   assert.match(await page.evaluate(()=>UnderShelfRoom.journal()),/Mara’s scarf/);
   await go("us-out","keeperback");
   await go("kb-back","keeperbolt");
   await go("kb-back","servicecourt");
   assert.ok(await page.evaluate(()=>State.get().chapterMs["The Under-Shelf Route"]>0));
   assert.equal(await page.evaluate(()=>!!State.flag("keeper-bolt")?.filed),false);
   assert.deepEqual(errors,[]);
   console.log(`PASS ${mode} ${index}: pressure, cover, wrong approach, retreat, Continue and plain exit`);
 } finally{await page.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
   await run(b,0,"standard");
   for(const [index,mode] of [[0,"keyboard"],[1,"touch"],[2,"desktop"],[3,"desktop"],[4,"touch"],[5,"keyboard"]])
     await run(b,index,mode);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
