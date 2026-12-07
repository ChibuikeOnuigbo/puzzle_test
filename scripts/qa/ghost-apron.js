"use strict";
const a=require("node:assert/strict"),path=require("node:path"),
 D=require("../../src/engine/ApronPlay"),S=require("../../src/engine/PromptSignal");
const arg=new Set(process.argv.slice(2)),touch=arg.has("--touch"),native=arg.has("--native"),fallback=arg.has("--fallback"),fit=arg.has("--fit-controls"),
 seed=Number(process.env.HOUSE17_APRON_SEED||17936), out=process.env.HOUSE17_APRON_OUT;
const {firstPerson}=require(process.env.HOUSE17_PERSON_DRIVER||"./first-person-driver");
(async()=>{
 const chromium=await require("playwright-core").chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args: fallback?["--disable-webgl"]:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await chromium.newPage({viewport:{width:touch?360:fit?1120:1280,height:fit?680:800},reducedMotion:"no-preference",isMobile:touch,hasTouch:touch});
  const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error(e.stack);});
  p.on("console",e=>{if(e.type()==="error"){errors.push(e.text());console.error(e.text());}});
  const wait=(s,x)=>p.waitForFunction(s,x,{timeout:20000,polling:30}),
   ready=str=>wait(s=>State.get().room===s&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),str),
   read=()=>p.evaluate(()=>window.__apron);
  const ctrl=(scope,id)=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+scope+'-'+id+'"]');
  const tap=async (scope,id)=>{
   const el=ctrl(scope,id);if(touch)await el.tap({timeout:12000});else await el.click({timeout:12000});
  };
  const shot=async name=>{if(out)await p.screenshot({path:path.join(out,name+".png"),animations:"disabled"});};
  await p.goto(process.env.HOUSE17_QA_URL+"/?qa");await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();await ready("porch");
  const e=S.edition(seed);
  await p.evaluate(({seed,e,touch})=>{
   window.__QA__=true;State.get().counts.code=String(seed);
   Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",false);Settings.set("fog",false);
   const layout=GalleryPlan.create(seed);State.setFlag("audience-gallery",{subject:layout.subject,moved:true,read:true});
   const seen=[0,0,0,0];seen[e.dry]=3;State.setFlag(PrompterPitSpace.key,{seed,covered:e.felt,seen,done:true,kept:true});
   State.setRoom(PrompterPitSpace.room);Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,e,touch});
  await ready("prompterpit");
  await tap("pp","apron");await ready("ghostapron");
  const start=await read(),i=start.cue;
  a.notEqual(start.paths[i],"callroom");
  await p.waitForTimeout(200);
  await shot("fixed-initial");
  // No hidden tappable rear door: turn around to reveal it. A return to
  // the Pit arrives physically beside the aperture, not the south door.
  if(!native){
   await tap("ga","pit");await ready("prompterpit");
   const at=await p.evaluate(()=>window.__prompterFixed);
   a.ok(at.x< -3&&at.z>2,JSON.stringify(at));
   await tap("pp","apron");await ready("ghostapron");
  }
  const cap=await p.evaluate(()=>{
   const w=ApronPlay.fresh(17936),m=GhostApronArt.mesh("high");
   let d=0;m.dynamic(w,()=>d++);
   const {pos,color}=m.buildMesh(w);return {d,cap:m.dynamicQuads,vertices:pos.length,colors:color.length};
  });
  a.ok(cap.d>170&&cap.d<=cap.cap&&cap.colors===cap.vertices,JSON.stringify(cap));
  if(fallback){
   await tap("ga","world");
   a.equal(await p.locator(".bell-walk-popup").count(),0);
  }
  await tap("ga","take");await wait(()=>window.__apron?.state?.held===true);
  await tap("ga","lever");await wait(()=>document.querySelector("[data-apron-catch]")?.dataset.apronCatch==="true");
  if(native){
   // Turn toward a continuous side wall. Looking down close to the
   // rear jamb can still leave its moving toe in the actual frustum.
   // Use real input and then return to the same fixed room controls.
   await tap("ga","world");
   const panel=p.locator(".bell-walk-popup"),f=firstPerson(p,panel,"__apronPose",{touch,eye:1.54,pitchLimits:[-1.23,1.19]});
   await p.evaluate(()=>Object.defineProperty(window,"__apronPose",{configurable:true,get:()=>window.__apron?.v}));
   const canvas=panel.locator("canvas");
   await canvas.waitFor({state:"visible"});
   if(fit){
    const intact=async()=>{
     await panel.locator(".bell-walk").waitFor();
     await p.waitForFunction(()=>{
      const body=document.querySelector(".bell-walk-popup.bell-fit-controls .popup-body");
      const n=body?.querySelector("canvas");
      if(!body||!n||!n.height)return false;
      const r=n.getBoundingClientRect(),b=body.getBoundingClientRect();
      return Math.abs(r.width/r.height-n.width/n.height)<.022&&[...body.querySelectorAll(".bell-walk-tools button")].every(e=>{
       const box=e.getBoundingClientRect();return box.top>=b.top-.5&&box.bottom<=b.bottom+.5;
      });
     });
    };
    await intact();await shot("fit-680");
    await p.setViewportSize({width:1120,height:810});
    await p.waitForFunction(()=>!document.querySelector(".bell-walk-popup.bell-fit-controls"));
    for(const height of [521,680,750,780]){await p.setViewportSize({width:1120,height});await intact();}
    await p.setViewportSize({width:1120,height:680});await intact();
    console.log("PASS 1120x680 native modal controls stay visible and projection fits across resize");
   }
   await wait(()=>Number(document.querySelector(".bell-walk-popup canvas")?.dataset.dynamicRequested)>0);
   const gpu=await canvas.evaluate(n=>Object.fromEntries(Object.entries(n.dataset).map(([key,value])=>[key,Number(value)])));
   a.equal(gpu.dynamicUploaded,gpu.dynamicRequested,"all generated quads reached the actual GPU buffer");
   if(!touch)a.ok(gpu.dynamicUploaded>128,"the native detailed rig draws past the old capacity");
   a.equal(gpu.dynamicCapacity,cap.cap);
   const view=await f.state();a.ok(Number.isFinite(view.x));
   if(process.env.HOUSE17_APRON_TORCH){
     await wait(()=>Number(document.querySelector(".bell-walk-popup canvas")?.dataset.heldTorch)>=80);
     const torch=panel.locator("[data-bell-toggle]");
     await shot("native-torch-on");
     await (touch?torch.tap():torch.click());
     a.equal(await torch.getAttribute("aria-pressed"),"false");
     await shot("native-torch-off");
     await (touch?torch.tap():torch.click());
     a.equal(await torch.getAttribute("aria-pressed"),"true");
     console.log("PASS actual torch prop and control",touch?"touch":"desktop");
   }
   await f.look(view.x-7,view.z,view.eyeY-.44);
   await wait(i=>window.__apron?.paths[i]==="callroom",i);
   await shot("native-catches");
   await panel.getByRole("button",{name:"Room view",exact:true}).click();
  }else{
   await tap("ga","floor");await wait(i=>window.__apron?.paths[i]==="callroom",i);
   await tap("ga","floor");
  }
  if(i===2)await tap("ga","look");
  await tap("ga","pin"+i);await wait(()=>window.__apron?.state?.fixed===true);
  await shot("fixed-braced");
  await tap("ga","pass"+i);await wait(()=>window.__apron?.where==="callroom");
  await tap("ga","witness");await wait(()=>window.__apron?.state?.read===true);
  await shot("fixed-master");
  a.equal(await ctrl("ga","back").count(),0);
  await tap("ga","look");a.equal(await ctrl("ga","back").count(),1);
  await tap("ga","look");
  // Return to the apron without losing the document; then take the
  // ordinary stair on its first interaction with no same-room checklist.
  await tap("ga","dock");await ready("scenerydock");
  a.equal(await p.evaluate(()=>State.flag(ApronPlay.key)?.read),true);
  a.deepEqual(errors,[]);
  console.log("PASS Ghost Apron, real entrance, physical rehearsal, stage master and direct exit",touch?"360 touch":"desktop",native?"native":fallback?"without WebGL":"fixed",{seed,i,cap});
 }finally{await chromium.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
