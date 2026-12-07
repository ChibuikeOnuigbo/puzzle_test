"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core"),
 {mkdirSync}=require("node:fs"),sharp=require("sharp"),D=require("../../src/engine/DressersDouble");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const out=process.env.HOUSE17_MOON_PROOF;
const visual=async(an,bn)=>{
 const a=await sharp(an).raw().toBuffer({resolveWithObject:true}),b=await sharp(bn).raw().toBuffer();
 let hit=0,dark=0,red=0,blue=0;
 for(let i=0;i<b.length;i+=a.info.channels){
   const dr=a.data[i]-b[i],dg=a.data[i+1]-b[i+1],db=a.data[i+2]-b[i+2];
   if(db>3){hit++;red+=dr;blue+=db;}
   else if(Math.abs(dr)<=1&&Math.abs(dg)<=1&&Math.abs(db)<=1)dark++;
 }
 assert.ok(hit>a.info.width*a.info.height*.015,"cool light visibly reaches the wall and floor");
 assert.ok(dark>a.info.width*a.info.height*.25,"remote surfaces stay out of the beam");
 assert.ok(blue>red*1.6,"blue spill dominates red");
 return {pixelsLit:hit,pixelsUnchanged:dark};
};
async function run(b,quality,seed){
 const p=await b.newPage({viewport:{width:1280,height:820},reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(String(e)));p.on("console",c=>{if(c.type()==="error")errors.push(c.text());});
 await p.addInitScript(()=>{
   window.__QA__=true;
   const proto=WebGLRenderingContext.prototype,lookup=proto.getUniformLocation,writes=proto.uniform3fv,known=new WeakSet();
   proto.getUniformLocation=function(program,name){const u=lookup.call(this,program,name);if(u&&name==="practicalPower")known.add(u);return u;};
   proto.uniform3fv=function(u,v){
     if(known.has(u)){
       window.__moonPower=Array.from(v);
       if(window.__cutMoon&&v.length===3){v=Float32Array.from(v);v[2]=0;}
     }
     return writes.call(this,u,v);
   };
 });
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await p.locator("#btn-full-survey").click();
   await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning());
   await p.evaluate(({seed,quality,save})=>{
     Settings.set("quality",quality);Settings.set("reducedMotion",true);Settings.set("master",0);
     State.setFlag("entered");State.get().counts.code=String(seed);State.setFlag("dressers-double",save);
     State.setRoom("dressersorting");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,quality,save:{...D.relief(D.edition(seed)),seen:3,tray:"intact",filed:true}});
   await p.locator('#hotspots [data-hs="gs-entry"]').click();
   await p.waitForFunction(()=>State.get().room==="glasssiding"&&!Rooms.transitioning());
   await p.locator('#hotspots [data-hs="gs-world"]').click();
   const canvas=p.locator(".bell-walk canvas");await canvas.waitFor();
   await p.waitForFunction(()=>!!window.__glassNative);
   await p.keyboard.press("KeyF");
   await p.waitForFunction(()=>window.__glassNative?.lamp===false);
   const direction=await p.evaluate(()=>{
     const v=window.__glassNative,e=GlassSiding.edition(State.get().counts.code);
     const point=GlassNativeArt.forEdition(e).practicals[2];
     return {d:Math.atan2(point.x-v.x,point.z-v.z)-v.yaw,tint:point.tint};
   });
   assert.deepEqual(direction.tint,[.37,.63,1]);
   const c=await canvas.boundingBox();
   const d=Math.atan2(Math.sin(direction.d),Math.cos(direction.d))/.008;
   await p.mouse.move(c.x+(c.width-d)/2,c.y+c.height*.46);
   await p.mouse.down();await p.mouse.move(c.x+(c.width+d)/2,c.y+c.height*.46,{steps:9});await p.mouse.up();
   if(quality==="high"){
     await p.waitForFunction(()=>window.__moonPower?.[2]>.44);
     const both=await canvas.screenshot(out?{path:out+"/window-spill.png"}:{});
     await p.evaluate(()=>{window.__cutMoon=true;});
     await p.waitForTimeout(180);
     const without=await canvas.screenshot(out?{path:out+"/window-occluded.png"}:{});
     console.log("PASS",quality,"stable directed light with flashlight off",await visual(both,without));
   }else{
     assert.equal(await p.evaluate(()=>window.__moonPower),undefined);
     if(out)await canvas.screenshot({path:out+"/window-low.png"});
     console.log("PASS",quality,"visible window without costly multi-light shader");
   }
   assert.deepEqual(errors,[]);
 }finally{await p.close();}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await run(b,"high",4120);await run(b,"low",4119);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
