"use strict";
const a=require("node:assert/strict");
async function twoTines(p,hit,shot=async()=>{}){
 const local=k=>hit(p,"tines-"+k);
 const ready=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 await local("entry");await ready("tinesbay");
 const room=p.locator("#scene-holder>svg>#layer-front>#tines-work");
 const phase=await room.locator("[data-tines-witness]").evaluate(n=>{
  const d=n.querySelector("path").getAttribute("d").match(/L([-\d.]+) ([-\d.]+)$/);
  const x=Number(d[1]),y=Number(d[2]);return x>1?1:x< -1?3:y>1?2:0;
 });
 const shapes=await room.locator("[data-tines-foot]").evaluateAll(nodes=>nodes.map(n=>n.querySelectorAll("path")[1].getAttribute("d")));
 await local("open-ledger");await ready("tinesledger");
 const {impression,slot}=await room.locator("[data-tines-shelf]").evaluate(n=>{
  const impression=n.querySelector(":scope > g > path").getAttribute("d");
  const track=[...n.querySelectorAll(':scope > path[d$="415v17"]')];
  return {impression,slot:track.findIndex(k=>k.getAttribute("stroke-width")==="8")};
 });
 const material=shapes.indexOf(impression);a.ok(material>=0&&slot>=0&&slot<8,JSON.stringify({shapes,impression,slot}));
 await shot(p,"walk-tines-impression");await local("close-ledger");await ready("tinesbay");
 await local("material-"+material);await local("slide-"+slot);
 for(let i=0;i<phase;i++)await local("turn");
 await local("strike");
 a.equal(await room.locator("[data-tine-paper]").getAttribute("data-tine-paper"),"0");
 await shot(p,"walk-tines-trace");await local("take");
 a.ok(await p.evaluate(()=>TwoTinesRoom.receipt()&&State.get().chapterMs["The Two Tines"]>0));
 await local("back");await ready("conservatory");
}
module.exports={twoTines};
