"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",capture=process.env.HOUSE17_CHIME_CAPTURE;
const read=()=>State.flag("service-chime-physical-v1");
async function run(b,width,height,mobile,edition,mode){
 const motion=mode==="stress"?"no-preference":"reduce";
 const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:motion});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 p.setDefaultTimeout(9000);
 const spot=id=>p.locator('#scene-holder .hotspot[data-hs="'+id+'"]');
 const use=loc=>mobile?loc.tap():loc.click();
 const tap=id=>use(spot(id));
 const close=()=>use(p.getByRole("button",{name:"Close",exact:true}).last());
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const clock=()=>p.locator("[data-chime-seconds]").evaluate(n=>Number(n.dataset.remaining));
 const snap=async name=>{if(capture&&mode==="stress")await p.screenshot({path:capture+"/"+name+".png",animations:"disabled"});};
 const openings=async()=>{
   const all=await p.evaluate(()=>[...document.querySelectorAll("#scene-holder [data-door-width]")].map(e=>[e.id,+e.dataset.doorWidth/+e.dataset.doorHeight]));
   assert.ok(all.length);
   for(const [id,ratio] of all)assert.ok(ratio>=.36,id+" "+ratio);
 };
 async function seed(){
   await p.goto(url);
   await use(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
   await p.evaluate(({edition,mode})=>{
     Settings.set("reducedMotion",mode!=="stress");Settings.set("fog",false);Settings.set("tiredness",false);
     State.get().counts.code=String(edition).padStart(4,"0");
     for(const key of ["entered","act2","service-wing-started","service-wing-rubbing","service-wing-mask","service-wing-joined"])State.setFlag(key);
     State.setFlag("service-wing-pardon",0);
     State.setRoom("servicepassage");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{edition,mode});
 }
 try{
  await seed();
  if(mode==="standard"){
    assert.equal(await spot("service-proof").count(),0);assert.equal(await p.evaluate(()=>ChimeRoom.enabled()),false);
    console.log("PASS Standard unchanged");return;
  }
  await openings();
  await tap("service-proof");await wait("chimefoyer");await openings();
  if(mode==="alternate"){
    await tap("chime-panel");await wait("servicepassage");
    await tap("service-proof");await p.getByRole("dialog",{name:"LET’S PLAY"}).waitFor();
    await use(p.getByRole("button",{name:"Ring the service chime",exact:true}));
    await p.locator("[data-service-routes]").waitFor();
    assert.equal(await p.evaluate(()=>ChimeRoom.enabled()),false);
    console.log("PASS alternate panel can be chosen before arming");return;
  }
  assert.equal(await p.locator("[data-chime-seconds]").count(),0);
  assert.equal(await p.locator("[data-chime-cue]").getAttribute("data-chime-cue"),"LET’S PLAY");
  await tap("chime-card");const c=await p.locator("[data-chime-card]").getAttribute("aria-label");
  const words=/Wear at the (left|right) side\. Return tap: (single then pair|pair then single)\./.exec(c);
  assert.ok(words);await close();
  if(mode==="stress"){await spot("chime-ring").focus();await p.keyboard.press("Enter");}else await tap("chime-ring");
  await wait("chimehall");await openings();
  assert.equal(await p.locator("[data-chime-cue]").getAttribute("data-chime-cue"),"ESCAPE :)");
  const first=await clock();assert.ok(first<=85&&first>82);
  await tap("chime-cross-0");await wait("chimehall");
  assert.equal((await p.evaluate(read)).inspect[0],0);
  assert.equal(await p.locator("[data-chime-threshold]").count(),3);
  const plaque=p.locator("[data-chime-world-card]");
  assert.equal(await plaque.getAttribute("data-card-wear"),words[1]);
  assert.equal(await plaque.getAttribute("data-card-knock"),words[2]);
  assert.equal(await p.locator('[data-hs^="chime-sill-"]').count(),0);
  assert.equal(await p.locator('[data-chime-threshold][data-wear="'+words[1]+'"]').count(),2,
    "a visible clue alone still allows two thresholds");
  if(mode==="stress"){
    await tap("chime-card");const t=await clock();await p.waitForTimeout(540);
    assert.equal(await clock(),t,"the optional sight card still pauses the local clock");
    await close();
  }
  async function take(i){
    const sill=p.locator('[data-chime-threshold="'+i+'"]');
    const [wear,shadow]=[await sill.getAttribute("data-wear"),await sill.getAttribute("data-shadow")];
    await tap("chime-tap-"+i);
    const mark=p.locator('[data-chime-reply="'+i+'"]'),knock=await mark.getAttribute("data-knock");
    assert.equal(await p.evaluate(()=>Popups.count()),0,"the real jamb answers without a modal");
    assert.equal(shadow==="cast",wear===words[1]);
    assert.equal((await mark.getAttribute("data-cord"))==="pulled",knock===words[2]);
    return wear===words[1]&&knock===words[2];
  }
  if(mode==="stress"){
    let fake=-1;
    for(let i=0;i<3;i++)if(!await take(i)){fake=i;break;}
    assert.ok(fake>=0);await tap("chime-cross-"+fake);await wait("chimetether");await snap("02-fixed-tether");
    assert.equal((await p.evaluate(read)).failed,"copy");
    await tap("chime-retreat");await wait("chimefoyer");await tap("chime-ring");await wait("chimehall");
    // Resume a genuine short clock to exercise wait-free timeout in a test profile.
    await p.evaluate(()=>{
      const state=State.flag("service-chime-physical-v1");
      State.setFlag("service-chime-physical-v1",{...state,timer:{...state.timer,remaining:.65}});
    });
    await p.reload();await use(p.locator("#btn-continue"));await wait("chimetether");
    assert.equal((await p.evaluate(read)).failed,"time");
    assert.equal(await p.evaluate(()=>State.flag("service-wing-joined")),true);
    await tap("chime-retreat");await wait("chimefoyer");await tap("chime-ring");await wait("chimehall");
  }
  let correct=-1;
  for(let i=0;i<3;i++)if(await take(i))correct=i;
  assert.ok(correct>=0);await snap("01-thresholds");
  await tap("chime-cross-"+correct);await wait("chimelanding");await openings();
  assert.equal(await spot("chime-hide").count(),0);assert.equal(await spot("chime-walk").count(),0);
  if(mode==="stress"){
    await p.reload();await use(p.locator("#btn-continue"));await wait("chimelanding");
    assert.equal(await spot("chime-latch").count(),1);
  }
  await tap("chime-latch");assert.equal(await spot("chime-walk").count(),1);
  assert.equal(await p.locator("[data-door-pose=closed][id*=chime-linen-leaf]").count(),1);
  if(mode==="stress")assert.ok(await p.locator("[id*=chime-linen-leaf] [data-door-leaf] animateTransform").count()>=1);
  if(mode==="stress"&&capture)await p.waitForTimeout(460);
  await snap("03-latched-door");
  await tap("chime-walk");await wait("chimepress");assert.equal(await p.locator("[data-chime-press-view=rear]").count(),1);await snap("04-cover");
  await tap("chime-hide");await wait("linenroom");
  assert.equal(await p.evaluate(()=>State.flag("service-wing-chime-cleared")&&State.flag("service-wing-crossed")),true);
  assert.equal(await p.evaluate(()=>State.flag("service-wing-pardon")),0);
  await tap("service-receipt");await p.getByRole("dialog",{name:"MARA’S SERVICE RECEIPT"}).waitFor();
  assert.equal(await p.evaluate(()=>State.flag("service-wing-filed")),true);
  assert.deepEqual(errors,[]);
  console.log("PASS "+width+"×"+height+" actual fitted doorway, latch and physical cover at zero Pardon"+(mode==="stress"?", two failures, reloads and paused sight card":" with touch"));
 }catch(e){
  console.error(await p.evaluate(()=>({room:State.get().room,physical:State.flag("service-chime-physical-v1"),popups:Popups.count()})),errors);throw e;
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 await Promise.all([run(b,1280,720,false,3,"stress"),run(b,320,568,true,12,"touch"),run(b,568,320,true,13,"touch"),run(b,1280,760,false,8,"standard"),run(b,840,680,false,4,"alternate")]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
