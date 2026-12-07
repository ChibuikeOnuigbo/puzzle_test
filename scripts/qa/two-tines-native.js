"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),S=require("../../src/engine/TwoTinesSpace"),M=require("../../src/engine/TwoTines");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_TINES_NATIVE_PROOF,fallback=process.argv.includes("--fallback");
async function visit(b,touch){
 const live=!touch&&process.argv.includes("--motion"),width=touch?360:1000,seed=touch?3070:3030,quality=touch?"low":live?"medium":"high";
 const p=await b.newPage({viewport:{width,height:touch?790:708},isMobile:touch,hasTouch:touch,reducedMotion:live?"no-preference":"reduce"});
 const box=p.locator(".bell-walk"),d=firstPerson(p,box,"__twoTinesNative",{touch,eye:1.59,pitchLimits:[-1.29,.99],touchSteps:3,directTap:true});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const saved=()=>p.evaluate(()=>State.flag(TwoTines.key));
 const shell=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const hit=id=>d.use(p.locator(`#scene-holder>svg>#hotspots [data-hs="tines-${id}"]`));
 const shot=async k=>{if(out)await d.canvas.screenshot({path:out+"/tines-native-"+k+"-"+width+".png"});};
 async function use(o){
  await d.look(o.x,o.z,o.y);
  await d.wait(([id,n])=>window.__twoTinesNative.focus?.id===id&&window.__twoTinesNative.focus?.n===n,[o.id,o.n]);
  if(touch)await d.use(box.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
 }
 async function go(axis,to,walk={}){
  for(let i=0;i<3;i++){
   const before=(await d.state())[axis];
   try{await d.advance(axis,to,walk);return;}
   catch(e){if(i===2||Math.abs((await d.state())[axis]-before)<.045)throw e;}
  }
 }
 const e=M.edition(seed);
 try{
  await p.addInitScript(fallback=>{
   window.__QA__=true;
   if(fallback){const c=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k.includes("webgl")?null:c.call(this,k,...a);};}
  },fallback);
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await d.use(p.locator("#btn-full-survey"));await shell("porch");
  await p.evaluate(({seed,quality,live})=>{
   Settings.set("quality",quality);Settings.set("master",0);Settings.set("reducedMotion",!live);
   State.get().counts.code=String(seed);State.setFlags({entered:true});
   State.setRoom("conservatory");Dialogue.clear();Rooms.render();
  },{seed,quality,live});
  await d.use(p.locator("#nav-right"));await shell(S.bay);
  await hit("walk");
  if(fallback){
   await box.waitFor({state:"hidden"});
   a.equal(await p.locator('#scene-holder>svg [data-tine-instrument]').count(),1);
   await hit("open-ledger");await shell(S.ledger);await hit("walk");
   await box.waitFor({state:"hidden"});await hit("close-ledger");await shell(S.bay);
   a.deepEqual(errors,[]);console.log("PASS Two Tines fallback",width);return;
  }
  await d.canvas.waitFor();await d.wait(()=>window.__twoTinesNative?.room==="tinesbay");
  await d.look(-.17,.64,1.22);await shot("bench");
  // Attempt the direct forward route into the instrument; then use the actual aisle.
  if(!touch){
   await p.keyboard.down("KeyW");try{await p.waitForTimeout(740);}finally{await p.keyboard.up("KeyW");}
   a.ok((await d.state()).z<S.table.z0);
  }
  await go("x",1.3);
  await go("z",4.5,{sprint:!touch});a.equal((await d.state()).room,S.ledger);
  await go("x",-.74);await go("z",5.52);
  await use(S.ledgerClue);a.equal((await saved()).seen,3);await shot("impression");
  await go("z",4.48);await go("x",1.28);
  await go("z",-.28);a.equal((await d.state()).room,S.bay);
  await go("x",-.54);
  await use(S.material[e.material]);a.equal((await saved()).material,e.material);
  await use(S.slide[(e.slot+1)%8]);await use(S.strike);
  if(live)await d.wait(()=>window.__twoTinesNative.vibrationFrames>2);
  a.equal((await saved()).joined,false);
  await use(S.slide[e.slot]);
  await go("x",.10);
  for(let i=0;i<e.phase;i++)await use(S.turn);
  await go("x",-.20);await use(S.strike);a.equal((await saved()).joined,true);
  await d.look(.452,.521,1.24);await shot("flat-trace");
  await use(S.take);a.equal((await saved()).filed,true);
  await d.use(p.getByRole("button",{name:"Room view",exact:true}));await box.waitFor({state:"hidden"});
  a.ok(await p.evaluate(()=>TwoTinesRoom.receipt()&&State.get().room==="tinesbay"&&!TwoTinesRoom.pending()));
  a.deepEqual(errors,[]);console.log("PASS Two Tines native",live?"with vibrating geometry":"stable geometry",width,"physical door, depth, evidence, both discordant and corrected tones, and same 2D receipt");
 }catch(e){console.error(JSON.stringify({pose:await d.state().catch(()=>null),save:await saved().catch(()=>null),errors}));throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{if(!process.argv.includes("--phone-only"))await visit(b,false);if(!process.argv.includes("--desktop-only"))await visit(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
