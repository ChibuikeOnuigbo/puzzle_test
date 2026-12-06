"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {verify}=require("../../src/engine/DoorwayFit");
const {visitQuietCircuit}=require("../walk/quiet-circuit");
const Q=require("../../src/engine/QuietCircuit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_QUIET_PROOF;
const room=(p,r)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.025,r);
async function trial(b,mode,seed,quality){
 const mouse=mode==="mouse",touch=mode==="touch",legacy=mode==="legacy",standard=mode==="standard";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:touch?740:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 p.setDefaultTimeout(15000);
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const hs=id=>p.locator(`#scene-holder>svg > #hotspots [data-hs="${id}"]`);
 const card=p.locator("#scene-holder>svg");
 const act=l=>touch?l.tap():mouse?l.click():l.press("Enter");
 const hit=(_,id)=>act(hs(id));
 const go=async(id,to)=>{await hit(p,"qc-"+id);await room(p,to);};
 const close=async()=>{await p.keyboard.press("Escape");await p.waitForFunction(()=>Popups.count()===0);};
 const read=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector("#scene-holder>svg")?.dataset[k]===v,[k,v]);
 const shot=async(_,id)=>{if(out&&mouse){await p.waitForFunction(()=>Number(getComputedStyle(document.getElementById("fader")).opacity)<.025);await p.mouse.move(12,788);await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:`${out}/${id}.png`});}};
 const frame=async(id,to)=>{
  const node=card.locator("#v-qc-"+id);
  const args=await node.evaluate(e=>{
   const [x,y,width,height]=e.dataset.wallFrame.split(",").map(Number);
   const [left,top,right,floor]=e.ownerSVGElement.dataset.doorWall.split(",").map(Number);
   return [{x,y,width,height},{left,top,right,floor}];
  });
  a.deepEqual(verify(...args),[]);
  a.equal(await node.locator(`[data-doorway-projection="${to}"]`).count(),1);
 };
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await act(p.locator(standard?"#btn-new":"#btn-full-survey"));await room(p,"porch");
  await p.evaluate(({seed,quality,legacy,standard})=>{
   if(legacy)delete State.get().flags.quietCircuitRequired;
   Settings.set("master",0);Settings.set("reducedMotion",true);Settings.set("quality",quality);Settings.set("fog",false);
   State.get().counts.code=String(seed);State.get().investigation.encounter="restored";
   State.setFlags({entered:true,basementPower:true,basementUnlocked:true,annexProof:true,signalReturnComplete:true,"report-witness":true,"report-line":true});
   if(legacy)State.setFlag("report-filed");
   State.setRoom("basement");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,quality,legacy,standard});
  a.equal(await hs("qc-entry").count(),legacy||standard?0:1);
  if(legacy||standard){
   await p.evaluate(()=>Rooms.goto("quietthroat"));
   a.equal(await p.evaluate(()=>State.get().room),"basement");
   a.equal(await p.evaluate(()=>QuietCircuitRoom.gate()),false);
   if(legacy){
    await hit(p,"office-line");await p.getByRole("heading",{name:"THE LOST ADDRESS"}).waitFor();
   }
   console.log("PASS",mode,"keeps prior route and filing");
   return;
  }
  await hit(p,"office-line");
  await p.getByRole("heading",{name:"THE KEEPER’S QUIET CIRCUIT"}).waitFor();await close();
  if(!mouse){
   await visitQuietCircuit(p,hit,shot);
  }else{
   await go("entry",Q.throat);await frame("bend",Q.bend);
   await hit(p,"qc-plan");await read("qcPlan","true");
   await hit(p,"qc-blind");await hit(p,"qc-wheel");await read("qcWheel","true");
   const wear=await card.locator("#v-qc-wheel [data-qc-mark]").getAttribute("data-qc-mark");
   await shot(p,"01-axle-witness");
   await hit(p,"qc-near");await go("bend",Q.bend);await frame("back",Q.throat);
   await hit(p,"qc-relay");await hit(p,"qc-balance");
   a.match(await p.locator("#room-feedback").innerText(),/Wrong seat/);
   const correct=await card.locator(`#qc-props [data-qc-mark="${wear}"]`).evaluate(el=>el.closest("[id]").id.slice(-1));
   await hit(p,"qc-pin"+correct);await hit(p,"qc-balance");await read("qcFit","true");
   await frame("press",Q.press);await shot(p,"02-weighted-rail");
   await read("qcActor","relay");
   await hit(p,"qc-aim");await read("qcAim","true");
   await p.waitForTimeout(1450);await read("qcAt","relay");
   await shot(p,"03-keeper-held-in-light");
   await hit(p,"qc-aim");
   await read("qcAt","cover");await read("qcFit","true");
   await shot(p,"04-safe-behind-the-curtain");
   await hit(p,"qc-return-cover");await hit(p,"qc-distract");await hit(p,"qc-relay");
   await go("press",Q.press);await frame("back-relay",Q.bend);
   await hit(p,"qc-tag");await read("qcTag","true");
   await shot(p,"05-brass-witness-tag");
   await go("back-relay",Q.bend);await hit(p,"qc-file");await read("qcFiled","true");
   await go("back",Q.throat);await go("out","basement");
  }
  a.equal(await p.evaluate(()=>QuietCircuitRoom.gate()),false);
  a.match(await p.evaluate(()=>QuietCircuitRoom.receipt()),/original brass tag/);
  await p.reload();await act(p.locator("#btn-continue"));await room(p,"basement");
  a.equal(await p.evaluate(()=>QuietCircuitRoom.gate()),false);
  if(mouse){
   await go("entry",Q.throat);await go("out","basement");
  }
  console.log("PASS",mode,quality,"required report gate, physical evidence, safe return and Continue",mouse?"with actual hold, pursuit and shelter":"");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [m,s,q]of [["mouse",5215,"high"],["touch",5218,"low"],["legacy",5216,"medium"],["standard",5219,"low"]])await trial(b,m,s,q);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
