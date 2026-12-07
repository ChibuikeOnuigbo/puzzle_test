"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
async function sample(b,motion,quality,mobile=false){
 const p=await b.newPage({viewport:mobile?{width:360,height:790}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:motion}),errors=[];
 const use=x=>mobile?x.tap():x.press("Enter");
 p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 try{
  await p.addInitScript(()=>{
   window.pointCalls=[];window.triCount=0;window.motePixelDiff=null;
   const draw=WebGLRenderingContext.prototype.drawArrays;
   WebGLRenderingContext.prototype.drawArrays=function(mode,start,count){
    if(mode!==this.POINTS){window.triCount++;return draw.call(this,mode,start,count);}
    window.pointCalls.push({count,depth:this.isEnabled(this.DEPTH_TEST),blend:this.isEnabled(this.BLEND),mask:this.getParameter(this.DEPTH_WRITEMASK)});
    if(window.motePixelDiff!==null)return draw.call(this,mode,start,count);
    const w=this.drawingBufferWidth,h=this.drawingBufferHeight;
    const before=new Uint8Array(w*h*4),after=new Uint8Array(before.length);
    this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,before);
    const result=draw.call(this,mode,start,count);
    this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,after);
    let changed=0;
    for(let i=0;i<before.length;i+=4)if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2])changed++;
    window.motePixelDiff=changed;
    return result;
   };
  });
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await use(p.locator("#btn-full-survey"));
  await p.evaluate(({quality,motion})=>{
   Object.entries({master:0,fog:false,tiredness:false,reducedMotion:motion==="reduce",quality}).forEach(([k,v])=>Settings.set(k,v));
   State.setFlag("entered");State.setFlag("last-procession",{proof:true});
   State.setFlag("bell-exchange",{proof:true});State.setFlag("mile-of-rain",{proof:true});
   State.setFlag("transom-watch",{...TransomWatch.fresh(),joined:true,hoodStock:true,cord:true,screen:2,hood:0,profileSeen:true,shadeSeen:true});
   State.get().counts.code="6005";State.setRoom("transomcross");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{quality,motion});
  await use(p.locator('#scene-holder .hotspot[data-hs="transom-world"]'));
  const cv=p.locator(".bell-walk canvas");await cv.waitFor();
  await p.waitForFunction(()=>window.triCount>20);
  const calls=await p.evaluate(()=>window.pointCalls.slice());
  const enabled=motion!=="reduce"&&quality!=="low";
  if(enabled){
   a.ok(calls.length>0);
   a.ok(calls.every(q=>q.count>0&&q.count<=176&&q.depth&&q.blend&&!q.mask));
   const pixels=await p.evaluate(()=>window.motePixelDiff);
   a.ok(pixels>0&&pixels<950,"the beam should show restrained but real dust pixels, got "+pixels);
   console.log("Scoped pixel change",pixels);
   if(process.env.HOUSE17_MOTES_SHOT&&!mobile)await cv.screenshot({path:process.env.HOUSE17_MOTES_SHOT});
   const toggle=p.locator("[data-bell-toggle]");await use(toggle);a.equal(await toggle.getAttribute("aria-pressed"),"false");
   const first=await p.evaluate(()=>[window.triCount,window.pointCalls.length]);
   await p.waitForFunction(q=>window.triCount>q+16,first[0]);a.equal(await p.evaluate(()=>window.pointCalls.length),first[1]);
   await use(toggle);await p.waitForFunction(n=>window.pointCalls.length>n,first[1]);
   a.equal(await cv.evaluate(c=>c.getContext("webgl").getError()),0);
   await cv.evaluate(c=>c.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
   await cv.waitFor({state:"hidden"});a.equal(await p.evaluate(()=>State.get().room),"transomcross");
   a.equal(await p.evaluate(()=>State.flag("transom-watch").screen),2);
  }else a.deepEqual(calls,[]);
  a.deepEqual(errors,[]);
  console.log("PASS torch motes",motion,quality,mobile?"360-touch":"desktop",calls.length?"world-space, depth/blend, toggle and loss":"disabled, no points");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});try{
 await sample(b,"no-preference","high");
 await sample(b,"no-preference","low");
 await sample(b,"reduce","high");
 await sample(b,"no-preference","high",true);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
