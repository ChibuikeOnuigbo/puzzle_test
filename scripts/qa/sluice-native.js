"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),path=require("node:path"),{firstPerson}=require("./first-person-driver");
(async()=>{
 const touch=process.argv.includes("--touch"),fallback=process.argv.includes("--fallback"),wide=!touch;
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:fallback?[]:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({viewport:wide?{width:1280,height:800}:{width:360,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  if(fallback)await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/i.test(t)?null:g.call(this,t,...a);};});
  const errs=[];p.on("pageerror",e=>{errs.push(String(e));console.error(e.stack);});p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
  const w=(f,q)=>p.waitForFunction(f,q,{timeout:18000,polling:30});
  const ready=(r,stage)=>w(([r,z])=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on")&&(!z||document.querySelector("[data-sluice-view]")?.dataset.sluiceView===z),[r,stage]);
  const hit=id=>{const k=p.locator('#hotspots [data-hs="'+id+'"]');return touch?k.tap():k.click();};
  const shot=async id=>{if(process.env.HOUSE17_SLUICE_OUT)await p.screenshot({path:path.join(process.env.HOUSE17_SLUICE_OUT,id+".png"),animations:"disabled"});};
  await p.goto(process.env.HOUSE17_QA_URL+"/?qa");await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();await ready("porch");
  await p.evaluate(touch=>{
   window.__QA__=true;State.get().counts.code=6;State.setFlag("entered");State.setFlag("gate-negative-filed");State.setFlag("basementPower");State.setFlag("sluiceEscapeRequired");
   Settings.set("quality",touch?"low":"high");Settings.set("reducedMotion",touch);Settings.set("fog",false);Settings.set("master",0);
   State.setRoom("basement");Dialogue.clear();Rooms.render();Game.refreshHUD();
   Object.defineProperty(window,"__sluiceV",{get:()=>window.__sluiceNative?.p});
  },touch);
  await hit("sluice-coil");
  await p.keyboard.press("Escape");
  await hit("sluice-inlet");await ready("sluice","intake");
  await hit("sluice-world");
  if(fallback){
   await w(()=>document.querySelector("#stage")?.textContent.includes("illustrated sluice")||document.querySelector("[data-sluice-view]")!==null&&!Popups.count());
   await hit("sluice-shoe");
   a.equal(await p.evaluate(()=>State.flag("sluice-shoe")),true);
   await p.keyboard.press("Escape");await hit("sluice-out");await ready("basement");
   a.deepEqual(errs,[]);console.log("PASS Native Sluice fallback supports original real shoe and exit");return;
  }
  const pane=p.locator(".bell-walk-popup"),f=firstPerson(p,pane,"__sluiceV",{eye:1.54,variableEye:true,pitchLimits:[-1.10,1.05],timeout:26000,touch,directTap:touch});
  const trace=async t=>{if(process.env.HOUSE17_SLUICE_TRACE)console.log(t,await f.state());};
  await f.canvas.waitFor();await trace("native canvas");
  await f.advance("z",-2.93);await f.advance("x",-1.11);await trace("at shoe");
  await f.interact({x:-1.16,y:1.08,z:-2.03,label:"Lift the iron shoe"});
  await w(()=>State.flag("sluice-shoe")===true);await trace("shoe taken");
  await f.advance("x",1.52);await f.advance("z",-2.22);await trace("at coil");
  await f.interact({x:1.36,y:1.09,z:-1.70,label:"Seat the coil with the left rail clear"});
  await w(()=>State.flag("sluice-assembled")===true);
  await f.advance("x",.04);await f.advance("z",1.33);await trace("entered bend");
  await f.look(.36,3.91,.55);await shot("native-sluice-pincer");
  await f.advance("x",1.25);await f.advance("z",2.12);
  await f.interact({x:.83,y:1.26,z:1.99,label:"Route to the square spur"});
  await w(()=>window.__sluiceNative?.s.stage==="caught");
  a.ok(await p.evaluate(()=>!State.flag("sluice-lured")));
  await f.interact({x:-2.87,y:.84,z:1.92,label:"Crawl below the rail"});
  await w(()=>window.__sluiceNative?.s.stage==="bend");
  await f.advance("x",1.25);await f.advance("z",2.12);
  await f.interact({x:1.01,y:1.26,z:1.99,label:"Route to the forked spur"});
  await w(()=>State.flag("sluice-lured")===true);
  // Walk around the front of the solid line stand instead of trying
  // to sidestep through it from the narrow socket approach.
  await f.advance("z",1.29);await f.advance("x",.03);await f.advance("z",6.32);
  await f.interact({x:.35,y:1.10,z:5.86,label:"Lock the grille behind me"});
  await w(()=>State.flag("sluice-latched")===true);
  const budget=await f.canvas.evaluate(n=>[Number(n.dataset.dynamicRequested),Number(n.dataset.dynamicUploaded)]);
  a.equal(budget[0],budget[1]);a.ok(budget[0]>=45);
  await shot("native-sluice-grille");
  await f.advance("z",7.67);
  await f.interact({x:.25,y:1.38,z:8.05,label:"Climb toward the street"});
  await ready("porch");a.equal(await p.evaluate(()=>State.flag("sluice-escaped")),true);
  a.deepEqual(errs,[]);console.log("PASS Native Sluice",touch?"360 touch":"desktop","original coil, wrong spur recovery, actual bridge/grille and porch");
 }catch(err){
  const p=b.contexts().flatMap(c=>c.pages()).at(0);
  if(p){console.error("last real page state",await p.evaluate(()=>({pose:window.__sluiceNative?.p,style:window.__sluiceNative?.s,cue:document.querySelector("[data-bell-view-cue]")?.textContent,room:typeof State!=="undefined"?State.get().room:null})).catch(()=>null));
   if(process.env.HOUSE17_SLUICE_OUT)await p.screenshot({path:path.join(process.env.HOUSE17_SLUICE_OUT,"last-real-frame.png")}).catch(()=>{});}
  throw err;
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
