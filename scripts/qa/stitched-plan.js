"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),D=require("../../src/engine/StitchedPlan"),F=require("../../src/engine/ThirdLanding");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_PLAN_OUT,eq=(x,y)=>String(x)===String(y),Fit=require("../../src/engine/DoorwayFit");
async function play(b,mode,seed){
 const touch=mode==="touch",key=mode==="key",std=mode==="standard",native=mode==="native";
 const p=await b.newPage({viewport:touch?{width:820,height:360}:{width:1280,height:720},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const faults=[];
 p.on("pageerror",e=>faults.push(e.message));p.on("console",m=>{if(m.type()==="error")faults.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)faults.push(r.status()+" "+r.url());});
 const hs=(name,prefix="sp")=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+prefix+'-'+name+'"]');
 const use=el=>touch?el.tap():key?el.press("Enter"):el.click();
 const click=n=>use(hs(n));
 const blind=n=>use(hs(n,"bp"));
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const shot=async n=>{if(out){await p.mouse.move(1,1);await p.screenshot({path:out+"/"+mode+"-"+n+".png"});}};
 const status=()=>p.evaluate(()=>State.flag("stitched-plan"));
 try{
  await p.addInitScript(()=>{window.__QA__=true;});
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(std?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({mode,seed})=>{
   State.setFlag("entered",true);State.get().counts.code=String(seed);
   State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
   const {start,back,rest}=UnplayedNote.edition(seed);
   State.setFlag("unplayed-note",{start,back,rest,open:true,filed:true});
   Settings.set("quality",mode==="touch"?"low":mode==="key"?"medium":"high");Settings.set("master",0);
   Settings.set("reducedMotion",true);Settings.set("fog",false);State.setRoom("casefreight");
   Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{mode,seed});
  await at("casefreight");
  if(std){a.equal(await hs("entry").count(),0);a.deepEqual(faults,[]);return console.log("PASS Standard keeps its own entrances");}
  a.equal(await p.evaluate(()=>!!State.flag("third-landing")?.kept),false,"the plan door does not depend on the freight receipt");
  if(native){
   const pane=p.locator(".bell-walk"),driver=firstPerson(p,pane,"__thirdLanding",{eye:1.58});
   await use(hs("world","tl"));await driver.canvas.waitFor();
   await driver.advance("z",2.47);await driver.advance("x",2.62);
   await driver.look(F.plans.x,F.plans.z,F.plans.y);await driver.wait(()=>window.__thirdLanding?.focus==="plans");
   await shot("native-portal");
   await p.keyboard.press("KeyE");await at("plancloset");await click("back");await at("casefreight");
   a.deepEqual(faults,[]);return console.log("PASS physically reached the plan-closet door from the first-person freight aisle");
  }
  await click("entry");await at("plancloset");await shot("plaque");await click("forward");await at("stitchtable");
  await p.evaluate(()=>{window.planOriginalExit=document.querySelector("#scene-holder > svg #v_sp-back");});
  a.equal(await p.locator('#scene-holder > svg > #hotspots [data-hs^="sp-put-"][tabindex="0"]').count(),1);
  if(key){
   await hs("put-0-0").focus();await p.keyboard.press("ArrowRight");await p.keyboard.press("ArrowDown");
   a.equal(await p.evaluate(()=>document.activeElement.dataset.hs),"sp-put-1-1");
  }
  await click("press");a.match(await p.locator("#room-feedback").textContent(),/still out/);a.equal((await status())?.ink,undefined);
  await click("piece-0");await click("put-6-4");a.match(await p.locator("#room-feedback").textContent(),/catches/);
  const root=p.locator("#scene-holder>[data-stitched-plan]");
  const pegs=await root.locator(":scope > #layer-mid #v_sp-bed [data-plan-peg]").evaluateAll(ns=>ns.map(n=>n.dataset.cell.split(",").map(Number)));
  a.equal(pegs.length,6);
  for(let i=0;i<3;i++){
   await click("piece-"+i);
   const allowed=[];
   for(let r=0;r<4;r++)for(let x=0;x<D.W;x++)for(let y=0;y<D.H;y++){
    const pose={x,y,r};
    if(D.stamp(i,pose).marks.every((v,k)=>eq(v,pegs[i*2+k])))allowed.push(pose);
   }
   a.equal(allowed.length,1);const target=allowed[0];
   const rot=(await status())?.rot[i]??D.edition(seed).initial[i];
   for(let j=0;j<(target.r-rot+4)%4;j++)await click("turn");
   await click("put-"+target.x+"-"+target.y);
   a.deepEqual((await status()).poses[i],target);
   if(i===1){
    const before=(await status()).poses[0];await click("piece-0");await click("lift");
    a.equal((await status()).poses[0],null);
    await click("put-"+before.x+"-"+before.y);a.deepEqual((await status()).poses[0],before);
   }
  }
  a.equal(await p.evaluate(()=>window.planOriginalExit.isConnected),true,"editing the press preserves the mounted door");
  await shot("fitted");await click("press");a.equal((await status()).ink,true);
  await shot("printed");await click("take");await p.getByText("Someone erased the passage",{exact:false}).waitFor();
  await p.keyboard.press("Escape");await p.evaluate(()=>{State.logTime();State.save();});await p.reload();
  await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("stitchtable");
  a.equal((await status()).kept,true);a.ok(await p.evaluate(()=>State.get().chapterMs["The Stitched Plan"]>0));
  if(process.argv.includes("--passage")){
   async function frame(name){
    const root=p.locator("#scene-holder > svg");
    const [left,top,right,floor]=(await root.getAttribute("data-door-wall")).split(",").map(Number);
    const [x,y,width,height]=(await root.locator("#v_bp-"+name+">[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
    a.deepEqual(Fit.verify({x,y,width,height},{left,top,right,floor}),[]);
   }
   await blind("open");await frame("entry");
   a.ok(await p.evaluate(()=>State.flag("blind-passage")?.open));
   await blind("entry");await at("behindreturns");
   a.equal(await hs("clock","bp").count(),0);
   await blind("back");await at("stitchtable");
   await blind("entry");await at("behindreturns");
   await blind("fold");a.ok(await p.evaluate(()=>State.flag("blind-passage")?.swing));await frame("clock");
   await shot("passage");
   await blind("clock");await at("northclock");await frame("from-clock");await shot("recorder-return");
   // The reverse doorway is physical and does not demand the witness note.
   a.equal(await p.evaluate(()=>!!State.flag("blind-passage")?.witness),false);
   await blind("from-clock");await at("behindreturns");
   await blind("witness");await p.getByText("Do not knock again.",{exact:false}).waitFor();await p.keyboard.press("Escape");
   await p.evaluate(()=>{State.logTime();State.save();});await p.reload();
   await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("behindreturns");
   a.ok(await p.evaluate(()=>State.flag("blind-passage")?.witness&&State.get().chapterMs["Behind the Returns"]>0));
   await blind("back");await at("stitchtable");
   console.log("PASS",mode,"printed plan opens the real maintenance shortcut both ways, retained witness note and save");
  }
  await click("back");await at("plancloset");await click("back");await at("casefreight");
  a.deepEqual(faults,[]);
  console.log("PASS",mode,seed,"three unique shapes at real studs, reversible paper placement, original mounted doorway and kept plan after Continue");
 }catch(e){console.error({mode,state:await status().catch(()=>null),faults});throw e;}
 finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const [m,n] of [["mouse",4112],["touch",8323],["key",5271],["native",6254],["standard",2]])
  if(!process.argv[2]||process.argv[2].startsWith("--")||process.argv[2]===m)await play(b,m,n);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
