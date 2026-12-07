"use strict";
const a=require("node:assert/strict"),{mkdir}=require("node:fs/promises"),{chromium}=require("playwright-core");
const F=require("../../src/engine/ThirdFootfall"),B=require("../../src/engine/BlindInterval"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_FOOTFALL_PROOF;
const here=(p,r)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.025,r);
async function trial(b,mode,seed,quality){
 const touch=mode==="phone",desk=mode==="mouse",standard=mode==="standard";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:touch?740:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 p.setDefaultTimeout(11000);
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url());});
 const h=k=>p.locator(`#scene-holder>svg > #hotspots [data-hs="${k.startsWith("bi-")?k:"tf-"+k}"]`);
 const svg=p.locator("#scene-holder>svg");
 const use=l=>touch?l.tap():desk?l.click():l.press("Enter");
 const go=async(id,r)=>{await use(h(id));await here(p,r);};
 const check=async(id,to)=>{
  const points=await svg.locator(`#v-tf-${id}`).evaluate(e=>{
    const [x,y,width,height]=e.getAttribute("data-wall-frame").split(",").map(Number);
    const [left,top,right,floor]=e.ownerSVGElement.getAttribute("data-door-wall").split(",").map(Number);
    return [{x,y,width,height},{left,top,right,floor}];
  });
  a.deepEqual(verify(...points),[]);
  a.equal(await svg.locator(`#v-tf-${id} [data-doorway-projection="${to}"]`).count(),1);
 };
 const say=()=>p.locator("#room-feedback").textContent();
 const shot=async name=>{if(desk&&out){await p.mouse.move(9,791);await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/"+name+".png"});}};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await here(p,"porch");
  const start=B.edition(seed);
  await p.evaluate(({seed,start,quality})=>{
    Settings.set("quality",quality);Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
    State.setFlag("entered");State.get().counts.code=String(seed);
    State.setFlag("blind-interval",{phase:start.deck,hold:true,heldAt:start.gate,pin:start.pin,crossed:true,filed:false});
    State.setRoom("intervalshelter");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,start,quality});
  a.equal(await h("entry").count(),0);
  await use(h("bi-file"));
  if(standard){a.equal(await h("entry").count(),0);return;}
  await check("entry",F.room);
  await go("entry",F.room);
  await check("return",F.home);
  await shot("01-fresh-trails");
  await use(h("one"));a.match(await say(),/too close to call/);
  await use(h("press"));a.match(await say(),/plate is bare/);
  const ed=F.edition(seed);
  await use(h("rub"));await use(h("press"));a.match(await say(),/torn corner/);
  for(let i=0;i<ed.turn;i++)await use(h("turn"));
  await use(h("press"));a.equal(await svg.getAttribute("data-tf-printed"),"true");
  a.equal(await h("press").getAttribute("aria-label").then(v=>v.includes(ed.trueTrack.shape)),true);
  if(desk){
    // Move the browser's clock without waiting seventeen seconds in CI.
    // The timestamps are recorded by the actual off-camera departure.
    const base=Date.now();
    await p.clock.setFixedTime(new Date(base));
    await go("return",F.home);
    await p.clock.setFixedTime(new Date(base+F.washDelay+10));
    await go("entry",F.room);
    a.equal(await svg.getAttribute("data-tf-wash"),"1");
    a.equal(await svg.getAttribute("data-tf-printed"),"true");
    await use(h(F.steps[ed.route]));a.match(await say(),/grooves/);
    await use(h("lamp"));a.equal(await svg.getAttribute("data-tf-lamp"),"true");
  }
  await shot("02-raking-light-and-rubbing");
  await use(h(F.steps[(ed.route+1)%3]));a.match(await say(),/doubles back/);
  await go(F.steps[ed.route],F.ward);
  await check("return",F.room);
  await shot("03-peg-ward");
  await use(h("read"));a.equal(await svg.getAttribute("data-tf-read"),"true");
  await p.reload();await use(p.locator("#btn-continue"));await here(p,F.ward);
  a.equal(await svg.getAttribute("data-tf-read"),"true");await go("return",F.room);
  await check("in",F.ward);await go("in",F.ward);await go("return",F.room);await go("return",F.home);
  console.log("PASS",mode,quality,"rubbing, studs, false trail, return and Continue",desk?"and actual off-camera cleaning":"");
 } finally {await p.close();a.deepEqual(errs,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await trial(b,"mouse",5217,"high");await trial(b,"key",5218,"medium");await trial(b,"phone",5219,"low");await trial(b,"standard",5220,"low");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
