"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {visitCornerDeposition}=require("../walk/corner-deposition");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_CORNER_PROOF;
async function attempt(b,width,mode,seed){
 const touch=width<450,key=mode==="keyboard",legacy=mode==="legacy",p=await b.newPage({viewport:{width,height:touch?740:800},hasTouch:touch,isMobile:touch,reducedMotion:mode==="mouse"?"no-preference":"reduce"}),errs=[];
 const use=l=>touch?l.tap():key?l.press("Enter"):l.click();
 const hit=(_,name)=>use(p.locator(`#hotspots [data-hs="${name}"]`));
 const wait=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 p.on("pageerror",e=>errs.push(e.message));p.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url());});
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await wait("porch");
  await p.evaluate(({touch,key,legacy,seed})=>{
    Settings.set("quality",touch?"low":key?"medium":"high");Settings.set("master",0);Settings.set("reducedMotion",touch||key||legacy);Settings.set("fog",false);
    State.get().counts.code=String(seed);State.setFlags({entered:true,"handoff-filed":true,
     "office-gallery":{parts:3,tool:true,position:2,bank:0,pulse:true,attention:0,held:false,filed:true}});
    if(legacy)delete State.get().flags.cornerDepositionRequired;
    State.setRoom("officegallery");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{touch,key,legacy,seed});
  a.equal(await p.evaluate(()=>CornerDepositionRoom.pending()),!legacy);
  if(legacy){
    await hit(p,"gallery-back");await wait("handoff");
    a.equal(await p.evaluate(()=>CornerDepositionRoom.pending()),false);
    console.log("PASS Corner chapter stays optional in older saves; ordinary gallery retreat");return;
  }
  let pressStyleChecked=false;
  const wrapped=async(page,name)=>{
    await hit(page,name);
    if(name==="corner-press"&&!pressStyleChecked){
      const pivots=await page.locator("svg[data-corner-room=press]").evaluate(svg=>[...svg.querySelectorAll("[data-corner-lever],[data-corner-platen]")]
        .map(el=>el.getAnimations().some(anim=>anim.effect.getTiming().duration===390)));
      a.deepEqual(pivots,[!touch&&!key,!touch&&!key],"the head and lever move only on normal motion");
      pressStyleChecked=true;
    }
  };
  await visitCornerDeposition(p,wrapped,async(_,name)=>{
   const dims=await p.locator("#scene-holder>svg").evaluate(n=>{
     const buttons=[...n.querySelectorAll("#hotspots .hotspot")].map(x=>[x.dataset.hs,x.getBoundingClientRect()]);
     return buttons.flatMap(([k,a],i)=>buttons.slice(i+1).flatMap(([l,b])=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1?[[k,l]]:[]));
   });
   a.deepEqual(dims,[]);
   const doors=await p.locator("#scene-holder>svg [data-door-width]").evaluateAll(ns=>ns.map(x=>Number(x.dataset.doorWidth)/Number(x.dataset.doorHeight)));
   a.ok(doors.length>=1&&doors.every(r=>r>=.36),"clear bore, not casing, must fit");
   if(out&&!key){if(!touch)await p.mouse.move(1269,798);await p.screenshot({path:out+"/"+name+"-"+width+".png"});}
  });
  a.equal(pressStyleChecked,true);
  await p.reload();await use(p.locator("#btn-continue"));await wait("officegallery");
  a.ok(await p.evaluate(()=>CornerDepositionRoom.receipt()&&!CornerDepositionRoom.pending()));
  a.deepEqual(errs,[]);
  console.log("PASS original corner",width,mode,"visible relief, all controls fit, stamp and receipt survive a return");
 }finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [w,m,s] of [[1280,"mouse",2024],[1280,"keyboard",2081],[360,"touch",2096],[1280,"legacy",2108]])await attempt(b,w,m,s);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
