"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const {firstPerson}=require("./first-person-driver"),R=require("../../src/engine/StilledReel"),S=require("../../src/engine/BacklitAlibiSpatial");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_EXPANDED_PROOF;
async function check(b,mobile){
 const page=await b.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},
   isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(String(e)));page.on("console",c=>{if(c.type()==="error")errors.push(c.text());});
 await page.addInitScript(()=>{window.__QA__=true;});
 const panel=page.locator(".bell-walk-popup"),scene=panel.locator(".bell-walk");
 const d=firstPerson(page,scene,"__backlitNative",{touch:mobile,eye:S.eye});
 const expand=panel.getByRole("button",{name:"Expand first-person view",exact:true});
 const where=id=>d.wait(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const shot=async id=>{if(out)await page.screenshot({path:out+"/"+(mobile?"phone":"desktop")+"-"+id+".png"});};
 async function size(){
   return page.evaluate(()=>{
     const p=document.querySelector(".bell-walk-popup"),cv=p?.querySelector("canvas");if(!cv)return false;
     const br=cv.getBoundingClientRect(),r=p.getBoundingClientRect(),vw=innerWidth,vh=innerHeight;
     const actions=[...p.querySelectorAll(".bell-walk-tools button, .popup-foot button")].map(x=>x.getBoundingClientRect());
     const aspect=cv.width/cv.height,display=br.width/br.height;
     return {left:r.left,top:r.top,w:r.width,h:r.height,vw,vh,canvasH:br.height,canvasW:br.width,aspect,display,
       model:window.__backlitNative?.aspect,allVisible:actions.every(b=>b.top>=-.1&&b.left>=-.1&&b.bottom<=vh+.2&&b.right<=vw+.2),
       expanded:!!p.classList.contains("bell-walk-expanded")};
   });
 }
 async function matchFull(){
   await d.wait(()=>{
     const p=document.querySelector(".bell-walk-popup"),c=p.querySelector("canvas"),r=c.getBoundingClientRect();
     const aspect=c.width/c.height;
     return p.classList.contains("bell-walk-expanded")&&Math.abs(aspect/(r.width/r.height)-1)<.003&&
       Math.abs(aspect-window.__backlitNative?.aspect)<.00001;
   });
   const v=await size(true);
   a.equal(v.expanded,true);a.ok(v.w>=v.vw-.3&&v.h>=v.vh-.3);
   a.ok(Math.abs(v.left)<.3&&Math.abs(v.top)<.3&&v.allVisible);
   a.ok(Math.abs(v.aspect/v.display-1)<.003);a.ok(Math.abs(v.aspect-v.model)<.00001);
   return v;
 }
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});await d.use(page.locator("#btn-full-survey"));await where("porch");
   const seed=4121,e=R.edition(seed),mark=1<<e.stale;
   await page.evaluate(({seed,mobile,saved})=>{
     Settings.set("quality",mobile?"low":"high");Settings.set("master",0);Settings.set("fog",false);Settings.set("reducedMotion",true);
     State.setFlag("entered");State.get().counts.code=String(seed);State.setFlag("mile-of-rain",{proof:true});State.setFlag("transom-watch",{proof:true,opened:true});
     State.setFlag("stilled-reel",saved);State.setRoom("reelbay");Rooms.render();Game.refreshHUD();
   },{seed,mobile,saved:{feed:e.stale,earlySeen:mark,lateSeen:mark,sample:{feed:e.stale,slot:e.actual[e.stale]},filed:true}});
   await d.use(page.locator("#nav-right"));await where("backlitalibi");
   await d.use(page.locator('#hotspots [data-hs="ba-world"]'));
   await d.wait(()=>!!window.__backlitNative);
   // Wait for the normal panel animation before taking the reference.
   await page.waitForTimeout(250);
   const original=await size(false);
   await shot("normal");
   if(mobile)await d.use(expand);else await expand.press("Enter");
   await d.wait(()=>document.querySelector("[data-bell-expand]").getAttribute("aria-pressed")==="true");
   const large=await matchFull();a.ok(large.canvasH>original.canvasH+(mobile?70:12));
   await shot("expanded");
   await d.advance("x",-1.54);
   const before=await d.state();
   const arm=S.fittings.find(f=>f.id==="arm");await d.interact(arm);
   await d.wait(()=>window.__backlitNative?.armed===true);
   if(mobile){
     await page.setViewportSize({width:800,height:360});
     await d.wait(()=>innerWidth>innerHeight);await matchFull();
     await shot("landscape");
     await page.setViewportSize({width:360,height:800});
     await d.wait(()=>innerWidth<innerHeight);await matchFull();
   }
   const after=await d.state();a.ok(Math.hypot(before.x-after.x,before.z-after.z)<.051);
   a.equal(after.armed,true);
   if(mobile)await d.use(expand);else await expand.press("Enter");
   await d.wait(()=>document.querySelector("[data-bell-expand]").getAttribute("aria-pressed")==="false");
   const restored=await size(false);a.equal(restored.expanded,false);
   a.ok(Math.abs(restored.canvasH-original.canvasH)<2);
   await d.use(panel.getByRole("button",{name:"Room view",exact:true}));
   await panel.waitFor({state:"hidden"});await where("backlitalibi");
   a.equal(await page.locator("[data-ba-shadow]").count(),2);
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"phone":"desktop","expanded viewport, exact aspect, visible controls, near use, pose and restore");
 }catch(e){console.log("Viewport metrics:",await size().catch(()=>null));throw e;}finally{await page.close();}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await check(b,false);await check(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
