"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const {visitRain}=require("../walk/mile-of-rain");
const M=require("../../src/engine/BellExchange");
const base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function run(b,mobile,edition){
 const page=await b.newPage({viewport:{width:mobile?360:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const hit=(p,id)=>act(p.locator('#hotspots [data-hs="'+id+'"]'));
 const act=l=>mobile?l.tap():l.press("Enter");
 const has=id=>page.locator('#hotspots [data-hs="'+id+'"]').count();
 const wait=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await hit(page,id);await wait(r);};
 const {proofRoom,material}=M.edition(edition),other=proofRoom==="wash-archive"?"dry-archive":"wash-archive";
 const original=proofRoom==="wash-archive"?"bellwash":"belldry";
 try{
   await page.goto(base);await page.locator("#loader").waitFor({state:"hidden"});
   await act(page.locator("#btn-full-survey"));
   await page.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await page.evaluate(({edition,material,other})=>{
     for(const [key,value] of Object.entries({master:0,quality:"low",fog:false,reducedMotion:true,tiredness:false}))Settings.set(key,value);
     State.get().counts.code=String(edition).padStart(4,"0");
     State.setFlag("last-procession",{proof:true,crossed:true,shifted:true,loadedSide:"port"});
     const prior=BellExchange(HouseDirector).fresh();
     State.setFlag("bell-exchange",{...prior,room:"tower",chain:true,wax:true,spool:true,leftSeen:true,rightSeen:true,
       imprint:material,guard:other,proof:true});
     State.setFlag("transomWatchRequired",false);
     State.setFlag("entered");State.setRoom("belltower");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{edition,material,other});
   await go("bell-stairs","bellstairs");
   a.equal(await has("rain-enter"),0,"do not duplicate an existing route");
   await go("bell-tower","belltower");
   await hit(page,"bell-look");
   await hit(page,"bell-swap-"+proofRoom);
   a.equal(await page.evaluate(()=>State.flag("bell-exchange").deleted),proofRoom);
   await go("bell-stairs","bellstairs");
   a.equal(await page.locator("[data-rain-culvert]").count(),1);
   await go("rain-enter","raingallery");
   await page.reload();await act(page.locator("#btn-continue"));await wait("raingallery");
   await go("rain-home","bellstairs");
   await visitRain(page,hit);
   await wait("bellstairs");
   a.equal(await page.evaluate(()=>RainRoom.done()),true);
   a.equal(await page.evaluate(()=>State.flag("bell-exchange").deleted),proofRoom,
     "time in the courtyard cannot refill the missing archive");
   await go("bell-tower","belltower");
   await go("bell-bench","bellbench");await hit(page,"bell-restore");
   await go("bell-tower","belltower");await go("bell-stairs","bellstairs");
   a.equal(await has("rain-enter"),0);
   await go("bell-tower","belltower");await go("bell-"+proofRoom,original);
   await go("rain-enter","raingallery");await go("rain-home",original);
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"360px touch":"desktop keyboard",proofRoom,
     "original archived; culvert, Continue and filed Rain proof; normal arch restored");
 }finally{await page.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await Promise.all([run(b,false,4100),run(b,true,4101)]);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
