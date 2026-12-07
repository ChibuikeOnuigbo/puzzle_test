"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),S=require("../../src/engine/CreasedAddressSpace"),M=require("../../src/engine/CreasedAddress");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_CREASE_NATIVE_PROOF,fallback=process.argv.includes("--fallback");
async function visit(b,touch){
 const width=touch?360:1000,seed=touch?3070:3030,quality=touch?"low":"medium";
 const p=await b.newPage({viewport:{width,height:touch?790:708},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const box=p.locator(".bell-walk"),d=firstPerson(p,box,"__creasedAddressNative",{touch,eye:1.59,pitchLimits:[-1.31,.98],touchSteps:3,directTap:true,timeout:35000});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const saved=()=>p.evaluate(()=>State.flag(CreasedAddress.key));
 const shell=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const hit=id=>d.use(p.locator(`#scene-holder>svg>#hotspots [data-hs="crease-${id}"]`));
 const shot=async k=>{if(out)await d.canvas.screenshot({path:out+"/creased-native-"+k+"-"+width+".png"});};
 async function use(o){
  await d.look(o.x,o.z,o.y);
  await d.wait(([id,n])=>window.__creasedAddressNative.focus?.id===id&&window.__creasedAddressNative.focus?.n===n,[o.id,o.n]);
  if(touch)await d.use(box.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
 }
 async function go(axis,to){
  for(let i=0;i<3;i++){
   const before=(await d.state())[axis];
   try{await d.advance(axis,to);return;}
   catch(e){if(i===2||Math.abs((await d.state())[axis]-before)<.045)throw e;}
  }
 }
 async function lane(){
  for(let i=0;i<5;i++){
   const {x}=await d.state();
   if(x>=1.365&&x<=1.725)return;
   await go("x",x<1.365?1.395:1.60);
  }
  throw Error("Could not line up with the actual doorway");
 }
 try{
  await p.addInitScript(fallback=>{
   window.__QA__=true;
   if(fallback){const c=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k.includes("webgl")?null:c.call(this,k,...a);};}
  },fallback);
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await d.use(p.locator("#btn-full-survey"));await shell("porch");
  await p.evaluate(({seed,quality,touch})=>{
   Settings.set("quality",quality);Settings.set("master",0);Settings.set("reducedMotion",touch);
   State.get().counts.code=String(seed);State.setFlags({entered:true});
   const e=TwoTines.edition(seed),s=TwoTines.fresh();s.seen=3;
   TwoTines.act(e,s,"material",e.material);TwoTines.act(e,s,"slide",e.slot);
   for(let i=0;i<e.phase;i++)TwoTines.act(e,s,"turn",1);
   TwoTines.act(e,s,"strike");TwoTines.act(e,s,"take");State.setFlag(TwoTines.key,s);
   State.setRoom("tinesledger");Dialogue.clear();Rooms.render();
  },{seed,quality,touch});
  await hit("entry");await shell(S.press);await hit("native");
  if(fallback){
   await box.waitFor({state:"hidden"});
   a.equal(await p.locator('#scene-holder>svg>#layer-front [data-ca-die]').count(),1);
   await hit("to-stock");await shell(S.stock);await hit("native");
   await box.waitFor({state:"hidden"});await hit("to-press");await shell(S.press);
   a.deepEqual(errors,[]);console.log("PASS Creased Address fallback",width);return;
  }
  const e=M.edition(seed);
  await d.canvas.waitFor();await d.wait(()=>window.__creasedAddressNative?.room==="creasedpress");
  await lane();await go("z",5.58);a.equal((await d.state()).room,S.stock);
  await go("x",S.pieces[e.stock].x+.075);await use(S.pieces[e.stock]);a.equal((await saved()).stock,e.stock);
  await d.look(-.42,6.50,1.46);await shot("stock");
  await go("z",4.70);await lane();await go("z",-.32);await go("x",.055);await go("z",-.14);
  a.equal((await d.state()).room,S.press);a.equal((await saved()).noticed,true);
  await use(S.foldY);a.equal((await saved()).folds,0);
  if(e.reverse)await use(S.turn);
  for(let i=0;i<e.x;i++)await use(S.xRail);
  for(let i=0;i<e.y;i++)await use(S.yRail);
  await use(S.foldX);if(!touch)await d.wait(()=>window.__creasedAddressNative.foldFrames>2);
  a.equal((await saved()).folds,1);
  await use(S.foldY);a.equal((await saved()).folds,3);
  await use(S.clamp);a.equal((await saved()).pressed,true);
  await d.look(-.27,.75,1.15);await shot("pins");
  await use(S.take);a.equal((await saved()).filed,true);
  await d.use(p.getByRole("button",{name:"Room view",exact:true}));await box.waitFor({state:"hidden"});
  a.ok(await p.evaluate(()=>CreasedAddressRoom.receipt()&&State.get().room==="creasedpress"&&!CreasedAddressRoom.pending()));
  a.deepEqual(errors,[]);
  console.log("PASS Creased Address native",width,"real doorway, paper, hinge order, three pegs and same fixed-view receipt");
 }catch(e){console.error(JSON.stringify({pose:await d.state().catch(()=>null),save:await saved().catch(()=>null),errors}));throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{if(!process.argv.includes("--phone-only"))await visit(b,false);if(!process.argv.includes("--desktop-only"))await visit(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
