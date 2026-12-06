"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",dir=process.env.HOUSE17_BUTTON_PROOF;
async function play(browser,mobile,standard=false){
 const page=await browser.newPage({viewport:mobile?{width:360,height:790}:{width:1240,height:760},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const click=l=>mobile?l.tap():l.press("Enter");
 const loc=id=>page.locator('#hotspots [data-hs="button-'+id+'"]');
 const hit=id=>click(loc(id));
 const ready=id=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,room)=>{await hit(id);await ready(room);};
 const shot=async id=>{if(dir)await page.screenshot({path:dir+"/"+id+"-"+(mobile?360:1240)+".png",animations:"disabled"});};
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
   await click(page.locator(standard?"#btn-new":"#btn-full-survey"));
   await page.waitForFunction(()=>!Rooms.transitioning());
   await page.evaluate(({mobile})=>{
     Settings.set("reducedMotion",true);Settings.set("quality",mobile?"low":"high");Settings.set("master",0);
     State.get().counts.code=mobile?"4119":"4120";State.setFlag("entered");State.setRoom("rainarchive");
     State.setFlag("mile-of-rain",{crossed:true,proof:false});State.setFlag("bell-exchange",{proof:true});
     Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{mobile});
   a.equal(await loc("entry").count(),0,"no side path before the original receipt");
   await page.evaluate(()=>{State.setFlag("mile-of-rain",{crossed:true,proof:true});Rooms.render();Game.refreshHUD();});
   if(standard){
     a.equal(await loc("entry").count(),0);
     await page.evaluate(()=>Rooms.goto("buttonhooks"));
     a.equal(await page.evaluate(()=>State.get().room),"rainarchive");
     a.deepEqual(errors,[]);return;
   }
   await go("entry","buttonhooks");
   const coats=page.locator("[data-button-coat]");a.equal(await coats.count(),3);
   const nums=await coats.evaluateAll(cs=>cs.map(c=>c.querySelectorAll("circle").length));
   a.ok(nums.every(n=>n>=1&&n<=4));
   const projection=await page.locator("[data-button-floor-surface]").evaluateAll(nodes=>nodes.map(el=>({
     x:+el.getAttribute("cx"),y:+el.getAttribute("cy"),rx:+el.getAttribute("rx"),ry:+el.getAttribute("ry"),
     group:el.parentElement.getAttribute("transform"),inCoat:!!el.closest("[data-button-coat]"),
   })));
   a.equal(projection.length,2);
   a.ok(projection.every(el=>el.y>620&&el.ry/el.rx>=.46&&el.ry/el.rx<=.55&&!el.group&&!el.inCoat));
   a.ok(projection[1].ry/projection[1].rx>projection[0].ry/projection[0].rx);
   await shot("coats");
   await go("desk","buttondesk");
   a.equal(await loc("seat").count(),0);a.equal(await loc("pull").count(),0);
   await go("hooks","buttonhooks");await hit("lift");
   await go("desk","buttondesk");await hit("seat");
   const order=await page.locator('[data-button-sleeve-art="seated"] [data-button-tag]').evaluateAll(ns=>ns.map(n=>+n.dataset.buttonTag));
   a.deepEqual(order.slice().sort((a,b)=>a-b),[0,1,2]);
   a.equal(await page.locator('[data-button-sleeve-art="seated"]').getAttribute("aria-label"),
     "Sleeve cutouts left to right: "+order.map(i=>["Ring","Arch","Notch"][i]).join(", "));
   const correct=order.map(i=>nums[i]);
   await hit("pull");a.equal(await page.evaluate(()=>ButtonLedgerRoom.done()),false);
   const wrong=[correct[0]%4+1,...correct.slice(1)];
   for(const [index,n] of wrong.entries())for(let i=0;i<n;i++)await hit("set-"+index);
   await shot("sleeve");
   await hit("pull");a.equal(await page.evaluate(()=>ButtonLedgerRoom.done()),false);
   const before=await page.evaluate(()=>{State.save();return State.get().chapterMs["The Button Ledger"];});
   a.ok(before>0);
   await page.reload();await click(page.locator("#btn-continue"));await ready("buttondesk");
   a.ok(await page.evaluate(ms=>State.get().chapterMs["The Button Ledger"]>=ms,before),"Continue preserves the named active split");
   a.deepEqual(await page.evaluate(()=>State.flag("button-ledger").dials),wrong);
   for(let n=wrong[0];n!==correct[0];n=n%4+1)await hit("set-0");
   await hit("pull");
   a.equal(await page.evaluate(()=>ButtonLedgerRoom.done()),true);a.match(await page.evaluate(()=>ButtonLedgerRoom.journal()),/clothing allowances/);
   a.ok(await page.evaluate(()=>State.get().chapterMs["The Button Ledger"]>0),"new chapter contributes its own active split");
   await shot("allowance");
   await go("hooks","buttonhooks");await go("home","rainarchive");
   await go("entry","buttonhooks");await go("desk","buttondesk");
   a.equal(await loc("pull").count(),0,"return keeps the filed copy");
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"360px native touch":"desktop keyboard","counted three real coats, seated the sleeve, recovered a wrong attempt after Continue, filed and returned");
 }finally{await page.close();}
}
(async()=>{
 if(dir)await mkdir(dir,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await play(browser,false);await play(browser,true);await play(browser,false,true);console.log("PASS Standard isolated");}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
