"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_SOFT_PROOF;
async function run(b,touch,seed){
 const p=await b.newPage({viewport:touch?{width:700,height:360}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const err=[];p.on("pageerror",e=>err.push(e.message));p.on("response",r=>{if(r.status()>=400)err.push(r.status()+" "+r.url())});
 const use=el=>touch?el.tap():el.press("Enter");
 const hs=id=>p.locator(`#scene-holder > svg #hotspots [data-hs="${id}"]`);
 const hit=id=>use(hs(id));
 const at=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const say=()=>p.locator("#room-feedback").textContent();
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await at("porch");
  await p.evaluate(seed=>{
   Settings.set("quality","high");Settings.set("master",0);Settings.set("reducedMotion",true);
   State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlags({entered:true,operatorTrailRequired:true,playerFieldNotes:"Do not add to this."});
   State.setRoom("servicepassage");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },seed);
  a.equal(await hs("sf-enter").count(),0);
  await p.evaluate(()=>{State.setFlags({"operator-carrier":true,"operator-bathroom":true,"operator-linenroom":true,"operator-servicepassage":true});Rooms.render();});
  await hit("sf-enter");await at("softlanding");
  const worn=p.getByRole("button",{name:/^Worn notch/}),fresh=p.getByRole("button",{name:/^Painted face/});
  await hit("sf-step");a.match(await say(),/nothing under/);
  await use(fresh);await hit("sf-step");a.match(await say(),/too high/);
  await hit("sf-turn");await hit("sf-step");a.match(await say(),/doesn’t reach/);
  await use(worn);await hit("sf-step");a.match(await say(),/slips/);
  await hit("sf-back");await at("servicepassage");await hit("linen");await at("linenroom");
  await hit("service");await at("servicepassage");await hit("sf-enter");await at("softlanding");
  await hit("sf-take");
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("softlanding");
  await hit("sf-runner");
  a.equal(await p.locator('[data-soft-runner="laid"]').count(),1);
  if(out&&!touch){await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/soft-landing.png"});}
  await hit("sf-step");await at("softstore");await hit("sf-file");
  const note=p.getByRole("dialog",{name:"THE UNCOUNTED PARCELS"});
  await note.waitFor();
  a.deepEqual(await p.evaluate(()=>State.flag("playerBookPassages")||[]),[]);
  await use(p.getByRole("button",{name:"Add passage to notebook"}));
  a.equal(await p.evaluate(()=>State.flag("playerFieldNotes")),"Do not add to this.");
  await p.keyboard.press("Escape");await note.waitFor({state:"hidden"});
  await hit("sf-back");await at("softlanding");await hit("sf-back");await at("servicepassage");
  a.equal(await hs("dining").count(),1);a.deepEqual(err,[]);
  console.log("PASS",touch?"touch":"keyboard",seed,"three recoverable misses, ordinary stairs still open, Continue and a physical crossing");
 }finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,false,42);await run(b,true,43);console.log("FOCUSED_PASS");}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
