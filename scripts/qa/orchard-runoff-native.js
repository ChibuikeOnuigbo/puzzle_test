"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {firstPerson}=require("./first-person-driver"),M=require("../../src/engine/OrchardRunoff"),S=require("../../src/engine/OrchardRunoffSpace");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_ORCHARD_PROOF,compact=process.argv.includes("--compact");
async function attempt(b,mobile){
 const p=await b.newPage({viewport:{width:mobile?360:compact?760:1280,height:mobile||!compact?790:540},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const box=p.locator(".bell-walk"),d=firstPerson(p,box,"__runoffNative",{touch:mobile,eye:1.60,pitchLimits:[-1.47,.9],touchSteps:3,directTap:true});
 // This checks game travel distance, not test-computer frame throughput.
 // A slow software renderer may miss several desktop display intervals.
 const walk=async (fn,arg)=>{
    const ready=()=>p.waitForFunction(fn,arg,{timeout:38000,polling:mobile?32:70});
    if(!mobile){await p.keyboard.down("KeyW");try{await ready();}finally{await p.keyboard.up("KeyW");}return;}
    const loc=await box.locator('[data-bell-move="up"]').boundingBox(),c=await p.context().newCDPSession(p);
    a.ok(loc);
    try{
      await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:loc.x+loc.width*.5,y:loc.y+loc.height*.5,id:12}]});
      await ready();
    }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
 };

 try{
  await p.addInitScript(compact=>{window.__QA__=true;window.__QA_COMPACT=compact;},compact);
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await d.use(p.locator("#btn-full-survey"));
  await d.wait(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  if(!await p.evaluate(()=>typeof OrchardRunoffNative!=="undefined"))for(const file of ["src/engine/OrchardRunoff.js","src/engine/OrchardRunoffSpace.js","js/orchard-runoff-native.js"])await p.addScriptTag({url:url+"/"+file});
  a.equal(await p.evaluate(mobile=>{
    Settings.set("quality",mobile?"low":globalThis.__QA_COMPACT?"medium":"high");Settings.set("master",0);Settings.set("reducedMotion",true);
    window.labOrchard=OrchardRunoff.session(0);
    return OrchardRunoffNative.open(window.labOrchard);
  },mobile),true);
  await d.canvas.waitFor();const mark=async tag=>{if(process.env.HOUSE17_ORCHARD_TRACE==="1")console.log("STEP",mobile?"phone":"desktop",tag,JSON.stringify(await d.state()));};
  await d.wait(()=>window.__runoffNative?.at===0);
  const lamp=box.getByRole("button",{name:"Flashlight",exact:true});
  const lampRect=await lamp.boundingBox(),boardRect=await box.getByRole("button",{name:"Select the long board"}).boundingBox();
  a.ok(lampRect&&boardRect&&lampRect.width>=43&&boardRect.width>=43);
  a.ok(lampRect.x+lampRect.width<=boardRect.x+1||boardRect.x+boardRect.width<=lampRect.x+1||
       lampRect.y+lampRect.height<=boardRect.y+1||boardRect.y+boardRect.height<=lampRect.y+1);
  await d.look(5.85,2.60,1.35);
  await d.wait(()=>window.__runoffNative?.seen===true);
  if(mobile)await d.use(lamp);else await p.keyboard.press("KeyF");
  await d.wait(()=>window.__runoffNative?.lit===false&&window.__runoffNative?.seen===false);
  a.equal(await lamp.getAttribute("aria-pressed"),"false");
  if(mobile)await d.use(lamp);else await p.keyboard.press("KeyF");
  await d.wait(()=>window.__runoffNative?.lit===true&&window.__runoffNative?.seen===true);
  await mark("lamp restrains the watcher only while lit");
  await d.use(box.getByRole("button",{name:"Select the long board"}));
  await d.wait(()=>window.__runoffNative?.slot===1);
  const e=M.edition(0),edge=S.deck(e,1),start=S.station(e,0),end=S.station(e,2);
  await d.look(start.x+edge.u[0]*.22,start.z+edge.u[1]*.22,.23);
  await d.wait(()=>document.querySelector("[data-bell-view-cue]")?.textContent.includes("Fit the long board"));
  if(mobile)await d.use(box.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
  await d.wait(()=>window.__runoffNative?.on[1]===1);await mark("long board mounted at bank");
  await d.look(end.x+edge.u[0]*.08,end.z+edge.u[1]*.08,1.60);
  await walk(([id,x,z])=>{const p=window.__runoffNative;
    return p.at===id&&Math.hypot(p.x-x,p.z-z)<.174;},[end.id,end.x,end.z]);
  a.equal(await box.getAttribute("data-walk-shelter"),"true");await mark("arrived high stone");
  const choose=async n=>{
    if((await d.state()).slot!==n)await d.use(box.getByRole("button",{name:"Select the long board"}));
    await d.wait(s=>window.__runoffNative.slot===s,n);
  };
  const press=async()=>{
    if(mobile)await d.use(box.getByRole("button",{name:"Examine",exact:true}));
    else await p.keyboard.press("KeyE");
  };
  async function touch(edgeId,at,op){
    const a=S.station(e,at),edge=S.deck(e,edgeId),dir=edge.a.id===at?1:-1;
    const lifting=op==="Lift this end";
    if(lifting){
      let stable=false;
      // Some touch releases arrive one render frame late. Step inward
      // if the released pose would still be relying on that board.
      for(let i=0;i<6;i++){
        const v=await d.state();
        if(S.canLift(e,{on:v.on},v,v.on.indexOf(edgeId))){stable=true;break;}
        await d.look(a.x,a.z,1.6);
        await walk(([x,z])=>{const p=window.__runoffNative;return Math.hypot(p.x-x,p.z-z)<.108;},[a.x,a.z]);
      }
      if(!stable)throw Error("The player's feet are still relying on the plank");
    }
    await d.look(a.x+edge.u[0]*.22*dir,a.z+edge.u[1]*.22*dir,.23);
    await d.wait(([edge,action])=>window.__runoffNative?.focus?.edge===edge&&window.__runoffNative?.focus?.action===action,[edgeId,lifting?"remove":"lay"]);
    await press();
    await d.wait(([edge,removed])=>window.__runoffNative?.on.includes(edge)!==removed,[edgeId,lifting]);
    await mark("used "+op+" at "+at+" to "+edgeId);
  }
  const go=async (to)=>{
    const target=S.station(e,to),src=await d.state(),dx=target.x-src.x,dz=target.z-src.z,m=Math.hypot(dx,dz);
    await d.look(target.x+dx/m*.33,target.z+dz/m*.33,1.6);
    await walk(([id,x,z])=>{const p=window.__runoffNative;
      return p.at===id&&Math.hypot(p.x-x,p.z-z)<.174;},[to,target.x,target.z]);
    await mark("arrived "+to);
  };
  await choose(0);await touch(3,2,"Fit the short");await go(3);
  a.equal(await box.getAttribute("data-walk-shelter"),"true","the physical fork screen is a safe planning pocket");
  await go(2);
  await touch(1,2,"Lift this end");await go(3);await touch(3,3,"Lift this end");
  await touch(4,3,"Fit the short");await go(4);
  await choose(1);await touch(5,4,"Fit the long");await go(5);
  const terminal=S.station(e,5);
  await d.look(terminal.x-.025,terminal.z-.108,.87);
  await d.wait(()=>document.querySelector("[data-bell-view-cue]")?.textContent.includes("Take the flood tab"));
  await press();
  await d.wait(()=>window.__runoffNative.filed);
  if(out)await d.canvas.screenshot({path:out+"/orchard-native-"+(mobile?"phone":"desktop")+".png"});
  await d.use(p.getByRole("button",{name:"Room view",exact:true}));await box.waitFor({state:"hidden"});
  a.deepEqual(await p.evaluate(()=>window.labOrchard.s.on),[4,5]);
  a.ok(await p.evaluate(()=>window.labOrchard.s.filed));
  a.deepEqual(errors,[]);
  console.log("PASS native entire Orchard crossing, physical board reuse, reeds and retained receipt",mobile?"phone":"desktop");
 }catch(e){console.error(await p.evaluate(()=>({trace:window.__runoffNative,cue:document.querySelector("[data-bell-view-cue]")?.textContent,room:State.get().room})),errors);throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding"]});
 try{if(!process.argv.includes("--phone-only"))await attempt(browser,false);if(!process.argv.includes("--desktop-only"))await attempt(browser,true);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
