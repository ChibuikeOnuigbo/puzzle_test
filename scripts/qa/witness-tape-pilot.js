"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),T=require("../../src/engine/ReceivingWitnessTape");
const url=process.env.HOUSE17_QA_URL,output=process.env.HOUSE17_TAPE_PILOT;
const touch=process.argv.includes("--touch"),keyboard=process.argv.includes("--keyboard");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const ready=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const use=async l=>{if(keyboard){await l.focus();await p.keyboard.press("Enter");}else if(touch)await l.tap();else await l.click();};
 const h=k=>use(p.locator(`#scene-holder>svg>#hotspots [data-hs="tape-${k}"]`));
 const seed=4140,e=T.edition(seed);
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await ready("porch");
  await p.evaluate(({seed,q})=>{
   State.get().counts.code=String(seed);State.setFlag("entered");
   Settings.set("quality",q);Settings.set("reducedMotion",true);Settings.set("master",0);
   const e=TwoTines.edition(seed),t=TwoTines.fresh();t.seen=3;
   TwoTines.act(e,t,"material",e.material);TwoTines.act(e,t,"slide",e.slot);
   for(let i=0;i<e.phase;i++)TwoTines.act(e,t,"turn",1);
   TwoTines.act(e,t,"strike");TwoTines.act(e,t,"take");State.setFlag(TwoTines.key,t);
   const v=CreasedAddress.edition(seed);
   State.setFlag(CreasedAddress.key,{...CreasedAddress.fresh(),stock:v.stock,reverse:v.reverse,x:v.x,y:v.y,folds:3,pressed:true,filed:true,noticed:true});
   const r=ReceivingTurntable.pattern(seed);
   State.setFlag(ReceivingTurntable.key,{...ReceivingTurntable.fresh(),proof:true,stop:r.trueStop,docked:true,chock:true,spare:r.trueRim,room:ReceivingTurntable.alcove});
   State.setRoom("receivingalcove");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,q:touch?"low":keyboard?"medium":"high"});
  await h("entry");await ready("tapevestibule");
  await h("console");await ready("tapesurvey");
  await h("file");a.match(await p.locator("#room-feedback").textContent(),/hasn’t confirmed/);
  await h("back");await ready("tapevestibule");await h("plate");await h("console");await ready("tapesurvey");
  const read=()=>p.evaluate(()=>({s:ReceivingWitnessTape.restore(ReceivingWitnessTape.edition(State.get().counts.code),State.flag(ReceivingWitnessTape.key)),slots:State.flag("receiving-tape-selected-feeds")||[0,1]}));
  const F=Array.from({length:12},(_,i)=>i);
  const sync=async slot=>{
    let {s,slots}=await read();const i=slots[slot],t=F.find(n=>T.frame(e,i,n).needle);
    for(let k=0,w=(t-s.local[i]+12)%12;k<w;k++)await h("advance-"+slot);
    await h("sync-"+slot);
    a.equal((await read()).s.aligned[i],t);
  };
  for(let i=0;i<3&&(await read()).slots[0]!==e.falseFeed;i++)await h("switch-0");
  a.equal((await read()).slots[0],e.falseFeed);
  await sync(0);await sync(1);
  const {s,slots}=await read(),common=5;
  for(let slot=0;slot<2;slot++){
    const i=slots[slot],local=(common+e.lag[i]+12)%12;
    for(let k=0,w=(local-s.local[i]+12)%12;k<w;k++)await h("advance-"+slot);
    await h("mark-"+slot);
  }
  if(output){if(!touch)await p.mouse.move(1270,28);await p.screenshot({path:output});}
  await h("file");a.equal((await read()).s.filed,true);
  await h("back");await ready("tapevestibule");await h("take");a.equal((await read()).s.recovered,true);
  await h("home");await ready("receivingalcove");
  a.equal(await p.evaluate(()=>Boolean(ReceivingWitnessTapeRoom.receipt())),true);
  await h("entry");await ready("tapevestibule");await h("console");await ready("tapesurvey");
  await p.evaluate(()=>{State.setFlag(ReceivingTurntable.key,null);Rooms.render();Game.refreshHUD();});
  await h("back");await ready("tapevestibule");await h("home");await ready("receivingalcove");
  a.deepEqual(errors,[]);console.log("PASS local illustrated Witness Tape route, same-moment pair, relay and permanent retreat",touch?"360 touch":keyboard?"keyboard":"desktop");
 }catch(e){console.error(errors);throw e;}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
