"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),Fit=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_RELEASE_CAGE_OUT;
async function play(b,mode,code){
 const touch=mode==="touch"||mode==="portrait",key=mode==="key",std=mode==="standard",mobile=mode==="portrait";
 const p=await b.newPage({viewport:mobile?{width:360,height:790}:touch?{width:844,height:390}:{width:1280,height:720},
 hasTouch:touch,isMobile:touch,reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const issues=[];
 p.on("pageerror",e=>issues.push(e.message));p.on("response",e=>{if(e.status()>=400)issues.push(e.status()+" "+e.url());});
 p.on("console",m=>{if(m.type()==="error")issues.push(m.text());});
 const use=el=>touch?el.tap():key?el.press("Enter"):el.click();
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const root=p.locator("#scene-holder>svg"),hs=n=>root.locator(':scope > #hotspots [data-hs="'+n+'"]');
 const click=n=>use(hs("rc-"+n)),state=()=>p.evaluate(()=>State.flag(ReleaseCage.key));
 const snap=async n=>{if(out){await p.mouse.move(0,0);await p.screenshot({path:out+"/"+mode+"-"+n+".png"});}};
 const expectPose=y=>p.waitForFunction(y=>document.querySelector("#scene-holder>svg [data-rc-cage]")?.getAttribute("transform")==="translate(0 "+(-y)+")",y);
 const zoom=async()=>{if(mobile)await p.locator("#btn-room-zoom").tap();};
 const frame=async n=>{
  const [left,top,right,floor]=(await root.getAttribute("data-door-wall")).split(",").map(Number);
  const [x,y,width,height]=(await root.locator("#v_rc-"+n+">[data-wall-frame]").getAttribute("data-wall-frame")).split(",").map(Number);
  a.deepEqual(Fit.verify({x,y,width,height},{left,top,right,floor}),[]);
 };
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(std?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({mode,code})=>{
   State.get().counts.code=code.padStart(4,"0");State.setRoom("cylinderroom");State.setFlag("entered",true);
   Settings.set("quality",mode==="touch"||mode==="portrait"?"low":mode==="key"?"medium":"high");
   Settings.set("reducedMotion",mode!=="mouse");Settings.set("master",0);Settings.set("fog",false);
   Dialogue.clear();Rooms.render();
  },{mode,code});await at("cylinderroom");
  if(std){a.equal(await hs("rc-entry").count(),0);a.deepEqual(issues,[]);return console.log("PASS Standard adds no hoist obligation");}
  await frame("entry");await snap("jamb");await click("entry");await at("releasecage");await frame("back");
  await click("back");await at("cylinderroom");await click("entry");await at("releasecage");await snap("before");
  await zoom();
  a.equal(await p.evaluate(()=>Boolean(State.flag(WaxWitness.key))),false);
  const label=await root.locator(":scope > #hotspots .rc-evidence").getAttribute("aria-label");
  const [,load,lift]=label.match(/in the cage: (\d)\..+ is (\d+) marks above/).map(Number);
  a.ok(load>=1&&load<=3);await click("tray");a.match(await p.locator("#room-feedback").textContent(),/catches on the rail/);
  if(load>1){await click("route-1");await click("wind");a.match(await p.locator("#room-feedback").textContent(),/cage does not move/);await expectPose(0);}
  if(load<3){
   await click("route-3");await click("wind");await expectPose(72);
   a.match(await p.locator("#room-feedback").textContent(),/before the cage reaches/);
   await click("route-"+load);a.match(await p.locator("#room-feedback").textContent(),/before touching the rope/);
   await click("brake");await expectPose(0);
  }
  await p.evaluate(()=>{window.releaseFence=document.querySelector("#scene-holder>svg #v_rc-back");});
  await click("route-"+load);await click("wind");
  await expectPose(lift);
  a.equal((await state()).ratio,load);a.equal((await state()).held,true);
  a.equal(await p.evaluate(()=>window.releaseFence.isConnected),true);
  await snap("landed");await click("tray");await p.getByText("THE RELEASE ORDER",{exact:true}).waitFor();
  await p.keyboard.press("Escape");
  await p.evaluate(()=>{State.logTime();State.save();});
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("releasecage");
  a.ok((await state()).kept);a.ok(await p.evaluate(()=>State.get().chapterMs["The Release Cage"]>0));
  a.equal(await hs("rc-tray").count(),0);
  await click("back");await at("cylinderroom");await use(hs("wx-back"));await at("returnbench");
  a.deepEqual(issues,[]);console.log("PASS",mode,"visible rope travel, recoverable wrong rigs, true release and ordinary return");
 }catch(e){console.error({mode,issues,state:await state().catch(()=>null)});throw e;}finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const [m,c] of [["mouse","1"],["touch","2"],["key","3"],["portrait","1"],["standard","2"]])if(!process.argv[2]||process.argv[2]===m)await play(b,m,c);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
