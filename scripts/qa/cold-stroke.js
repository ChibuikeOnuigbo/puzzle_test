"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_COLD_STROKE_PROOF;
async function run(b,mode,seed,quality){
 const touch=mode==="touch";
 const p=await b.newPage({viewport:touch?{width:700,height:360}:{width:1280,height:720},hasTouch:touch,isMobile:touch,
  reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});
 const use=el=>touch?el.tap():mode==="keyboard"?el.press("Enter"):el.click();
 const root=p.locator("#scene-holder > svg");
 const hs=id=>root.locator(`#hotspots [data-hs="${id}"]`);
 const hit=id=>use(hs(id));
 const at=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const move=async(id,r)=>{await hit(id);await at(r);};
 const prompt=()=>p.locator("#room-feedback").textContent();
 const vane=active=>root.locator(`#hotspots [data-hs^="cs-hose"][aria-label$="paper vane ${active?"lifts":"stays flat"}"]`);
 const note=p.getByRole("dialog",{name:"MARA’S WORKS NOTE"});
 async function snap(name){
  if(out&&mode==="mouse"){
   await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/"+name+".png"});
  }
 }
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await at("porch");
  await p.evaluate(({seed,quality,mode})=>{
   Settings.set("quality",quality);Settings.set("master",0);Settings.set("reducedMotion",mode!=="mouse");
   State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlags({entered:true,"office-gallery":{filed:true},"stone-hoist":{...StoneHoist.fresh(),parts:3,assembled:true,datumSeen:true,lipSeen:true,moved:true},playerFieldNotes:"Keep this."});
   State.setRoom("hoistledger");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,quality,mode});
  a.equal(await hs("cs-entry").count(),0);
  await p.evaluate(()=>{State.setFlag("stone-hoist",{...StoneHoist.fresh(),parts:3,assembled:true,datumSeen:true,lipSeen:true,moved:true,filed:true});Rooms.render();});
  await move("cs-entry","engineplates");await snap("engine-drawing");
  await move("cs-forward","enginecold");await hit("cs-cycle");a.match(await prompt(),/jumps out/);
  await move("cs-back","engineplates");await hit("cs-catch");await move("cs-forward","enginecold");
  await hit("cs-valve-0");await use(vane(true));await hit("cs-cycle");a.match(await prompt(),/cylinder fogs/);
  await hit("cs-valve-1");await use(vane(false));await hit("cs-cycle");a.match(await prompt(),/flat vane never moved/);
  const first=await vane(true).getAttribute("data-hs");
  await use(vane(true));await hit("cs-cycle");a.match(await prompt(),/switches sides/);
  a.notEqual(await vane(true).getAttribute("data-hs"),first);
  await snap("separate-vessel");
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("enginecold");
  a.notEqual(await vane(true).getAttribute("data-hs"),first);
  await use(vane(true));await hit("cs-cycle");
  if(mode==="keyboard")a.equal(await p.evaluate(()=>document.activeElement?.dataset.hs),"cs-cross");
  await move("cs-cross","enginebay");await hit("cs-proof");await note.waitFor();
  a.deepEqual(await p.evaluate(()=>State.flag("playerBookPassages")||[]),[]);
  await use(p.getByRole("button",{name:"Add passage to notebook"}));
  a.deepEqual(await p.evaluate(()=>[State.flag("playerFieldNotes"),State.flag("playerBookPassages")?.length]),["Keep this.",1]);
  await p.keyboard.press("Escape");await note.waitFor({state:"hidden"});
  await move("cs-back","enginecold");await move("cs-back","engineplates");await move("cs-back","hoistledger");await move("hoist-back","stonehoist");
  a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,quality,"catch, three safe faults, two strokes, saved stage, opt-in passage and old exit");
 }finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,"mouse",48,"high");await run(b,"keyboard",49,"medium");await run(b,"touch",48,"low");console.log("FOCUSED_PASS");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
