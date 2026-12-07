"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),path=require("node:path");
const {firstPerson}=require("./first-person-driver");
(async()=>{
 const opts=new Set(process.argv.slice(2)),touch=opts.has("--touch"),qb=opts.has("--keyboard"),native=opts.has("--native"),fullNative=opts.has("--full-native");
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:native?["--use-angle=swiftshader","--enable-unsafe-swiftshader"]:[]});
 try{
  const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const errs=[];p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});p.on("pageerror",e=>{errs.push(String(e));console.error(e.stack);});
  const wait=(f,k)=>p.waitForFunction(f,k,{timeout:18000,polling:25});
  const ready=r=>wait(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const read=()=>p.evaluate(()=>window.__unclaimedRow);
  async function hit(id){
   const n=p.locator('#hotspots [data-hs="'+id+'"]');
   if(touch)await n.tap();else if(qb){await n.focus();await p.keyboard.press("Enter");}else await n.click();
  }
  async function use(id){await hit("ur-"+id);await wait(()=>document.querySelector("[data-unclaimed-row]")?.dataset.rowBusy==="false");}
  async function snap(label){if(process.env.HOUSE17_ROW_OUT)await p.screenshot({path:path.join(process.env.HOUSE17_ROW_OUT,label+".png"),animations:"disabled"});}
  await p.goto(process.env.HOUSE17_QA_URL+"/?qa");await p.locator("#loader").waitFor({state:"hidden"});await p.locator("#btn-full-survey").click();await ready("porch");
  await p.evaluate(({touch,qb})=>{
   window.__QA__=true;State.get().counts.code=3;State.setFlag("entered");State.setFlag(UsherPlay.key,{found:true});
   Settings.set("quality",touch?"low":qb?"medium":"high");Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("master",0);
   State.setRoom("hushedusher");Dialogue.clear();Rooms.render();
  },{touch,qb});
  await hit("hu-row");await ready("unclaimedrow");
  await snap("unclaimed-row-before");
  if(native){
   await use("world");const scene=p.locator(".bell-walk-popup");await scene.locator("canvas").waitFor();
   await p.evaluate(()=>Object.defineProperty(window,"__rowV",{get:()=>window.__unclaimedRow?.v,configurable:true}));
   const f=firstPerson(p,scene,"__rowV",{eye:1.55,pitchLimits:[-1.1,1.08]});
   await f.advance("x",.45);
   await f.interact({x:.45,y:1.25,z:-1.36,label:"Set the light under the blind"});
   await wait(()=>window.__unclaimedRow?.s?.lit);
   await snap("unclaimed-row-native");
   if(fullNative){
    const nativeRead=await read();
    const target=nativeRead.cue.split(". ").flatMap((v,i)=>v==="No light"?[]:[i*2+(v==="Two slits"?1:0)]);
    await f.advance("x",-3.26);
    await f.advance("z",2.48);
    await f.advance("x",-2.56);
    await f.interact({x:-2.56,y:1.22,z:2.036,label:"Lift the loop of spare cord"});
    await wait(()=>window.__unclaimedRow?.s.spool);
    for(const j of target){
     const u=await p.evaluate(i=>({goal:SeatRope.frame[i>>1].aisle,p:SeatRope.socket(i)}),j);
     await f.advance("x",u.goal.x);await f.advance("z",u.goal.z);
     await f.interact({...u.p,label:j%2===0?"Lace the single-cut ring":"Lace the two-cut ring"});
     await wait(j=>window.__unclaimedRow?.s.links.includes(j),j);
    }
    await f.advance("z",2.49);await f.advance("x",2.69);
    await f.interact({x:2.73,y:.92,z:2.08,label:"Tension the cord on the drawer"});
    await wait(()=>window.__unclaimedRow?.s.attached);
    await f.interact({x:2.72,y:1.199,z:2.09,label:"Lift the notes from the opened drawer"});
    await wait(()=>window.__unclaimedRow?.s.kept);
    await snap("unclaimed-row-native-bill");
    await f.advance("x",3.31);await f.advance("z",-1.10);
    await f.interact({x:3.525,y:1.42,z:-1.16,label:"Return to the Audience Gallery"});
    await ready("audiencegallery");a.deepEqual(errs,[]);
    console.log("PASS Unclaimed Row full native; real actuators and normal onward door");
    return;
   }
   await scene.getByRole("button",{name:"Room view",exact:true}).click();
  }else await use("lamp");
  const lit=await read(),names=lit.cue.split(". ");
  const marks=p.locator("#ur-room [data-row-light-mark]");
  a.equal(await marks.count(),5,"the painted edition actually shows five separate stripes");
  await snap("unclaimed-row-visible-slits");
  a.equal(names.length,5);
  const target=names.flatMap((v,i)=>v==="No light"?[]:[i*2+(v==="Two slits"?1:0)]);
  a.equal(target.length,3);
  await use("spool");
  await use("ring"+(target[0]^1));
  for(const j of target.slice(1))await use("ring"+j);
  a.equal((await read()).s.links.length,3);
  await use("pull");a.equal((await read()).s.attached,true);
  a.equal(await p.locator('#hotspots [data-hs="ur-bill"]').count(),0);
  await use("release");a.equal((await read()).s.attached,false);
  await use("ring"+(target[0]^1));a.equal((await read()).s.links.length,0);
  for(const j of target)await use("ring"+j);
  await use("pull");await snap("unclaimed-row-taut");
  await use("bill");a.ok((await read()).s.kept);
  await hit("ur-out");await ready("audiencegallery");
  a.deepEqual(errs,[]);
  console.log("PASS Unclaimed Row",touch?"touch":qb?"keyboard":"mouse",native?"native lamp + complete fixed":"all fixed", "wrong ring release and recovery; normal forward door");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
