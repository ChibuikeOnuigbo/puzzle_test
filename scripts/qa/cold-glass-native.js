"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs/promises");
const {firstPerson}=require("./first-person-driver"),M=require("../../src/engine/ColdGlass"),S=require("../../src/engine/ColdGlassSpace");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_COLD_NATIVE_PROOF;
async function test(b,touch){
 const width=touch?360:928,seed=touch?3010:3071;
 const p=await b.newPage({viewport:{width,height:touch?790:622},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const box=p.locator(".bell-walk"),d=firstPerson(p,box,"__coldGlassNative",{touch,eye:1.6,pitchLimits:[-1.37,.93],touchSteps:3,directTap:true});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const model=async()=>p.evaluate(()=>State.flag(ColdGlass.key)||ColdGlass.fresh());
 const wait=(f,a)=>d.wait(f,a);
 async function use(o){
   await d.look(o.x,o.z,o.y);
   await wait(([id,n])=>window.__coldGlassNative.focus?.id===id&&window.__coldGlassNative.focus?.n===n,[o.id,o.n]);
   if(touch)await d.use(box.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
 }
 async function go(axis,num){
   for(let tryNo=0;tryNo<3;tryNo++){
    const v=await d.state(),dir=Math.sign(num-v[axis]);
    if(Math.abs(num-v[axis])<.05)return;
    await d.look(axis==="x"?num+dir*1.5:v.x,axis==="z"?num+dir*1.5:v.z,1.6);
    try{
      await d.hold(([axis,num,dir])=>(window.__coldGlassNative[axis]-num)*dir>=0,[axis,num,dir]);return;
    }catch(err){const now=await d.state();if(tryNo===2||Math.abs(now[axis]-v[axis])<.045)throw err;}
   }
 }
 const shot=async name=>{if(out)await d.canvas.screenshot({path:out+"/cold-glass-native-"+name+"-"+width+".png"});};
 try{
  const e=M.edition(seed);
  let found;
  for(let p=0;p<4;p++)for(let offset=0;offset<4;offset++)for(const flip of [false,true]){
    if(M.fit(e,{piece:p,offset,flip})&&!found)found={p,offset,flip};
  }
  a.ok(found);
  await p.addInitScript(()=>window.__QA__=true);
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await d.use(p.locator("#btn-full-survey"));
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  await p.evaluate(({seed,touch})=>{
   Settings.set("master",0);Settings.set("quality",touch?"low":"medium");Settings.set("reducedMotion",true);
   State.get().counts.code=String(seed);State.setFlags({entered:true});
   State.setRoom("coldglassbay");Dialogue.clear();Rooms.render();
  },{seed,touch});
  await d.use(p.locator('#scene-holder>svg>#hotspots [data-hs="coldglass-native"]'));
  await d.canvas.waitFor();await wait(()=>window.__coldGlassNative?.room==="coldglassbay");
  await go("z",-3.94);a.equal((await d.state()).room,S.prep);
  await d.look(0,-5.08,1.62);await shot("holder");
  if(Math.abs(S.pieces[found.p].x)>.85)await go("x",Math.sign(S.pieces[found.p].x)*.61);
  await use(S.pieces[found.p]);a.equal((await model()).piece,found.p);
  const pr=await d.state();if(Math.abs(pr.x)>.29)await go("x",Math.sign(pr.x)*.13);
  await go("z",-.43);a.equal((await d.state()).room,S.bay);
  if(found.flip)await use(S.flipper);
  await use(S.offset[(found.offset+1)%4]);await use(S.seat);a.equal((await model()).seated,false);
  await use(S.offset[found.offset]);await use(S.seat);a.equal((await model()).seated,true);
  await use(S.cloth);a.equal((await model()).cloth,true);
  await go("x",-.49);await use(S.feeds[e.feed]);
  await wait(feed=>window.__coldGlassNative.wet===feed,e.feed);
  a.equal((await model()).seen,1);
  await go("x",1.27);await go("z",1.67);await go("x",.89);
  a.equal((await d.state()).side,1);a.equal((await model()).seen,3);
  const rear=S.wipe(1,7-e.dry);
  if(rear.x<-.32)await go("x",.58);
  await use(rear);a.equal((await model()).clear,2);await shot("rear");
  await go("x",1.27);await go("z",-.22);await go("x",.90);
  if(S.wipe(0,e.dry).x<-.26)await go("x",.45);
  const front=S.wipe(0,e.dry);await use(front);a.equal((await model()).clear,3);
  await shot("front");await use(S.keep);await wait(()=>window.__coldGlassNative.filed);
  await d.use(p.getByRole("button",{name:"Room view",exact:true}));await box.waitFor({state:"hidden"});
  a.ok(await p.evaluate(()=>ColdGlassRoom.receipt()&&State.get().room==="coldglassbay"));
  a.deepEqual(errors,[]);
  console.log("PASS Cold Glass native",touch?"360 touch":"desktop","connected rooms, spacer, warm feed, both real faces and shared receipt");
 }catch(e){console.error({v:await d.state().catch(()=>null),s:await model().catch(()=>null),errors});throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{if(!process.argv.includes("--phone-only"))await test(b,false);if(!process.argv.includes("--desktop-only"))await test(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
