"use strict";
const a=require("node:assert/strict");
async function visitDryStairWitnesses(p,hit,shot=async()=>{},choices=["rail"]){
 const tap=id=>hit(p,"drystair-"+id);
 const wait=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async (id,to)=>{await tap(id);await wait(to);};
 await go("entry","drystairjunction");
 for(const kind of choices){
  await go("to-drystair"+kind,"drystair"+kind);
  if(kind==="rail"){
   const sizes=()=>p.locator("#scene-holder>svg > [data-dry-carriage]").evaluate(n=>{
    const pins=[...n.querySelectorAll("[data-dry-pin]")].map(v=>[+v.dataset.dryPin-+n.dataset.dryCarriageX,+v.dataset.dryDepth]);
    const slots=[...n.parentElement.children].filter(v=>v.hasAttribute("data-dry-stop")).map(v=>[+v.dataset.dryStop,+v.dataset.dryStopX]);
    const scar=[...n.parentElement.children].filter(v=>v.hasAttribute("data-dry-scar")).map(v=>[+v.dataset.dryX,+v.dataset.dryDepth]);
    return {pins,slots,scar};
   });
   let pick;
   for(let attempt=0;attempt<2&&!pick;attempt++){
    const k=await sizes();
    pick=k.slots.find(([,origin])=>k.pins.every(([delta,y],i)=>delta+origin===k.scar[i][0]&&y===k.scar[i][1]));
    if(!pick)await tap("flip");
   }
   a.ok(pick);await tap("stop-"+pick[0]);await tap("seat");
   await p.locator("#hotspots [data-hs=drystair-read-rail]").waitFor();
   await shot(p,"walk-dry-stair-rail");await tap("read-rail");
  }else{
   const pane=()=>p.locator("#scene-holder>svg > g > [data-dry-window]").getAttribute("data-dry-mark");
   await tap("side-0");const first=await pane();await tap("observe");
   await tap("side-1");const other=await pane();await tap("observe");
   const card=await p.locator("#scene-holder>svg > g > [data-dry-card]").evaluateAll((v,[a,b])=>v.find(x=>x.dataset.dryA===a&&x.dataset.dryB===b)?.dataset.dryCard,[first,other]);
   a.ok(card);await tap("card-"+card);await tap("lift");
   await p.locator("#hotspots [data-hs=drystair-read-shutter]").waitFor();
   await shot(p,"walk-dry-stair-shutter");await tap("read-shutter");
  }
  a.ok(await p.evaluate(()=>DryStairWitnessRoom.receipt()&&State.get().chapterMs["Two Witnesses, One Dry Stair"]>0));
  await go("to-drystairjunction","drystairjunction");
 }
 await go("to-liningsample","liningsample");
}
module.exports={visitDryStairWitnesses};
