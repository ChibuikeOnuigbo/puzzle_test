"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_STORAGE_CAPTURE;
async function run(b,mobile){
 const p=await b.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:360,height:720}:{width:1280,height:720}});
 const errors=[],hits=[];p.on("pageerror",e=>errors.push(e.message));
 p.on("response",r=>{if(r.url().includes("/storage/"))hits.push([r.url(),r.status()]);});
 const use=x=>mobile?x.tap():x.click();
 try{
  await p.goto(url);await use(p.locator("#btn-new"));
  await p.evaluate(()=>{State.setRoom("kitchen");Settings.set("fog",false);Rooms.render();Dialogue.clear();});
  a.equal(await p.locator('[data-steel-lockbox="closed"]').count(),1);
  a.equal(await p.locator('[data-steel-lockbox] > image').count(),1);
  a.equal(await p.locator('[data-storage-lid]').count(),0);
  a.equal(await p.locator('#v_skey').count(),0);
  if(!mobile&&out)await p.screenshot({path:out+"/steel-closed.png",animations:"disabled"});
  await p.evaluate(()=>{State.setFlag("lockboxOpen");Rooms.render();});
  a.equal(await p.locator('[data-steel-lockbox="open"]').count(),1);
  a.equal(await p.locator('[data-storage-lid]').count(),1);
  a.equal(await p.locator('#v_skey').count(),1);
  if(!mobile&&out)await p.screenshot({path:out+"/steel-open.png",animations:"disabled"});
  await use(p.locator('#hotspots [data-hs="lockbox"]'));
  a.equal(await p.evaluate(()=>State.hasItem("studyKey")),true);
  a.equal(await p.locator('#v_skey').count(),0);
  await p.evaluate(()=>{Settings.set("quality","low");State.setRoom("attic");Rooms.render();Dialogue.clear();});
  a.equal(await p.locator('#v_boxes [data-storage-crate]').count(),3);
  a.equal(await p.locator('#v_boxes image').count(),0);
  await p.evaluate(()=>{Settings.set("quality","high");State.addItem("torch");State.setFlag("torchOn");Rooms.render();});
  a.equal(await p.locator('#v_boxes image').count(),3);
  if(!mobile&&out)await p.screenshot({path:out+"/attic-wood-crates.png",animations:"disabled"});
  a.ok(hits.some(([s,status])=>s.includes("cast-steel-high")&&status<400));a.deepEqual(errors,[]);
  console.log("PASS "+(mobile?"phone":"desktop")+": cast-steel lockbox, mounted lid, actual key pickup and tiered stacked crates");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false);await run(b,true);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
