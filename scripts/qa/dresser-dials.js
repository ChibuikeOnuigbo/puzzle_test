"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),T=require("../../src/engine/TideCabinet");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",seed=4120;
const rem=n=>((n%6)+6)%6;
async function play(b,touch){
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:800},isMobile:touch,hasTouch:touch,
   reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const spot=id=>p.locator('#hotspots [data-hs="dd-'+id+'"]');
 const room=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const pose=()=>p.evaluate(()=>State.flag("dressers-double"));
 const tap=el=>touch?el.tap():el.click();
 const held=key=>p.locator('[data-dresser-disc="'+key+'"]').getAttribute("data-turn-angle");
 const stagePoints=pts=>p.evaluate(q=>{
   const m=document.querySelector("#scene-holder > svg").getScreenCTM();
   return q.map(([a,b])=>{const c=new DOMPoint(a,b).matrixTransform(m);return {x:c.x,y:c.y};});
 },pts);
 const arc=(x,start,amount)=>Array.from({length:5},(_,i)=>[x+49*Math.cos(start+amount*i/4),382+49*Math.sin(start+amount*i/4)]);
 async function drag(pts,onHold=async()=>{},cancel=false){
   const [from,...seq]=await stagePoints(pts);
   if(touch){
     const c=await p.context().newCDPSession(p);
     try{
       const event=(type,pt)=>c.send("Input.dispatchTouchEvent",{type,touchPoints:pt?[{...pt,id:1}]:[]});
       await event("touchStart",from);
       for(const pt of seq)await event("touchMove",pt);
       await onHold();
       await event(cancel?"touchCancel":"touchEnd");
     }finally{await c.detach();}
   }else{
     await p.mouse.move(from.x,from.y);await p.mouse.down();
     for(const pt of seq)await p.mouse.move(pt.x,pt.y,{steps:2});
     await onHold();
     if(cancel)await p.keyboard.press("Escape");
     await p.mouse.up();
   }
 }
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await tap(p.locator("#btn-full-survey"));await room("porch");
   await p.evaluate(({seed,t})=>{
     Settings.set("quality","high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.get().counts.code=String(seed);
     State.setFlag("tide-cabinet",{cup:true,bead:true,seated:true,tilt:t,filed:true});
     State.setFlag("unheard-floor",{samples:7,filed:true,at:"entry"});
     State.setRoom("unheardfloor");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,t:T.edition(seed).target.tilt});
   await tap(spot("entry"));await room("dresserbench");
   await p.evaluate(()=>{
     const svg=document.querySelector("#scene-holder > svg");
     window.ddProof={svg,back:svg.querySelector("#layer-back"),lamp:svg.querySelector("[data-fixture='dd-ceiling']"),
        door:svg.querySelector("[data-doorway-projection='dressershoe']"),rig:svg.querySelector("#v_dd-rig")};
   });
   const stable=()=>p.evaluate(()=>{
     const svg=document.querySelector("#scene-holder > svg"),a=window.ddProof;
     return a.svg===svg&&svg.querySelector("#layer-back")===a.back&&
        svg.querySelector("[data-fixture='dd-ceiling']")===a.lamp&&
        svg.querySelector("[data-doorway-projection='dressershoe']")===a.door&&a.door&&a.lamp&&
        svg.querySelector("#v_dd-rig")!==a.rig;
   }).then(Boolean);
   const initial=await held("upper");
   await drag(arc(575,0,1.06),async()=>{
     a.notEqual(await held("upper"),initial,"preview must move the same cam in the room");
     a.equal((await pose()).high,0,"a held gesture must not write progress");
   });
   a.equal((await pose()).high,1);
   a.ok(await stable(),"a turn must not remount lamps, joins or background");
   await drag(arc(575,1.12,-1.02));
   a.equal((await pose()).high,0,"counterclockwise returns just one detent, no click twin");
   if(touch){
     const prior=await held("upper");
     await drag(arc(575,-.4,1.03),async()=>a.notEqual(await held("upper"),prior),true);
     a.equal(await held("upper"),prior);
     a.equal((await pose()).high,0,"touch cancellation leaves the saved turn intact");
   }else{
     await spot("high").press("ArrowLeft");a.equal((await pose()).high,5);
     await spot("high").press("ArrowRight");a.equal((await pose()).high,0);
   }
   await tap(spot("reverse"));
   a.equal((await pose()).reverse,true);
   await drag(arc(812,0,1.02));
   a.equal((await pose()).low,5,"turning the flipped face changes the opposite shaft direction");
   await tap(spot("high"));a.equal((await pose()).high,1,"an ordinary click/tap still advances exactly one notch");
   a.ok(await stable());
   await tap(spot("out"));await room("unheardfloor");
   await tap(spot("entry"));await room("dresserbench");
   a.equal((await pose()).low,5);a.equal((await pose()).high,1);a.equal((await pose()).reverse,true);
   a.deepEqual(errors,[]);
   console.log("PASS",touch?"360px real touch":"desktop mouse and keys","both drag directions, stable light and aperture, no double-click, backward turn, resume");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 await play(b,false);await play(b,true);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
