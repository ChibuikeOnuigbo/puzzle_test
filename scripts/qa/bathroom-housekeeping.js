"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const capture=process.env.HOUSE17_BATH_CAPTURE;
async function run(browser,mobile){
 const p=await browser.newPage({viewport:mobile?{width:360,height:750}:{width:1280,height:800},
    isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const use=loc=>mobile?loc.tap():loc.press("Enter");
 const hit=id=>use(p.locator('#scene-holder [data-hs="'+id+'"]'));
 const scene=p.locator("#scene-holder");
 const wear=scene.locator("[data-bathroom-wear]");
 const state=()=>wear.getAttribute("data-bath-housekeeping");
 const now=()=>p.evaluate(()=>{State.logTime();return State.get().playMs;});
 const record=()=>p.evaluate(()=>State.flag("bathroom-housekeeping"));
 const settle=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 async function go(id,r){await hit(id);await settle(r);}
 async function shot(name){
  if(!capture||mobile)return;
  await p.waitForFunction(()=>+getComputedStyle(document.querySelector("#fader")).opacity<.01);
  await p.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
  await p.mouse.move(1190,670);
  await p.screenshot({path:capture+"/"+name+".png",animations:"disabled"});
 }
 try{
  await p.clock.install();
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await p.locator("#loader").waitFor({state:"detached"});
  await use(p.locator("#btn-new"));
  await p.evaluate(()=>{
   Settings.set("quality","high");Settings.set("master",0);Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("tiredness",false);
   State.setFlag("entered");State.setFlag("backAccess");State.setRoom("bathroom");Rooms.render();Dialogue.clear();
  });
  assert.equal(await state(),"untouched");
  const size=await p.evaluate(()=>{
   const svg=document.querySelector("#v_btoilet").ownerSVGElement;
   const base=svg.querySelector("[data-toilet-base]"),rim=svg.querySelector("[data-toilet-rim]");
   const point=(el,x,y)=>Object.assign(svg.createSVGPoint(),{x,y})
    .matrixTransform(el.getScreenCTM()).matrixTransform(svg.getScreenCTM().inverse());
   return {floor:point(base,70,131).y,seat:point(rim,72,72).y};
  });
  assert.ok(Math.abs(size.floor-641)<1,"plinth keeps its original floor point");
  assert.ok(size.floor-size.seat>=89,"visible seat is at least 89 stage pixels above the floor");
  const controls=await p.evaluate(()=>{
    const sel=id=>document.querySelector('#scene-holder [data-hs="'+id+'"]').getBoundingClientRect();
    const f=sel("bflush"),s=sel("btoilet"),t=sel("btowel");
    return t.bottom<=f.top&&f.bottom<=s.top;
  });
  assert.equal(controls,true,"towel, handle and seat are three nonoverlapping targets");
  await p.clock.fastForward(35000);
  assert.equal(await state(),"untouched","no cleaning in front of the player");
  await shot("01-bathroom-taller-before");
  await go("bback","gallery");
  await p.clock.fastForward(7000);
  await go("gbath","bathroom");
  assert.equal(await state(),"untouched","a brief look away is not enough");
  await go("bback","gallery");
  await use(p.locator("#btn-menu"));
  await p.getByRole("dialog",{name:"PAUSED"}).waitFor();
  const paused=await now();await p.clock.fastForward(22000);
  assert.ok(await now()-paused<500);assert.equal((await record()).phase,"untouched");
  await use(p.getByRole("button",{name:"Resume",exact:true}));
  await p.locator(".popup-overlay").last().waitFor({state:"hidden"});
  await p.clock.fastForward(19000);
  assert.equal((await record()).phase,"cleaned");
  await p.reload();await p.locator("#loader").waitFor({state:"detached"});await use(p.locator("#btn-continue"));await settle("gallery");
  await p.clock.fastForward(22000);
  assert.equal((await record()).phase,"cleaned","the cleaned form waits to be witnessed");
  await go("gbath","bathroom");
  assert.equal(await state(),"cleaned");assert.equal((await record()).seen,true);
  assert.equal(await wear.locator("[data-bath-blood-trace],[data-bath-discarded-linen]").count(),0);
  assert.equal(await wear.locator("[data-bath-wiped-wall],[data-bath-mop-trace]").count(),2);
  assert.equal(await scene.locator("[data-bath-folded-cloth]").count(),1);
  await hit("btoilet");assert.equal(await scene.locator("#v_btoilet").getAttribute("data-prop-state"),"open");
  await shot("02-bathroom-taller-cleaned");
  await hit("bflush");assert.equal(await scene.locator("#v_btoilet").getAttribute("data-flush-state"),"flushing");
  await hit("bcab");
  const moved=await p.evaluate(()=>State.flag("bathCabinetClosed"));
  await go("bback","gallery");await p.clock.fastForward(19000);
  await go("gbath","bathroom");
  assert.equal(await state(),"returned");
  assert.equal(await wear.locator("[data-bath-blood-trace]").count(),2);
  assert.equal(await scene.locator("[data-bath-folded-cloth]").count(),0);
  assert.equal(await p.evaluate(()=>State.flag("bathCabinetClosed")),moved);
  assert.equal(await scene.locator("#v_btoilet").getAttribute("data-prop-state"),"open");
  assert.deepEqual(errors,[]);
  console.log("PASS "+(mobile?"touch":"keyboard")+": taller anchored seat, distinct controls, away-only wipe, pause, reload, return and unchanged props");
 }finally{await p.close();}
}
(async()=>{if(capture)mkdirSync(capture,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,false);await run(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
