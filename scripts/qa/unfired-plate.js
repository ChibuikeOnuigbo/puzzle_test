"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {verify}=require("../../src/engine/DoorwayFit"),{visitUnfiredPlate}=require("../walk/unfired-plate");
const out=process.env.HOUSE17_UNFIRED_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function scene(browser,mode,seed){
 const phone=mode==="phone",key=mode==="key",standard=mode==="standard",legacy=mode==="legacy";
 const p=await browser.newPage({viewport:{width:phone?360:1280,height:800},isMobile:phone,hasTouch:phone,reducedMotion:phone?"reduce":"no-preference"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>phone?l.tap():key?l.press("Enter"):l.click();
 const hit=(_p,id)=>use(p.locator(`#hotspots [data-hs="${id}"]`));
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning());
  await p.evaluate(({seed,phone,key,legacy})=>{
    Settings.set("quality",phone?"low":key?"medium":"high");Settings.set("reducedMotion",phone);Settings.set("master",0);Settings.set("fog",false);
    State.get().counts.code=String(seed);State.setFlag("entered");if(legacy)delete State.get().flags.unfiredPlateRequired;
    State.setRoom("handoff");Rooms.render();Game.refreshHUD();
  },{seed,phone,key,legacy});
  const entry=p.locator('#hotspots [data-hs="unfired-entry"]');
  a.equal(await entry.count(),0,"the scullery opens when the original lift is raised");
  await p.evaluate(()=>{
    State.setFlags({"handoff-filed":true,"report-line":true,"report-letter":true,"report-impression":true,
      "report-carbon":true,annexProof:true,signalReturnComplete:true,basementPower:true,"roster-filed":true});
    State.get().investigation.encounter="restored";State.save();Rooms.render();Game.refreshHUD();
  });
  const ordinary=p.locator('#hotspots [data-hs="handoff-down"]');
  if(standard){
    a.equal(await entry.count(),0);a.equal(await p.evaluate(()=>UnfiredPlateRoom.pending()),false);
    a.deepEqual(errors,[]);console.log("PASS Standard untouched");return;
  }
  a.equal(await entry.count(),1);
  a.equal(await ordinary.count(),1,"new proof never locks the normal stair");
  a.equal(await p.evaluate(()=>UnfiredPlateRoom.pending()),!legacy);
  if(legacy){
    await hit(p,"handoff-down");await p.waitForFunction(()=>State.get().room==="basement"&&!Rooms.transitioning());
    a.equal(await p.evaluate(()=>UnfiredPlateRoom.pending()),false);
    a.deepEqual(errors,[]);console.log("PASS older save has its ordinary stair, no new report gate");return;
  }
  const handled=new Set();
  await visitUnfiredPlate(p,hit,async(_,name)=>{
    const geom=await p.locator("#scene-holder>svg").evaluate(s=>{
      const [left,top,right,floor]=s.dataset.doorWall.split(",").map(Number);
      return {wall:{left,top,right,floor},frames:[...s.querySelectorAll("[data-wall-frame]")].filter(n=>n.ownerSVGElement===s)
        .map(n=>n.dataset.wallFrame.split(",").map(Number)),
        bores:[...s.querySelectorAll("[data-door-width]")].filter(n=>n.ownerSVGElement===s)
          .map(n=>[n.id,Number(n.dataset.doorWidth)/Number(n.dataset.doorHeight)])};
    });
    for(const [x,y,width,height] of geom.frames)a.deepEqual(verify({x,y,width,height},geom.wall),[]);
    for(const [id,ratio] of geom.bores)a.ok(ratio>=.36,id+" actual open passage");
    const current=await p.evaluate(()=>State.get().room);
    if(!handled.has(current)){
      const before=await p.evaluate(()=>JSON.stringify(State.flag("unfired-plate-v1")??null));
      const mounted=p.locator("#scene-holder>svg [data-unfired-dressed]");
      const touch=p.locator('#hotspots [data-hs="unfired-dressing"]');
      a.equal(await mounted.getAttribute("data-unfired-dressed"),"false");
      const overlaps=await touch.evaluate(el=>{
        const own=el.getBoundingClientRect();
        return [...el.parentNode.querySelectorAll(".hotspot")].filter(v=>v!==el).filter(v=>{
          const k=v.getBoundingClientRect();
          return Math.min(own.right,k.right)-Math.max(own.left,k.left)>1&&Math.min(own.bottom,k.bottom)-Math.max(own.top,k.top)>1;
        }).map(v=>v.getAttribute("data-hs"));
      });
      a.deepEqual(overlaps,[],"no optional prop interrupts a route or puzzle");
      await use(touch);
      a.equal(await mounted.getAttribute("data-unfired-dressed"),"true");
      a.equal(await touch.count(),0);
      a.equal(await p.evaluate(()=>JSON.stringify(State.flag("unfired-plate-v1")??null)),before);
      handled.add(current);
    }
    if(out&&!key){
      await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.03);
      if(!phone)await p.mouse.move(1260,788);
      await p.screenshot({path:`${out}/${mode}-${name}.png`,animations:"disabled"});
    }
  },{recover:true,reload:key,use});
  a.equal(await p.evaluate(()=>UnfiredPlateRoom.pending()),false);
  a.equal(handled.size,3);
  a.deepEqual(await p.evaluate(()=>Object.values(State.flag("unfired-room-dressings-v1"))),[true,true,true]);
  await hit(p,"handoff-down");await p.waitForFunction(()=>State.get().room==="basement"&&!Rooms.transitioning());
  a.ok(await p.evaluate(()=>UnfiredPlateRoom.receipt()));
  a.deepEqual(errors,[]);console.log("PASS "+mode+" visible casts, optional props without overlap, physical level, retry, saved print and first-use stair");
 }finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [m,n] of [["mouse",3031],["key",3034],["phone",3035],["legacy",3021],["standard",3020]])await scene(b,m,n);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
