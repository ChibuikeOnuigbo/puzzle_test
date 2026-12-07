"use strict";
const a=require("node:assert/strict"),path=require("node:path"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),S=require("../../src/engine/PromptSignal");
const args=new Set(process.argv.slice(2)),native=args.has("--native"),touch=args.has("--touch"),
 out=process.env.HOUSE17_MOUTH_OUT,record=process.env.HOUSE17_MOUTH_RECORD,seed=4140;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({viewport:{width:touch?360:1280,height:800},reducedMotion:"no-preference",isMobile:touch,hasTouch:touch,
    ...(record?{recordVideo:{dir:record,size:{width:960,height:600}}}:{})});
  const errors=[];
  p.on("pageerror",e=>{errors.push(e.message);console.error("PAGE",e.stack);});
  p.on("console",m=>{if(m.type()==="error"){errors.push(m.text());console.error("CONSOLE",m.text());}});
  const win=(fn,art)=>p.waitForFunction(fn,art,{timeout:14000});
  const ready=id=>win(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const hit=id=>p.locator('#scene-holder>svg>#hotspots [data-hs="pp-'+id+'"]');
  const press=id=>touch?hit(id).tap():hit(id).click();
  const snap=()=>p.evaluate(()=>window.__prompterFixed);
  const shot=async name=>{if(out)await p.screenshot({path:path.join(out,name+".png"),animations:"disabled"});};
  await p.goto(process.env.HOUSE17_QA_URL+"/?qa");await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();await ready("porch");
  const e=S.edition(seed);
  await p.evaluate(({seed,e,touch})=>{
    window.__QA__=true;State.get().counts.code=String(seed);State.setFlag("entered");
    Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",false);Settings.set("fog",false);
    const layout=GalleryPlan.create(seed);State.setFlag("audience-gallery",{subject:layout.subject,moved:true,read:true});
    State.setFlag("fly-loft",{kept:true,seated:true});State.setFlag("scenery-dock",{kept:true});
    const seen=[0,0,0,0];seen[e.dry]=3;State.setFlag(PrompterPitSpace.key,{seed,covered:e.felt,seen,done:true,kept:false});
    State.setRoom(PrompterPitSpace.room);Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,e,touch});
  await ready("prompterpit");
  const budget=await p.evaluate(()=>{
    const t=PrompterPitSpace.fresh(4140),mesh=PrompterPitArt.mesh("high");
    t.trace=[[0,410,1009],[0,410,1009],[0,704,1009],[0,410,1009]];
    t.model.seen=[3,3,3,3];t.model.covered=0;t.model.done=true;
    t.nativeCamera={x:1.94,z:1.83,yaw:0,pitch:-.36,eyeY:1.54,lamp:true,walkSeconds:2};
    PitMouther.trigger(t.mouther);
    t.mouther.drops=Array.from({length:7},(_,i)=>({x:1.9,z:1.8+i*.07,y:.05,age:.003,h:.115}));
    let n=0;mesh.dynamic(t,()=>n++);
    return {n,cap:mesh.dynamicQuads};
  });
  a.ok(budget.n>=80&&budget.n<=budget.cap,JSON.stringify(budget));
  await press("eye");
  await press("horn2");
  await win(()=>window.__prompterFixed?.mouth?.frozen===true);
  await win(()=>document.querySelector("svg[data-prompter-pit]")?.dataset.promptBusy==="false");
  await win(()=>!window.__prompterFixed?.pulse);
  await shot("held-in-illustration");
  let held=(await snap()).mouth;a.ok(held);
  await p.waitForTimeout(320);
  let stationary=(await snap()).mouth;
  a.deepEqual(stationary.position,held.position);a.equal(stationary.cycle,held.cycle);
  if(args.has("--egress")){
   await press("dock");await ready("scenerydock");
   const state=await p.evaluate(()=>State.flag(PrompterPitSpace.key));
   a.equal(state.done,true);a.equal(state.kept,false);
   a.deepEqual(errors,[]);
   console.log("PASS Mouther real detour to Dock while lit and before collecting the sheet",touch?"mobile":"desktop");
   return;
  }
  if(native){
   await press("world");
   const panel=p.locator(".bell-walk-popup"),f=firstPerson(p,panel,"__prompterNative",{touch,eye:1.54,pitchLimits:[-1.22,1.18]});
   await panel.locator("canvas").waitFor();
   await win(()=>window.__prompterNative?.mouth!=null);
   let g=await f.state();await f.look(g.mouth.position.x,g.mouth.position.z,g.mouth.position.y);
   await f.wait(()=>window.__prompterNative?.mouth?.frozen===true);
   g=await f.state();held=g.mouth;
   await shot("native-held");
   await f.hold(s=>window.__prompterNative?.z<s-.38,g.z,{back:true});
   const moved=await f.state();a.equal(moved.mouth.frozen,true);
   a.deepEqual(moved.mouth.position,held.position);
   await shot("native-back-away");
   if(touch)await panel.locator("[data-bell-toggle]").tap();
   else await p.keyboard.press("KeyF");
   await f.wait(()=>window.__prompterNative?.mouth?.frozen===false);
   await f.wait(s=>{
    const q=window.__prompterNative?.mouth?.position;
    return q&&Math.hypot(q.x-s.x,q.z-s.z)>.035;
   },held.position);
   await shot("native-closing-in");
   if(!touch){
    await f.wait(()=>{
      const v=window.__prompterNative?.mouth?.position,p=window.__prompterNative;
      return v&&p&&Math.hypot(v.x-p.x,v.z-p.z)<1.76;
    });
    // Re-light first. At the fastest leg pace, waiting until after a
    // sequence of mouse-drag steps would invite a legitimate capture.
    await p.keyboard.press("KeyF");
    const r=await f.state();await f.look(r.mouth.position.x,r.mouth.position.z,r.mouth.position.y);
    await f.wait(()=>window.__prompterNative?.mouth?.frozen===true);
    await shot("native-throat-close");
   }
   await panel.getByRole("button",{name:"Room view",exact:true}).click();
   a.deepEqual(errors,[]);
   console.log("PASS Mouther native lit freeze, real backward movement, unlit release and fixed return",touch?"mobile":"desktop");
   return;
  }
  await press("eye");
  await win(()=>window.__prompterFixed?.mouth?.frozen===false);
  await win(s=>{const q=window.__prompterFixed?.mouth?.position;return q&&Math.hypot(q.x-s.x,q.z-s.z)>.044;},held.position);
  await shot("moves-after-look-away");
  await win(()=>window.__prompterFixed?.x<-2.70&&window.__prompterFixed.z<-3.50);
  const state=await p.evaluate(()=>State.flag(PrompterPitSpace.key));
  a.equal(state.done,true);a.equal(state.kept,false);a.equal(state.covered,e.felt);
  await shot("retry-sheet-intact");
  await press("eye");
  await press("receipt");
  await win(()=>State.flag(PrompterPitSpace.key)?.kept===true);
  a.equal((await snap()).mouth,null);
  await press("dock");await ready("scenerydock");
  a.deepEqual(errors,[]);console.log("PASS Mouther fixed, moving body, capture reset retains evidence and retreat",touch?"mobile":"desktop");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
