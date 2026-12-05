"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",capture=process.env.HOUSE17_PORTAL_CAPTURE;
async function run(b,w,h,mobile){
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));await p.goto(url);
 const hit=id=>p.locator('#hotspots [data-hs="'+id+'"]');
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const tap=loc=>mobile?loc.tap():loc.click();
 try{
  await tap(p.locator("#btn-new"));
  await p.evaluate(()=>{
    Settings.set("fog",true);Settings.set("quality","high");Settings.set("tiredness",false);
    State.setFlag("stoveOn",false);State.setFlag("kitchenSashOpen",false);
    State.setFlag("entered");State.setRoom("hallway");Rooms.render();Dialogue.clear();
  });
  const slot=p.locator('[data-receiving-room="kitchen"]');
  a.equal(await slot.count(),1);
  a.equal(await slot.locator('[data-doorway-projection="kitchen"] [id$="-v_kwin"]').count(),1);
  a.equal(await slot.locator('[data-doorway-projection="kitchen"] [id$="-v_stove"]').count(),1);
  a.equal(await slot.locator('[data-doorway-projection="kitchen"] [id$="-v_table"]').count(),1,"the actual tabletop supports the bowl in the view");
  a.ok(Number(await slot.locator("[data-yaw]").getAttribute("data-yaw"))<0);
  a.equal(await slot.locator("#hotspots,.hotspot").count(),0);
  a.ok(await slot.locator("[data-doorway-fog] feTurbulence").count());
  a.equal(await slot.locator("[data-doorway-reveal] path").count(),4);
  a.equal(await slot.locator("[data-doorway-fog] animateTransform").count(),mobile?0:1);
  a.equal(await p.locator("[data-doorway-outbound]").count(),0);
  a.equal(await p.locator('[data-room-plaster="hallway-wall"]').count(),1);
  a.ok(await slot.evaluate(n=>n.nextElementSibling?.tagName.toLowerCase()==="polygon","near frame older same coordinate"));
  if(!mobile&&capture)await p.screenshot({path:capture+"/01-real-kitchen.png",animations:"disabled"});
  await p.evaluate(()=>{State.setFlag("kitchenSashOpen",true);State.setFlag("stoveOn",true);Rooms.render();});
  const emitted=p.locator("[data-doorway-outbound]");
  a.equal(await emitted.count(),1);
  a.equal(await emitted.evaluate(n=>n.previousElementSibling.id),"v_kdoor");
  a.match(await emitted.locator("clipPath path").getAttribute("d"),/499/);
  if(!mobile&&capture)await p.screenshot({path:capture+"/02-outward-draught.png",animations:"disabled"});
  await p.evaluate(()=>{Settings.set("quality","low");Rooms.render();});
  a.equal(await p.locator("[data-doorway-outbound]").count(),0);
  a.equal(await p.locator("[data-doorway-fog]").count(),0);
  a.equal(await p.locator('[data-room-plaster="hallway-wall"]').count(),0);
  a.equal(await slot.locator('[id$="-v_kwin"]').count(),1);
  if(mobile)await tap(hit("gokitchen"));
  else{await hit("gokitchen").focus();await p.keyboard.press("Enter");}
  await wait("kitchen");
  a.equal(await p.locator("#layer-back > #v_kwin").count(),1);
  await p.evaluate(()=>{Settings.set("quality","high");State.setRoom("landing");Rooms.render();Dialogue.clear();});
  a.equal(await p.locator('[data-receiving-room="gallery"] [id$="-v_gwin"]').count(),1);
  a.equal(await p.locator('#v_sdoor [data-receiving-room]').count(),0);
  await tap(p.locator('.nav-arrow:not([hidden])[data-hs="gogallery"],#hotspots [data-hs="gogallery"]').first());await wait("gallery");
  const conservatory=p.locator('[data-receiving-room="conservatory"]');
  a.equal(await conservatory.count(),1);
  a.equal(await conservatory.getAttribute("data-view-kind"),"glass");
  a.match(await conservatory.evaluate(e=>e.parentElement.getAttribute("clip-path")),/gallery-door-glass/);
  a.equal(await p.locator("#v_gcons [data-door-mounted=handle]").count(),1);
  a.equal(await p.locator("#v_gbath [data-receiving-room]").count(),0);
  a.equal(await p.locator("[data-doorway-outbound]").count(),0);
  if(!mobile&&capture)await p.screenshot({path:capture+"/03-glazed-conservatory.png",animations:"disabled"});
  await p.evaluate(()=>{Settings.set("fog",false);Rooms.render();});
  a.equal(await p.locator("[data-doorway-fog]").count(),0);
  a.equal(await conservatory.locator('[data-doorway-projection="conservatory"]').count(),1);
  await tap(hit("gcons"));await wait("conservatory");
  // A fourth, physically open, link from the newly playable chime foyer.
  await p.evaluate(()=>{State.setFlags({fullSurvey:true,act2:true,serviceWingRequired:true,serviceChimeTimerRequired:true,serviceChimePhysicalRequired:true,
     "service-wing-joined":true,"service-wing-rubbing":true,"service-wing-mask":true});State.setRoom("chimefoyer");Rooms.render();});
  const steps=await p.locator('#v_chime-back [data-receiving-room="servicepassage"] [data-service-step]').count();
  await tap(hit("chime-back"));await wait("servicepassage");
  a.ok(steps>4);a.equal(await p.locator("#v_linen [data-service-step]").count(),steps);
  a.deepEqual(errors,[]);
  console.log("PASS "+w+"×"+h+": four calibrated receiving-room views, layered fog/draught, shared room props and live traversal");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
  await Promise.all([run(b,1280,720,false),run(b,320,568,true),run(b,568,320,true)]);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
