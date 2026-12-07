"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_PLATFORM_OUT;
async function play(b,mode){
 const touch=mode==="touch",native=mode==="native",standard=mode==="standard";
 const p=await b.newPage({viewport:touch?{width:823,height:375}:{width:1280,height:760},isMobile:touch,hasTouch:touch,
  reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=el=>touch?el.tap():el.click();
 const hs=id=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+id+'"]');
 const click=id=>use(hs("wp-"+id));
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:12000});
 const pose=()=>p.evaluate(()=>window.__waitingPlatform);
 const shot=async n=>{if(out){await p.mouse.move(1,1);await p.screenshot({path:out+"/"+mode+"-"+n+".png"});}};
 try{
  await p.addInitScript(()=>{window.__QA__=true;});
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(mode=>{
   State.setFlag("entered",true);
   State.setFlag(ReturnTicket.key,{lit:true,card:0,filed:mode!=="closed"});
   State.setRoom("northclock");Settings.set("quality",mode==="touch"?"low":"high");
   Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   Dialogue.clear();Rooms.render();
  },mode);
  await at("northclock");
  if(standard||mode==="closed"){
   assert.equal(await hs("wp-entry").count(),0);assert.equal(await hs("sc-back").count(),1);
   assert.deepEqual(errors,[]);console.log("PASS",mode,"original recorder exits unchanged");return;
  }
  await click("turn");assert.equal(await p.evaluate(()=>State.flag("waiting-platform").turned),true);
  await shot("clock-hatch");await click("entry");await at("waitplatform");await wait(()=>window.__waitingPlatform);
  await shot("staging");
  if(native){
   await click("world");const pane=p.locator(".bell-walk"),D=firstPerson(p,pane,"__waitingPlatform",{eye:1.56});
   await D.canvas.waitFor();await D.look(1.42,2.99,1.05);
   await D.wait(()=>window.__waitingPlatform?.frozen===true,undefined);
   const actor=await pose();assert.ok(actor.actor);
   const torch=await D.canvas.evaluate(n=>+n.dataset.heldTorch);assert.ok(torch>0);
   await shot("native-entry");
   await D.advance("z",-.62);const latch=await p.evaluate(()=>WaitingPlatform.latch(WaitingPlatform.fresh({})));
   await D.look(latch.x,latch.z,latch.y);
   await shot("native-rail-before");
   await D.interact({...latch,label:"Slide the iron privacy screen"});
   await D.wait(()=>window.__waitingPlatform?.stops===1);
   // Run the real right-side route without pausing live pursuit to
   // take a screenshot in front of the actor.
   for(const [axis,value] of [["x",1.40],["z",1.98],["x",2.35]])await D.advance(axis,value,{sprint:true});
   await D.look(2.56,2.82,1.22);
   await D.wait(()=>window.__waitingPlatform?.focus==="take");
   await p.keyboard.press("KeyE");
   await D.wait(()=>window.__waitingPlatform?.kept);
   const beforeCatch=(await pose()).catchCount;
   // Look away without closing the live scene: the pursuit must finish
   // and send us back to the ladder with the real cylinder intact.
   await D.look(2.55,3.73,1.56);
   await D.wait(n=>window.__waitingPlatform?.catchCount>n&&window.__waitingPlatform?.kept===true,beforeCatch);
   await shot("native-recovered");
   console.log("PASS native caught, ladder restores without losing the cylinder");
   await p.getByRole("button",{name:"Room view",exact:true}).click();
   // Use the real controls for first-person delivery and then the honest
   // illustrated route to return without forcing the encounter twice.
  }else{
   const hop=async i=>{const pad=await p.evaluate(i=>WaitingPlatform.pads[i],i);await click("pad-"+i);
      await wait(([x,z])=>{const v=window.__waitingPlatform;return v&&Math.hypot(x-v.x,z-v.z)<.072;},[pad.x,pad.z]);};
   await hop(5);await click("slide");await wait(()=>window.__waitingPlatform?.stops===1);
   await shot("rail-shifted");
   await hop(4);await click("take");await wait(()=>window.__waitingPlatform?.kept);
   await shot("cylinder");
  }
  assert.equal(await p.evaluate(()=>State.flag("waiting-platform").kept),true);
  // Let the saved, finished route be visited from the ordinary starting
  // hatch again; it must not demand the cylinder or alter the stamp.
  await p.evaluate(()=>{State.logTime();State.save();});
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("waitplatform");
  assert.ok(await p.evaluate(()=>State.get().chapterMs["The Waiting Platform"]>0));
  assert.equal(await hs("wp-take").count(),0);await click("back");await at("northclock");
  assert.equal(await hs("sc-back").count(),1);assert.deepEqual(errors,[]);
  console.log("PASS",mode,"clock, platform, real screen move, cylinder, ordinary return and save");
 }catch(e){console.error({mode,errors,pose:await pose().catch(()=>null)});throw e;}finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const mode of ["mouse","touch","native","standard","closed"])if(!process.argv[2]||process.argv[2]===mode)await play(b,mode);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
