"use strict";
const a=require("node:assert/strict");
async function visitWitnessQuarters(page,hit,shot=async()=>{}){
 const tap=id=>hit(page,"wq-"+id);
 const wait=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(n,r)=>{await tap("to-"+n);await wait(r);};
 const have=n=>page.locator('.hotspot[data-hs="wq-'+n+'"]').count();
 const read=(s,n)=>page.locator("[data-wq-"+s+'="'+n+'"]').getAttribute("data-wq-name");
 await tap("enter");await wait("wqcross");
 await go("tapestry","wqcloth");await tap("trace");const a0=await read("tape","before"),a1=await read("tape","after");
 await go("pantry","wqpantry");await tap("line");const b0=await read("shelf","before"),b1=await read("shelf","after");
 if(await have("ribbon"))await tap("ribbon");
 a.equal(a1,b0);a.equal(new Set([a0,a1,b1]).size,3);
 const order=[a0,a1,b1];
 await go("crossing","wqcross");await go("workshop","wqwork");
 if(await have("fork"))await tap("fork");if(await have("join"))await tap("join");
 await go("recess","wqrecess");await tap("prism");
 const facing={};
 for(const who of order)facing[who]=await page.locator('[data-wq-face="'+who+'"]').getAttribute("data-wq-facing");
 await go("table","wqtable");
 for(let i=0;i<3;i++){
   const here=page.locator('[data-wq-slot="'+i+'"]'),at=await here.getAttribute("data-wq-name");
   if(at!==order[i]){
     const other=await page.locator('[data-wq-slot][data-wq-name="'+order[i]+'"]').getAttribute("data-wq-slot");
     await tap("pick-"+i);await tap("pick-"+other);
   }
   if(await here.getAttribute("data-wq-out")!==facing[order[i]])await tap("flip-"+i);
 }
 await tap("seal");await shot(page,"walk-witness-quarters");await go("testimony","wqrecord");
 if(await have("proof"))await tap("proof");
 a.equal(await page.evaluate(()=>WitnessRoom.done()),true);
 if(await page.evaluate(()=>HandoffRoom.pending()))await require("./witness-handoff").visitHandoff(page,hit,shot);
 if(await page.evaluate(()=>EchoJointRoom.pending()))await require("./echo-joint").visitEcho(page,hit,shot);
 await go("table","wqtable");await go("crossing","wqcross");await go("home","longrecord");
}
module.exports={visitWitnessQuarters};
