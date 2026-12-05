"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const {visitTether}=require("../walk/tether-court");
async function test(b,width,code,mode="full"){
 const touch=width<600,ctx=await b.newContext({viewport:{width,height:790},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const p=await ctx.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(12000);
 const select=el=>touch?el.tap():el.press("Enter");
 const h=x=>p.locator('#scene-holder .hotspot[data-hs="tether-'+x+'"]');
 const hit=x=>select(h(x));
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(x,r)=>{await hit("to-"+x);await wait(r);};
 const saved=()=>p.evaluate(()=>State.flag("tether-court"));
 try{
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await select(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
  await p.evaluate(({code,mode})=>{
   for(const [k,v] of Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}))Settings.set(k,v);
   State.setFlag("entered");State.setFlag("transom-watch",{...TransomWatch.fresh(),opened:true,proof:true});
   State.get().counts.code=String(code);
   if(mode==="legacy")delete State.get().flags.tetherCourtRequired;
   State.setRoom("transomsill");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{code,mode});
  if(mode==="standard"){a.equal(await h("enter").count(),0);return;}
  a.equal(await p.evaluate(()=>TetherRoom.pending()),mode==="full");
  if(mode==="legacy"){await hit("enter");await wait("tethercross");await go("home","transomsill");return;}
  await hit("enter");await wait("tethercross");
  await go("upper","tetherupper");await hit("teeth");await hit("swivel");
  const base=Number(await p.locator("[data-tether-comb]").getAttribute("data-tether-comb"));
  const teeth=Number(await p.locator("[data-tether-teeth]").getAttribute("data-tether-teeth"));
  await go("cross","tethercross");await go("lower","tetherlower");await hit("reverse");
  const mirrored=Number(await p.locator("[data-tether-turn]").getAttribute("data-tether-turn"));
  const first=(base+(mirrored?-teeth:teeth)+3)%3,wrong=(first+1)%3;
  await go("fitting","tetherfit");await hit("jaw");await hit("join");await go("upper","tetherupper");
  for(let i=0;i<3;i++){
   await hit("shift-"+wrong);if(i<2)await hit("restore");
  }
  a.equal((await saved()).fault,3);a.equal((await saved()).held,true);
  const absent=p.locator('[data-tether-door="'+wrong+'"]');
  a.equal(await absent.getAttribute("data-tether-absent"),"true");
  a.equal(await absent.locator("[data-tether-slack]").getAttribute("data-tether-slack"),"true");
  a.equal(await h("to-"+["retort","stacks","trolley"][wrong]).count(),0);
  await p.reload();await select(p.locator("#btn-continue"));await wait("tetherupper");
  a.equal((await saved()).held,true);a.equal((await saved()).tethers,true);
  await hit("shift-"+first);a.equal((await saved()).next,0);
  await hit("cover");a.equal((await saved()).held,false);await hit("restore");
  a.equal(await p.locator('[data-tether-door="'+wrong+'"]').getAttribute("data-tether-absent"),"false");
  if(!touch){
   const bay=["retort","stacks","trolley"][wrong];
   await p.evaluate(({bay,index})=>{
     const s={...State.flag("tether-court")};s.actor={room:bay,index:[0,2,4][index],clock:7.5,phase:0,intent:"follow-cart",position:{x:3.4,z:[1.4,.05,-1.3][index]}};
     State.setFlag("tether-court",s);Rooms.render();
   },{bay,index:wrong});
   await hit("shift-"+wrong);
   const kept=(await saved()).actor;a.equal(kept.room,bay);
   await p.waitForTimeout(480);await hit("restore");
   a.deepEqual((await saved()).actor,kept,"an actual missing bay keeps the moving watcher exactly");
   await hit("cover");
   await go("cross","tethercross");await go("lower","tetherlower");
   await p.evaluate(()=>{
      const s={...State.flag("tether-court")};s.actor={room:"lower",index:1,clock:1,phase:0,intent:"follow-cart",position:{x:1.7,z:.12}};
      State.setFlag("tether-court",s);Rooms.render();
   });
   await hit("shift-"+first);await wait("tethercross");
   a.equal((await saved()).tethers,true);a.equal((await saved()).fault,1);
   await go("upper","tetherupper");await hit("cover");await hit("restore");
  }
  await go("cross","tethercross");await go("home","transomsill");
  await visitTether(p,(_p,id)=>select(p.locator('#scene-holder .hotspot[data-hs="'+id+'"]')),async()=>{
   if(process.env.HOUSE17_TETHER_SHOTS){
    await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
    await p.screenshot({path:process.env.HOUSE17_TETHER_SHOTS+"/tether-bays-"+width+".png"});
   }
  },{claim:false});
  await hit("enter");await wait("tethercross");await go("upper","tetherupper");
  const bay=["retort","stacks","trolley"][first];
  await go(bay,"tether"+bay);await hit("note");
  a.equal((await saved()).note,true);
  await go("upper","tetherupper");await go("cross","tethercross");await go("stairs","tetherstairs");await go("home","transomsill");
  console.log("PASS tether",width,code,"two visits, raised bay, two absent tells, strike reload, protected return and optional strip");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,tether:State.flag("tether-court"),ids:[...document.querySelectorAll("#scene-holder [data-hs]")].map(x=>x.dataset.hs)})),errors);throw e;}
 finally{await ctx.close();a.deepEqual(errors,[]);}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [w,n] of [[1280,6203],[360,6202],[320,6217]])await test(b,w,n);
 for(const mode of ["standard","legacy"])await test(b,1280,6202,mode);
 console.log("PASS Standard and older Full Survey");}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
