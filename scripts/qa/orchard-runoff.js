"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_ORCHARD_PROOF;
async function attempt(b,w,caseMode="new"){
 const touch=w<=400,p=await b.newPage({viewport:{width:w,height:touch?790:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"}),errors=[];
 const go=l=>touch?l.tap({timeout:8000}):caseMode==="keys"?l.press("Enter"):l.click({timeout:8000});
 const loc=id=>p.locator('#hotspots [data-hs="orchard-'+id+'"]');
 const hit=id=>go(loc(id));
 const now=r=>p.waitForFunction(i=>State.get().room===i&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const saved=()=>p.evaluate(()=>State.flag(OrchardRunoff.key));
 p.on("pageerror",e=>errors.push(e.message));
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await go(p.locator("#btn-full-survey"));await now("porch");
  await p.evaluate(({touch,caseMode})=>{
   Settings.set("quality",touch?"low":caseMode==="keys"?"medium":"high");Settings.set("master",0);Settings.set("reducedMotion",true);Settings.set("fog",false);
   State.setFlags({entered:true,"handoff-filed":true});State.get().counts.code="3000";
   const plate=UnfiredPlate.edition(3000);
   for(let a=0;a<3;a++)for(let b=0;b<4;b++)for(let c=0;c<3;c++){
     const s={plate:a,turn:b,wedge:c,pressed:true,filed:true};if(UnfiredPlate.fit(plate,s).ready)State.setFlag(UnfiredPlate.key,s);
   }
   const rig=ShiftDummy.edition(3000);
   for(const left of ShiftDummy.notches)for(const right of ShiftDummy.notches)for(const clutch of ShiftDummy.clutches){
     const s={left,right,clutch,seated:true,filed:true};if(ShiftDummy.conditions(rig,s).ready)State.setFlag(ShiftDummy.key,s);
   }
   if(caseMode==="legacy")delete State.get().flags.orchardRunoffRequired;
   State.setRoom("shiftlistener");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{touch,caseMode});
  a.equal(await p.evaluate(()=>OrchardRunoffRoom.pending()),caseMode!=="legacy");
  if(caseMode==="legacy"){
    await go(p.locator('#hotspots [data-hs="shift-to-shiftbay"]'));await now("shiftbay");
    console.log("PASS Orchard stays optional on a legacy save; ordinary exit remains");
    return;
  }
  await hit("entry");await now("orchardrunoff");
  await hit("board-1");await hit("span-1");await hit("cross-2");
  await hit("board-0");await hit("span-3");await hit("cross-3");await hit("rope");await hit("rope");
  a.deepEqual((await saved()).on,[null,null]);
  await hit("board-1");await hit("span-1");await hit("cross-2");
  await hit("board-0");await hit("span-3");await hit("cross-3");await hit("cross-2");
  await hit("remove-1");await hit("cross-3");await hit("remove-0");
  await hit("board-0");await hit("span-4");await hit("cross-4");
  await hit("board-1");await hit("span-5");await hit("cross-5");
  if(out){if(!touch)await p.mouse.move(1270,789);await p.screenshot({path:out+"/orchard-campaign-"+w+".png"});}
  await hit("keep");a.equal((await saved()).filed,true);
  await hit("rope");await hit("home");await now("shiftlistener");
  await p.reload();await go(p.locator("#btn-continue"));await now("shiftlistener");
  a.equal((await saved()).filed,true);
  a.equal(await p.evaluate(()=>OrchardRunoffRoom.pending()),false,"the original tab satisfies the new report requirement");
  a.deepEqual(errors,[]);console.log("PASS integrated Orchard fallback",w,"board reuse, retrieval, receipt and reversible Listening Booth exit");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,state:State.flag(OrchardRunoff.key),caption:document.querySelector("#room-feedback").textContent})),errors);throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await attempt(b,1280);await attempt(b,1280,"keys");await attempt(b,360);await attempt(b,1280,"legacy");}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
