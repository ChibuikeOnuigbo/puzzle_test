"use strict";
const a=require("node:assert/strict");
const {visitDryStairWitnesses}=require("./dry-stair-witnesses");
async function visitWitnessLining(p,hit,shot=async()=>{},{dryStair=false}={}){
 const tap=id=>hit(p,"lining-"+id);
 const wait=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async (id,to=id)=>{await tap(id);await wait(to);};
 const face=()=>p.locator("#scene-holder>svg > [data-lining-face]").getAttribute("data-lining-face").then(Number);
 const clue=()=>p.locator("#scene-holder>svg > [data-lining-face]").evaluate(n=>({
  f:Number(n.dataset.liningFace),start:Number(n.dataset.liningStart),knot:n.dataset.knotFacing==="1",
  spans:[...n.querySelectorAll("[data-lining-from]")].map(x=>[+x.dataset.liningFrom,+x.dataset.liningTo])
 }));
 await go("entry","lininghoop");await go("to-liningsample","liningsample");
 const front=await clue();await shot(p,"walk-witness-lining-face");
 await tap("turn-witness");const back=await clue();await shot(p,"walk-witness-lining-under");
 a.equal(front.start,back.start);a.notEqual(front.knot,back.knot);a.notEqual(front.f,back.f);
 const faces=[front,back].sort((x,y)=>x.f-y.f),start=front.start,seedFace=(front.knot?front:back).f;
 await go("to-lininghoop","lininghoop");
 let n=start,targetFace=seedFace;
 for(let i=0;i<5;i++){
   if(await face()!==targetFace)await tap("turn-hoop");
   const index=faces[targetFace].spans.findIndex(pair=>pair.includes(n));
   a.ok(index>=0,"match the physical knot to its visible next run");
   const [pair]=faces[targetFace].spans.splice(index,1);
   n=pair[0]===n?pair[1]:pair[0];
   await tap("hole-"+n);targetFace^=1;
 }
 await tap("tension");await p.locator("#hotspots [data-hs=lining-take]").waitFor();await shot(p,"walk-witness-lining-fitted");
 await tap("take");a.ok(await p.evaluate(()=>WitnessLiningRoom.receipt()&&State.get().chapterMs["The Witness Lining"]>0));
 if(dryStair&&await p.evaluate(()=>DryStairWitnessRoom.pending())){
   await go("to-liningsample","liningsample");await visitDryStairWitnesses(p,hit,shot);await go("to-lininghoop","lininghoop");
 }
 await go("to-cornerstock","cornerstock");
}
module.exports={visitWitnessLining};
