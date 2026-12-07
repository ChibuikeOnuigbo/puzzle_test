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
        const m=window.wardFrames||(window.wardFrames=new WeakMap());
        if(!m.has(image)){
          for(let i=0;i<WardGiant.frameCount;i++)m.set(WardGiant.sprite(i,Settings.get("quality")),i);
        }
        window.wardFrameTrace.push(m.get(image));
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
  const marks=await p.evaluate(()=>window.__wardGiantPose?.traces);
  a.equal(marks,motion==="reduce"?16:104,"floor stains and plaster follow native quality");

  const first=await p.evaluate(()=>window.wardFrameTrace.slice());
  a.ok(first.every(i=>i>=0&&i<104));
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
    await p.mouse.down();await p.mouse.move(r.x+r.width*.50-96,r.y+r.height*.61-81,{steps:9});await p.mouse.up();
    await p.waitForFunction(()=>{
      const p=window.__wardGiantPose;
      return p?.actor&&p.actor.x>-1.62&&p.actor.x<.1&&p.z<2.84;
    },undefined,{timeout:30000,polling:36});
    await cv.screenshot({path:process.env.HOUSE17_GIANT_WORLD});
    const clips=process.env.HOUSE17_GIANT_CLIP;
    if(clips){
      const fs=require("node:fs"),instants=[],cdp=await p.context().newCDPSession(p);
      cdp.on("Page.screencastFrame",({data,metadata,sessionId})=>{
        cdp.send("Page.screencastFrameAck",{sessionId}).catch(()=>{});
        instants.push({data,secs:metadata.timestamp??Date.now()/1000});
      });
      await cdp.send("Page.startScreencast",{format:"jpeg",quality:78,maxWidth:960,maxHeight:600,everyNthFrame:1});
      await new Promise(resolve=>setTimeout(resolve,3600));
      await cdp.send("Page.stopScreencast");await cdp.detach();
      a.ok(instants.length>=8,"a real-time cast captured a moving canvas");
      const meta=instants.map(({data,secs},n)=>{
        const png=`cast-${String(n).padStart(3,"0")}.jpg`;
        fs.writeFileSync(`${clips}/${png}`,Buffer.from(data,"base64"));
        return {png,secs};
      });
      fs.writeFileSync(`${clips}/cast-instants.json`,JSON.stringify(meta,null,2));
    }
    const observed=await p.evaluate(()=>window.wardFrameTrace.slice());
    a.ok(new Set(observed.map(n=>Math.floor(n/8))).size>=5,"actual patrol played multiple gait frames");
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
