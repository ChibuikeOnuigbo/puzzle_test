"use strict";
const a=require("node:assert/strict");

async function visitAshAnnex(tab,hit,shot,withReturn=false){
 const box=tab.locator(".campaign-wing-panel"),inner=box.frameLocator("iframe");
 const canvas=inner.locator("#scene");
 const ready=room=>tab.waitForFunction(name=>State.get().room===name&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room,{polling:75});
 const press=(id)=>inner.locator(id).click();
 await hit(tab,"wing-hatch");
 await box.waitFor({state:"visible"});
 await canvas.waitFor({state:"visible"});
 await tab.waitForFunction(()=>CampaignWing.isOpen()&&!CampaignWing.clockPaused(),null,{polling:75,timeout:20000});
 const f=tab.frames().find(frame=>new URL(frame.url()).searchParams.has("campaign"));
 a.ok(f,"The campaign owns the real WebGL frame");
 const wait=(predicate)=>f.waitForFunction(predicate,null,{polling:50,timeout:16000});
 const aim=async id=>a.equal(await f.evaluate(target=>aimDeletedWingForTest(target),id),true,"Aim at "+id);
 const use=async id=>{await aim(id);await canvas.press("e");};
 const walk=async(axis,target)=>{
  await aim("forward");
  const now=await f.evaluate(x=>getDeletedWingState()[x],axis);
  if(Math.abs(now-target)<.075)return;
  const key=axis==="x"?(target>now?"d":"a"):(target>now?"w":"s");
  await canvas.focus();
  await tab.keyboard.down(key);
  try{
   await f.waitForFunction(({axis,target,now})=>now<target?getDeletedWingState()[axis]>=target:getDeletedWingState()[axis]<=target,
    {axis,target,now},{polling:20,timeout:11000});
  }finally{await tab.keyboard.up(key);}
 };
 a.match(await f.evaluate(()=>getDeletedWingState().webgl),/WebGL/);
 await use("print");await walk("x",-.88);await walk("z",0);await walk("x",-5.1);await use("frame");
 await walk("x",-.42);await walk("z",.77);await use("picture");
 for(let i=0;i<3;i++)await press("#hunt-turn");
 await press("#hunt-fit");
 await wait(()=>getDeletedWingState().solved&&getDeletedWingState().suspended==="east");
 await press('[data-hunt="west"]');await wait(()=>getDeletedWingState().prior==="west"&&!getDeletedWingState().suspended);
 await press('[data-hunt="ring-east"]');
 await wait(()=>getDeletedWingState().enemy.mode==="checking bell"&&getDeletedWingState().enemy.x>3.2);
 await press('[data-hunt="east"]');await wait(()=>getDeletedWingState().calibrated&&getDeletedWingState().suspended==="east");
 await walk("x",.90);await walk("z",3.10);await walk("x",0);await walk("z",4.62);
 a.equal(await tab.evaluate(()=>CampaignWing.complete()),false);
 await shot(tab,"walk-ash-annex-foil");
 await use("folio");
 await box.waitFor({state:"hidden"});await ready("study");
 a.equal(await tab.evaluate(()=>CampaignWing.complete()),true);
 a.ok(await tab.evaluate(()=>State.get().chapterMs["The Ash Annex"]>0));
 if(withReturn)await require("./ash-return-route").runReturnToStudy(tab,hit,shot);
 await hit(tab,"wing-return");await ready("projection");
}
module.exports={visitAshAnnex};
