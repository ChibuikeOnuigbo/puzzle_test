"use strict";
const a=require("node:assert/strict"),{mkdirSync}=require("node:fs"),{chromium}=require("playwright-core"),{visitDocket}=require("../walk/hanging-docket");
async function check(b,width){
 const mobile=width<500,tab=await b.newPage({viewport:{width,height:760},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const err=[];tab.on("pageerror",e=>err.push(e.message));
 const hit=(t,id)=>{
  const item=t.locator('.hotspot[data-hs="'+id+'"]');return mobile?item.tap():item.press("Enter");
 };
 try{
  await tab.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await tab.locator("#btn-full-survey").click();
  await tab.evaluate(()=>{
   for(const k of ["entered","act2","basementUnlocked","basementPower","sluice-escaped","gate-negative-filed","cage-filed","service-wing-filed"])State.setFlag(k);
   Settings.set("fog",false);Settings.set("tiredness",false);Settings.set("master",0);
   State.get().counts.code="4029";State.setRoom("basement");Rooms.render();Game.refreshHUD();
  });
  a.equal(await tab.evaluate(()=>DocketRoom.pending()),true);
  await hit(tab,"receiver");
  await tab.getByRole("heading",{name:"THE WIRE GOES UP"}).waitFor();
  await tab.getByRole("button",{name:"Close",exact:true}).click();
  await tab.locator(".popup-overlay:not(.closing)").waitFor({state:"hidden"});
  const art=process.env.HOUSE17_DOCKET_ART;
  if(art)mkdirSync(art,{recursive:true});
  await visitDocket(tab,hit,async(_,key)=>{
   if(!art)return;
   await tab.mouse.move(width-15,32);
   await tab.evaluate(()=>document.activeElement.blur());
   await tab.screenshot({path:art+"/"+key+"-"+width+".png"});
  },true);
  a.equal(await tab.evaluate(()=>DocketRoom.pending()),false);
  await tab.reload();await tab.locator("#btn-continue").click();
  await tab.waitForFunction(()=>State.get().room==="basement"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),null,{polling:70});
  a.equal(await tab.evaluate(()=>DocketRoom.done()),true);
  await hit(tab,"receiver");
  await tab.locator('[data-workbench="receiver"]').waitFor();
  a.ok(await tab.evaluate(()=>State.get().chapterMs["The Hanging Docket"]>0));
  a.deepEqual(err,[]);console.log("PASS Hanging Docket",width,"two-floor deduction, concrete docket, saved proof and normal receiver");
 }finally{await tab.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const n of [1280,360,320])await check(b,n);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
