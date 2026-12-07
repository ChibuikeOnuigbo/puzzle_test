"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver");
const Space=require("../../src/engine/RainLaneSpace");
async function run(b,kind){
 const touch=kind==="touch",fallback=kind==="fallback",size=touch?{width:360,height:790}:{width:1280,height:760};
 const p=await b.newPage({viewport:size,isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const issues=[];
 p.on("pageerror",e=>issues.push(e.message));p.on("console",e=>{if(e.type()==="error")issues.push(e.text());});
 p.on("response",r=>{if(r.status()>=400)issues.push(r.url());});
 await p.addInitScript(fallback=>{
  window.__QA__=true;
  if(fallback){const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(mode,...args){
   if(mode.startsWith("webgl"))return null;return old.call(this,mode,...args);
  };}
 },fallback);
 const use=e=>touch?e.tap():e.click();
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const hs=id=>p.locator('#scene-holder>svg>#hotspots [data-hs="rl-'+id+'"]'),tap=id=>use(hs(id));
 const out=process.env.HOUSE17_RAIN_NATIVE_OUT;
 const snap=async n=>{if(out){await p.mouse.move(0,0);await p.screenshot({path:out+"/"+kind+"-"+n+".png",animations:"disabled"});}};
 try{
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await at("porch");
  await p.evaluate(touch=>{
   State.get().counts.code="4358";State.setFlag("entered",true);State.setRoom("paintedstreet");
   Settings.set("quality",touch?"medium":"high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   Dialogue.clear();Rooms.render();
  },touch);await at("paintedstreet");
  await tap("entry");await at("rainlane");await tap("world");
  if(fallback){
   await p.locator("#room-feedback").getByText(/follow the rain/).waitFor();
   a.equal(await p.locator(".bell-walk").count(),0);await tap("back");await at("paintedstreet");
   a.deepEqual(issues,[]);return console.log("PASS rain native fallback no WebGL and ordinary return");
  }
  const pane=p.locator(".bell-walk"),D=firstPerson(p,pane,"__rainLaneNative",{eye:1.57,touch,directTap:touch,pitchLimits:[-1.12,1.09],timeout:20000});
  await D.canvas.waitFor();
  a.ok(+await D.canvas.getAttribute("data-held-torch")>0);
  const get=()=>D.state(),initial=(await get()).lane;
  await snap("awning");
  const x=initial===0?1.7:-1.7;
  await D.advance("x",x);await D.advance("z",-.84);
  a.equal((await get()).alert,1);await snap("dry-grate");
  await D.look((await get()).x,2.5,1.57);
  await D.hold(()=>window.__rainLaneNative?.caught===1);
  a.equal((await get()).at,0);
  await D.interact(Space.targets.find(t=>t.id==="spout"));
  await D.wait(old=>window.__rainLaneNative?.lane===1-old,initial);
  const wet=(await get()).lane===0?-1.66:1.66;
  await D.advance("x",wet);await D.advance("z",.92);
  a.equal((await get()).alert,0);await snap("under-rain");
  await D.advance("z",2.41);await D.advance("x",.13);await D.advance("z",2.84);
  await D.interact(Space.targets.find(t=>t.id==="letter"));await D.wait(()=>window.__rainLaneNative?.kept);
  const budget=await D.canvas.evaluate(n=>[+n.dataset.dynamicRequested,+n.dataset.dynamicUploaded]);
  a.equal(budget[0],budget[1]);a.ok(budget[0]>38&&budget[0]<87);
  a.equal((await get()).at,5);await snap("evidence");
  await use(p.getByRole("button",{name:"Room view",exact:true}));await at("rainlane");
  a.equal(await rootFlag(p,"kept"),true);
  await tap("world");await D.canvas.waitFor();await D.wait(()=>window.__rainLaneNative?.at===5&&window.__rainLaneNative?.kept);
  await D.advance("x",wet);await D.advance("z",-2.53);await D.advance("x",0);await D.advance("z",-3.25);
  await D.interact(Space.targets.find(t=>t.id==="back"));await at("paintedstreet");
  a.equal(await rootFlag(p,"kept"),true);
  a.deepEqual(issues,[]);
  console.log("PASS",kind,"real gutter changes sides, warned catch, 3D physical receipt, shared room view and ordinary exit");
 }catch(e){console.error(kind,issues,await p.evaluate(()=>({pose:window.__rainLaneNative,room:State.get().room,
  cue:document.querySelector("[data-bell-view-cue]")?.textContent})).catch(()=>null));throw e;}
 finally{await p.close();}
}
const rootFlag=(p,n)=>p.evaluate(n=>State.flag("rain-lane")?.[n],n);
(async()=>{
 const out=process.env.HOUSE17_RAIN_NATIVE_OUT;if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const kind of ["desktop","touch","fallback"])if(!process.argv[2]||process.argv[2]===kind)await run(b,kind);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
