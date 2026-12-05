"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const output=process.env.HOUSE17_LIGHT_ART;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  for(const width of [1280,360]){
   const tab=await browser.newPage({viewport:{width,height:760},hasTouch:width<500});const errors=[];
   tab.on("pageerror",e=>errors.push(e.message)); await tab.goto(url);await tab.locator("#btn-full-survey").click();
   const stats=await tab.evaluate(()=>{
    const cases=[["porch","porch-coach"],["hallway","hall-table-lamp","hallLampOn"],["kitchen","kitchen-pendant"],
      ["diningroom","dining-pendant"],["study","study-table-lamp","studyLampOn"],["basement","basement-pendant","basementPower"],
      ["mobench","margin-pendant"],["dispatchcage","cage-pendant"],["trackload","track-pendant"],
      ["trackpoints","track-pendant"],["trackreceive","track-pendant"],["longward","long-ward-pendant"],
      ["ejadjust","echo-joint-pendant"],["apgantry","aperture-pendant"],
      ["servicepassage","service-pendant"],["linenroom","linen-pendant"],["vault","vault-pendant"]];
    Settings.set("fog",false);Settings.set("parallax",false);
    const out=[];
    for(const q of ["low","medium","high"]){
     Settings.set("quality",q);
     for(const [room,id,flag] of cases){
      if(flag)State.setFlag(flag,true);
      State.setRoom(room);Rooms.render();
      const root=document.querySelector("#scene-holder"), lights=root.querySelector('[data-fixture="'+id+'"]');
      const anchor=lights?.dataset.emitter?.split(",").map(Number);
      const group=root.querySelector('[data-fixture-beam="'+id+'"]');
      const ray=group?.querySelector("[data-beam-cone]"),points=ray?.getAttribute("points")?.split(" ").slice(0,2).map(v=>v.split(",").map(Number));
      const row={room,q,fixture:!!lights,lit:lights?.dataset.fixtureOn, matched:!!anchor&&!!points&&points.every(([x,y])=>y===anchor[1])&&(points[0][0]+points[1][0])/2===anchor[0],
       dust:group?.querySelectorAll(".fx-mote").length,swings:!!ray?.querySelector('animate[attributeName="points"]'),clip:!!group?.querySelector("[data-light-dust][clip-path]")};
      if(flag){State.setFlag(flag,false);Rooms.render();row.off=!root.querySelector('[data-fixture-beam="'+id+'"]')&&root.querySelector('[data-fixture="'+id+'"]')?.dataset.fixtureOn==="false";}
      out.push(row);
     }
    }
    State.setRoom("mobench");Settings.set("reducedMotion",true);Rooms.render();
    return {out,reduced:!document.querySelector('[data-fixture-beam="margin-pendant"] animate')};
   });
   for(const row of stats.out){
    a.ok(row.fixture&&row.matched&&row.clip&&row.lit==="true"&&row.off!==false,JSON.stringify(row));
    a.equal(row.swings,row.q==="high");if(row.q==="low")a.equal(row.dust,0);else a.ok(row.dust>0);
   }
   a.ok(stats.reduced);
   a.ok(stats.out.find(d=>d.room==="mobench"&&d.q==="high").dust>stats.out.find(d=>d.room==="mobench"&&d.q==="medium").dust);
   await tab.evaluate(()=>{Settings.set("reducedMotion",false);State.addItem("torch");State.setFlag("torchOn",true);Rooms.render();});
   const aim=async(x,y)=>tab.locator("#scene-holder >svg").evaluate((svg,[x,y])=>{
    const r=svg.getBoundingClientRect();svg.dispatchEvent(new PointerEvent("pointermove",{clientX:r.left+r.width*x,clientY:r.top+r.height*y,bubbles:true}));
    return ["#torch-hole","#torch-shaft","#torch-housing"].map(sel=>{const el=svg.querySelector(sel);return [el?.getAttribute("cx"),el?.getAttribute("cy"),el?.getAttribute("d"),el?.getAttribute("transform")];});
   },[x,y]);
   const outputCurve=await tab.evaluate(()=>{
    Settings.set("quality","medium");Settings.set("reducedMotion",true);Rooms.render();
    const opacity=id=>Number(getComputedStyle(document.querySelector("#"+id)).opacity);
    const staged=(remaining,status)=>{Flashlight.paint({remaining,status,on:true,fraction:.3});
      return [opacity("torch-shaft"),opacity("torch-hole")];};
    const full=staged(480000,"steady"),weak=staged(10,"low");
    Settings.set("quality","high");Rooms.render();
    return {full,weak};
   });
   a.ok(outputCurve.full.every(k=>k>.95),JSON.stringify(outputCurve));
   a.ok(outputCurve.weak.every(k=>k>.3&&k<.55),JSON.stringify(outputCurve));
   const first=await aim(.35,.46),second=await aim(.67,.58);
   a.equal(+first[0][0],448);a.equal(+second[0][0],858);a.ok(second[1][2]?.startsWith("M"));a.notEqual(first[2][3],second[2][3]);
   if(output&&width===1280){
    await tab.evaluate(()=>{State.setFlag("torchOn",false);Dialogue.clear();document.activeElement.blur();});
    for(const tier of ["low","medium","high"]){
     await tab.evaluate(q=>{Settings.set("quality",q);Rooms.render();},tier);
     await tab.waitForFunction(()=>!document.querySelector("#fader.on"));
     await tab.screenshot({path:output+"/margin-"+tier+".png"});
    }
    await tab.evaluate(()=>{State.setFlag("torchOn",true);State.setRoom("kitchen");Rooms.render();});
    await aim(.61,.53);await tab.screenshot({path:output+"/kitchen-flashlight.png"});
   }
   a.deepEqual(errors,[]);await tab.close();
  }
  console.log("Seventeen mounted room/fixture checks, three presets, switch/blackout, reduced motion, dust clipping and optical pointer axis pass at 1280 and 360px.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
