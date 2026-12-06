"use strict";
const a=require("node:assert/strict");
async function visitOrchard(p,hit,shot=async()=>{}){
 const tap=id=>hit(p,"orchard-"+id);
 const here=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const board=slot=>tap("board-"+slot),fit=span=>tap("span-"+span),cross=n=>tap("cross-"+n),remove=slot=>tap("remove-"+slot);
 const lay=async (slot,span,to)=>{await board(slot);await fit(span);await cross(to);};
 // Use the same reeds available to players. Running the complete route
 // across several quiet machine sessions can otherwise exhaust the actual
 // lookout timer even when the bridge is laid correctly. Crossing rises.
 const shelve=async()=>{
   await tap("hide");
   await p.waitForFunction(()=>{
     const v=State.flag(OrchardRunoff.key),watcher=document.querySelector("#scene-holder>svg > g [data-runoff-watcher]");
     return v?.hidden&&watcher&&Number(watcher.getAttribute("opacity"))<=.32;
   });
 };
 await tap("entry");await here("orchardrunoff");
 const cracked=Number(await p.locator('#scene-holder>svg [data-worn-support="split"]').getAttribute("data-runoff-span"));
 a.ok([2,3].includes(cracked),"the damaged bracket is shown by the actual runoff art");
 const upper=cracked===2,outer=upper?2:1,first=upper?1:0,firstSpan=upper?1:0,secondSpan=upper?3:2;
 await shot(p,"walk-orchard-bank");
 await lay(first,firstSpan,outer);await shelve();
 await lay(1-first,secondSpan,3);await shelve();
 await cross(outer);await remove(first);await cross(3);await remove(1-first);
 await lay(0,4,4);await shelve();await lay(1,5,5);
 await shot(p,"walk-orchard-crossed");
 await tap("keep");
 a.ok(await p.evaluate(()=>OrchardRunoffRoom.receipt()&&State.get().chapterMs["The Orchard Runoff"]>0));
 await tap("rope");await tap("home");await here("shiftlistener");
}
module.exports={visitOrchard};
