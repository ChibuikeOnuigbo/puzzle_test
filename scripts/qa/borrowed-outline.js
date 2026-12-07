"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const F=require("../../src/engine/DoorwayFit");
const u=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_OUTLINE_OUT;
const readPair=s=>s.split(",").map(Number);
const d=(v,w)=>Math.max(Math.abs(v[0]-w[0]),Math.abs(v[1]-w[1]));
async function trial(b,mode,seed){
 const phone=mode==="touch",key=mode==="keyboard",std=mode==="standard";
 const p=await b.newPage({viewport:phone?{width:800,height:360}:{width:1280,height:720},isMobile:phone,hasTouch:phone,
  reducedMotion:key?"reduce":"no-preference"});
 const errs=[];p.on("pageerror",x=>errs.push(x.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url());});
 const use=s=>phone?s.tap():key?s.press("Enter"):s.click(),hot=id=>p.locator(`#hotspots [data-hs="${id}"]`);
 const scene=()=>p.locator("#scene-holder > [data-outline-room]");
 const here=room=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 async function shot(tag){
  if(!out)return;
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.04);
  if(!phone&&!key)await p.mouse.move(3,2);
  await p.screenshot({path:`${out}/${mode}-${tag}.png`});
 }
 try{
  await p.goto(u);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(std?"#btn-new":"#btn-full-survey"));await here("porch");
  await p.evaluate(({seed,mode})=>{
   Settings.set("master",0);Settings.set("reducedMotion",mode==="keyboard");Settings.set("fog",false);Settings.set("quality",mode==="touch"?"low":mode==="keyboard"?"medium":"high");
   State.setFlag("entered",true);State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
   State.setRoom("unplayednote");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,mode});
  await here("unplayednote");
  if(std){
   a.equal(await hot("ol-in").count(),0);
   a.equal(await p.evaluate(()=>BorrowedOutlineRoom.listed().length),0);
   a.deepEqual(errs,[]);console.log("PASS Standard no new chapter or dependency");return;
  }
  await use(p.locator("#nav-left"));await here("outlineward");
  const wall=readPair(await scene().getAttribute("data-door-wall"));
  for(const n of await scene().locator(":scope > #layer-mid > [data-wall-frame]").all()){
   const [x,y,width,height]=readPair(await n.getAttribute("data-wall-frame"));
   a.deepEqual(F.verify({x,y,width,height},{left:wall[0],top:wall[1],right:wall[2],floor:wall[3]}),[]);
  }
  a.equal(await scene().locator("[data-receiving-room='outlinemount']").count(),1);
  a.equal(await scene().locator("[data-outline-floor-shadow] path").count(),4);
  await shot("two-shadows");
  await use(hot("ol-bay"));await here("outlinemount");
  a.equal(await scene().locator("[data-outline-reading]").count(),1);
  await shot("stencil");
  await use(hot("ol-back"));await here("outlineward");
  const head=readPair(await scene().locator("[data-outline-seam=head]").getAttribute("data-outline-center"));
  const hand=readPair(await scene().locator("[data-outline-seam=wrist]").getAttribute("data-outline-center"));
  const seek=async()=>{
   for(const elm of await scene().locator("[data-outline-projection]").all()){
     const h=readPair(await elm.getAttribute("data-outline-head")),v=readPair(await elm.getAttribute("data-outline-hand"));
     if(d(h,head)<.01&&d(v,hand)<.01)return +(await elm.getAttribute("data-outline-projection"));
   }
   return -1;
  };
  let lamp=-1;
  for(let height=0;height<2&&lamp<0;height++){
   if(height===1)await use(hot("ol-posture"));
   for(let j=0;j<9&&lamp<0;j++){
    await use(hot("ol-step-"+j));lamp=await seek();
   }
  }
  a.ok(lamp===0||lamp===1);
  await use(hot("ol-shutter"));
  a.match(await p.locator("#room-feedback").textContent(),/two shadows/);
  a.equal(await hot("ol-ticket").count(),0);
  await use(hot(lamp===0?"ol-right":"ol-left"));
  a.equal(await scene().locator("[data-outline-projection]").count(),1);
  a.equal(await scene().locator("[data-outline-floor-shadow] path").count(),2);
  await shot("aligned");
  await use(hot("ol-shutter"));
  await hot("ol-ticket").waitFor();await use(hot("ol-ticket"));
  a.match(await p.getByText("I let the lamp make a witness.",{exact:false}).textContent(),/witness/);
  await p.keyboard.press("Escape");
  await here("outlineward");
  a.equal(await p.evaluate(()=>State.flag("borrowed-outline")?.filed),true);
  a.ok(await p.evaluate(()=>{ State.logTime();return State.get().chapterMs["The Borrowed Outline"]>0;}));
  await use(hot("ol-out"));await here("unplayednote");
  a.equal(await hot("un-crank").count(),1,"return keeps the earlier instrument unfinished");
  a.equal(await p.evaluate(()=>{State.save();return State.hasSave();}),true);
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-continue"));await here("unplayednote");
  await use(p.locator("#nav-left"));await here("outlineward");
  a.equal(await hot("ol-ticket").count(),0);a.equal(await p.evaluate(()=>State.flag("borrowed-outline")?.filed),true);
  a.deepEqual(errs,[]);console.log("PASS",mode,seed,"visible alignment, two-lamp rejection, actual note, reciprocal doors and Continue");
 }finally{await p.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
   const requested=process.argv[2];
   for(const [mode,seed] of [["mouse",14],["touch",23],["keyboard",33],["standard",5]])if(!requested||mode===requested)await trial(b,mode,seed);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
