"use strict";
const a=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {verify}=require("../../src/engine/DoorwayFit");
const {chromium}=require("playwright-core");
const out=process.env.HOUSE17_WIND_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function run(b,i,mode){
 const touch=mode==="touch",standard=mode==="standard",reduce=touch||standard;
 const p=await b.newPage({isMobile:touch,hasTouch:touch,viewport:touch?{width:i===6?320:360,height:790}:{width:1280,height:800},
    reducedMotion:reduce?"reduce":"no-preference"});
 p.setDefaultTimeout(10000);
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const act=l=>touch?l.tap():mode==="keyboard"?l.press("Enter"):l.click();
 const spot=id=>p.locator('#scene-holder .hotspot[data-hs="'+id+'"]'),hit=id=>act(spot(id));
 const wait=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await wait(to);};
 const reload=async id=>{await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await act(p.locator("#btn-continue"));await wait(id);};
 const settle=()=>reduce?Promise.resolve():p.waitForTimeout(420);
 const state=()=>p.evaluate(()=>ShutWind.restore(State.flag("shut-wind"),ShutWind.edition(State.get().counts.code)));
 const svg=p.locator("#scene-holder>svg");
 const shot=async name=>{if(out&&i===5){
    await p.evaluate(()=>{Dialogue.clear();RoomFeedback.clear();document.activeElement?.blur();});
    await p.mouse.move(1269,744);await p.screenshot({path:out+"/"+name+".png",animations:"disabled"});
 }};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await act(p.locator(standard?"#btn-new":"#btn-full-survey"));
   await wait("porch");
   await p.evaluate(({i,mode,touch,standard})=>{
      Settings.set("quality",touch?"low":mode==="keyboard"?"medium":"high");Settings.set("fog",false);
      Settings.set("reducedMotion",touch||standard);Settings.set("master",0);Settings.set("tiredness",false);
      State.get().counts.code=String(4320+i);State.setFlag("entered");State.setFlag("act2");State.setFlag("portraitSorted");
      State.get().investigation.encounter="restored";State.setRoom(i===0&&!standard?"westbedroom":"neighbourrefuge");
      State.save();Rooms.render();Game.refreshHUD();
   },{i,mode,touch,standard});
   if(standard){
      a.equal(await spot("sw-entry").count(),0);
      await p.evaluate(()=>Rooms.goto("windapron"));await wait("neighbourrefuge");
      a.deepEqual(errors,[]);return;
   }
   if(i===0){await go("neighbour-entry","neighbourlanding");await go("neighbour-refuge","neighbourrefuge");}
   const passive=svg.locator('[data-doorway-projection="windapron"]');
   a.equal(await passive.count(),1);
   a.equal(await passive.locator("[data-wind-station], [data-wind-inlet-mark], [data-hs]").count(),0);
   await go("sw-entry","windapron");
   const roomFrames=await svg.evaluate(root=>({wall:root.dataset.doorWall.split(",").map(Number),frames:[...root.querySelectorAll(":scope > #layer-mid > [data-wall-frame]")].map(e=>e.dataset.wallFrame.split(",").map(Number))}));
   a.equal(roomFrames.frames.length,3);
   const [left,top,right,floor]=roomFrames.wall;
   for(const [x,y,width,height] of roomFrames.frames)a.deepEqual(verify({x,y,width,height},{left,top,right,floor}),[]);
   a.equal(await svg.locator('image[href^="art/shut-wind/"]').count()===0,touch);
   const ref=svg.locator('[data-wind-nose-mark="fixed"]');
   a.equal(await ref.count(),1);
   const initial=await state();
   const shape=()=>svg.locator("[data-wind-wing]").getAttribute("d");
   const before=await shape();
   await hit("sw-turn-left");await settle();
   a.equal((await state()).pose,(initial.pose+3)%4);
   a.notEqual(await shape(),before,"the blade rotates around the fixed center, not just a UI marker");
   a.equal(await ref.count(),1);
   await go("sw-pocket","windpocket");
   a.equal(await spot("sw-turn-right").count(),0);
   a.equal(await spot("sw-file").count(),0);
   await go("sw-back","windapron");
   await go("sw-out","neighbourrefuge");await go("sw-entry","windapron");
   a.equal((await state()).pose,(initial.pose+3)%4);
   await go("sw-wet","windintake");
   const inlet=+(await svg.locator("[data-wind-inlet-mark]").getAttribute("data-wind-inlet-mark"));
   await shot("01-rain-intake");
   await go("sw-back","windapron");
   await go("sw-dry","windreturn");
   const outlet=+(await svg.locator("[data-wind-outlet-mark]").getAttribute("data-wind-outlet-mark"));
   await shot("02-dry-return");
   await go("sw-back","windapron");
   for(let n=0;n<4&&(await state()).pose!==inlet;n++){await hit("sw-turn-right");await settle();}
   a.equal((await state()).pose,inlet);
   const lip=outlet===(inlet+3)%4;
   if((await state()).lip===lip)await hit("sw-lip");
   await go("sw-pocket","windpocket");
   a.equal(await svg.locator('[data-wind-flow="returning"]').count(),1);
   a.equal(await spot("sw-file").count(),0);
   a.equal((await state()).filed,false);
   await reload("windpocket");
   a.equal(await svg.locator('[data-wind-flow="returning"]').count(),1);
   await go("sw-back","windapron");
   await hit("sw-lip");a.equal((await state()).lip,lip);
   await reload("windapron");
   a.equal((await state()).pose,inlet);
   a.equal((await state()).lip,lip);
   await shot("03-turning-vestibule");
   await go("sw-pocket","windpocket");
   a.equal(await svg.locator('[data-wind-flow="connected"]').count(),1);
   a.equal(await spot("sw-file").count(),1);
   await shot("04-witness");
   await reload("windpocket");
   await hit("sw-file");
   a.equal((await state()).filed,true);
   a.match(await p.evaluate(()=>ShutWindRoom.journal()),/Only the copy went straight/);
   await go("sw-back","windapron");await go("sw-out","neighbourrefuge");
   await go("neighbour-landing","neighbourlanding");await go("neighbour-out","westbedroom");
   a.ok(await p.evaluate(()=>State.get().chapterMs["The Shut Wind"]>0));
   a.deepEqual(errors,[]);
   console.log(`PASS ${i} ${mode} — visible wet/dry signs, fixed spindle, both draft directions, safe visits, Continue, plain exits`);
 }finally{await p.close();}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
   try{await run(b,0,"standard");for(const [i,mode] of [[0,"keyboard"],[1,"touch"],[2,"desktop"],[3,"touch"],[4,"keyboard"],[5,"desktop"],[6,"touch"],[7,"keyboard"]])await run(b,i,mode);}
   finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
