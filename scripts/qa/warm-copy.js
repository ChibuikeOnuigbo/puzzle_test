"use strict";
const a=require("node:assert/strict"), {chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");
const host=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000", out=process.env.HOUSE17_WARM_PROOF;
async function visit(browser,route,edition=0,touch=route==="inside",quality=touch?"low":"medium"){
 const standard=route==="standard";
 const p=await browser.newPage(touch?{viewport:{width:360,height:790},isMobile:true,hasTouch:true,reducedMotion:"reduce"}:{viewport:{width:1280,height:800},reducedMotion:"reduce"});
 const click=el=>touch?el.tap():el.press("Enter"); const spot=id=>p.locator('#scene-holder .hotspot[data-hs="'+id+'"]');
 const hit=id=>click(spot(id)), here=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await here(to);};
 const resume=async id=>{await p.reload();await click(p.locator("#btn-continue"));await here(id);};
 const draft=()=>p.evaluate(()=>WarmCopy.draft(State.flag(WarmCopy.key),State.get().counts.code));
 const shot=async name=>{if(out&&route==="yard"&&edition===0&&quality==="high")await p.screenshot({path:out+"/"+name+".png",timeout:30000,animations:"disabled"});};
 const errors=[];p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(19000);
 try{
   await p.goto(host);await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
   await p.evaluate(({edition,quality})=>{
     for(const [k,v] of Object.entries({fog:false,reducedMotion:true,master:0,tiredness:false,quality}))Settings.set(k,v);
     State.get().counts.code=String(3600+edition);
     State.setFlag("annexVaultOpen");State.setFlag("annexProof");
     State.setRoom("vault");Rooms.render();Game.refreshHUD();
   },{edition,quality});
   await here("vault");
   a.equal(await spot("warm-entry").count(),0);
   await p.evaluate(()=>{State.setFlag("signalRunComplete");Rooms.render();});
   if(standard){a.equal(await spot("warm-entry").count(),0);a.deepEqual(errors,[]);return;}
   a.equal(await spot("projection").count(),1);
   a.equal(await p.locator('[data-receiving-room="warmvestibule"] [data-doorway-projection]').count(),1);
   await go("warm-entry","warmvestibule");await go("warm-to-room","warmroom");
   a.equal(await p.locator('[data-warm-fog="caught"]').count(),1);
   const frames=await p.locator('#scene-holder > svg [data-wall-frame]').evaluateAll(els=>els.filter(e=>!e.closest("[data-doorway-projection]")).map(e=>e.dataset.wallFrame.split(",").map(Number)));
   a.equal(frames.length,3);
   for(const [x,y,width,height] of frames)a.deepEqual(verify({x,y,width,height},{left:0,top:0,right:1280,floor:497}),[]);
   a.equal(await p.locator('#scene-holder pattern image[href*="warm-workroom"]').count(),touch?0:2);
   a.equal(await p.locator("[data-warm-stone-wear]").getAttribute("pointer-events"),"none");
   const original=await draft();
   await hit("warm-debris");
   a.equal(await p.locator('[data-warm-debris="lifted"]').count(),1);
   a.match(await p.locator("#room-feedback").innerText(),/wish that were rust/);
   a.deepEqual(await draft(),original,"investigating the mess cannot change the airflow puzzle");
   await hit("warm-debris");
   a.match(await p.locator("#room-feedback").innerText(),/still tacky/);
   await hit("warm-to-recess");await here("warmroom");
   a.match(await p.locator("#room-feedback").innerText(),/soot hangs/);await shot("soot-caught");
   if(route==="yard"){
     await go("warm-to-yard","warmyard");
     const panel=p.locator("#scene-holder > svg #v_warm-intake");
     const hinge=()=>panel.evaluate(el=>{
       const face=el.querySelector("[data-intake-leaf]");
       const pull=face.querySelector('[data-intake-mounted="pull"]');
       return {state:el.dataset.warmIntake,travel:+el.dataset.intakeTravel,lift:face.getBBox().height,
         pull:pull.getBBox().y,face:face.getBBox().y};
     });
     a.equal(await p.locator("#scene-holder > svg [data-intake-ground]").count(),1);
     const initial=await hinge();
     a.equal(initial.state,"shut");a.equal(initial.travel,175);a.equal(initial.face,229);
     await shot("weather-shut");
     await hit("warm-intake");a.equal((await draft()).preferred,"yard");
     const slat=await hinge();a.equal(slat.state,"slat");a.ok(slat.travel<initial.travel);
     a.equal(slat.face,initial.face);a.ok(slat.pull<initial.pull);
     await hit("warm-intake");a.equal((await draft()).cleared,false);
     const open=await hinge();a.equal(open.state,"open");a.ok(open.travel<slat.travel&&open.lift<slat.lift);
     a.equal(open.face,slat.face);a.ok(open.pull<slat.pull);
     a.ok(await panel.locator("[data-air-rag]").count());
     a.match(await p.locator("#room-feedback").innerText(),/toward the roof/);
     if(out&&edition===0&&quality==="high")await p.evaluate(()=>{RoomFeedback.clear();document.activeElement?.blur();});
     await shot("weather-open");
     await hit("warm-intake");await hit("warm-intake");
     await resume("warmyard");a.deepEqual(await hinge(),slat);await go("warm-to-room","warmroom");
   }else{
     await hit("warm-relief");a.equal((await draft()).backwash,true);
     a.equal(await p.locator('[data-warm-fog="backwash"]').count(),1);
     await hit("warm-screen");
     if(edition===0)await hit("warm-screen");
     await resume("warmroom");
   }
   a.equal((await draft()).preferred,route);
   a.equal(await p.locator('[data-warm-debris="lifted"]').count(),1,"a reload keeps the moved cloth");
   a.equal(await p.locator('[data-warm-fog="clear"]').count(),1);
   a.equal(await p.locator('[data-receiving-room="warmrecess"] [data-doorway-projection]').count(),1);
   if(out&&route==="yard"&&edition===0&&quality==="high")await p.evaluate(()=>{RoomFeedback.clear();document.activeElement?.blur();});
   await shot("soot-cleared");await go("warm-to-recess","warmrecess");
   await hit("warm-witness");a.match(await p.getByRole("dialog",{name:"BETWEEN THE CLOTHS"}).innerText(),/Etta and Mara/);
   await click(p.getByRole("button",{name:"Close",exact:true}));
   a.ok(await p.evaluate(()=>State.get().chapterMs["The Warm Copy"]>0));
   await resume("warmrecess");
   a.match(await p.evaluate(()=>WarmRoom.journal()),/shared a rail/);
   await go("warm-to-room","warmroom");await go("warm-to-hall","warmvestibule");await go("warm-to-vault","vault");
   a.equal(await spot("projection").count(),1);
   a.equal(await p.evaluate(()=>State.flag("signalReturnComplete")===true),false);
   a.deepEqual(errors,[]); console.log("PASS",route,quality,touch?"native touch":"keyboard","wrong flow, clear route, reload, witness, no main route changes");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await visit(b,"yard");await visit(b,"yard",0,false,"high");await visit(b,"yard",0,true);await visit(b,"inside",0);await visit(b,"inside",1);await visit(b,"standard");console.log("PASS Standard Visit unchanged");}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
