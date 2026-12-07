"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const D=require("../../src/engine/DressersDouble"),url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_GLASS_NATIVE_PROOF;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function run(b,mode){
 const touch=mode==="phone",fallback=mode==="fallback",seed=touch?4119:4120;
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce",
   ...(out&&mode==="desktop"&&process.env.HOUSE17_GLASS_NATIVE_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 await p.addInitScript(fallback=>{
   window.__QA__=true;
   const gl=WebGLRenderingContext.prototype;
   if(fallback){
     const f=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type, ...args){
       const g=f.call(this,type,...args);
       if(type==="webgl"&&g){
         const read=g.getContextAttributes.bind(g);
         g.getContextAttributes=()=>({...read(),stencil:false});
       }
       return g;
     };
   }
   const d=gl.drawArrays;
   gl.drawArrays=function(...args){
     if(window.__glassProof&& !window.__glassStencilled && this.isEnabled(this.STENCIL_TEST)&&!this.isEnabled(this.DEPTH_TEST)&&this.getParameter(this.STENCIL_FUNC)===this.EQUAL)
       window.__glassStencilled=true;
     return d.call(this,...args);
   };
 },fallback);
 const act=l=>touch?l.tap():l.click();
 const spot=k=>p.locator('#hotspots [data-hs="gs-'+k+'"]');
 const box=p.locator(".bell-walk"),canvas=box.locator("canvas");
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:12000,polling:24});
 const state=()=>p.evaluate(()=>window.__glassNative);
 const stage=id=>wait(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const shot=async key=>{if(out)await p.screenshot({path:out+"/"+mode+"-"+key+".png"});};
 async function look(x,z,y=1.57){
   for(let round=0;round<10;round++){
     const v=await state(),da=wrap(Math.atan2(x-v.x,z-v.z)-v.yaw),db=Math.atan2(y-1.57,Math.hypot(x-v.x,z-v.z))-v.pitch;
     if(Math.abs(da)<.041&&Math.abs(db)<.039)return;
     const rect=await canvas.boundingBox(),dx=Math.max(-rect.width*.75,Math.min(rect.width*.75,da/.008)),dy=Math.max(-rect.height*.66,Math.min(rect.height*.66,-db/.006));
     const x0=rect.x+(rect.width-dx)/2,y0=rect.y+(rect.height-dy)/2,n=6;
     if(touch){
       const c=await p.context().newCDPSession(p);
       try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:2}]});
         for(let i=1;i<=n;i++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+dx*i/n,y:y0+dy*i/n,id:2}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
       }finally{await c.detach();}
     }else{
       await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+dx,y0+dy,{steps:n});await p.mouse.up();
     }
   }
   a.fail("aim didn't settle at "+[x,y,z]+"; "+JSON.stringify(await state()));
 }
 async function use(label){
   await wait(text=>document.querySelector("[data-bell-view-cue]")?.textContent.includes(text),label);
   if(touch)await box.getByRole("button",{name:"Examine",exact:true}).tap();
   else await p.keyboard.press("KeyE");
 }
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await act(p.locator("#btn-full-survey"));await stage("porch");
   await p.evaluate(({seed,dd,touch})=>{
     Settings.set("quality",touch?"low":"high");Settings.set("reducedMotion",true);Settings.set("master",0);
     State.setFlag("entered");State.get().counts.code=String(seed);State.setFlag("dressers-double",dd);
     State.setRoom("dressersorting");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,touch,dd:{...D.relief(D.edition(seed)),seen:3,tray:"intact",filed:true}});
   await act(spot("entry"));await stage("glasssiding");
   await act(spot("world"));
   if(fallback){
     await wait(()=>document.querySelector("#room-feedback")?.textContent.includes("illustrated glass remains playable"));
     a.equal(await box.count(),0);
     await act(spot("clean"));
     a.equal(await p.locator("#scene-holder > svg").getAttribute("data-gs-clean"),"true");
     a.deepEqual(errors,[]);console.log("PASS unavailable stencil keeps the original illustrated room");return;
   }
   await wait(()=>!!window.__glassNative);
   const refs=await p.evaluate(()=>GlassNativeArt.fittings(GlassSiding.edition(State.get().counts.code)));
   const clean=refs.find(p=>p.name==="clean");
   await look(clean.x,clean.z,clean.y);await use("cloth wiper");await wait(()=>window.__glassNative.clean);
   const turn=refs.find(p=>p.name===(touch?"left":"right"));
   for(const pos of touch?[3,2]:[1,2]){
     await look(turn.x,turn.z,turn.y);await use("one notch");
     await wait(i=>window.__glassNative.tilt===i,pos);
     await wait(()=>!document.querySelector("[data-bell-view-cue]")?.textContent.startsWith("The glass turns."));
   }
   await look(0,1.5,1.48);
   await p.evaluate(()=>{window.__glassProof=true;});
   await wait(()=>window.__glassNative.frozen&&window.__glassNative.reflects&&window.__glassStencilled);
   const first=await state();
   await shot("stencil-reflection");
   const key=touch?"right":"KeyA";
   if(touch){
     const r=await box.locator('[data-bell-move="'+key+'"]').boundingBox(),c=await p.context().newCDPSession(p);
     try{
       await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:5}]});
       await wait(()=>window.__glassNative.take);
     }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
   }else{
     await p.keyboard.down(key);
     try{await wait(()=>window.__glassNative.take);}finally{await p.keyboard.up(key);}
   }
   const after=await state();
   a.ok(Math.hypot(after.x-first.x,after.z-first.z)>.15);
   a.deepEqual(after.keeper,first.keeper);
   a.equal(after.frozen,true);
   await use("Reach to the shelf");
   await wait(()=>window.__glassNative.filed);
   await shot("pin-recovered");
   if(!touch){
     // Press into the partition twice; the body must slide along its face,
     // never appear on the other side of the solid wall.
     await look(after.x,0,1.57); // go around the iron hinge stand first
     await p.keyboard.down("KeyW");
     try{await wait(()=>window.__glassNative.z>-1.27);}finally{await p.keyboard.up("KeyW");}
     await look(0,(await state()).z,1.57);
     await shot("hung-canvas");
     await p.keyboard.down("KeyW");
     try{await wait(()=>Math.abs(window.__glassNative.x)<.42);}
     finally{await p.keyboard.up("KeyW");}
     const atWall=await state();
     await p.evaluate(()=>{
       let latest=window.__glassNative;
       const steps=[];window.__glassWallProof=steps;
       Object.defineProperty(window,"__glassNative",{configurable:true,get:()=>latest,set:v=>{
        latest=v;steps.push(v.x);if(steps.length>160)steps.shift();
       }});
     });
     await p.keyboard.down("KeyW");
     try{
       // Count physical updates, not wall-clock sleep: a loaded GPU can
       // take longer than 520ms before the next simulation frame.
       await wait(()=>window.__glassWallProof.filter(x=>x>-.36).length>=4);
     }finally{await p.keyboard.up("KeyW");}
     const wall=await state();
     const furthest=await p.evaluate(()=>Math.max(...window.__glassWallProof));
     a.ok(wall.x<-.29&&wall.x>-.36,"physical wall keeps body on approach side: "+wall.x);
     a.ok(furthest<-.29,"no intermediate simulation frame crossed the wall");
     a.ok(Math.abs(wall.x-atWall.x)<.15);
     a.ok(wall.z<.68);
     await shot("partition-collision");
     const mark=await p.evaluate(()=>GlassSidingTraces.mark(GlassSiding.edition(State.get().counts.code)));
     await look(wall.x,.85,1.57);
     await p.keyboard.down("KeyW");try{await wait(()=>window.__glassNative.z>-.02);}
     finally{await p.keyboard.up("KeyW");}
     await p.keyboard.down("KeyA");try{await wait(()=>window.__glassNative.x<-1.13);}
     finally{await p.keyboard.up("KeyA");}
     await look(mark.x,mark.z,mark.y);
     await shot("wet-trail");
     await use("Lift the torn cloth");await wait(()=>State.flag("glass-siding")?.trace===true);
     await wait(()=>document.querySelector("[data-bell-view-cue]").textContent.includes("Someone was holding on."));
     await shot("cloth-lifted");
   }
   await act(p.locator(".bell-walk-popup").getByRole("button",{name:"Room view",exact:true}));
   await box.waitFor({state:"hidden"});
   a.equal(await p.locator("#scene-holder > svg").getAttribute("data-gs-filed"),"true");
   if(!touch)a.equal(await p.locator("[data-gs-trace=true]").count(),1);
   await act(spot("exit"));await stage("dressersorting");
   a.deepEqual(errors,[]);
   console.log("PASS",mode,"native stencil, real movement, exact keeper position, shared proof and exit");
 }catch(e){console.error(mode,await state().catch(()=>null));throw e;}finally{const video=p.video();await p.close();if(video)console.log("VIDEO "+await video.path());}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const m of process.argv[2]?[process.argv[2]]:["desktop","phone","fallback"])await run(b,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
