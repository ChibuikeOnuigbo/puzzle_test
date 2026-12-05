"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
async function test(browser,width,code,{gpu=false,legacy=false,standard=false}={}){
 const phone=width<=600,c=await browser.newContext({viewport:{width,height:800},isMobile:phone,hasTouch:phone,reducedMotion:"reduce"});
 const p=await c.newPage(),errors=[];
 const client=phone&&gpu?await c.newCDPSession(p):null;
 const touch=(type,points)=>client.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 p.setDefaultTimeout(13000);
 p.on("pageerror",err=>errors.push(err.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 await p.addInitScript(useGpu=>{
   window.__QA__=true;
   if(!useGpu){
     const before=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(t,...args){return /webgl/i.test(t)?null:before.call(this,t,...args);};
   }
 },gpu);
 const hot=n=>p.locator('#scene-holder .hotspot[data-hs="transom-'+n+'"]');
 const operate=x=>phone?x.tap():x.press("Enter");
 const hit=n=>operate(hot(n));
 const state=()=>p.evaluate(()=>State.flag("transom-watch"));
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(n,r)=>{await hit("to-"+n);await wait(r);};
 const saveShot=async name=>{
   if(!process.env.HOUSE17_TRANSOM_SHOTS)return;
   await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
   await p.screenshot({path:process.env.HOUSE17_TRANSOM_SHOTS+"/"+name+"-"+width+".png"});
 };
 try{
   await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
   await operate(p.locator(standard?"#btn-new":"#btn-full-survey"));
   await p.evaluate(({code,legacy})=>{
     Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}).forEach(([k,v])=>Settings.set(k,v));
     State.setFlag("entered");
     State.setFlag("last-procession",{proof:true,shifted:true,loadedSide:"port",crossed:true});
     State.setFlag("bell-exchange",{...BellExchange(HouseDirector).fresh(),proof:true});
     State.setFlag("mile-of-rain",{...MileOfRain(HouseDirector).fresh(),proof:true,crossed:true,branch:"west",gate:"held"});
     State.get().counts.code=String(code);
     if(legacy)delete State.get().flags.transomWatchRequired;
     State.setRoom("rainarchive");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{code,legacy});
   if(standard){a.equal(await hot("enter").count(),0);a.equal(await p.evaluate(()=>TransomRoom.listed().length),0);return;}
   a.equal(await p.evaluate(()=>TransomRoom.pending()),!legacy);
   await hit("enter");await wait("transomcross");
   if(legacy){await go("home","rainarchive");return;}
   const box=p.locator(".bell-walk:not([inert])");
   await hit("world");
   if(gpu){
     await box.waitFor();const initial=box.locator("canvas");
     await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="center");
     a.equal(await initial.evaluate(el=>el.getContext("webgl").isContextLost()),false);
     await saveShot("transom-first-person");
     // A real continuous walk from the protected cross into the workbench.
     if(phone){
       const fwd=await box.locator('[data-bell-move="up"]').boundingBox();
       await p.waitForFunction(()=>document.querySelector(".bell-walk canvas").height===480);
       a.ok(fwd.height>=42,fwd.height+"px forward touch target");
       await touch("touchStart",[{x:fwd.x+fwd.width/2,y:fwd.y+fwd.height/2}]);
     }else await p.keyboard.down("KeyW");
     await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="screen-room");
     if(phone)await touch("touchEnd",[]);else await p.keyboard.up("KeyW");
     await p.keyboard.press("KeyF");
     a.equal(await box.locator("[data-bell-toggle]").getAttribute("aria-pressed"),"false");
     await initial.evaluate(el=>el.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
     await p.locator(".bell-walk").waitFor({state:"hidden"});await wait("transombench");
     await go("annex","transomdrapes");await go("center","transomcross");
   }else{
     a.equal(await box.count(),0);await wait("transomcross");
   }
   const trace=async()=>Number(await p.locator("[data-transom-trace]").getAttribute("data-transom-trace"));
   // The clue order reverses in the narrower evidence edition.
   let target,decoy;
   if(width===320){
     await go("annex","transomdrapes");await hit("shade");decoy=await trace();await hit("cord");
     await go("hood-room","transomglass");await hit("hood");await hit("profile");target=await trace();
     await go("annex","transomdrapes");
   }else{
     await go("hood-room","transomglass");await hit("hood");await hit("profile");target=await trace();
     await go("annex","transomdrapes");await hit("shade");decoy=await trace();await hit("cord");
   }
   a.notEqual(target,decoy);await go("screen-room","transombench");await hit("join");
   await hit("screen-1");a.equal(await hot("to-center").count(),0);
   if(gpu){
     await go("annex","transomdrapes");await go("center","transomcross");await hit("world");
     const cv=box.locator("canvas");await cv.waitFor();
     await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="center");
     const {x,y,width:wide,height:tall}=await cv.boundingBox(),at={x:x+wide/2,y:y+tall/2};
     // Before shifting the screen, a held forward input cannot cross the jamb.
     await p.keyboard.down("KeyW");await p.waitForTimeout(460);await p.keyboard.up("KeyW");
     a.equal(await box.getAttribute("data-bell-spatial-room"),"center");
     // Back away to the regular pull position and drag the actual panel with native pointer input.
     await p.keyboard.down("KeyS");await p.waitForTimeout(180);await p.keyboard.up("KeyS");
     if(phone){
       await touch("touchStart",[at]);await touch("touchMove",[{...at,x:at.x+43}]);await touch("touchEnd",[]);
     }else{
       await p.mouse.move(at.x,at.y);await p.mouse.down();await p.mouse.move(at.x+43,at.y,{steps:4});await p.mouse.up();
     }
     const close=p.getByRole("button",{name:"Room view",exact:true});
     if(phone){
       const r=await close.boundingBox(),at={x:r.x+r.width/2,y:r.y+r.height/2};
       await touch("touchStart",[at]);await touch("touchEnd",[]);
     }else await operate(close);
     await p.locator(".bell-walk").waitFor({state:"hidden"});
     a.equal((await state()).screen,2,"actual panel drag changes the shared rail selection");
     await go("screen-room","transombench");await hit("screen-1");
   }
   a.ok(await hot("to-annex").count());a.equal(await hot("to-sill").count(),0);
   await hit("aim-"+(target+1)%3);
   await hit("inspect");
   if(width===1280){
     const watcher=p.locator("[data-transom-actor]");
     await p.waitForFunction(()=>document.querySelector("[data-transom-pace]")?.dataset.transomPace==="creep");
     await p.waitForFunction(()=>["quickening","pursuit"].includes(document.querySelector("[data-transom-pace]")?.dataset.transomPace));
     a.ok(await watcher.count(),"the real scene, not a mock actor, exposes the pace");
   }
   for(let i=0;i<2;i++)await hit("inspect");
   a.equal((await state()).notice,3);
   await p.reload();await operate(p.locator("#btn-continue"));await wait("transombench");
   a.equal((await state()).notice,3);a.equal((await state()).joined,true);
   await hit("screen-"+decoy);await hit("aim-"+target);await hit("inspect");
   a.equal((await state()).opened,false,"the catch is still held at the right setting until legitimate recovery");
   await go("annex","transomdrapes");await hit("cover");a.equal((await state()).notice,0);
   await go("screen-room","transombench");await hit("screen-"+decoy);await hit("aim-"+target);
   await hit("inspect");await saveShot("transom-sighting");
   await go("sill","transomsill");await hit("proof");
   a.equal(await p.evaluate(()=>TransomRoom.done()),true);
   await go("letter","transomletter");await hit("letter");await go("annex","transomdrapes");
   a.equal((await state()).letter,true);
   await go("center","transomcross");await go("home","rainarchive");
   a.equal(await p.evaluate(()=>TransomRoom.pending()),false);
   console.log("PASS Transom",width,code,{gpu,target,decoy},"true/wrong catch, three strikes, jammed reload, optional letter and safe return");
 }catch(err){
   console.error(await p.evaluate(()=>({room:State.get().room,s:State.flag("transom-watch"),popup:Popups.count(),
     assets:[...document.querySelectorAll("#scene-holder .hotspot")].map(h=>h.dataset.hs)})),errors);throw err;
 }finally{await c.close();a.deepEqual(errors,[]);}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{
 for(const [w,code,gpu] of [[1280,6005,true],[360,6010,false],[320,6012,false],[360,6019,true]])await test(b,w,code,{gpu});
 await test(b,1280,6012,{legacy:true});await test(b,1280,6012,{standard:true});
 console.log("PASS optional legacy, isolated Standard and native mobile");
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
