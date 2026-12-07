"use strict";
const a=require("node:assert/strict"),each=(a,b)=>Math.abs(a-b)<.1;
async function visitShiftDummy(p,hit,shot=async()=>{},options={}){
 const locator=s=>p.locator("#scene-holder>svg "+s);
 const tap=async id=>hit(p,"shift-"+id);
 const here=r=>p.waitForFunction(expected=>State.get().room===expected&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async (id,room)=>{await tap(id);await here(room);};
 const waitNotice=s=>p.waitForFunction(x=>document.querySelector("#room-feedback").textContent.includes(x),s);
 const noTag=async()=>a.equal(await locator("[data-shift-tag]").count(),0);
 await go("entry","shiftbay");
 await go("to-shiftclock","shiftclock");
 const marks=await locator("[data-shift-contact-thumb]").evaluate(n=>[+n.dataset.shiftContactThumb,+n.dataset.shiftContactHeel]);
 const [thumb,heel]=[Math.round((423-marks[0])/4.35),Math.round((marks[1]-431)/3.5)];
 await shot(p,"walk-shift-clock");
 await go("to-shiftbay","shiftbay");await go("to-shiftlistener","shiftlistener");
 const spans=await locator("[data-shift-channel]").evaluateAll(ns=>ns.map(n=>[n.dataset.shiftChannel,...n.dataset.shiftWindow.split(",").map(Number)]));
 const onTime=spans.filter(([,a,b])=>a<.53&&.53<b);
 a.equal(onTime.length,1);
 const [pipe]=onTime[0];await tap("sample-"+pipe);
 await shot(p,"walk-shift-pipes");await go("to-shiftbay","shiftbay");
 const steps=[0,1,2,3].flatMap(left=>[0,1,2,3].map(right=>({left,right,thumb:3*left+right,heel:left-2*right})))
   .filter(v=>each(v.thumb,thumb)&&each(v.heel,heel));
 a.equal(steps.length,1);
 const [{left,right}]=steps;
 await tap("left-"+left); await tap("right-"+right);
 if(options.recover){
   const wrong=spans.find(([n])=>n!==pipe)[0];
   await tap("clutch-"+wrong);await tap("pull");
   await waitNotice("chock caught");await noTag();
 }
 await tap("clutch-"+pipe);
 await tap("preview");await waitNotice("dry run");await noTag();
 if(options.reload){
   await p.reload();await options.use(p.locator("#btn-continue"));await here("shiftbay");
   a.equal(await locator('[data-shift-selected="true"]').getAttribute("data-shift-clutch"),pipe);
 }
 await shot(p,"walk-shift-rig");
 await tap("pull"); await locator("[data-shift-tag]").waitFor({state:"visible"});
 await shot(p,"walk-shift-tag");
 await tap("keep");
 a.ok(await p.evaluate(()=>ShiftDummyRoom.receipt()&&!ShiftDummyRoom.pending()&&State.get().chapterMs["The Second Shift Dummy"]>0));
 if(options.orchard&&await p.evaluate(()=>OrchardRunoffRoom.pending())){
   await go("to-shiftlistener","shiftlistener");
   await require("./orchard-runoff").visitOrchard(p,hit,shot);
   await go("to-shiftbay","shiftbay");
 }
 await go("to-coldrange","coldrange");
}
module.exports={visitShiftDummy};
