"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
async function run(browser,touch){
 const p=await browser.newPage({isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference",
  viewport:touch?{width:360,height:720}:{width:1280,height:720}});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 const click=loc=>touch?loc.tap():loc.press("Enter");
 const hit=id=>click(p.locator('#hotspots [data-hs="'+id+'"]'));
 const flag=k=>p.evaluate(k=>State.flag(k),k);
 const now=()=>p.evaluate(()=>{State.logTime();return State.get().playMs;});
 const at=async t=>p.clock.fastForward(Math.max(1,t-await now()));
 const cue=id=>p.locator('[data-house-prop-warning="'+id+'"]');
 const clear=()=>p.evaluate(()=>Dialogue.clear());
 const room=r=>p.evaluate(r=>{State.setRoom(r);Rooms.render();},r);
 const record=id=>flag("small-house-reaction-"+id);
 try{
  await p.clock.install();
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
  await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-new"));
  await p.evaluate(()=>{Settings.set("fog",false);Settings.set("tiredness",false);Settings.set("master",0);State.setFlag("entered");});
  await room("frontbedroom");await clear();await hit("roomwindow");await clear();
  const s=await record("sash");
  a.ok(s);a.equal(await flag("frontSashOpen"),true);
  await at(s.since+15200);a.equal(await cue("sash").count(),0);
  await at(s.since+18100);a.equal(await cue("sash").count(),1);
  const warning=await record("sash");
  await click(p.locator("#btn-menu"));await p.getByRole("dialog",{name:"PAUSED"}).waitFor();
  const paused=await now();await p.clock.fastForward(38500);
  a.ok(await now()-paused<200);
  a.equal(await flag("frontSashOpen"),true);
  await click(p.getByRole("button",{name:"Resume",exact:true}));
  await p.locator(".popup-overlay").last().waitFor({state:"hidden"});
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-continue"));
  await p.waitForFunction(()=>State.get().room==="frontbedroom"&&!Rooms.transitioning());
  a.deepEqual(await record("sash"),warning);a.equal(await cue("sash").count(),1);
  await at(Math.max(warning.warningAt+18400,s.since+35400));
  a.equal(await flag("frontSashOpen"),false);a.equal(await cue("sash").count(),0);
  await hit("bedside-drawer");await clear();const d=await record("drawer");a.ok(d);
  await at(d.since+12400);a.equal(await cue("drawer").count(),1);
  await at(d.since+33500);a.equal(await flag("bedside-drawer"),true);
  await hit("roomreturn");await p.waitForFunction(()=>State.get().room==="landing"&&!Rooms.transitioning());
  await p.clock.fastForward(1600);
  a.equal(await flag("bedside-drawer"),false);
  await room("frontbedroom");await clear();await hit("bedside-drawer");await hit("bedside-drawer");
  a.equal(await flag("bedside-drawer"),false);a.equal(await record("drawer"),false);
  const log=await p.evaluate(()=>State.get().chronicle.filter(e=>e.kind==="house"&&e.text.includes("front bedroom")).map(e=>e.text));
  a.deepEqual(log,["The front bedroom sash pulled itself shut.","The front bedroom drawer slid home."]);
  a.deepEqual(errors,[]);
  console.log("PASS "+(touch?"touch":"keyboard")+": two warnings, pause/reload, unattended drawer, manual cancellation and original exit");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 await run(b,false);await run(b,true);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
