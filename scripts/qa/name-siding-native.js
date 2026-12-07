"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs"),
 {firstPerson}=require("./first-person-driver"),M=require("../../src/engine/NameSiding"),S=require("../../src/engine/NameSidingWalk"),{solve}=require("../walk/name-siding");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_NAME_WALK_PROOF;
async function test(b,mode){
 const touch=mode==="phone",fallback=mode==="fallback",seed=touch?8419:3820,e=M.edition(seed);
 const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,
   reducedMotion:touch?"reduce":"no-preference"});
 const logs=[];p.on("pageerror",e=>logs.push(String(e)));p.on("console",m=>{if(m.type()==="error")logs.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)logs.push(r.status()+" "+r.url());});
 await p.addInitScript(fallback=>{
   window.__QA__=true;
   if(fallback){const call=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...v){return kind==="webgl"?null:call.call(this,kind,...v);};}
 },fallback);
 const scene=p.locator(".bell-walk"),d=firstPerson(p,scene,"__nameSidingWalk",{touch,eye:S.eye});
 const target=id=>p.locator('#scene-holder>svg #hotspots [data-hs="ns-'+id+'"]');
 const here=id=>d.wait(id=>State.get().room===id&&!Rooms.transitioning(),id),use=id=>d.use(target(id));
 const shot=async n=>{if(out&&!touch&&!fallback){await p.mouse.move(1268,785);await p.screenshot({path:out+"/"+n+".png"});}};
 const move=(a,b)=>d.advance(a,b,{sprint:false});
 const visible=prefix=>d.wait(q=>document.querySelector("[data-bell-view-cue]")?.textContent.startsWith(q),prefix).then(()=>scene.locator("[data-bell-view-cue]").innerText());
 const point=async id=>{
   const v=await d.state(),t={e,s:v},at=S.targets(t).find(p=>p.id===id);
   a.ok(at,id+" is mounted in this room.");await d.look(at.x,at.z,at.y);
   await d.wait(id=>window.__nameSidingWalk?.current===id,id);
   if(touch)await d.use(scene.getByRole("button",{name:"Examine",exact:true}));
   else await p.keyboard.press("KeyE");
 };
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await d.use(p.locator("#btn-full-survey"));await here("porch");
   await p.evaluate(({touch,seed})=>{
     Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("fog",false);Settings.set("reducedMotion",touch);
     State.setFlags({entered:true,"roster-filed":true,"report-line":true,"report-carbon":true,annexProof:true,signalReturnComplete:true});
     State.get().investigation.encounter="restored";State.get().counts.code=String(seed);
     State.setRoom("nightroster");Rooms.render();Game.refreshHUD();
   },{touch,seed});
   await here("nightroster");await use("entry");await here("namegallery");await use("world");
   if(fallback){
     await d.wait(()=>document.querySelector("#room-feedback")?.textContent.includes("working table"));
     a.equal(await scene.count(),0);await use("seat0");
     a.equal(await p.evaluate(()=>State.flag("name-siding").swatches),1);
     a.deepEqual(logs,[]);console.log("PASS without WebGL the visible stool still works");return;
   }
   await d.canvas.waitFor();await d.wait(()=>window.__nameSidingWalk?.room==="hall");
   if(touch){
     a.equal(await scene.getAttribute("data-walk-portrait"),"true");
     await move("z",-.28);await move("x",-.92);
     await point("seat0");await d.wait(()=>window.__nameSidingWalk.swatches===1);
     await d.use(p.locator(".bell-walk-popup").getByRole("button",{name:"Room view",exact:true}));
     await scene.waitFor({state:"hidden"});await here("namegallery");
     a.equal(await p.evaluate(()=>State.flag("name-siding").swatches),1);
     a.deepEqual(logs,[]);console.log("PASS low portrait, actual movement, sight targeting and shared evidence");return;
   }
   const stool={},emblems={},guidance=async (target,place)=>{
     await point(target);stool[place]=(await visible(place+": ")).slice(place.length+2).replace(/\.$/,"");
   };
   await move("x",1.54);await move("z",-1.66);await point("guide");
   const policy=(await visible("Wall first")).match(/^(\w+) first, then (\w+), then (\w+)\.$/);
   a.ok(policy,"the engraved guide orders the actual places");
   await move("z",-.22);await move("x",1.11);await guidance("seat2","Aisle");await move("x",-.91);
   await guidance("seat0","Wall");await guidance("seat1","Window");await d.wait(()=>window.__nameSidingWalk.swatches===15);
   await shot("01-the-stools-in-first-person");
   await move("x",.03);await move("z",3.61);await d.wait(()=>window.__nameSidingWalk.room==="depot");
   await move("x",-1.21);await move("z",4.20);
   for(let i=0;i<6;i++){
     await point("shoe"+i);
     const line=(await visible(e.cues[i].person+": ")).match(/^(\w+): (\w+)\.$/);
     a.ok(line);
     emblems[line[1]]=M.glyphs.indexOf(line[2]);
   }
   await d.wait(()=>window.__nameSidingWalk.brass===63);
   await move("x",.00);await move("z",4.456);
   const order=policy.slice(1).map(n=>n[0].toUpperCase()+n.slice(1)).map(n=>emblems[stool[n]]);
   a.ok(order.every(Number.isInteger));
   const ready=await d.state(),trail=solve(ready.tracks,order);
   for(const [i,m]of trail.entries()){
      await point(`pull-${m.from}-${m.count}`);
      await d.wait(([f,n])=>window.__nameSidingWalk.selection?.from===f&&window.__nameSidingWalk.selection?.count===n,[m.from,m.count]);
      await point(`place-${m.to}`);
      await d.wait(()=>window.__nameSidingWalk.selection===null);
      if(i===0){
        await d.wait(()=>window.__nameSidingWalk.move>0);
        await shot("02-real-carrier-through-the-points");
      }
      await d.wait(()=>window.__nameSidingWalk.move===0);
   }
   await point("lift");await d.wait(()=>window.__nameSidingWalk.carried);
   await shot("03-the-loaded-carrier");
   await move("x",1.72);await move("z",6.53);await move("x",.02);await move("z",8.72);await d.wait(()=>window.__nameSidingWalk.room==="office");
   await point("send");await d.wait(()=>window.__nameSidingWalk.filed);
   await shot("04-the-original-strip-in-the-press");
   await d.use(p.locator(".bell-walk-popup").getByRole("button",{name:"Room view",exact:true}));
   await scene.waitFor({state:"hidden"});await here("nameoffice");
   a.equal(await p.locator('[data-name-outbox="filed"]').count(),1);
   await p.reload();await d.use(p.locator("#btn-continue"));await here("nameoffice");await use("world");await d.wait(()=>window.__nameSidingWalk?.filed);
   await move("z",6.57);await move("x",1.72);await move("z",3.84);await move("x",.04);
   const v=await d.state();await d.look(v.x,-4.8);
   await d.hold(()=>!document.querySelector(".bell-walk"));await here("nightroster");
   a.deepEqual(logs,[]);console.log("PASS high desktop: true wall crossing, observed names, solid plates, "+trail.length+" transfers, filing, Continue, room view and walked exit");
 }catch(e){console.log("Stopped",mode,await d.state().catch(()=>null),logs);throw e;}
 finally{await p.close();}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});try{for(const mode of process.argv[2]?[process.argv[2]]:["desktop","phone","fallback"])await test(b,mode);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
