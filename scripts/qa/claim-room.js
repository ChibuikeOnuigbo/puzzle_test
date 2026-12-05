"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const capture=process.env.HOUSE17_CLAIM_CAPTURE;
const words=["coat","satchel","umbrella"];
async function run(b,touch,seed){
 const page=await b.newPage({isMobile:touch,hasTouch:touch,reducedMotion:"reduce",viewport:touch?{width:360,height:755}:{width:1280,height:830}});
 const faults=[];page.on("pageerror",e=>faults.push(e.message));page.on("console",m=>{if(m.type()==="error")faults.push(m.text())});
 const action=l=>touch?l.tap():l.press("Enter");
 const hit=id=>action(page.locator(`#scene-holder [data-hs="${id}"]`));
 const control=(id,v="")=>action(page.locator(`[data-claim-action="${id}"][data-claim-value="${v}"]`));
 const wait=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await wait(to);};
 const close=()=>action(page.getByRole("button",{name:"Close",exact:true}).last());
 const read=()=>page.locator('[role="dialog"] .work-illustration svg').getAttribute("aria-label");
 const save=()=>page.evaluate(()=>State.flag("claim-office"));
 const shot=async name=>{
  if(!capture||touch)return;
  await page.waitForFunction(()=>+getComputedStyle(document.querySelector("#fader")).opacity<.01);
  await page.screenshot({path:capture+"/"+name+".png",animations:"disabled"});
 };
 async function set(slots){
  for(let i=0;i<4;i++)await control("hook",i);
  for(const [i,v] of slots.entries())if(v){await control("pick",v);await control("hook",i);}
 }
 try{
  await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
  await page.locator("#loader").waitFor({state:"detached"});
  await action(page.locator("#btn-full-survey"));
  await page.evaluate(seed=>{
   for(const [k,v] of Object.entries({quality:"high",master:0,fog:false,tiredness:false,reducedMotion:true}))Settings.set(k,v);
   State.setFlag("entered");State.setFlag("transom-watch",{...TransomWatch.fresh(),opened:true,proof:true});
   const source=TetherCourt(HouseDirector).fresh();
   State.setFlag("tether-court",{...source,next:2,tethers:true});
   State.get().counts.code=String(seed);
   State.setRoom("tetherdispatch");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },seed);
  a.equal(await page.locator('[data-hs="claim-enter"]').count(),0);
  await page.evaluate(()=>{
   const s=State.flag("tether-court");State.setFlag("tether-court",{...s,items:{...s.items,witness:"inventory"}});Rooms.render();
  });
  a.equal(await page.locator('#scene-holder [data-receiving-room="claimroom"] [data-doorway-projection]').count(),1);
  await hit("claim-plate");
  const blank=+(/hook (\d)/.exec(await read())[1])-1;await close();
  await go("tether-to-upper","tetherupper");await go("tether-to-fitting","tetherfit");
  await hit("claim-glass");
  const rear=/left: (\w+); right: (\w+)/.exec(await read()).slice(1);await close();
  await hit("claim-mount");
  await go("tether-to-upper","tetherupper");await go("tether-to-dispatch","tetherdispatch");
  await go("claim-enter","claimroom");
  a.equal(await page.locator('#scene-holder [data-receiving-room="tetherdispatch"] [data-doorway-projection]').count(),1);
  await shot("01-claim-room");
  await hit("claim-direct");
  const front=/left: (\w+); right: (\w+)/.exec(await read()).slice(1);await close();
  a.equal(rear[1],front[1]);
  const c={};c[front[0]]=0;c[front[1]]=1;c[rear[0]]=2;
  const actual=words.slice().sort((x,y)=>c[x]-c[y]);actual.splice(blank,0,null);
  await hit("claim-filter");await hit("claim-rack");await control("expose");a.equal((await save()).faults,0);
  await control("fit","mount");await control("fit","filter");
  await set([...actual].reverse());
  for(let i=0;i<3;i++)await control("expose");
  a.equal((await save()).jammed,true);
  // A jam doesn't close either ordinary route or prevent a save/reload.
  await close();await go("claim-exit","tetherdispatch");
  a.equal(await page.locator('[data-hs="lw-enter"]').count(),1);
  await go("claim-enter","claimroom");
  await page.reload();await page.locator("#loader").waitFor({state:"detached"});
  await action(page.locator("#btn-continue"));await wait("claimroom");
  await hit("claim-rack");await control("release");a.equal((await save()).faults,0);
  await set(actual);await shot("02-claim-rack");await control("expose");
  a.equal((await save()).filed,true);
  a.match(await page.evaluate(()=>ClaimRoom.journal()),/scrubbed away her name/);
  await close();await go("claim-exit","tetherdispatch");
  a.equal(await page.evaluate(()=>TetherRoom.done()),true);
  a.deepEqual(faults,[]);
  console.log("PASS "+(touch?"touch":"keyboard")+": projected doors, real three-room observations, two tools, jam/leave/reload/recover and original ward entrance");
 }finally{await page.close();}
}
(async()=>{if(capture)mkdirSync(capture,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false,4372);await run(b,true,5243);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
