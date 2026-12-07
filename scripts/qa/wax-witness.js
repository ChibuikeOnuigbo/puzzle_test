"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),Fit=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_WAX_OUT;
async function play(b,mode,seed){
 const touch=["touch","portrait"].includes(mode),portrait=mode==="portrait",key=mode==="key",empty=mode==="empty",standard=mode==="standard";
 const p=await b.newPage({viewport:portrait?{width:360,height:790}:touch?{width:840,height:380}:{width:1280,height:720},
  hasTouch:touch,isMobile:touch,reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const issues=[];
 p.on("pageerror",e=>issues.push(e.message));p.on("console",m=>{if(m.type()==="error")issues.push(m.text());});p.on("response",r=>{if(r.status()>=400)issues.push(r.status()+" "+r.url());});
 const use=node=>touch?node.tap():key?node.press("Enter"):node.click();
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const base=p.locator("#scene-holder > svg");
 const hs=id=>base.locator(':scope > #hotspots [data-hs="wx-'+id+'"]');
 const click=id=>use(hs(id));const stat=()=>p.evaluate(()=>State.flag(WaxWitness.key));
 const shot=async n=>{if(out){await p.mouse.move(1,1);await p.screenshot({path:out+"/"+mode+"-"+n+".png"});}};
 async function frame(id){
  const [left,top,right,floor]=(await base.getAttribute("data-door-wall")).split(",").map(Number);
  const [x,y,width,height]=(await base.locator("#v_wx-"+id+">[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
  a.deepEqual(Fit.verify({x,y,width,height},{left,top,right,floor}),[]);
 }
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({mode,seed})=>{
   State.setFlag("entered",true);State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlag(WaitingPlatform.key,{kept:mode!=="empty"});
   State.setRoom("returnbench");
   Settings.set("quality",mode==="touch"||mode==="portrait"?"low":mode==="key"?"medium":"high");
   Settings.set("reducedMotion",mode!=="mouse");Settings.set("master",0);Settings.set("fog",false);Dialogue.clear();Rooms.render();
  },{mode,seed});await at("returnbench");
  if(standard){a.equal(await hs("entry").count(),0);a.deepEqual(issues,[]);return console.log("PASS Standard has no wax room");}
  await frame("entry");await shot("door");await click("entry");await at("cylinderroom");await frame("back");
  if(empty){
   a.equal(await hs("thread").count(),0);await click("play");
   a.match(await p.locator("#room-feedback").textContent(),/still downstairs/);
   await click("back");await at("returnbench");a.deepEqual(issues,[]);
   return console.log("PASS ordinary wax room and return without a cylinder or note");
  }
  await shot("station");
  await click("play");a.match(await p.locator("#room-feedback").textContent(),/Nothing on the mandrel/);
  if(portrait){await p.locator("#btn-room-zoom").tap();await p.locator("#stage.room-zoomed").waitFor();}
  await click("thread");
  const grooves=base.locator(":scope > #hotspots [data-wax-grooves]");
  const clue=await grooves.getAttribute("aria-label");
  const pitch=["close","middle","wide"].findIndex(n=>clue.includes(n));
  const desired=Number(clue.includes("fine"));
  a.ok(pitch>=0);
  await click("gear-"+((pitch+1)%3));await click("play");a.match(await p.locator("#room-feedback").textContent(),/needle walks/);
  await click("gear-"+pitch);
  const fine=(await hs("tip").getAttribute("aria-label")).includes("Fine");
  if(fine===Boolean(desired))await click("tip");
  await click("play");a.match(await p.locator("#room-feedback").textContent(),/brushes the groove/);
  a.equal((await stat()).seated,true);await click("tip");
  await p.evaluate(()=>{window.waxOriginalMount=document.querySelector("#scene-holder>svg #v_wx-back");});
  await click("play");a.equal((await stat()).heard,true);
  a.equal(await p.evaluate(()=>window.waxOriginalMount.isConnected),true);
  const trace=async name=>base.locator(":scope > #layer-mid [data-wax-"+name+"]").evaluateAll(nodes=>nodes.map(n=>n.querySelector("path")?.getAttribute("d")??null));
  const [upper,lower]=await Promise.all([trace("copy"),trace("original")]);
  const occupied=upper.flatMap((t,j)=>t&&!lower[j]?[j]:[]);
  a.equal(occupied.length,1);
  const wrong=upper.findIndex((t,j)=>t&&lower[j]);
  await click("cut-"+wrong);a.match(await p.locator("#room-feedback").textContent(),/in the original/);
  await shot("original-compared");
  if(portrait)await p.locator("#btn-room-zoom").tap();
  await click("back");await at("returnbench");await click("entry");await at("cylinderroom");
  if(portrait)await p.locator("#btn-room-zoom").tap();
  await click("cut-"+occupied[0]);await p.getByText("THE UNCUT RECORDING",{exact:true}).waitFor();await p.keyboard.press("Escape");
  await p.evaluate(()=>{State.logTime();State.save();});await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("cylinderroom");
  a.equal((await stat()).finished,true);
  a.ok(await p.evaluate(()=>State.get().chapterMs["The Uncut Recording"]>0));
  await click("back");await at("returnbench");a.deepEqual(issues,[]);
  console.log("PASS",mode,seed,"real feed and stylus, ink-only reply, return and Continue");
 }catch(e){console.error({mode,issues,flag:await stat().catch(()=>null)});throw e;}
 finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const [mode,seed] of [["mouse",7168],["touch",413],["key",9919],["portrait",6279],["empty",22],["standard",231]])if(!process.argv[2]||process.argv[2]===mode)await play(b,mode,seed);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
