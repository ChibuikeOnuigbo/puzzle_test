"use strict";
const a=require("node:assert/strict"),T=require("../../src/engine/ReceivingTurntable");
async function receivingTurntable(page,hit,shot=async()=>{},{witness=false}={}){
 const use=id=>hit(page,"rt-"+id),ready=r=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(action,r)=>{await use(action);await ready(r);};
 await go("entry",T.service);
 const view=await page.evaluate(()=>{
  const scene=document.querySelector("#scene-holder>svg");
  const witness=scene.querySelector("#rt-witness");
  return {rim:witness.querySelector("[data-rt-jaw]").dataset.rtJaw,wear:witness.dataset.rtWear,
    docks:[...scene.querySelectorAll("[data-rt-socket]")].map(o=>({i:+o.dataset.rtSocket,wear:o.dataset.rtWear,rim:o.querySelector("[data-rt-jaw]").dataset.rtJaw}))};
 });
 const fit=view.docks.filter(x=>x.wear===view.wear&&x.rim===view.rim);
 a.equal(fit.length,1);
 await shot(page,"walk-receiving-gallery");
 for(let i=0;i<fit[0].i;i++){await use("plus");await page.waitForFunction(n=>State.flag(ReceivingTurntable.key)?.stop===n,i+1);}
 await use("shoe-"+T.rims.indexOf(view.rim));
 await use("catch");
 await go("lane",T.alcove);
 await shot(page,"walk-receiving-record");
 await use("note");
 a.ok(await page.evaluate(()=>ReceivingTurntableRoom.receipt()));
 if(witness)await require("./receiving-witness-tape").receivingWitnessTape(page,hit,shot);
 await go("back",T.service);
 await go("home",T.home);
}
module.exports={receivingTurntable};
