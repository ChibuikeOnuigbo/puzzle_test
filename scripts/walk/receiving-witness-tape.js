"use strict";
const a=require("node:assert/strict");
async function receivingWitnessTape(page,hit,shot=async()=>{}){
 const act=id=>hit(page,"tape-"+id),ready=r=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await act(id);await ready(r);};
 const view=i=>page.locator(`#scene-holder>svg>g [data-tape-monitor="${i===0?"left":"right"}"] [data-tape-recording]`).evaluate(r=>({
  feed:+r.dataset.tapeRecording,local:+r.dataset.tapeFrame,
  needle:r.querySelector("[data-tape-needle]").dataset.tapeNeedle,
  door:r.querySelector("[data-tape-door]").dataset.tapeDoor,relay:r.querySelector("[data-tape-relay]").dataset.tapeRelay
 }));
 await go("entry","tapevestibule");await act("plate");await go("console","tapesurvey");
 async function align(side){
  let row=await view(side);for(let i=0;row.needle!=="seated"&&i<12;i++){await act("advance-"+side);row=await view(side);}
  a.equal(row.needle,"seated","the contact is observable in the recorded view");
  await act("sync-"+side);
 }
 let found=null;
 for(let n=0;n<3&&!found;n++){
  if(n===1)await act("switch-0");
  // The selector skips the other CRT. Rotate the other tube once so
  // the last camera can actually be shown on the left.
  if(n===2){await act("switch-1");await act("switch-0");}
  await align(0);
  for(let k=1;k<12;k++){
   await act("advance-0");const left=await view(0);
   if(left.relay==="held"&&left.door==="moved"){found={age:k,feed:left.feed};break;}
  }
 }
 a.ok(found,"one visible door shifted ahead of the held relay");await act("mark-0");
 await align(1);
 for(let k=0;k<found.age;k++)await act("advance-1");
 const right=await view(1);
 a.notEqual(right.feed,found.feed);a.equal(right.relay,"held");a.equal(right.door,"original");
 await act("mark-1");
 await shot(page,"walk-witness-counterframes");
 await act("file");await go("back","tapevestibule");
 await act("take");a.ok(await page.evaluate(()=>ReceivingWitnessTapeRoom.receipt()));
 await shot(page,"walk-witness-order");await go("home","receivingalcove");
}
module.exports={receivingWitnessTape};
