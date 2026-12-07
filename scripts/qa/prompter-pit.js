"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),S=require("../../src/engine/PromptSignal"),
 F=require("../../src/engine/PromptFloor"),D=require("../../src/engine/PrompterPitSpace"),{firstPerson}=require("./first-person-driver");
const args=new Set(process.argv.slice(2)),touch=args.has("--touch"),force=args.has("--fallback"),keys=args.has("--keyboard"),
 out=process.env.HOUSE17_PROMPTER_OUT,mode=args.has("--native")?"native":touch?"touch":"fixed",seed=4140,e=S.edition(seed);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader",...(force?["--disable-webgl"]:[])]});
 try{
  const p=await b.newPage({viewport:{width:touch?360:1280,height:800},reducedMotion:"reduce",isMobile:touch,hasTouch:touch});
  const errs=[];p.on("pageerror",e=>{errs.push(e.message);console.error(e.stack);});p.on("console",e=>{if(e.type()==="error"){errs.push(e.text());console.error(e.text());}});
  const shot=async name=>{if(out)await p.screenshot({path:out+"/"+mode+"-"+name+".png",animations:"disabled"});};
  const ready=id=>p.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const button=(prefix,id)=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+prefix+'-'+id+'"]');
  const press=async(prefix,id)=>{const b=button(prefix,id);if(keys){await b.focus();await p.keyboard.press("Enter");}else if(touch)await b.tap();else await b.click();};
  const info=()=>p.evaluate(()=>window.__prompterFixed);
  const still=()=>p.waitForFunction(()=>window.__prompterFixed&&!window.__prompterFixed.pulse&&document.querySelector("svg[data-prompter-pit]")?.dataset.promptBusy==="false");
  const line=()=>p.locator("#room-feedback").textContent();
  const pit=async id=>{try{await press("pp",id);await still();}catch(e){console.error(id,await info(),await line());throw e;}};
  await p.goto(process.env.HOUSE17_QA_URL+"/?qa");await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();await ready("porch");
  await p.evaluate(({seed,touch})=>{
    window.__QA__=true;State.get().counts.code=String(seed);State.setFlag("entered");
    Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",true);Settings.set("fog",false);
    State.setFlag("fly-loft",{kept:true,seated:true});
    const k=GalleryPlan.create(seed);State.setFlag("audience-gallery",{subject:k.subject,moved:true,read:true});
    State.setRoom("audiencegallery");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,touch});
  await press("ag","pit");await ready("prompterpit");await still();
  await shot("arrived");
  if(mode==="native"){
   await press("pp","world");
   const panel=p.locator(".bell-walk-popup");
   await panel.locator("canvas").waitFor();
   await p.waitForFunction(()=>window.__prompterNative?.x!=null);
   const f=firstPerson(p,panel,"__prompterNative",{touch,eye:D.eye,timeout:11500,pitchLimits:[-1.22,1.18]}),
      t=D.fresh(seed);
   async function node(q){
    const v=await f.state(),d=Math.hypot(q.x-v.x,q.z-v.z);
    if(d<.082)return;
    await f.look(q.x+(q.x-v.x)/d,q.z+(q.z-v.z)/d,D.eye);
    await f.hold(o=>{
     const t=window.__prompterNative;
     return !!t&&Math.hypot(t.x-o.x,t.z-o.z)<.081;
    },q);
   }
   async function use(id){
    const item=D.props(t).find(v=>v.id===id),v=await f.state();
    a.ok(item,id);
    const m=F.path({...v,y:0},item.stand,.176);
    a.ok(m,id);
    for(const w of m)await node(w);
    await f.look(item.p.x,item.p.z,item.p.y);
    await f.wait(id=>window.__prompterNative?.control===id,id);
    const btn=panel.locator("[data-bell-use]");
    if(touch)await btn.tap();else await p.keyboard.press("KeyE");
    if(!item.next){
     D.use(t,{...item.stand,eyeY:D.eye},id);
     if(t.model.pulse){
      await f.wait(()=>!window.__prompterNative?.pulse);
      while(t.model.pulse)D.advance(t,item.stand,.040);
     }
    }
   }
   if(touch||args.has("--native-smoke")){
    await node({x:-2.79,y:0,z:-3.05});
    await shot("moving");
    await p.getByRole("button",{name:"Room view",exact:true}).click();await still();
    a.deepEqual(errs,[]);console.log("PASS Prompter native world and actual movement");return;
   }
   await use("horn"+e.dry);await use("horn"+e.fake);await use("felt");
   await use("return"+e.felt);await f.wait(i=>window.__prompterNative?.cover===i,e.felt);
   await shot("damped");
   await use("horn"+e.dry);await use("horn"+e.fake);
   await use("clip"+e.fake);await use("clip"+e.dry);await use("receipt");
   await f.wait(()=>window.__prompterNative?.kept);await shot("receipt");
   await use("dock");await ready("scenerydock");
   a.deepEqual(errs,[]);console.log("PASS Prompter native actual walked investigation, felt, tube traces and receipt");return;
  }
  if(force){await press("pp","world");a.match((await line())||"",/illustrated pit/);}
  await pit("horn"+e.dry);
  await pit("horn"+e.fake);a.deepEqual((await info()).traces[e.dry],(await info()).traces[e.fake]);
  await pit("felt");await pit("return"+e.felt);a.equal((await info()).cover,e.felt);
  await shot("damped");
  await pit("horn"+e.dry);
  await pit("horn"+e.fake);a.notDeepEqual((await info()).traces[e.dry],(await info()).traces[e.fake]);
  await pit("clip"+e.fake);a.equal((await info()).filed,false);a.match((await line())||"",/return open/);
  await pit("clip"+e.dry);a.equal((await info()).filed,true);a.equal((await info()).kept,false);
  await pit("receipt");a.equal((await info()).kept,true);await shot("receipt");
  await press("pp","dock");await ready("scenerydock");
  a.equal(await p.evaluate(()=>State.flag("prompter-pit")?.kept),true);
  a.deepEqual(errs,[]);console.log("PASS Prompter",mode,"visible muted pulses, damped comparison, actual receipt and ordinary exit");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
