"use strict";
const a=require("node:assert/strict");
async function visitProcession(page,hit,shot=async()=>{}){
  const tap=id=>hit(page,"procession-"+id);
  const wait=room=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const go=async(id,room)=>{await tap(id);await wait(room);};
  const note=async()=>Number(await page.locator("[data-procession-notation]").getAttribute("data-procession-notation"));
  await go("enter","processiongallery");
  await go("anchor","processionanchor");const arrow=await note();await tap("sight");await tap("cord");
  await go("gallery","processiongallery");await go("brake","processionbrake");const mirror=await note();
  await tap("pulley");await tap("hook");
  await go("gallery","processiongallery");await go("anchor","processionanchor");await tap("splice");
  await go("gallery","processiongallery");await tap("look");
  let correct=false;
  for(let i=0;i<3;i++){
    await tap("tension-"+i);
    const target=await page.locator("[data-rail-anchor]").getAttribute("data-rail-anchor");
    const line=await page.locator("[data-rail-line]").getAttribute("data-rail-line");
    if(target===line){correct=true;break;}
  }
  a.ok(correct,"the witness line reaches the anchor notch");
  const side=["port","starboard"][arrow^mirror];
  await shot(page,"walk-procession-rail");
  await tap("pull-"+side);
  await go(side,"procession"+side);await go("loading","processionloading");await tap("proof");
  a.equal(await page.evaluate(()=>ProcessionRoom.done()),true);
  if(await page.evaluate(()=>BellRoom.pending()))await require("./bell-exchange").visitBell(page,hit,shot);
  await go(side,"procession"+side);await go("gallery","processiongallery");await go("home","lintelplate");
}
module.exports={visitProcession};
