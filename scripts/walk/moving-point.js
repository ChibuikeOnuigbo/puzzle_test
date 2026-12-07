"use strict";
const a=require("node:assert/strict");
async function visitMovingPoint(page,hit,shot=async()=>{}){
 const go=async(id,r)=>{
  await hit(page,id);
  await page.waitForFunction(name=>State.get().room===name&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 };
 await go("mp-entry","starplates");
 const target=await page.evaluate(()=>{
   const e=MovingPoint.edition(State.get().counts.code);
   for(let rotation=0;rotation<4;rotation++)for(const [dx,dy] of MovingPoint.shifts){
    const s={rotation,dx,dy};if(MovingPoint.registered(e,s))return {...s,body:MovingPoint.moving(e,s)};
   }
   return null;
 });
 a.ok(target);
 for(let i=0;i<target.rotation;i++)await hit(page,"mp-roll");
 if(target.dx)await hit(page,target.dx>0?"mp-right":"mp-left");
 if(target.dy)await hit(page,target.dy>0?"mp-up":"mp-down");
 await hit(page,"mp-pin");
 await shot(page,"walk-roof-glass");
 await go("mp-next","secondsky");
 await hit(page,"mp-aim-"+target.body);
 await go("mp-out","roofwitness");
 await hit(page,"mp-proof");
 const note=page.getByRole("dialog",{name:"MARA’S SKY NOTE"});await note.waitFor();
 await page.keyboard.press("Escape");await note.waitFor({state:"hidden"});
 await go("mp-back","secondsky");await go("mp-back","starplates");await go("mp-back","attic");
}
module.exports={visitMovingPoint};
