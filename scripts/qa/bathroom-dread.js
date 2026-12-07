"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const capture=process.env.HOUSE17_BATH_DREAD_CAPTURE;
async function testRoom(b,touch){
 const p=await b.newPage({isMobile:touch,hasTouch:touch,reducedMotion:"reduce",viewport:touch?{width:360,height:720}:{width:1280,height:720}});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const press=x=>touch?x.tap():x.click();
 try {
  await p.goto(url);await press(p.locator("#btn-new"));
  await p.evaluate(()=>{State.setRoom("bathroom");Settings.set("fog",false);Rooms.render();Dialogue.clear();});
  const wear=p.locator('#scene-holder [data-bathroom-wear]'),scene=p.locator("#scene-holder");
  const door=scene.locator("#v_bback"),cabinet=scene.locator("#v_bcab");
  for(const tier of ["high","medium","low"]){
   await p.evaluate(t=>{Settings.set("quality",t);Rooms.render();Dialogue.clear();},tier);
   const plaster=scene.locator('[data-wet-material="bath-plaster"]');
   assert.equal(await plaster.count(),tier==="low"?0:1);
   if(tier!=="low"){
     assert.equal(await plaster.locator("image").getAttribute("href"),"art/wet-room-patina/plaster-"+tier+".webp");
     assert.equal(await plaster.getAttribute("pointer-events"),"none");
   }
   assert.equal(await wear.count(),1);
   assert.equal(await wear.getAttribute("data-bathroom-wear"),tier);
   assert.equal(await wear.getAttribute("pointer-events"),"none");
   assert.equal(await wear.locator("[data-bath-blood-trace]").count(),2);
   assert.equal(await wear.locator("[data-bath-discarded-linen]").count(),1);
   assert.equal(await wear.locator("animate,filter,image,[tabindex]").count(),0);
   const small=await wear.locator("ellipse").count();
   if(tier==="high")assert.ok(small>100);
   if(tier==="medium")assert.ok(small>25&&small<75);
   if(tier==="low")assert.ok(small<10);
   assert.equal(await wear.evaluate(e=>!!(e.compareDocumentPosition(document.querySelector('#scene-holder #v_btoilet'))&4)),true,"room wear stays behind the real fixture");
   assert.equal(await cabinet.count(),1);assert.equal(await door.count(),1);
   if(capture&&!touch&&tier==="high")await p.screenshot({path:capture+"/House17-bathroom-neglect.png",animations:"disabled"});
  }
  await press(scene.locator('[data-hs="btoilet"]'));
  assert.equal(await scene.locator("#v_btoilet").getAttribute("data-prop-state"),"open");
  await press(scene.locator('[data-hs="bflush"]'));
  assert.equal(await scene.locator("#v_btoilet").getAttribute("data-flush-state"),"flushing");
  await press(scene.locator('[data-hs="bcab"]'));
  assert.equal(await cabinet.getAttribute("data-prop-state"),"closed");
  await press(scene.locator('[data-hs="bback"]'));
  await p.waitForFunction(()=>State.get().room==="gallery"&&!Rooms.transitioning());
  assert.equal(await p.locator("[data-bathroom-wear]").count(),0);
  assert.deepEqual(errors,[]);
  console.log("PASS "+(touch?"touch":"mouse")+": bathroom-only wear, three graphics tiers, cabinet, seat, flush and actual exit");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try {await testRoom(b,false);await testRoom(b,true);}finally{await b.close();}})().catch(err=>{console.error(err);process.exitCode=1;});
