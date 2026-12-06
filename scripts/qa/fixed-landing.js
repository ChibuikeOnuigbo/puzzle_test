"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const F=require("../../src/engine/FixedLanding"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_FIXED_LANDING_PROOF;
const here=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
async function run(b,quality,seed,mode){
  const mobile=mode==="touch",active=mode==="mouse",standard=mode==="standard";
  const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:active?"no-preference":"reduce"});
  p.setDefaultTimeout(13000);
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  const use=l=>mobile?l.tap():mode==="key"?l.press("Enter"):l.click();
  const h=id=>p.locator('#scene-holder>svg > #hotspots [data-hs="'+id+'"]');
  const s=p.locator("#scene-holder>svg");
  const go=async(id,to)=>{await use(h(id));await here(p,to);};
  const shot=async n=>{if(active&&out){await p.waitForFunction(()=>Number(getComputedStyle(document.getElementById("fader")).opacity)<.025);await p.mouse.move(9,790);await p.screenshot({path:out+"/"+n+".png"});}};
  const settle=()=>p.waitForFunction(()=>document.querySelector("#scene-holder>svg")?.dataset.flBusy==="false");
  const frame=async id=>Object.fromEntries((await s.locator(id).getAttribute("data-wall-frame")).split(",").map((x,i)=>[["x","y","width","height"][i],Number(x)]));
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
    await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await here(p,"porch");
    await p.evaluate(({quality,seed,active,standard})=>{
      for(const [k,v] of Object.entries({quality,master:0,reducedMotion:!active,tiredness:false,fog:false}))Settings.set(k,v);
      State.setFlag("entered");State.get().counts.code=String(seed);
      State.setFlag("absent-caller",{recorded:true});
      State.setFlag("printmaker-survey",{sealed:standard,opened:true,records:["dry","wet"],room:"archive"});
      State.setRoom("pmarchive");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{quality,seed,active,standard});
    a.equal(await h("fl-entry").count(),0);
    if(standard){console.log("PASS Standard isolation");return;}
    await p.evaluate(()=>{State.setFlag("printmaker-survey",{...State.flag("printmaker-survey"),sealed:true});Rooms.render();});
    await go("fl-entry",F.room);
    a.deepEqual(verify(await frame("#v-fl-out"),{left:106,top:67,right:1179,floor:518}),[]);
    a.equal(await s.locator('#v-fl-out [data-receiving-room="pmarchive"] [data-doorway-projection]').count(),1);
    a.equal(await h("fl-in").count(),0);await use(h("fl-release"));
    a.match(await p.locator("#room-feedback").textContent(),/latch still carries/);
    if(active){
      const before=await s.getAttribute("data-fl-readings");
      await use(h("fl-left"));
      await p.waitForFunction(b=>{const n=document.querySelector("#scene-holder>svg").dataset;return n.flBusy==="true"&&n.flReadings!==b;},before);
      await h("fl-out").press("Enter");await here(p,F.home);await go("fl-entry",F.room);
      a.equal(await s.getAttribute("data-fl-readings"),before);
    }
    const target=(await s.locator("#fl-props [data-fl-scratch]").evaluateAll(ns=>ns.map(n=>+n.dataset.level)));
    const match=F.taps.flatMap(l=>F.taps.flatMap(r=>[false,true].map(b=>[l,r,b]))).filter(setting=>F.levels(...setting).every((v,i)=>Math.abs(v-target[i])<.0001));
    a.equal(match.length,1);
    if(quality==="low")a.equal(await s.locator("#fl-steel").count(),0);
    else {
      const src=await s.locator("#fl-steel image").getAttribute("href");
      a.equal(await p.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();return i.naturalWidth;},src),quality==="high"?576:288);
    }
    await shot("pressure-lantern");
    for(const [i,id]of F.settings.entries())for(let n=0;n<+match[0][i];n++){
      await use(h("fl-"+id));await settle();
    }
    a.match(await h("fl-release").getAttribute("aria-label"),/Left: on the mark\. Right: on the mark/);
    await use(h("fl-release"));
    a.equal(await s.getAttribute("data-fl-open"),"true");
    a.deepEqual(verify(await frame("#v-fl-in"),{left:106,top:67,right:1179,floor:518}),[]);
    a.equal(await s.locator('#v-fl-in [data-receiving-room="landingwitness"] [data-doorway-projection]').count(),1);
    await use(h("fl-scrape"));a.equal(await h("fl-scrape").count(),0);
    a.equal(await s.locator('#v-fl-in [data-receiving-room="landingwitness"] [data-doorway-projection]').count(),1);
    await go("fl-in",F.proof);
    await shot("tally-room");
    await use(h("fl-record"));a.equal(await s.getAttribute("data-fl-filed"),"true");
    await p.reload();await use(p.locator("#btn-continue"));await here(p,F.proof);
    a.equal(await s.getAttribute("data-fl-filed"),"true");
    a.match(await p.evaluate(()=>FixedLandingRoom.journal()),/Nobody goes through alone/);
    await go("fl-back",F.room);await go("fl-out",F.home);
    console.log("PASS",quality,mode,"physical scratch alignment, blocked incorrect release, open path, safe ordinary return and Continue");
  }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{for(const [q,s,m]of [["high",5215,"mouse"],["medium",5217,"key"],["low",5218,"touch"],["low",5212,"standard"]])await run(b,q,s,m);}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
