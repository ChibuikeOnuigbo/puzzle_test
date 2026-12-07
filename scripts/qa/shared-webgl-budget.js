"use strict";
/* Count actual browser WebGL calls on the authored Transom scene before
   and after the renderer change. Call counts, not a device FPS promise. */
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
const mode=process.env.HOUSE17_RENDER_EXPECT||"cached";
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
  await p.addInitScript(()=>{
   const methods=["getUniformLocation","getAttribLocation","bufferData","bufferSubData","drawArrays","getError","viewport","texImage2D","texSubImage2D"];
   const tracked=new WeakMap();
   window.__wardGlCount=el=>{
    const gl=el.getContext("webgl"),m=tracked.get(gl)||{};
    return Object.fromEntries(methods.map(k=>[k,m[k]||0]));
   };
   for(const k of methods){
    const native=WebGLRenderingContext.prototype[k];
    WebGLRenderingContext.prototype[k]=function(...args){
     const n=tracked.get(this)||Object.create(null);n[k]=(n[k]||0)+1;tracked.set(this,n);
     return native.apply(this,args);
    };
   }
  });
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await p.locator("#btn-full-survey").press("Enter");
  await p.evaluate(()=>{
   Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}).forEach(([k,v])=>Settings.set(k,v));
   State.setFlag("entered");State.setFlag("last-procession",{proof:true});
   State.setFlag("bell-exchange",{proof:true});State.setFlag("mile-of-rain",{proof:true});
   State.setFlag("transom-watch",{...TransomWatch.fresh(),joined:true,hoodStock:true,cord:true,screen:2,hood:0,profileSeen:true,shadeSeen:true});
   State.get().counts.code="6005";State.setRoom("transomcross");Dialogue.clear();Rooms.render();Game.refreshHUD();
  });
  await p.locator('#scene-holder .hotspot[data-hs="transom-world"]').press("Enter");
  const canvas=p.locator(".bell-walk canvas");await canvas.waitFor();
  await p.waitForFunction(()=>{
    const cv=document.querySelector(".bell-walk canvas");
    return cv&&window.__wardGlCount(cv).drawArrays>=12;
  });
  const first=await canvas.evaluate(cv=>window.__wardGlCount(cv));
  await p.waitForFunction(prior=>window.__wardGlCount(document.querySelector(".bell-walk canvas")).drawArrays>=prior+48,first.drawArrays);
  const later=await canvas.evaluate(cv=>window.__wardGlCount(cv));
  const delta=Object.fromEntries(Object.keys(first).map(k=>[k,later[k]-first[k]]));
  a.ok(delta.drawArrays>=48);
  if(mode==="cached"){
   a.equal(delta.getUniformLocation,0);a.equal(delta.getAttribLocation,0);
   a.equal(delta.bufferData,0);a.equal(delta.viewport,0);
   a.ok(delta.bufferSubData>=32);
  }else{
   a.ok(delta.getUniformLocation>100&&delta.getAttribLocation>48);
   a.ok(delta.bufferData>32&&delta.viewport>0);
  }
  if(process.env.HOUSE17_RENDER_SCREEN)await canvas.screenshot({path:process.env.HOUSE17_RENDER_SCREEN});
  await p.setViewportSize({width:360,height:800});
  await p.waitForFunction(()=>document.querySelector(".bell-walk canvas")?.height===480);
  await p.waitForFunction(n=>window.__wardGlCount(document.querySelector(".bell-walk canvas")).viewport>n,later.viewport);
  await canvas.evaluate(cv=>cv.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
  await p.locator(".bell-walk").waitFor({state:"hidden"});
  a.equal(await p.evaluate(()=>State.get().room),"transomcross");
  a.equal(await p.evaluate(()=>State.flag("transom-watch").screen),2);
  a.deepEqual(errors,[]);console.log(JSON.stringify({mode,delta,portraitCanvas:[384,480],contextLoss:"continued in the same room without lost rail state"}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
