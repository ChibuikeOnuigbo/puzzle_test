"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
async function scene(b,width,motion){
 const mobile=width<=600,p=await b.newPage({viewport:{width,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:motion}),errors=[];
 const tap=x=>mobile?x.tap():x.press("Enter");
 p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 try{
  await p.addInitScript(()=>{
    window.__QA__=true;window.wardFrameTrace=[];
    const fn=WebGLRenderingContext.prototype.texSubImage2D;
    WebGLRenderingContext.prototype.texSubImage2D=function(...args){
      const image=args.at(-1);
      if(image instanceof HTMLCanvasElement&&image.width===92&&image.height===132){
        const frames=Array.from({length:24},(_,i)=>WardGiant.sprite(i,Settings.get("quality")));
        window.wardFrameTrace.push(frames.indexOf(image));
      }
      return fn.apply(this,args);
    };
  });
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await tap(p.locator("#btn-full-survey"));
  await p.evaluate(motion=>{
   Object.entries({master:0,quality:motion==="reduce"?"low":"high",fog:false,tiredness:false,reducedMotion:motion==="reduce"}).forEach(([k,v])=>Settings.set(k,v));
   State.setFlag("entered");State.setFlag("tether-court",{items:{witness:"inventory"},next:2,tethers:true});
   const m=LongWard(PardonMeter,LongWardGeometry),s=m.fresh();
   Object.assign(s,{slat:true,felt:true,rubbed:true,hingeSeen:true,attached:true,crossed:true,bed:0});
   State.setFlag("long-ward",m.pack(s));State.setRoom("longbed");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },motion);
  await tap(p.locator('#scene-holder .hotspot[data-hs="lw-world"]'));
  const cv=p.locator(".bell-walk canvas");await cv.waitFor();
  await p.waitForFunction(()=>window.wardFrameTrace.length>0);
  const first=await p.evaluate(()=>window.wardFrameTrace.slice());
  a.ok(first.every(i=>i>=0&&i<24));
  a.ok(first.every(i=>motion==="reduce"?i<8:i>=8));
  if(!mobile&&process.env.HOUSE17_GIANT_WORLD){
    await p.keyboard.press("KeyC");
    await p.keyboard.down("KeyW");
    try{await p.waitForFunction(()=>window.__wardGiantPose?.z>1.86);}
    finally{await p.keyboard.up("KeyW");}
    await p.keyboard.down("KeyD");
    try{await p.waitForFunction(()=>window.__wardGiantPose?.x>.62);}
    finally{await p.keyboard.up("KeyD");}
    const r=await cv.boundingBox();
    await p.mouse.move(r.x+r.width*.50,r.y+r.height*.61);
    await p.mouse.down();await p.mouse.move(r.x+r.width*.37,r.y+r.height*.44,{steps:9});await p.mouse.up();
    await p.waitForFunction(()=>{
      const p=window.__wardGiantPose;
      return p?.actor&&p.actor.x>-1.66&&p.actor.x<-1.22&&p.z<2.84;
    },undefined,{timeout:14500,polling:25});
    await cv.screenshot({path:process.env.HOUSE17_GIANT_WORLD});
  }
  a.equal(await cv.evaluate(e=>e.getContext("webgl").getError()),0);
  await cv.evaluate(e=>e.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
  await cv.waitFor({state:"hidden"});
  a.equal(await p.evaluate(()=>State.get().room),"longbed");
  a.equal(await p.evaluate(()=>State.flag("long-ward").crossed),true);
  a.deepEqual(errors,[]);
  console.log("PASS ward renderer",width,motion,first);
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});try{await scene(b,1280,"no-preference");await scene(b,360,"reduce");}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
