"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const H=require("../../src/engine/HemExchange"),B=require("../../src/engine/ButtonLedger");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_HEM_PROOF;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function trial(browser,{mobile=false,paper=false,standard=false,seed=4120}={}){
 const retreat=!mobile&&!standard&&!!process.env.HOUSE17_HEM_DESKTOP_RECORD;
 const take=retreat?process.env.HOUSE17_HEM_DESKTOP_RECORD:mobile&&!paper?process.env.HOUSE17_HEM_RECORD:null;
 const started=Date.now();
 const p=await browser.newPage({viewport:mobile?{width:360,height:790}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce",
   ...(take?{recordVideo:{dir:take,size:mobile?{width:360,height:790}:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(paper=>{window.__QA__=true;if(paper){const get=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(t,...opts){return t==="webgl"?null:get.call(this,t,...opts);};}},paper);
 const click=l=>mobile?l.tap():l.press("Enter");
 const loc=id=>p.locator('#hotspots [data-hs="hem-'+id+'"]'),hit=id=>click(loc(id));
 const ready=r=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:11000,polling:23});
 const box=p.locator(".bell-walk"),canvas=box.locator("canvas"),read=()=>p.evaluate(()=>window.__hemView);
 const shot=async id=>{if(out)await p.screenshot({path:out+"/"+(paper?"map":mobile?"phone":"desktop")+"-"+id+".png",animations:"disabled"});};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await click(p.locator(standard?"#btn-new":"#btn-full-survey"));await p.waitForFunction(()=>!Rooms.transitioning());
  await p.evaluate(({seed,mobile})=>{
   Settings.set("quality",mobile?"low":"high");Settings.set("reducedMotion",true);
   Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
   State.setFlag("entered");State.setFlag("mile-of-rain",{crossed:true,proof:true});State.get().counts.code=String(seed);
   State.setRoom("buttondesk");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,mobile});
  a.equal(await loc("entry").count(),0);
  const e=B.edition(seed);
  await p.evaluate(e=>{State.setFlag("button-ledger",{sleeve:true,placed:true,dials:e.order.map(q=>e.buttons[q]),filed:true});Rooms.render();Game.refreshHUD();},e);
  if(standard){
    a.equal(await loc("entry").count(),0);
    await p.evaluate(()=>Rooms.goto("hemhall"));
    a.equal(await p.evaluate(()=>State.get().room),"buttondesk");return;
  }
  await hit("entry");await ready("hemhall");
  const correct=H.edition(seed);
  const m=(stop)=>p.locator('[data-hem-stop="'+stop+'"]');
  const goto=async stop=>{await hit("walk-"+stop);await m(stop).waitFor({timeout:5500});};
  if(paper){
    await hit("world");await p.getByText("3D is unavailable. The mapped passage is fully playable.").waitFor();
    a.equal(await box.count(),0);
    await hit("guide");await shot("map");
    for(const x of ["landing","north","bend","rack"])await goto(x);
    await hit("tag-"+((correct+1)%3));a.equal(await p.evaluate(()=>State.flag("hem-exchange").strip),false);
    await hit("tag-"+correct);a.equal(await p.evaluate(()=>State.flag("hem-exchange").strip),true);
    for(const x of ["far","screen"])await goto(x);
    await hit("screen");a.equal(await p.evaluate(()=>State.flag("hem-exchange").screen),true);
    for(const x of ["south","refuge","south","arrival","entry"])await goto(x);
    await hit("join");await shot("filed");await hit("leave");
  }else{
    await hit("world");await wait(()=>!!window.__hemView);
    if(!mobile){
      const c=await canvas.boundingBox();
      await p.mouse.move(c.x+c.width/2,c.y+c.height/2);
      a.equal(await p.locator("#cursor-ring").evaluate(el=>getComputedStyle(el).visibility),"hidden");
      const button=await box.locator('[data-bell-move="left"]').boundingBox();
      await p.mouse.move(button.x+button.width/2,button.y+button.height/2);
      a.equal(await p.locator("#cursor-ring").evaluate(el=>getComputedStyle(el).visibility),"visible");
      a.equal(await box.locator('[data-bell-move="left"]').getAttribute("aria-label"),"Turn left");
    }
    async function face(x,z,targetY=1.57){
     for(let i=0;i<12;i++){
       const v=await read(),d=wrap(Math.atan2(x-v.x,z-v.z)-v.yaw),u=Math.atan2(targetY-1.57,Math.hypot(x-v.x,z-v.z))-v.pitch;
       if(Math.abs(d)<.031&&Math.abs(u)<.035)return;
       const r=await canvas.boundingBox(),dx=Math.max(-r.width*.80,Math.min(r.width*.80,d/.008)),dy=Math.max(-r.height*.66,Math.min(r.height*.66,-u/.006)),x0=r.x+(r.width-dx)/2,y0=r.y+(r.height-dy)/2;
       const pieces=Math.max(1,Math.min(6,Math.floor(Math.hypot(dx,dy)/8)));
       if(mobile){
        const c=await p.context().newCDPSession(p);
        try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:13}]});
         for(let j=1;j<=pieces;j++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+dx*j/pieces,y:y0+dy*j/pieces,id:13}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
        }finally{await c.detach();}
       }else{
        await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+dx,y0+dy,{steps:pieces});await p.mouse.up();
       }
     }
     a.fail("Could not face "+[x,z,targetY]);
    }
    async function hold(fn,dir="up"){
     if(!mobile){
      const key=dir==="up"?"KeyW":"KeyS";await p.keyboard.down(key);try{return await fn();}finally{await p.keyboard.up(key);}
     }
     const c=await p.context().newCDPSession(p),r=await box.locator('[data-bell-move="'+dir+'"]').boundingBox();
     try{
      await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:8}]});
      return await fn();
     }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
    }
    async function march(id){
      const [x,z]=Array.isArray(id)?id:H.stops[id],v=await read();if(Math.hypot(x-v.x,z-v.z)<.12)return;
      await face(x,z);
      await hold(()=>wait(({x,z,sx,sz})=>{
        const v=window.__hemView,dx=x-sx,dz=z-sz,d=Math.hypot(dx,dz);
        return !!v&&(Math.hypot(x-v.x,z-v.z)<.13||((x-v.x)*dx+(z-v.z)*dz)/d<=0&&Math.abs((v.x-sx)*dz-(v.z-sz)*dx)/d<.16);
      },{x,z,sx:v.x,sz:v.z}));
    }
    async function use(id){
     const f=H.fittings[id];await face(f.x,f.z,f.y);
     await wait(label=>document.querySelector("[data-bell-view-cue]")?.textContent===label,f.label);
     if(mobile)await box.getByRole("button",{name:"Examine",exact:true}).tap();else await p.keyboard.press("KeyE");
    }
    await shot("entry");await use("guide");await wait(()=>window.__hemView.guide);
    // The dry lintel and the other real route remain usable. The screen
    // only changes the sightline, never blocks the last return route.
    for(const n of ["arrival","south","refuge"])await march(n);
    await wait(()=>document.querySelector(".bell-walk")?.dataset.walkShelter==="true");
    await shot("refuge");
    await march("south");await march("screen");await use("screen");
    await wait(()=>window.__hemView.screen);
    for(const n of ["far","rack"])await march(n);
    await shot("rack");await use("tag-"+correct);
    if(mobile&&!(await read()).strip&&await box.locator("[data-bell-view-cue]").textContent()===H.fittings["tag-"+correct].label)await use("tag-"+correct);
    await wait(()=>window.__hemView.strip);
    a.equal(await p.evaluate(()=>State.flag("hem-exchange").at),"rack","native pickup saves on the archive side");
    if(mobile){
      await p.reload();await click(p.locator("#btn-continue"));await ready("hemhall");await m("rack").waitFor();
      await hit("world");await wait(()=>window.__hemView?.strip===true&&window.__hemView.room==="rack");
    }
    await wait(()=>document.querySelector(".bell-walk")?.dataset.walkShelter==="true");
    await march([9.35,-1.70]);
    const k=(await read()).keeper;
    await face(k.x,k.z,k.y);await wait(()=>window.__hemView.frozen);
    const frozenPose=await read();await p.waitForTimeout(250);
    const poseLater=await read();
    a.equal(poseLater.frozen,true);a.deepEqual(poseLater.keeper,frozenPose.keeper);
    a.equal(poseLater.frame%4,frozenPose.frame%4,"the game must not reset or advance the gait while lit");
    await shot("keeper");
    if(retreat){
      await wait(()=>window.__hemView.frozen);
      const before=await read();
      console.log("RETREAT_BEGIN",Date.now()-started);
      await p.waitForTimeout(450);
      await hold(()=>wait(({x,z})=>Math.hypot(window.__hemView.x-x,window.__hemView.z-z)>.26,{x:before.x,z:before.z}),"down");
      const after=await read();
      a.equal(after.frozen,true);a.deepEqual(after.keeper,before.keeper);
      a.ok(Math.abs(wrap(after.yaw-before.yaw))<.012);
      await shot("backward-facing-keeper");
      await p.waitForTimeout(450);
      await face(after.x-2,after.z);
      const turned=await read();
      console.log("SPRINT_BEGIN",Date.now()-started);
      await p.keyboard.down("Shift");
      try{
        await hold(()=>wait(x=>window.__hemView.x<x-.67,turned.x));
      }finally{await p.keyboard.up("Shift");}
      a.ok((await read()).x<turned.x-.67);
      await shot("sprint-away");
      await p.waitForTimeout(500);
      console.log("RETREAT_END",Date.now()-started);
      await march([9.35,-1.70]);
    }
    if(mobile){
      a.equal(await box.locator('[data-bell-move="left"]').getAttribute("aria-label"),"Sidestep left");
      const before=await read();
      if(take)console.log("SIDESTEP_BEGIN",Date.now()-started);
      await hold(()=>wait(({x,z})=>Math.hypot(window.__hemView.x-x,window.__hemView.z-z)>.22,{x:before.x,z:before.z}),"left");
      const side=await read();
      a.ok(Math.abs(wrap(side.yaw-before.yaw))<1e-6,"a phone sidestep does not turn the flashlight");
      a.equal(side.frozen,true);a.deepEqual(side.keeper,before.keeper);
      if(take)await p.waitForTimeout(650);
      await hold(()=>wait(({x,z})=>Math.hypot(window.__hemView.x-x,window.__hemView.z-z)<.08,{x:before.x,z:before.z}),"right");
      a.equal((await read()).frozen,true);
      if(take)console.log("SIDESTEP_END",Date.now()-started);
      await shot("sidestep");
    }
    // Looking away at close range should actually recover the player
    // under the entry lintel and keep the piece they went there for.
    if(!mobile){
      await p.keyboard.press("KeyF");await box.waitFor({state:"detached",timeout:12000});
      a.equal(await p.evaluate(()=>State.flag("hem-exchange").at),"entry");
      a.equal(await p.evaluate(()=>State.flag("hem-exchange").strip),true);
      await hit("world");await wait(()=>!!window.__hemView);
    }else{
      await march("bend");await march("north");await march("landing");await march("entry");
    }
    await use("join");await wait(()=>window.__hemView.filed);await shot("filed");
    await p.reload();await click(p.locator("#btn-continue"));await ready("hemhall");
    a.equal(await p.evaluate(()=>HemExchangeRoom.done()),true);
    await hit("leave");
  }
  await ready("buttondesk");
  a.equal(await p.evaluate(()=>HemExchangeRoom.done()&&ButtonLedgerRoom.done()),true);
  a.match(await p.evaluate(()=>HemExchangeRoom.journal()),/signed half/);
  a.ok(await p.evaluate(()=>State.get().chapterMs["The Hem Exchange"]>0));
  a.deepEqual(errors,[]);
  console.log("PASS",paper?"no-WebGL touch map":mobile?"360px held touch, native 3D":"keyboard, native 3D","real guide, sightline, split return, matched evidence, save");
 }catch(e){console.error({mobile,paper,trace:await read().catch(()=>null),save:await p.evaluate(()=>State.flag("hem-exchange")).catch(()=>null),errors});throw e;}
 finally{await p.close();if(take)console.log("VIDEO_PATH",await p.video().path());}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});try{
 const mode=process.argv[2];
 if(!mode||mode==="--desktop")await trial(b);
 if(!mode||mode==="--touch")await trial(b,{mobile:true,seed:4119});
 if(!mode||mode==="--map")await trial(b,{paper:true,mobile:true,seed:4118});
 if(!mode||mode==="--standard"){await trial(b,{standard:true});console.log("PASS Standard mode remains isolated");}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
