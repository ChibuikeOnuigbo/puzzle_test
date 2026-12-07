"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
const Fit=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_STOOL_PROOF;
async function run(b,mode,seed){
 const touch=mode==="touch",standard=mode==="standard",p=await b.newPage({viewport:touch?{width:760,height:360}:{width:1280,height:760},hasTouch:touch,isMobile:touch,reducedMotion:touch?"reduce":"no-preference"});
 const err=[];p.on("pageerror",e=>err.push(e.message));p.on("response",r=>{if(r.status()>=400)err.push(r.status()+" "+r.url());});
 const use=el=>touch?el.tap():mode==="keyboard"?el.press("Enter"):el.click();
 const room=p.locator("#scene-holder > svg[data-held-stool]");
 const at=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const hs=id=>p.locator(`#scene-holder > svg #hotspots [data-hs="${id}"]`);
 const hit=id=>use(hs(id));
 const shot=async name=>{if(out&&mode==="desktop"){await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.04);await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/"+name+".png"});}};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({seed,touch,standard})=>{
    Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",touch);
    State.get().counts.code=String(seed).padStart(4,"0");
    State.get().investigation.encounter="restored";
    State.setFlags({entered:true,refugeRequired:true,portraitSorted:true,"survey-case-west-0":true,
      "survey-case-west-1":true,"survey-case-west-2":true,"refuge-filed":!standard,playerFieldNotes:"Mine alone."});
    State.setRoom("refugeloft");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,touch,standard});
  if(standard){
    a.equal(await hs("hs-enter").count(),0);
    await p.evaluate(()=>Rooms.goto("stoolbay"));await at("refugeloft");a.deepEqual(err,[]);return;
  }
  await hit("hs-enter");await at("stoolbay");
  a.equal(await room.getAttribute("data-side"),"ledge");
  const [left,top,right,floor]=(await room.getAttribute("data-door-wall")).split(",").map(Number);
  const [x,y,width,height]=(await room.locator("[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
  a.deepEqual(Fit.verify({x,y,width,height},{left,top,right,floor}),[]);
  if(touch)a.equal(await room.locator("[data-room-plaster]").count(),0);
  const real=p.getByRole("button",{name:/stool\. Scuffed floor/}),fake=p.getByRole("button",{name:/stool\. Unmarked floor/});
  await shot("held-stool-compare");
  await use(fake);await hit("hs-clip");await hit("hs-step");
  a.match(await p.locator("#room-feedback").textContent(),/look away/);
  await hit("hs-turn");a.equal(await room.getAttribute("data-side"),"wall");
  await hit("hs-turn");a.equal(await room.locator('[data-step-position="ledge"]').count(),0);
  await use(real);await hit("hs-back");await at("refugeloft");
  await hit("hs-enter");await at("stoolbay");
  a.equal(await room.locator('[data-step-position="ledge"]').count(),0);
  await p.evaluate(()=>Rooms.goto("stoollanding"));await at("stoolbay");
  await use(real);
  if(mode==="keyboard")a.equal(await p.evaluate(()=>document.activeElement?.dataset.hs),"hs-clip");
  await hit("hs-clip");await hit("hs-turn");
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-continue"));await at("stoolbay");
  a.equal(await room.getAttribute("data-side"),"wall");await hit("hs-turn");
  a.equal(await room.locator('[data-step-position="ledge"]').count(),1);
  await shot("held-stool-tethered");
  await hit("hs-step");await at("stoollanding");
  a.equal(await room.locator('[data-nell="below"]').count(),1);
  await hit("hs-back");await at("stoolbay");await hit("hs-step");await at("stoollanding");
  await hit("hs-help");
  const dialogue=p.getByRole("dialog",{name:"THE RED SOCK"});
  await dialogue.waitFor();
  a.equal(await room.locator('[data-nell="on-ledge"]').count(),1);
  a.deepEqual(await p.evaluate(()=>State.flag("playerBookPassages")||[]),[]);
  await use(p.getByRole("button",{name:"Add passage to notebook"}));
  a.equal(await p.evaluate(()=>State.flag("playerFieldNotes")),"Mine alone.");
  await p.keyboard.press("Escape");await dialogue.waitFor({state:"hidden"});
  await shot("held-stool-nell");
  await hit("hs-back");await at("stoolbay");await hit("hs-back");await at("refugeloft");
  a.equal(await hs("refuge-walk").count(),1);
  a.deepEqual(err,[]);
  console.log("PASS",mode,seed,"cue, wrong copy and retreat, continue, crossing, help and opt-in note");
 }finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,seed] of [["desktop",20],["touch",21],["keyboard",24],["standard",25]])await run(b,mode,seed);console.log("FOCUSED_PASS");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
