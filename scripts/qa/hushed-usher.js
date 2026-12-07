"use strict";
const a=require("node:assert/strict"),path=require("node:path"),{chromium}=require("playwright-core"),
  {firstPerson}=require("./first-person-driver");
(async()=>{
 const modes=new Set(process.argv.slice(2)),native=modes.has("--native"),touch=modes.has("--touch"),keys=modes.has("--keyboard"),odd=modes.has("--odd"),complete3d=modes.has("--complete3d"),liquid=modes.has("--liquid");
 const quality=touch?"low":keys?"medium":"high";
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:native?["--use-angle=swiftshader","--enable-unsafe-swiftshader"]:[]});
 try{
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:liquid?"no-preference":"reduce"});
  const errors=[];page.on("pageerror",e=>{errors.push(String(e));console.error(e.stack);});page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const read=()=>page.evaluate(()=>window.__hushedUsher);
  const wait=(f,k,t=12000)=>page.waitForFunction(f,k,{timeout:t,polling:25});
  const ready=r=>wait(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const hit=async id=>{
   const k=page.locator('#scene-holder>svg>#hotspots [data-hs="'+id+'"]');
   await k.waitFor({state:"visible"});
   if(keys){await k.focus();await page.keyboard.press("Enter");}
   else if(touch)await k.tap();else await k.click();
  };
  const shot=async title=>{if(process.env.HOUSE17_USHER_OUT)await page.screenshot({path:path.join(process.env.HOUSE17_USHER_OUT,title+".png"),animations:"disabled"});};
  const at=id=>wait(k=>{const e=document.querySelector("[data-hushed-usher]");return e?.dataset.usherAt===k&&e.dataset.usherBusy==="false";},id);
  const go=async id=>{await hit("hu-go-"+id);await at(id);};
  async function enter(seed){
   await page.evaluate(({seed,quality,liquid})=>{
    State.get().counts.code=seed;State.setFlag("entered");State.setFlag(MaskWalk.key,{collected:true});
    State.setFlag("prompter-pit",{kept:true});State.setFlag(ApronPlay.key,{read:true});
    Settings.set("quality",quality);Settings.set("reducedMotion",!liquid);Settings.set("fog",false);Settings.set("master",0);
    State.setRoom("quietmask");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,quality,liquid});
   await hit("qm-usher");await ready("hushedusher");await at("lobby");
  }
  await page.goto(process.env.HOUSE17_QA_URL+"/?qa");
  await page.locator("#loader").waitFor({state:"hidden"});
  await page.locator("#btn-full-survey").click();await ready("porch");
  await page.evaluate(()=>{window.__QA__=true;});
  await enter(odd?43:42);
  a.equal((await read()).found,false);
  if(liquid){
   await wait(()=>window.__hushedUsher?.drops.air.some(d=>d.y>.75)===true);
   const one=(await read()).drops.air.find(d=>d.y>.75);
   await wait(d=>window.__hushedUsher?.drops.air.some(v=>v.serial===d.serial&&v.y<d.y-.07&&v.room===d.room),one);
   await wait(d=>window.__hushedUsher?.drops.ground.some(v=>v.serial===d&&v.y===.018),one.serial);
   if(!native)await shot("detached-drop-floor");
   console.log("LIQUID PASS real ticking room: same detached drop fell and reached the floor");
  }
  if(native){
   await hit("hu-world");
   const panel=page.locator(".bell-walk-popup");
   await panel.locator("canvas").waitFor({state:"visible"});
   await page.evaluate(()=>Object.defineProperty(window,"__usherPosition",{configurable:true,get:()=>window.__hushedUsher?.pose}));
   await wait(()=>window.__usherPosition!==null);
   const f=firstPerson(page,panel,"__usherPosition",{eye:1.53,touch,directTap:touch,variableEye:true});
   // Open a plateau without the bell or bill and verify its actual door.
   await f.interact({x:.33,y:.94,z:-1.046,label:"Return to the mask room"});
   await ready("quietmask");
   await hit("qm-usher");await ready("hushedusher");await at("lobby");
   await hit("hu-world");
   await f.canvas.waitFor({state:"visible"});
   await f.advance("x",3.77);
   const point=await page.evaluate(()=>UsherSpace.bellPoint("east"));
   await f.interact({...point,label:"Pull the east bell"});
   await wait(()=>window.__hushedUsher?.ring?.kind==="bell");
   await wait(liquid=>{
    const m=document.querySelector(".bell-walk-popup canvas")?.dataset;
    return liquid?+m?.dynamicUploaded>12&&+m.dynamicUploaded<=24:m?.dynamicUploaded==="12";
   },liquid);
   await shot("live-bell-native");
   a.ok((await read()).pose.x>3.68);
   if(complete3d){
    await f.advance("x",.08);
    await f.advance("z",2.99);
    await f.advance("x",1.53);
    await f.interact({x:1.71,y:1.085,z:3.658,label:"Take the paper from the records drawer"});
    await wait(()=>window.__hushedUsher?.found);
    await shot("hushed-usher-native-bill");
    await f.advance("x",.06);
    await f.advance("z",.28);
    await f.interact({x:.33,y:.94,z:-1.046,label:"Return to the mask room"});
    await ready("quietmask");
   }else{
    await panel.getByRole("button",{name:"Room view",exact:true}).click();
    await at("east");
    await hit("hu-hide");await wait(()=>window.__hushedUsher?.hidden==="east");
    await hit("hu-unhide");await wait(()=>window.__hushedUsher?.hidden===null);
    await go("dock");await hit("hu-dock-out");await ready("scenerydock");
   }
  }else{
   await shot("hushed-usher-lobby");
   // None of the normal transitions ask for the optional staff bill.
   await hit("hu-lobby-out");await ready("quietmask");await hit("qm-usher");await ready("hushedusher");
   await at("lobby");
   const live=odd?"alcove":"east";
   await go(live);
   await hit("hu-"+live);await wait(id=>window.__hushedUsher?.ring?.kind==="bell"&&window.__hushedUsher.ring.room===id,live);
   await page.locator("#hu-art [data-usher-pulse='live']").waitFor({state:"attached"});
   await shot("hushed-usher-live");
   await go("lobby");
   if(odd){await go("east");await go("riser");}else await go("curtain");
   await go("records");await hit("hu-bill");await wait(()=>window.__hushedUsher?.found);
   a.equal(await page.evaluate(()=>State.flag(UsherPlay.key)?.found),true);
   await shot("hushed-usher-bill");
   await go("riser");await go("east");await go("dock");await hit("hu-dock-out");await ready("scenerydock");
  }
  a.deepEqual(errors,[]);
  console.log("PASS Hushed Usher",quality,native?complete3d?"full native solved route":"native passage and mixed exit":"fixed solved route and both exits",odd?"alcove":"east");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
