"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs"),{firstPerson}=require("./first-person-driver");
const R=require("../../src/engine/StilledReel"),M=require("../../src/engine/BacklitAlibi"),
 T=require("../../src/engine/TensionShelf"),S=require("../../src/engine/TensionShelfSpatial");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_TENSION_NATIVE_PROOF;
async function test(b,mode){
 const touch=mode==="phone",fallback=mode==="fallback",seed=touch?4203:4121;
 const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference",
   ...(out&&mode==="desktop"&&process.env.HOUSE17_TENSION_NATIVE_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(String(e)));p.on("console",c=>{if(c.type()==="error")errors.push(c.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 await p.addInitScript(fallback=>{
   window.__QA__=true;
   if(fallback){
     const context=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){return type==="webgl"?null:context.call(this,type,...args);};
   }
 },fallback);
 const walk=p.locator(".bell-walk"),d=firstPerson(p,walk,"__tensionNative",{touch,eye:S.eye});
 const where=id=>d.wait(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const hit=id=>d.use(p.locator('#hotspots [data-hs="ts-'+id+'"]'));
 const act=id=>d.interact(S.fixtures.find(f=>f.id===id));
 const shot=async n=>{if(out)await p.screenshot({path:out+"/"+mode+"-"+n+".png"});};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await d.use(p.locator("#btn-full-survey"));await where("porch");
   const reel=R.edition(seed),mark=1<<reel.stale;
   await p.evaluate(({seed,touch,reel,alibi})=>{
     Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("fog",false);Settings.set("reducedMotion",touch);
     State.setFlag("entered");State.get().counts.code=String(seed);State.setFlag("mile-of-rain",{proof:true});
     State.setFlag("transom-watch",{proof:true,opened:true});State.setFlag("stilled-reel",reel);State.setFlag("backlit-alibi",alibi);
     State.setRoom("backlitalibi");Rooms.render();Game.refreshHUD();
   },{seed,touch,reel:{feed:reel.stale,earlySeen:mark,lateSeen:mark,sample:{feed:reel.stale,slot:reel.actual[reel.stale]},filed:true},
     alibi:{...M.edition(seed),armed:true,printed:true,filed:true}});
   await d.use(p.locator("#nav-right"));await where("tensionshelf");await hit("world");
   if(fallback){
     await d.wait(()=>document.querySelector("#room-feedback")?.textContent.includes("same line and witness are playable"));
     a.equal(await walk.count(),0);await hit("rod");
     a.match(await p.locator("#room-feedback").textContent(),/put real weight/);
     a.deepEqual(errors,[]);console.log("PASS native failure keeps the illustrated keeper and hook");return;
   }
   await d.canvas.waitFor();await d.wait(()=>window.__tensionNative?.covered===true);
   await shot("actual-cloth-cover");
   if(!touch){
     await d.advance("x",.45);
     await d.advance("z",-.53,{sprint:true});await d.advance("x",0);
     await d.look(0,.83,2.04);
     await d.hold(()=>window.__tensionNative.motion==="catch");
     const before=await d.state();await d.hold(([z,yaw])=>{
       const v=window.__tensionNative;
       return v.motion==="catch"&&v.z<z-.19&&Math.abs(v.yaw-yaw)<.01;
     },[before.z,before.yaw],{back:true});
     await shot("retreat-facing-the-keeper");
     await d.wait(()=>window.__tensionNative.caught===1&&window.__tensionNative.covered);
   }
   await act("rod");await d.wait(()=>window.__tensionNative.rod);
   const slot=T.edition(seed).sound;
   await d.advance("x",slot===0?-1.05:.44);
   await act("line-"+slot);await d.wait(i=>window.__tensionNative.attached===i,slot);
   await d.advance("x",1.51);
   await act("release");await d.wait(()=>window.__tensionNative.motion==="lure");
   const origin=(await d.state()).actor.position.x;
   await d.wait(x=>Math.abs(window.__tensionNative.actor.position.x-x)>.44,origin);
   await shot("keeper-follows-the-line");
   await d.wait(()=>window.__tensionNative.latched);
   await d.advance("x",.46);await d.advance("z",.54);
   await d.wait(()=>window.__tensionNative.place===1);
   await d.advance("x",1.81);await d.advance("z",1.51);
   await d.wait(()=>window.__tensionNative.place===2);
   const before=await d.state();
   await d.use(p.locator(".bell-walk-popup").getByRole("button",{name:"Room view",exact:true}));
   await walk.waitFor({state:"hidden"});
   a.equal(await p.locator("#scene-holder>svg").getAttribute("data-ts-lured"),"true");
   await hit("world");await d.wait(()=>window.__tensionNative?.place===2);
   const after=await d.state();a.ok(Math.hypot(after.x-before.x,after.z-before.z)<.105);
   await act("take");await d.wait(()=>window.__tensionNative.filed);
   await d.advance("x",1.22);await d.advance("z",2.79);
   await d.interact(S.trace);
   await d.wait(()=>document.querySelector(".bell-walk")?.textContent.includes("A strip of bandage snagged"));
   await shot("bandage-and-drag-mark");
   await d.advance("z",1.52);await d.advance("x",1.81);
   await d.advance("z",.55);
   await d.advance("x",.43);await d.advance("z",-2.42);await d.advance("x",0);
   const v=await d.state();await d.look(v.x,-5);await d.hold(()=>!document.querySelector(".bell-walk"));
   await where("backlitalibi");
   a.equal(await p.evaluate(()=>State.flag("tension-shelf").filed),true);
   a.deepEqual(errors,[]);
   console.log("PASS",mode,"physical cover, strand lure, shared witness, forward sprint and safe exit");
 }catch(e){console.log("Stopped pose:",await d.state().catch(()=>null));throw e;}
 finally{const v=p.video();await p.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["desktop","phone","fallback"])await test(b,mode);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
