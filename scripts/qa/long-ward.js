"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
const {visitLongWard}=require("../walk/long-ward");
async function check(b,w,edition,useGpu,mode="full"){
 const phone=w<=600,c=await b.newContext({viewport:{width:w,height:794},hasTouch:phone,isMobile:phone,reducedMotion:"reduce"});
 const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(20000);
 if(!useGpu)await p.addInitScript(()=>{
   const call=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(t,...args){return /webgl/i.test(t)?null:call.call(this,t,...args);};
 });
 const select=x=>phone?x.tap():x.press("Enter");
 const hot=x=>p.locator('#scene-holder .hotspot[data-hs="lw-'+x+'"]');
 const hit=x=>select(hot(x));
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r,{polling:75});
 const go=async(x,r)=>{await hit("to-"+x);await wait(r);};
 const st=()=>p.evaluate(()=>State.flag("long-ward"));
 const shot=async name=>{if(process.env.HOUSE17_LONG_WARD_SHOTS)await p.screenshot({path:process.env.HOUSE17_LONG_WARD_SHOTS+"/"+name+"-"+w+".png"});};
 try{
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
  await select(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
  await p.evaluate(({edition,mode,width})=>{
   Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}).forEach(([k,v])=>Settings.set(k,v));
   State.setFlag("entered");State.setFlag("tether-court",{items:{witness:"inventory"},next:2,tethers:true});
   State.get().counts.code=String(edition);
   if(width===320)State.setFlag("long-ward",LongWard(PardonMeter,LongWardGeometry).pack(LongWard(PardonMeter,LongWardGeometry).fresh(12)));
   if(mode==="legacy")delete State.get().flags.longWardRequired;
   State.setRoom("tetherdispatch");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{edition,mode,width:w});
  if(mode==="standard"){a.equal(await hot("enter").count(),0);return;}
  a.equal(await p.evaluate(()=>LongWardRoom.pending()),mode==="full");
  if(mode==="legacy"){await hit("enter");await wait("longward");await go("home","tetherdispatch");return;}
  await hit("enter");await wait("longward");await go("east","longrub");await hit("look");await hit("slat");
  const mark=p.locator("[data-lw-inside]"),base=Number(await mark.getAttribute("data-lw-inside")),n=Number(await mark.getAttribute("data-lw-turn"));
  await go("west","longhinge");await hit("hinge");const sign=Number(await p.locator("[data-lw-hand]").getAttribute("data-lw-hand"));
  const target=(base+n*sign+3)%3;
  await go("linen","longlinen");await hit("felt");await hit("polite");await hit("polite");
  a.equal((await st()).pardon.rewarded.filter(x=>x==="courtesy:ward-pillow").length,1);
  await go("west","longhinge");await go("press","longbed");await hit("cradle");
  // A separate native world view opens on the same bed and closed ramp.
  await hit("world");
  const box=p.locator(".bell-walk");
  if(useGpu){
   await box.waitFor();await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="press");
   const cv=box.locator("canvas");
   a.equal(await cv.evaluate(el=>el.getContext("webgl").isContextLost()),false);
   await shot("ward-before-crouch");
   await p.keyboard.press("KeyC");a.equal(await box.locator("[data-bell-toggle]").getAttribute("aria-pressed"),"true");
   await p.keyboard.down("KeyW");await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.walkShelter==="true");await p.keyboard.up("KeyW");
   await shot("ward-first-person");await p.keyboard.press("KeyC");
   a.equal(await box.locator("[data-bell-toggle]").getAttribute("aria-pressed"),"true","you cannot stand under the bed");
   await cv.evaluate(el=>el.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
   await box.waitFor({state:"hidden"});await wait("longbed");
   if((await st()).covered)await hit("cover");
  }else a.equal(await box.count(),0);
  await hit("slide-"+(target+1)%3);
  for(let i=0;i<3;i++)await hit("seat");
  a.equal((await st()).pardon.strikes[0][1],3);
  if(w===320)a.equal((await st()).pardon.value,0);
  await p.reload();await select(p.locator("#btn-continue"));await wait("longbed");
  a.equal((await st()).pardon.strikes[0][1],3);
  await hit("cover");await hit("slide-"+target);
  a.notEqual((await st()).bed,target,"a bed never moves with the player under it");
  await hit("cover");await hit("slide-"+target);await hit("seat");
  a.equal((await st()).crossed,true);
  await shot("ward-bed-position");await go("lower","longshadow");await hit("cover");await go("record","longrecord");await hit("proof");
  a.equal(await p.evaluate(()=>LongWardRoom.done()),true);
  await go("lower","longshadow");await go("press","longbed");await go("east","longrub");await go("entry","longward");await go("home","tetherdispatch");
  console.log("PASS ward",w,edition,{useGpu},"move and hide, jam/reload, real cover, evidence and safe return");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,ward:State.flag("long-ward"),hot:[...document.querySelectorAll("#scene-holder .hotspot")].map(x=>x.dataset.hs)})),errors);throw e;}
 finally{await c.close();a.deepEqual(errors,[]);}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await check(b,1280,6342,true);await check(b,360,6343,false);await check(b,320,6352,false);
 await check(b,1280,6342,false,"standard");await check(b,1280,6342,false,"legacy");
 console.log("PASS native mobile, Standard and old Full Survey");}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
