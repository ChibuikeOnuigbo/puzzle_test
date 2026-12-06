"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_EMPTY_PROOF;
async function visit(b,mode){
 const phone=mode==="phone",keyboard=mode==="keyboard",standard=mode==="standard",seed=phone?4121:4120;
 const p=await b.newPage({viewport:phone?{width:360,height:800}:{width:1280,height:800},isMobile:phone,hasTouch:phone,reducedMotion:"reduce",
   ...(out&&mode==="desktop"&&process.env.HOUSE17_EMPTY_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const click=l=>phone?l.tap():keyboard?l.press("Enter"):l.click();
 const spot=id=>p.locator('#hotspots [data-hs="'+id+'"]');
 const hit=id=>click(spot("es-"+id));
 const room=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const w=conditions=>p.waitForFunction(conditions=>Object.entries(conditions).every(([k,v])=>document.querySelector("#scene-holder>svg")?.getAttribute("data-es-"+k)===String(v)),conditions,{timeout:14000});
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator(standard?"#btn-new":"#btn-full-survey"));await room("porch");
   await p.evaluate(({seed,mode})=>{
     Settings.set("quality",mode==="phone"?"low":mode==="keyboard"?"medium":"high");Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.setFlag("wash-receipt-filed");State.get().counts.code=String(seed);
     const d=ServiceCourt.design(String(seed));State.setFlag("service-court",{screen:d.trail,side:d.trail,filed:true,gate:true});
     const u=UnderShelfGeometry.layout(seed);State.setFlag("under-shelf",{cart:UnderShelfGeometry.rails.findIndex((_,i)=>UnderShelf.sheltered(u,i)),phase:"filed"});
     State.setRoom("borrowedminute");Rooms.render();Game.refreshHUD();
   },{seed,mode});
   await room("borrowedminute");
   a.equal(await spot("es-enter").count(),0);
   await p.evaluate(()=>{State.setFlag("borrowed-minute",{foil:true,filed:true});Rooms.render();Game.refreshHUD();});
   if(standard){a.equal(await spot("es-enter").count(),0);await p.evaluate(()=>Rooms.goto("emptyshift"));await room("borrowedminute");a.deepEqual(errors,[]);return;}
   a.equal(await p.locator('[data-doorway-projection="emptyshift"] [data-es-actor]').count(),0);
   await hit("enter");await room("emptyshift");await w({where:"home",shoe:0});
   a.equal(await spot("es-take").getAttribute("aria-disabled"),"true");
   await hit("exit");await room("borrowedminute");await hit("enter");await room("emptyshift");
   const real=seed%2?-1:1,correct=real===1?"left":"right",wrong=real===1?"right":"left",lane=real===1?"r":"l";
   if(mode==="desktop"){
     await hit(wrong);await hit("sound");await w({shoe:real,release:false});
     await hit("walk-"+lane);await w({catches:1,where:"home"});
     a.match(await p.locator("#room-feedback").textContent(),/shelter is still open/);
   }
   await hit(correct);await hit("sound");await hit("walk-"+lane);
   await w({shoe:-real,release:true,where:lane,walking:false});
   if(out&&mode!=="keyboard")await p.screenshot({path:out+"/"+mode+"-open.png"});
   await hit("take");await w({filed:true});
   a.match(await p.evaluate(()=>EmptyShiftRoom.journal()),/porter/);
   const split=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Empty Shift"];});a.ok(split>0);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-continue"));
   await room("emptyshift");await w({filed:true,where:"home"});
   a.ok(await p.evaluate(ms=>State.get().chapterMs["The Empty Shift"]>=ms,split));
   await hit("exit");await room("borrowedminute");await click(spot("bm-exit"));await room("undershelf");
   a.deepEqual(errors,[]);console.log("PASS",mode,"actual porter pressure, felt route, recovery, saved witness and ordinary exits");
 }finally{const v=p.video();await p.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["standard","desktop","phone","keyboard"])await visit(b,mode);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
