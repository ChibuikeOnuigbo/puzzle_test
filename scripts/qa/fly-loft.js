"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver"),
 S=require("../../src/engine/FlyLoftSpace"),C=require("../../src/engine/FlyLoftCase");
const fs=require("node:fs"),path=require("node:path"),mode=process.argv[2]||"fixed",native=mode.includes("native"),
 touch=mode.startsWith("phone"),seed=Number(process.env.HOUSE17_FLY_SEED|| (native?4312:4310)),out=process.env.HOUSE17_FLY_PROOF;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 if(out)fs.mkdirSync(out,{recursive:true});
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce",
  ...(out&&["native","hunt"].includes(mode)&&process.env.HOUSE17_FLY_VIDEO?{recordVideo:{dir:out,size:{width:960,height:600}}}:{})});
 p.setDefaultTimeout(23000);
 const err=[];
 p.on("console",m=>{if(m.type()==="error")err.push(m.text());});p.on("pageerror",e=>err.push(e.message));
 p.on("response",r=>{if(r.status()>=400)err.push(r.status()+" "+r.url());});
 const ready=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const spot=k=>p.locator('#scene-holder>svg>#hotspots [data-hs="fly-'+k+'"]');
 const click=el=>touch?el.tap():mode==="keyboard"?el.press("Enter"):el.click();
 const hit=k=>click(spot(k));
 const settled=()=>p.waitForFunction(()=>document.querySelector("svg[data-fly-loft]")?.dataset.flyBusy==="false");
 const step=async k=>{await hit(k);await settled();};
 const stats=()=>p.evaluate(()=>window.__flyLoftFixed);
 const shot=async k=>{if(out)await p.screenshot({path:path.join(out,mode+"-"+k+".png"),animations:"disabled"});};
 try{
  await p.addInitScript(()=>{
   window.__QA__=true;
   if(location.search.includes("noWebGL")){
    const orig=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,...a){return /^webgl/.test(k)?null:orig.call(this,k,...a);};
   }
  });
  await p.goto(process.env.HOUSE17_QA_URL+(mode==="fallback"?"?noWebGL=1":""));
  await p.locator("#loader").waitFor({state:"hidden"});
  await click(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));await ready("porch");
  await p.evaluate(({seed,touch,mode})=>{
   Settings.set("quality",touch?"low":mode==="keyboard"?"medium":"high");
   Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
   State.setFlag("entered");State.get().counts.code=String(seed);
   State.setFlag("dressing-loft",{kept:true,slot:1,seen:true});State.setFlag("glass-siding",{filed:true});
   State.setFlag("scenery-dock",{x:1.16,lit:true,kept:mode!=="closed"});
   State.setRoom("scenerydock");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,touch,mode});
  const enter=p.locator('#scene-holder>svg>#hotspots [data-hs="sd-fly"]');
  if(mode==="standard"||mode==="closed"){
   a.equal(await enter.count(),0);
   await p.evaluate(()=>Rooms.goto("flyloft"));a.equal(await p.evaluate(()=>State.get().room),"scenerydock");
   a.deepEqual(err,[]);console.log("PASS",mode,"optional new room gate");return;
  }
  await click(enter);await ready("flyloft");await settled();await shot("floor");
  if(mode==="fallback"){
   await hit("world");await p.waitForFunction(()=>document.querySelector("#room-feedback")?.innerText.includes("illustrated fly loft"));
   a.equal(await p.locator(".bell-walk").count(),0);
  }
  if(!native){
   await step("take");a.ok((await stats()).carried);
   await step("climb");a.ok((await stats()).y>2.4);await shot("deck");
   const wrong=(C.edition(seed).correct+1)%3;
   await step("slot"+wrong);a.equal((await stats()).fit,false);
   await step("slot"+C.edition(seed).correct);a.equal((await stats()).fit,true);
   if(mode==="hunt"){
    await hit("world");
    const q=firstPerson(p,p.locator(".bell-walk"),"__flyLoftNative",{variableEye:true,pitchLimits:[-1.22,1.21],timeout:21000});
    await q.wait(()=>!!window.__flyLoftNative);
    let initial=await q.state();
    a.ok(initial.actor&&initial.actor.feet<.01&&initial.y>2.4);
    await p.keyboard.press("KeyF");
    await q.wait(()=>window.__flyLoftNative?.actor?.feet>.41);
    let current=await q.state();
    a.ok(current.actor.feet<2.31);
    await shot("under-tread");
    await q.wait(()=>window.__flyLoftNative?.actor?.feet>2.39);
    current=await q.state();
    await q.look(current.actor.position.x,current.actor.position.z,current.actor.position.y);
    await p.keyboard.press("KeyF");
    await q.wait(()=>window.__flyLoftNative?.actor?.frozen===true);
    current=await q.state();
    await shot("upper-pursuit-held");
    await p.waitForTimeout(420);
    let still=await q.state();a.equal(still.actor.stride,current.actor.stride);
    await p.keyboard.press("KeyF");
    await p.waitForFunction(()=>window.__flyLoftFixed?.y<.1&&document.querySelector("#room-feedback")?.innerText.includes("back at the entrance"),null,{timeout:16000});
    a.equal(await p.evaluate(()=>State.flag("fly-loft").seated),true);
    await hit("dock");await ready("scenerydock");
    a.deepEqual(err,[]);
    console.log("PASS hunt real steps, beam pin, capture recovery and ordinary exit");return;
   }
   await step("note");a.equal((await stats()).kept,true);await shot("cue");
   await hit("loader");await ready("glasssiding");
   a.equal(await p.evaluate(()=>State.flag("fly-loft").kept),true);
  }else{
   await hit("world");
   const q=firstPerson(p,p.locator(".bell-walk"),"__flyLoftNative",{touch,eye:1.54,directTap:true,variableEye:true,pitchLimits:[-1.22,1.21],touchSteps:5,timeout:8500});
   await q.wait(()=>!!window.__flyLoftNative);
   await q.advance("z",-2.69);
   let s=await q.state();
   if(s.control!=="take")await q.look(-2.06,-2.73,1.04);
   await q.wait(()=>window.__flyLoftNative?.control==="take");
   const use=()=>touch?q.use(p.getByRole("button",{name:"Examine",exact:true})):p.keyboard.press("KeyE");
   await use();await q.wait(()=>!!window.__flyLoftNative?.carried);await shot("native-hold");
   await q.advance("z",2.100);
   s=await q.state();a.ok(s.y>2.4);
   await q.advance("x",-1.71);
   if(touch)await q.use(p.getByRole("button",{name:"Turn the staff a quarter",exact:true}));else await p.keyboard.press("KeyR");
   await q.wait(()=>Math.abs((window.__flyLoftNative?.carried?.angle??0)-Math.PI/2)<.029);
   await shot("native-turn");
   const i=C.edition(seed).correct,k=S.rests[i];
   await q.advance("x",k.x-.22);
   await q.look(k.x,2.342,1.105+k.y);
   await q.wait(i=>window.__flyLoftNative?.control==="slot"+i,i);
   await use();await q.wait(()=>window.__flyLoftNative?.fit===true);
   await q.advance("x",-.13);await q.advance("z",2.33);
   await q.look(C.note.x,C.note.z-.069,C.note.y+1.25);
   await q.wait(()=>window.__flyLoftNative?.control==="note");
   await use();await q.wait(()=>window.__flyLoftNative?.kept===true);await shot("native-cue");
   await q.use(p.getByRole("button",{name:"Room view",exact:true}));await settled();
   await hit("dock");await ready("scenerydock");
   a.equal(await p.evaluate(()=>State.flag("fly-loft").kept),true);
  }
  a.deepEqual(err,[]);
  console.log("PASS",mode,"true stair, staff, slot, cue and ordinary return");
 }catch(e){
  console.error(err,await p.evaluate(()=>({room:State.get().room,fx:window.__flyLoftFixed,n:window.__flyLoftNative,feedback:document.querySelector("#room-feedback")?.innerText})));
  if(out)await shot("failure").catch(()=>{});throw e;
 }finally{await p.close();await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
