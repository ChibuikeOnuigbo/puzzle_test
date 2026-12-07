"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_RETURN_DOORWAY_CAPTURE;
async function run(b,mobile){
 const p=await b.newPage({viewport:mobile?{width:360,height:720}:{width:1280,height:720},
    isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference"});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const use=loc=>mobile?loc.tap():loc.click();
 const room=async id=>p.evaluate(id=>{State.setRoom(id);Rooms.render();Dialogue.clear();},id);
 const near=sel=>p.locator("#scene-holder "+sel);
 try{
  await p.goto(url);await use(p.locator("#btn-new"));
  await p.evaluate(()=>{Settings.set("quality","high");Settings.set("fog",true);Settings.set("tiredness",false);
      State.setFlag("entered");State.setFlag("basementPower");});
  await room("memory");
  a.equal(await near('#v_returnbasement').count(),0);
  await p.evaluate(()=>{State.setFlag("returnDelivery");Rooms.render();});
  let slot=near('#v_returnbasement [data-receiving-room="basement"]');
  a.equal(await slot.count(),1);
  a.equal(await slot.locator('[id$="-v_mon1"]').count(),1);
  a.equal(await slot.locator('[id$="-v_breaker"]').count(),1);
  a.equal(await slot.locator('[data-doorway-outbound]').count(),0);
  a.equal(await slot.locator("[data-hs]").count(),0);
  a.equal(await slot.evaluate(v=>!!(v.compareDocumentPosition(v.parentNode.querySelector('[data-door-leaf]'))&4)),true);
  if(!mobile&&out)await p.screenshot({path:out+"/01-splice-room-to-basement.png",animations:"disabled"});
  await use(near('#hotspots [data-hs="returnbasement"]'));
  await p.waitForFunction(()=>State.get().room==="basement"&&!Rooms.transitioning());
  await p.evaluate(()=>{State.setFlag("returnDelivery",false);State.setFlag("portraitSorted",true);});
  await room("westbedroom");
  slot=near('#v_roomreturn [data-receiving-room="gallery"]');
  a.equal(await slot.count(),1);a.equal(await slot.locator('[id$="-v_gphoto"]').count(),1);
  a.equal(await slot.locator("[data-hs]").count(),0);
  a.equal(await near('#v_roomreturn > g[clip-path] > [data-door-leaf] [data-door-mounted="label"]').count(),1);
  if(!mobile&&out)await p.screenshot({path:out+"/02-west-bedroom-to-back-landing.png",animations:"disabled"});
  await p.evaluate(()=>{Settings.set("quality","low");Rooms.render();});
  a.equal(await slot.locator("[data-doorway-fog]").count(),0);a.equal(await slot.locator('[id$="-v_gphoto"]').count(),1);
  await use(near('#hotspots [data-hs="roomreturn"]'));
  await p.waitForFunction(()=>State.get().room==="gallery"&&!Rooms.transitioning());
  await room("frontbedroom");a.equal(await near('#v_roomreturn [data-receiving-room]').count(),0);
  a.deepEqual(errs,[]);
  console.log("PASS "+(mobile?"touch":"mouse")+": correct receiving rooms, native travel, foreground leaves and no fake front room opening");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false);await run(b,true);}
finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
