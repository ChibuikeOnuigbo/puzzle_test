"use strict";
const a=require("node:assert/strict"),sel=id=>`#hotspots [data-hs="unfired-${id}"]`;
const data=n=>n.split(",").map(Number);
async function visitUnfiredPlate(p,hit,shot=async()=>{},options={}){
 const here=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const tap=async id=>hit(p,"unfired-"+id);
 const go=async r=>{await tap("to-"+r);await here(r);};
 const view=s=>p.locator(`#scene-holder>svg > #layer-mid ${s}`);
 await tap("entry");await here("sootbay");
 const cast=(await view("[data-unfired-mark]").evaluateAll(n=>n.map(v=>v.dataset.unfiredMark))).map(data);
 a.equal(cast.length,2,"actual soot prints are visible without asking to inspect");
 await shot(p,"walk-unfired-rubbing");
 await go("ceramicrack");
 const profiles=await view("[data-unfired-profile]").evaluateAll(ns=>ns.map(n=>[+n.dataset.unfiredProfile,
 [ ...n.querySelectorAll("[data-unfired-foot]")].map(z=>Number(z.dataset.unfiredFoot.split(",")[1]))]));
 a.equal(profiles.length,3);
 const balance=Number(await view("[data-unfired-lean]").getAttribute("data-unfired-lean"));
 const matches=profiles.flatMap(([plate,feet])=>Array.from({length:4},(_,turn)=>({plate,turn,feet})))
  .filter(q=>cast.every(([at,f])=>q.feet[(at-q.turn+4)%4]===f));
 a.equal(matches.length,1,"visible cut profiles uniquely fit the soot marks");
 const {plate,turn}=matches[0];
 await shot(p,"walk-unfired-rack");
 await tap("take-"+plate);await go("sootbay");await go("coldrange");
 const r=view("[data-unfired-mounted]"),wedge=balance<0?0:balance>0?2:1;
 if(options.recover&&turn!==0){
   await tap("press");
   a.equal(await p.locator(sel("take-print")).count(),0);
 }
 for(let i=0;i<turn;i++)await tap("turn");
 a.equal(await r.getAttribute("data-unfired-mounted"),[plate,turn].join(","));
 if(options.recover){
  await tap("wedge-"+((wedge+1)%3));await tap("press");
  a.equal(await p.locator(sel("take-print")).count(),0);
 }
 if(options.reload){
  await p.reload();await options.use(p.locator("#btn-continue"));await here("coldrange");
  a.equal(await r.getAttribute("data-unfired-mounted"),[plate,turn].join(","));
 }
 await tap("wedge-"+wedge);
 a.equal(Number(await view("[data-unfired-level]").getAttribute("data-unfired-level")),0);
 await shot(p,"walk-unfired-range");
 await tap("press");await shot(p,"walk-unfired-print");await tap("take-print");
 a.ok(await p.evaluate(()=>UnfiredPlateRoom.receipt()));
 a.ok(await p.evaluate(()=>State.get().chapterMs["The Unfired Plate"]>0));
 if(options.shift)await require("./shift-dummy").visitShiftDummy(p,hit,shot,options);
 await go("sootbay");await go("handoff");
}
module.exports={visitUnfiredPlate};
