"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{
 for(const mobile of [false,true]){
  const p=await b.newPage({viewport:mobile?{width:360,height:720}:{width:1280,height:720},isMobile:mobile,hasTouch:mobile});
  const input=x=>mobile?x.tap():x.click(),errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await input(p.locator("#btn-new"));
  await p.evaluate(()=>{State.setRoom("attic");Settings.set("quality","high");State.addItem("torch");State.setFlag("torchOn");Rooms.render();Dialogue.clear();});
  a.equal(await p.locator('#v_trunk [data-travel-trunk-lid="closed"]').count(),1);
  a.equal(await p.locator('#v_trunk [data-chest-texture="high"]').count(),1);
  await input(p.locator("#hotspots [data-hs=trunk]"));
  a.equal(await p.evaluate(()=>State.flag("atticTruth")),true);
  a.equal(await p.locator('#v_trunk [data-travel-trunk-lid="open"]').count(),1);
  a.equal(await p.locator('#v_trunk [data-trunk-hinge]').count(),2);
  a.equal(await p.locator('#v_trunk [data-trunk-paper-mark]').count(),1);
  await p.evaluate(()=>{Settings.set("quality","low");State.setRoom("westbedroom");Rooms.render();});
  a.equal(await p.locator('#v_west-linen-chest [data-chest-texture]').count(),0);
  a.equal(await p.locator('#v_west-linen-chest').count(),1);
  a.deepEqual(errors,[]);await p.close();console.log("PASS "+(mobile?"touch":"mouse")+": attached trunk lid, removed photograph, dimensional chest and Low fallback");
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
