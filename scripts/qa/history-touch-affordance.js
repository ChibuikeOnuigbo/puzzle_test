"use strict";
const assert = require("node:assert/strict");
const {chromium} = require("playwright-core");
const base = process.env.HOUSE17_QA_URL;
const shelf = '#scene-holder [data-hs="history-shelf"]';
const stamp = '#scene-holder [data-hs="history-station"]';

async function sample(browser, width, height) {
 const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 const errors=[]; page.on("pageerror",e=>errors.push(e.message));
 const chapter=async room=>page.evaluate(value=>{
   State.setRoom(value); Dialogue.clear(); Rooms.render(); Game.refreshHUD();
 },room);
 const testPoint = async (target, near, safe) => target.evaluate((n,{near,safe})=>{
   const r=n.getBoundingClientRect(), scene=document.getElementById("scene-view").getBoundingClientRect();
   const items=[...document.querySelectorAll("#scene-holder .hotspot")].filter(x=>x!==n)
     .map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.height);
   const from=(x,y,b)=>Math.hypot(Math.max(0,b.left-x,x-b.right),Math.max(0,b.top-y,y-b.bottom));
   const dirs=[[0,-1],[0,1],[-1,0],[1,0]];
   const points=[];
   for(const [x,y] of dirs)for(const offset of [0,-5,5,-8,8]){
     const d=near?Math.floor(22-(x?r.width:r.height)/2)-1:28;
     if(near&&d<=12)continue;
     const px=Math.round((x<0?r.left:x>0?r.right:(r.left+r.right)/2)+d*x+offset*y),
       py=Math.round((y<0?r.top:y>0?r.bottom:(r.top+r.bottom)/2)+d*y+offset*x);
     if(px<=scene.left||px>=scene.right||py<=scene.top||py>=scene.bottom)continue;
     const top=document.elementFromPoint(px,py);
     if(!top?.closest("#scene-holder")||top.closest(".hotspot,.borrow-target"))continue;
     if(items.some(item=>from(px,py,item)<(safe?d+4:12)))continue;
     points.push([px,py]);
   }
   return points[0]||null;
 },{near,safe});
 try {
   await page.goto(base);
   await page.locator("#loader").waitFor({state:"hidden"});
   await page.locator("#btn-full-survey").tap();
   await page.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await page.evaluate(()=>{
     for(const [k,v] of Object.entries({quality:"low",master:0,reducedMotion:true})) Settings.set(k,v);
     State.setFlags({entered:true,act2:true,basementPower:true});
   });
   await chapter("study");
   const dialog=page.getByRole("dialog");
   await page.locator('#scene-holder [data-hs="shelf"]').tap();
   assert.equal(await page.evaluate(()=>State.get().clickCounts.shelf),1,"the existing bookshelf keeps its direct touch action");
   assert.equal(await dialog.count(),0);
   await page.locator(shelf).tap();
   await dialog.getByRole("button",{name:"Franklin’s print shop"}).waitFor();
   await page.keyboard.press("Escape");
   await dialog.waitFor({state:"hidden"});
   const miss=await testPoint(page.locator(shelf),false,false);
   assert.ok(miss,"a blank tap beside the shelf is available");
   await page.touchscreen.tap(...miss);
   await page.waitForTimeout(80);
   assert.equal(await dialog.count(),0,"a distant tap does not open the shelf");
   const edge=await testPoint(page.locator(shelf),true,true);
   if(width<=480){
     assert.ok(edge,"tiny physical shelf has an available 13–21px near miss at "+width);
     await page.mouse.click(...edge);
     await page.waitForTimeout(80);
     assert.equal(await dialog.count(),0,"mouse still needs a direct click");
     await page.touchscreen.tap(...edge);
     await dialog.getByRole("button",{name:"Franklin’s print shop"}).waitFor({timeout:2500});
     await page.keyboard.press("Escape");
     await dialog.waitFor({state:"hidden"});
   }
   await chapter("hallway");
   const fileEdge=await testPoint(page.locator(stamp),true,true);
   if(width<=480){
     assert.ok(fileEdge,"filing stamp has a usable safe tap margin");
     await page.touchscreen.tap(...fileEdge);
   }else await page.locator(stamp).tap();
   const action=dialog.getByRole("button",{name:"Pick a trade stamp"});
   await action.waitFor({timeout:2500});
   const [boxes, gap]=await action.evaluate(n=>{
     const section=n.closest("section");
     return [[...section.querySelectorAll("button")].map(b=>b.getBoundingClientRect().height),parseFloat(getComputedStyle(section).gap)];
   });
   assert.ok(boxes.every(h=>h>=44)&&gap>=6,"the paired filing controls are spaced, full-size touch targets");
   await action.tap();
   assert.match(await dialog.last().innerText(),/source is on the shelf in The Study/);
   assert.deepEqual(errors,[]);
   console.log(`PASS ${width}×${height}: physical archive, clear tap margin, blank clicks and source gate`);
 } finally {await page.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try { await sample(browser,320,700); await sample(browser,390,844); await sample(browser,844,390); }
 finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
