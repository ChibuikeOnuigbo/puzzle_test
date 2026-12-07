"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),T=require("../../src/engine/ReceivingWitnessTape");
const floorReel=process.argv.includes("--floor-reel");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_WITNESS_SCRUB,record=process.argv.includes("--record");
async function run(b,touch){
 const width=touch?360:1280;
 const p=await b.newPage({viewport:{width,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce",
    ...(record?{recordVideo:{dir:out,size:{width:960,height:600}}}:{})});
 const start=Date.now(),marks={},errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const view=i=>p.locator(`#scene-holder>svg>g [data-tape-monitor="${i===0?"left":"right"}"]`);
 const display=async i=>Number(await view(i).locator("[data-tape-recording]").getAttribute("data-tape-frame"));
 const saved=()=>p.evaluate(()=>State.flag(ReceivingWitnessTape.key)?.local?.slice()||[0,0,0]);
 const press=async id=>{const l=p.locator(`#scene-holder>svg>#hotspots [data-hs="tape-${id}"]`);return touch?l.tap():l.click();};
 const ready=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const sess=touch?await p.context().newCDPSession(p):null;
 const shot=async n=>{if(out){if(!touch)await p.mouse.move(width-5,28);await p.screenshot({path:`${out}/witness-scrub-${n}-${width}.png`});}};
 async function drag(i,dir,assertPreview,cancel=false){
   const l=view(i).locator("[data-tape-scrub]"),box=await l.boundingBox();
   const x=box.x+box.width*.5,y=box.y+box.height*.53,to=x+box.width*.35*dir;
   if(touch){
     const action=(type,pts)=>sess.send("Input.dispatchTouchEvent",{type,touchPoints:pts.map(([x,y])=>({x,y,id:6}))});
     await action("touchStart",[[x,y]]);
     for(let j=1;j<=6;j++)await action("touchMove",[[x+(to-x)*j/6,y]]);
     await assertPreview();
     await action(cancel?"touchCancel":"touchEnd",[]);
   }else{
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(to,y,{steps:10});await assertPreview();
     if(cancel)await l.evaluate(n=>n.dispatchEvent(new PointerEvent("pointercancel",{pointerId:1})));
     await p.mouse.up();
   }
 }
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  const mode=p.locator("#btn-full-survey");await (touch?mode.tap():mode.click());await ready("porch");
  await p.evaluate(({seed,touch})=>{
     State.get().counts.code=String(seed);State.setFlag("entered");Settings.set("quality",touch?"low":"high");
     Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     const e=TwoTines.edition(seed),t=TwoTines.fresh();t.seen=3;
     TwoTines.act(e,t,"material",e.material);TwoTines.act(e,t,"slide",e.slot);
     for(let i=0;i<e.phase;i++)TwoTines.act(e,t,"turn",1);
     TwoTines.act(e,t,"strike");TwoTines.act(e,t,"take");State.setFlag(TwoTines.key,t);
     const v=CreasedAddress.edition(seed);State.setFlag(CreasedAddress.key,{...CreasedAddress.fresh(),stock:v.stock,reverse:v.reverse,x:v.x,y:v.y,folds:3,pressed:true,filed:true,noticed:true});
     const r=ReceivingTurntable.pattern(seed);State.setFlag(ReceivingTurntable.key,{...ReceivingTurntable.fresh(),proof:true,stop:r.trueStop,docked:true,chock:true,spare:r.trueRim,room:ReceivingTurntable.alcove});
     State.setRoom("receivingalcove");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed:4140,touch});
  await press("entry");await ready("tapevestibule");
  if(floorReel){
    a.equal(await p.locator('[data-rwt-debris] image').count(),touch?0:1);
    a.equal(await p.locator('[data-rwt-exposed]').count(),0);await shot("reel-before");
    await press("debris");await p.locator('[data-rwt-exposed]').waitFor();await shot("reel-after");
    a.match(await p.locator("#room-feedback").textContent(),/streak keeps going/);
    a.equal(await p.evaluate(()=>State.flag("receiving-witness-floor-reel")),true);
    a.equal(await p.evaluate(()=>Boolean(State.flag(ReceivingWitnessTape.key))),false);
    await press("debris");a.match(await p.locator("#room-feedback").textContent(),/loose end/);
    await press("home");await ready("receivingalcove");
    await press("entry");await ready("tapevestibule");
    a.equal(await p.locator('[data-rwt-debris="1"]').count(),1);a.deepEqual(errors,[]);
    console.log("PASS Witness floor reel",width,"optional physical prop, no main evidence changes, still shifted after leaving");
    return;
  }
  await press("plate");await press("console");await ready("tapesurvey");
  const gap=await p.evaluate(()=>{
    const svg=document.querySelector("#scene-holder > svg");
    const door=svg.querySelector("#v_tape-back > [data-door-casing]"), screen=svg.querySelector('[data-tape-monitor="left"]');
    if(!door||!screen)return null;
    const d=door.getBoundingClientRect(),m=screen.getBoundingClientRect();
    return (m.left-d.right)*1280/svg.getBoundingClientRect().width;
  });
  a.ok(gap>=7,"at least seven stage pixels separate the monitor and the retreat jamb: "+gap);

  const base=await saved();marks.drag=Date.now()-start;
  await drag(0,1,async()=>{a.deepEqual(await saved(),base);a.equal(await display(0),3);a.equal(await display(1),0);if(record)await p.waitForTimeout(230);});
  a.deepEqual(await saved(),[3,0,0]);await shot("committed");
  await drag(1,-1,async()=>{a.equal(await display(1),9);a.deepEqual(await saved(),[3,0,0]);},true);
  a.equal(await display(1),0);a.deepEqual(await saved(),[3,0,0]);
  await press("rewind-0");a.equal(await display(0),2);
  await press("back");await ready("tapevestibule");await press("console");await ready("tapesurvey");
  a.equal(await display(0),2);a.equal(await display(1),0);
  a.ok(await p.evaluate(()=>State.flag(ReceivingWitnessTape.key).plate));
  a.deepEqual(errors,[]);
  if(record)console.log("SCRUB CLIP",JSON.stringify({...marks,done:Date.now()-start,file:await p.video().path()}));
  console.log("PASS Witness scrub",width,"actual screen drag, independent other reel, cancel, and persisted controls");
 }catch(e){console.error(errors,await saved().catch(()=>null));throw e;}
 finally{await sess?.detach().catch(()=>{});await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,false);if(!record)await run(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
