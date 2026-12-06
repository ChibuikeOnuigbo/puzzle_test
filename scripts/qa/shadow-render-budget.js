"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({viewport:{width:1000,height:740},reducedMotion:"reduce"}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    window.__QA__=true;
    // Supply a controlled slow animation cadence. Only the native view's
    // frame function is delayed, not input, state or the measured interval.
    const raf=requestAnimationFrame.bind(window),caf=cancelAnimationFrame.bind(window),pending=new Map();
    let index=1e8;
    window.requestAnimationFrame=fn=>{
      if(fn.name!=="step"||!document.querySelector(".bell-walk"))return raf(fn);
      const key=++index;
      pending.set(key,setTimeout(()=>{
        pending.delete(key);raf(fn);
      },51));
      return key;
    };
    window.cancelAnimationFrame=id=>{
      if(pending.has(id)){clearTimeout(pending.get(id));pending.delete(id);}
      else caf(id);
    };
  });
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning());
  await p.evaluate(()=>{
    Settings.set("quality","high");Settings.set("fog",false);Settings.set("master",0);Settings.set("reducedMotion",true);
    State.setFlag("entered");State.get().counts.code="1413";const seed=State.get().counts.code;
    const e=PinPocket.edition(seed);
    for(let a=0;a<2;a++)for(let t=0;t<4;t++){
      const save={source:true,seen:true,axis:a,turn:t,closed:true,held:true,done:true};
      if(PinPocket.init(e,save).done)State.setFlag("pin-pocket-v1",save);
    }
    State.setFlag("coat-shade-v1",{coat:2,stop:-1});State.setRoom("coatrail");Rooms.render();Game.refreshHUD();
  });
  await p.locator('#hotspots [data-hs="coat-walk"]').click();
  const scene=p.locator(".bell-walk"),cv=scene.locator("canvas");
  await cv.waitFor();
  await p.waitForFunction(()=>+document.querySelector(".bell-walk").dataset.walkRenderScale<1);
  const draw=()=>cv.evaluate(el=>({w:el.width,h:el.height,scale:Number(el.closest(".bell-walk").dataset.walkRenderScale)}));
  const first=await draw();a.ok(first.w<640&&first.h<360);
  a.ok(Math.abs(first.w/first.h-16/9)<.012);
  const before=await p.evaluate(()=>window.__coatWalk?.z);
  await p.keyboard.down("KeyW");
  try{await p.waitForFunction(z=>window.__coatWalk?.z>z+.25,before);}finally{await p.keyboard.up("KeyW");}
  a.equal(await p.evaluate(()=>State.flag("coat-shade-v1").stop),-1,"a buffer change cannot mount a coat");
  await p.keyboard.press("Escape");await scene.waitFor({state:"hidden"});
  a.equal(await p.evaluate(()=>State.get().room),"coatrail");a.deepEqual(errors,[]);
  console.log("PASS sustained slow canvas adapts while keeping aspect, actual movement and case state");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
