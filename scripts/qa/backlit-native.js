"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const R=require("../../src/engine/StilledReel"),S=require("../../src/engine/BacklitAlibiSpatial"),M=require("../../src/engine/BacklitAlibi");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_ALIBI_NATIVE_PROOF;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x)),refs=Object.fromEntries(S.fittings.map(f=>[f.id,f]));
async function test(browser,mode){
 const touch=mode==="phone",fallback=mode==="fallback",seed=touch?4203:4121;
 const p=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce",
   ...(out&&mode==="desktop"&&process.env.HOUSE17_ALIBI_NATIVE_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(String(e)));p.on("console",c=>{if(c.type()==="error")errors.push(c.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 await p.addInitScript(fallback=>{
   window.__QA__=true;
   if(fallback){
     const ctx=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(t,...args){return t==="webgl"?null:ctx.call(this,t,...args);};
   }
   const proto=WebGLRenderingContext.prototype,find=proto.getUniformLocation,send=proto.uniform3fv,source=new WeakSet(),power=new WeakSet();
   proto.getUniformLocation=function(program,key){
     const u=find.call(this,program,key);
     if(u&&key==="practicalSources[0]")source.add(u);
     if(u&&key==="practicalPower")power.add(u);
     return u;
   };
   proto.uniform3fv=function(u,v){
     if(source.has(u))window.__backlitLamp=Array.from(v).slice(3,6);
     if(power.has(u))window.__backlitPower=v[1];
     return send.call(this,u,v);
   };
 },fallback);
 const use=l=>touch?l.tap():l.click();
 const spot=id=>p.locator('#hotspots [data-hs="ba-'+id+'"]'),walk=p.locator(".bell-walk"),canvas=walk.locator("canvas");
 const state=()=>p.evaluate(()=>window.__backlitNative);
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:12000,polling:25});
 const where=id=>wait(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const shot=async n=>{if(out)await p.screenshot({path:out+"/"+mode+"-"+n+".png"});};
 async function look(x,z,y=S.eye){
   for(let r=0;r<10;r++){
     const v=await state(),da=wrap(Math.atan2(x-v.x,z-v.z)-v.yaw),dp=Math.atan2(y-S.eye,Math.hypot(x-v.x,z-v.z))-v.pitch;
     if(Math.abs(da)<.036&&Math.abs(dp)<.038)return;
     const rect=await canvas.boundingBox(),dx=Math.max(-rect.width*.71,Math.min(rect.width*.71,da/.008)),
       dy=Math.max(-rect.height*.65,Math.min(rect.height*.65,-dp/.006));
     const x0=rect.x+(rect.width-dx)/2,y0=rect.y+(rect.height-dy)/2;
     if(touch){
       const c=await p.context().newCDPSession(p);
       try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:5}]});
         for(let i=1;i<=7;i++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+dx*i/7,y:y0+dy*i/7,id:5}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
       }finally{await c.detach();}
     }else{
       await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+dx,y0+dy,{steps:7});await p.mouse.up();
     }
   }
   a.fail("Native aim did not reach "+[x,y,z]+": "+JSON.stringify(await state()));
 }
 async function hold(fn,arg){
   if(!touch){await p.keyboard.down("KeyW");try{await wait(fn,arg);}finally{await p.keyboard.up("KeyW");}return;}
   const r=await walk.locator('[data-bell-move="up"]').boundingBox(),c=await p.context().newCDPSession(p);
   try{
     await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:6}]});
     await wait(fn,arg);
   }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
 }
 async function advance(axis,to){
   const v=await state(),dir=Math.sign(to-v[axis]);
   if(Math.abs(to-v[axis])<.065)return;
   await look(axis==="x"?to+dir*2:v.x,axis==="z"?to+dir*2:v.z);
   await hold(([axis,to,dir])=>{const value=window.__backlitNative?.[axis];return Number.isFinite(value)&&(value-to)*dir>=0;},[axis,to,dir]);
 }
 async function action(id){
   const f=refs[id];await look(f.x,f.z,f.y);
   await wait(s=>document.querySelector("[data-bell-view-cue]")?.textContent.includes(s),f.label);
   if(touch)await walk.getByRole("button",{name:"Examine",exact:true}).tap();
   else await p.keyboard.press("KeyE");
 }
 async function set(id,choice){
   let n=0;
   while((await state())[id]!==choice&&n++<3){
     const v=await state();
     await action(id);await wait(([id,before])=>window.__backlitNative[id]!==before,[id,v[id]]);
   }
   a.equal((await state())[id],choice);
 }
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await where("porch");
   const e=R.edition(seed),mark=1<<e.stale;
   await p.evaluate(({seed,save,touch})=>{
     Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("fog",false);Settings.set("reducedMotion",true);
     State.setFlag("entered");State.get().counts.code=String(seed);
     State.setFlag("mile-of-rain",{proof:true});State.setFlag("transom-watch",{proof:true,opened:true});
     State.setFlag("stilled-reel",save);State.setRoom("reelbay");Rooms.render();Game.refreshHUD();
   },{seed,touch,save:{feed:e.stale,earlySeen:mark,lateSeen:mark,sample:{feed:e.stale,slot:e.actual[e.stale]},filed:true}});
   await use(p.locator("#nav-right"));await where("backlitalibi");
   await use(spot("world"));
   if(fallback){
     await wait(()=>document.querySelector("#room-feedback")?.textContent.includes("same lamp and shadows are playable"));
     a.equal(await walk.count(),0);await use(spot("arm"));a.equal(await p.locator("[data-ba-shadow]").count(),2);
     a.deepEqual(errors,[]);console.log("PASS no WebGL uses the same illustrated puzzle");return;
   }
   await canvas.waitFor();await wait(()=>!!window.__backlitNative);
   const start=await state();a.ok(start.z<-2.30);
   await advance("x",-1.54);
   await action("arm");await wait(()=>window.__backlitNative.armed);
   if(!touch){await wait(()=>window.__backlitPower>.78);a.ok(await p.evaluate(()=>Math.abs(window.__backlitLamp[0])<.01));}
   const goal=M.edition(seed);
   await set("lamp",goal.lamp);await set("a",goal.a);
   if(!touch)await wait(x=>Math.abs(window.__backlitLamp[0]-x)<.001,goal.lamp*.32);
   await advance("x",.94);await advance("z",-2.11);
   await set("b",goal.b);
   await look(0,2.6,1.33);await shot("live-matching-shadows");
   const old=await state();await use(p.locator(".bell-walk-popup").getByRole("button",{name:"Room view",exact:true}));
   await walk.waitFor({state:"hidden"});
   a.match(await p.locator("[data-ba-reading]").getAttribute("aria-label"),/Near shadow on its registration, far shadow on its registration/);
   await use(spot("world"));await wait(()=>!!window.__backlitNative);
   const resumed=await state();a.ok(Math.hypot(resumed.x-old.x,resumed.z-old.z)<.085);
   await advance("x",2.42);await advance("z",.26);
   await action("expose");await wait(()=>window.__backlitNative.printed);
   await advance("x",3.14);await advance("z",.90);
   await action("take");await wait(()=>window.__backlitNative.filed);
   await shot("actual-plate");
   await advance("z",-2.35);
   if(!touch){
     await advance("x",.58);
     const offset=await state();
     await look(offset.x,-5,1.57);
     await p.keyboard.down("KeyW");
     try{await wait(()=>window.__backlitNative?.z<-3.00);await p.waitForTimeout(260);}
     finally{await p.keyboard.up("KeyW");}
     const stopped=await state();
     a.equal(stopped.room,"studio");
     a.ok(stopped.z>-3.24&&stopped.z<-3.00,"offset player must stop at the real jamb");
     a.ok(Math.hypot(stopped.x-.65,stopped.z+3.25)>=S.radius);
     await shot("real-jamb-contact");
   }
   await advance("x",0);
   const v=await state();await look(v.x,-5,1.57);
   await hold(()=>!document.querySelector(".bell-walk"));
   await where("reelbay");
   const exact=await p.evaluate(()=>State.flag("backlit-alibi"));
   a.equal(exact.filed,true);a.deepEqual(errors,[]);
   console.log("PASS",mode,"real movement, mounted controls, shared shadow proof, resume and walked open exit");
 }catch(e){console.log("Stopped pose:",await state().catch(()=>null));throw e;}
 finally{const v=p.video();await p.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["desktop","phone","fallback"])await test(b,mode);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
