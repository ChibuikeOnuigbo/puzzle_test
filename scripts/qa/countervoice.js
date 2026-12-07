"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),W=require("../../src/engine/Countervoice");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_COUNTERVOICE_PROOF,flat=process.argv.includes("--fixed");
async function test(b,touch){
 const w=touch?360:1000,seed=3052;
 const p=await b.newPage({viewport:{width:w,height:touch?790:708},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const view=p.locator(".bell-walk"),d=firstPerson(p,view,"__countervoiceWalk",{touch,eye:1.59,pitchLimits:[-1.25,.98],touchSteps:3,directTap:true});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",e=>{if(e.type()==="error")errs.push(e.text());});
 const hit=id=>d.use(p.locator(`#scene-holder>svg>#hotspots [data-hs="countervoice-${id}"]`));
 const room=r=>p.waitForFunction(q=>State.get().room===q&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const saved=()=>p.evaluate(()=>State.flag(Countervoice.key));
 const shot=async k=>{if(out)await (flat?p:d.canvas).screenshot({path:out+"/countervoice-"+k+"-"+w+".png"});};
 async function go(axis,to,options={}){
  for(let i=0;i<3;i++){
   const old=(await d.state())[axis];
   try{await d.advance(axis,to,options);return;}
   catch(e){if(i===2||Math.abs((await d.state())[axis]-old)<.04)throw e;}
  }
 }
 async function at(o){
  await d.look(o.x,o.z,o.y);
  await d.wait(id=>window.__countervoiceWalk.focus===id,o.id);
  if(touch)await d.use(view.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
 }
 try{
  await p.addInitScript(flat=>{
   window.__QA__=true;
   if(flat){const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k.includes("webgl")?null:g.call(this,k,...a);};}
  },flat);
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await d.use(p.locator("#btn-full-survey"));await room("porch");
  await p.evaluate(({seed,touch})=>{
   State.get().counts.code=String(seed);State.setFlags({entered:true});
   const e=TwoTines.edition(seed),saved=TwoTines.fresh();
   saved.seen=3;
   TwoTines.act(e,saved,"material",e.material);TwoTines.act(e,saved,"slide",e.slot);
   for(let j=0;j<e.phase;j++)TwoTines.act(e,saved,"turn",1);
   TwoTines.act(e,saved,"strike");TwoTines.act(e,saved,"take");State.setFlag(TwoTines.key,saved);
   Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",touch);
   State.setRoom("tinesbay");Dialogue.clear();Rooms.render();
  },{seed,touch});
  await hit("entry");await room("countervoice");
  await hit("walk");
  if(flat){
   await view.waitFor({state:"hidden"});
   await shot("fixed");
   for(const i of [1,4,6,7])await hit("step-"+i);
   await hit("screen-A");
   await hit("step-6");
   await hit("screen-B");a.equal((await saved()).heard,true);
   await shot("fixed-threat");
   const has=k=>p.locator(`#scene-holder>svg>#hotspots [data-hs="countervoice-${k}"]`).count();
   if(await has("baffle"))await hit("baffle");
   await hit("step-8");if(await has("watch"))await hit("watch");await hit("step-10");await hit("tag");a.equal((await saved()).tag,true);
   // The clean path and the retreat path both return the collected tag.
   for(const i of [8,6,1,4,2])if(await has("step-"+i))await hit("step-"+i);
   if(!await has("file"))for(const i of [1,4,2])if(await has("step-"+i))await hit("step-"+i);
   await hit("file");a.ok((await saved()).filed);
   await hit("back");await room("tinesbay");a.deepEqual(errs,[]);
   console.log("PASS Countervoice fixed shutters, recoverable tag and receipt",w);return;
  }
  await d.canvas.waitFor();await d.wait(()=>window.__countervoiceWalk?.room==="countervoice");
  await go("x",-.32);await go("z",-1.45);await go("x",1.35);
  if(!touch&&out){
   const flashlight=view.locator("[data-bell-toggle]");
   await flashlight.click();a.equal(await flashlight.getAttribute("aria-pressed"),"false");
   await d.look(.1,.1,.28);
   await shot("practical-table-shadow");
   await flashlight.click();a.equal(await flashlight.getAttribute("aria-pressed"),"true");
  }
  await go("z",1.49);await go("x",-.58);await go("z",1.95);
  await at(W.shutters[0]);a.equal((await saved()).tested,1);
  await go("x",1.37);await go("z",1.61);await at(W.shutters[1]);a.equal((await saved()).heard,true);
  // Look along the opening before heading around the real screen.
  await go("x",.35);await go("z",2.01);
  const actor=(await d.state()).actor;
  await d.look(actor.position.x,actor.position.z,1.16);await d.wait(()=>window.__countervoiceWalk.actor.frozen);
  const frozen=(await d.state()).actor.position;
  if(process.env.HOUSE17_CARETAKER_DROPS){
   if(touch)a.equal((await d.state()).drips,null);
   else{
    await d.wait(()=>window.__countervoiceWalk.drips?.air.some(d=>d.y>1.20));
    const first=(await d.state()).drips.air.find(d=>d.y>1.20);
    await d.wait(n=>window.__countervoiceWalk.drips?.ground.some(g=>g.serial===n),first.serial);
    const g=(await d.state()).drips.ground.find(p=>p.serial===first.serial);
    a.equal(g.y,.018);a.ok(Math.hypot(g.x-first.x,g.z-first.z)<.15);
    await shot("landed-mask-drop");
    console.log("PASS caretaker mask drip continues to the floor while the actor is held, with reduced static fallback");
   }
  }
  await p.waitForTimeout(370);a.deepEqual((await d.state()).actor.position,frozen);await shot("frozen");
  await d.look(.35,-1,1.59);
  for(let i=0;i<3;i++)await p.waitForTimeout(420);
  const history=await d.state();a.ok(history.actor.phase>.02||history.caught>0);await shot("look-away");
  // Reposition using a real held input. A catch interrupts the path rather
  // than trying to sprint from the refuge through the central workbench.
  if(history.caught===0){
   const here=await d.state(),safeX=here.x<0?-.41:.38;
   if(Math.abs(here.x-safeX)>.16)await go("x",safeX);
   const latest=await d.state();
   if(latest.caught===history.caught&&latest.z> -2.8){
    await d.look(latest.x,latest.z-2,1.59);
    await d.hold(([z,caught])=>window.__countervoiceWalk.caught>caught||window.__countervoiceWalk.z<z,[latest.z-.39,latest.caught],{sprint:!touch});
   }
   await shot("escape-turn");
  }
  await d.use(p.getByRole("button",{name:"Room view",exact:true}));await view.waitFor({state:"hidden"});
  await hit("back");await room("tinesbay");a.deepEqual(errs,[]);
  console.log("PASS Countervoice native",w,"both shutters, frozen face, active search, solid screen and same illustrated return");
 }catch(e){console.error({v:await d.state().catch(()=>null),s:await saved().catch(()=>null),errs});throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{if(!process.argv.includes("--phone-only"))await test(b,false);if(!process.argv.includes("--desktop-only"))await test(b,true);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
