"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {firstPerson}=require("./first-person-driver"),M=require("../../src/engine/CoatShade"),S=require("../../src/engine/CoatShadeSpace");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_COAT_NATIVE;
async function run(b,test){
 const touch=test==="phone",fallback=test==="fallback",seed=1413,e=M.edition(seed);
 const p=await b.newPage({viewport:{width:touch?360:1220,height:800},hasTouch:touch,isMobile:touch,
  reducedMotion:touch?"reduce":"no-preference"});
 const problems=[];
 p.on("pageerror",e=>problems.push(e.message));p.on("response",r=>{if(r.status()>=400)problems.push(r.url()+" "+r.status());});
 await p.addInitScript(x=>{
   window.__QA__=true;
   if(x){const f=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...args){
     return k==="webgl"?null:f.call(this,k,...args);};}
 },fallback);
 const scene=p.locator(".bell-walk"),d=firstPerson(p,scene,"__coatWalk",{touch,eye:S.eye});
 const here=id=>d.wait(i=>State.get().room===i&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const node=i=>p.locator(`#hotspots [data-hs="coat-${i}"]`);
 const click=i=>d.use(node(i)),go=async id=>{await click("to-"+id);await here(id);};
 async function shot(name){if(out&&!fallback)await d.canvas.screenshot({path:out+"/"+name+".png"});}
 async function press(id){
  const at=S.targets(e,await d.state()).find(r=>r.id===id);
  a.ok(at,id+" accessible only when appropriate");
  await d.look(at.x,at.z,at.y);
  await d.wait(i=>window.__coatWalk?.focus===i,id);
  if(touch)await d.use(scene.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
 }
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await d.use(p.locator("#btn-full-survey"));await here("porch");
   await p.evaluate(({touch,seed})=>{
     Settings.set("quality",touch?"low":"high");Settings.set("fog",false);Settings.set("master",0);Settings.set("reducedMotion",touch);
     State.setFlag("entered");State.get().counts.code=String(seed);
     const e=PinPocket.edition(seed);
     let r;for(let a=0;a<2;a++)for(let t=0;t<4;t++){const s={source:true,seen:true,axis:a,turn:t,closed:true,held:true,done:true};if(PinPocket.init(e,s).done)r=s;}
     State.setFlag("pin-pocket-v1",r);State.setRoom("coatrack");Rooms.render();Game.refreshHUD();
   },{touch,seed});
   const candidates=M.clampVariants,answer=candidates.find(s=>M.condition(e,s).ready);
   const wrong=candidates.find(s=>s.coat===answer.coat&&M.condition(e,s).free&&!M.condition(e,s).ready);
   await click("take-"+answer.coat);await go("coatrail");
   await click("walk");
   if(fallback){
     a.equal(await d.canvas.count(),0);await click("hang-"+answer.stop);
     a.ok(await p.evaluate(()=>State.flag("coat-shade-v1").stop>=0));a.deepEqual(problems,[]);
     console.log("PASS blocked WebGL uses the same illustrated rail");return;
   }
   await d.canvas.waitFor();await d.wait(()=>window.__coatWalk);
   await d.advance("z",.91);
   const used=touch?answer:wrong;
   await d.advance("x",S.hooks[used.stop].x);
   await press("hang-"+used.stop);
   await d.wait(i=>window.__coatWalk?.stop===i,used.stop);
   if(touch){
    a.equal(await scene.getAttribute("data-walk-portrait"),"true");
    await shot("native-coat-phone");
    await d.use(p.locator(".bell-walk-popup").getByRole("button",{name:"Room view",exact:true}));
    await scene.waitFor({state:"hidden"});
    a.equal(await p.evaluate(()=>State.flag("coat-shade-v1").stop),used.stop);
    a.deepEqual(problems,[]);console.log("PASS portrait actual walk and hook with shared state");return;
   }
   const flip=async()=>{
      await d.advance("x",.92);await press("flip");
   };
   if(used.reverse)await flip();
   const c=S.cable(e);
   await d.advance("x",c.x);await press("release");
   await d.wait(()=>window.__coatWalk?.tried===true);
   await d.advance("x",S.hooks[answer.stop].x);await press("hang-"+answer.stop);
   await d.wait(i=>window.__coatWalk?.stop===i,answer.stop);
   if((await d.state()).reverse!==answer.reverse)await flip();
   await p.keyboard.press("Escape");await scene.waitFor({state:"hidden"});
   await p.reload();await d.use(p.locator("#btn-continue"));await here("coatrail");
   a.deepEqual(await p.evaluate(()=>[State.flag("coat-shade-v1").stop,State.flag("coat-shade-v1").reverse]),[answer.stop,answer.reverse]);
   await click("walk");await d.canvas.waitFor();await d.wait(()=>window.__coatWalk);
   await d.advance("x",c.x);await press("release");await d.wait(()=>window.__coatWalk?.latch===true);
   await d.look(.27,S.railZ,1.52);await shot("native-coat-screen");
   await d.advance("x",1.94);await press("collect");
   await d.wait(()=>window.__coatWalk?.filed===true);
   await d.advance("x",0);
   const v=await d.state();await d.look(v.x,4.4);
   await p.keyboard.down("KeyS");
   try{await p.waitForFunction(()=>!window.__coatWalk,undefined,{timeout:35000});}
   finally{await p.keyboard.up("KeyS");}
   await scene.waitFor({state:"hidden"});await here("coatrail");
   a.ok(await p.evaluate(()=>CoatShadeRoom.receipt()));
   a.equal(await p.evaluate(()=>State.flag("coat-view")),null,"walking out clears the camera for the next visit");
   a.deepEqual(problems,[]);
   console.log("PASS true desktop walk, failed reach, rotated shield, Continue, filing and walked exit");
 }catch(e){console.error("NATIVE STOP",test,await d.state().catch(()=>null),problems);throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{for(const m of process.argv[2]?[process.argv[2]]:["fallback","desktop","phone"])await run(b,m);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
