"use strict";
const a=require("node:assert/strict"), {chromium}=require("playwright-core"), {mkdirSync}=require("node:fs");
const art=process.env.HOUSE17_THRESHOLD_PROOF;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const views=async browser=>{
 const tab=await browser.newPage({viewport:{width:1280,height:760}}),errors=[];
 tab.on("pageerror",e=>errors.push(e.message));
 await tab.goto(url);await tab.locator("#btn-full-survey").click();
 const audit=await tab.evaluate(()=>{
   for(const key of ["entered","act2","basementPower","basementUnlocked","service-wing-filed","cage-filed","annexProof","signalReturnComplete"])State.setFlag(key);
   Settings.set("fog",false);Settings.set("tiredness",false);Settings.set("parallax",false);
   const issues=[],names=[],mounted=[];
   for(const id of Object.keys(ROOM_CONFIG)){
     State.setRoom(id);Rooms.render();
     const svg=document.querySelector("#scene-holder > svg");
     if(!svg)continue;
     names.push(id);
     for(const handle of svg.querySelectorAll('[data-door-mounted="handle"]')){
       if(!handle.closest("[data-door-leaf]"))issues.push(id+": loose handle");
       mounted.push(id);
     }
     for(const spot of svg.querySelectorAll('[data-hs="mo-enter"],[data-hs^="mo-go-"]')){
       const target=spot.getAttribute("data-target");
       if(!target||!svg.querySelector("#"+CSS.escape(target))?.matches("[data-fitted-threshold]"))
         issues.push(id+": the door hotspot has no matching fitted frame "+target);
     }
     for(const aperture of svg.querySelectorAll("[data-door-width]")){
       const w=+aperture.dataset.doorWidth,h=+aperture.dataset.doorHeight;
       if(!(w>0&&h>0&&w/h>.22&&w/h<.82))issues.push(id+": invalid usable opening "+w+"/"+h);
     }
   }
   return {rooms:names.length,handles:mounted.length,issues};
 });
 a.deepEqual(audit.issues,[]);
 a.ok(audit.rooms>=150&&audit.handles>=22,JSON.stringify(audit));
 const projection=await tab.evaluate(()=>{
   const root=document.querySelector("#scene-holder");
   root.innerHTML='<svg viewBox="0 0 1280 720">'+[["closed-left",130,180,true,false,"left"],["open-left",370,180,true,true,"left"],["closed-right",610,180,true,false,"right"],["open-right",850,180,true,true,"right"],["square",1050,180,false,false,"left"],["moving-left",20,5,true,true,"left"]]
     .map(([id,x,y,arch,open,hinge])=>RoomArt.threshold(id,{x,y,width:121,height:333},{arch,open,hinge,moving:id==="moving-left"})).join("")+'</svg>';
   const out={};
   const svg=root.firstElementChild;svg.pauseAnimations();
   for(const id of ["closed-left","open-left","closed-right","open-right","square","moving-left"]){
     if(id==="moving-left")svg.setCurrentTime(.19);
     const d=root.querySelector("#v_"+id),leaf=d.querySelector("[data-door-leaf]"),handle=leaf.querySelector("[data-door-mounted=handle]"),
       outline=leaf.querySelector("[data-door-outline]"),bore=d.querySelector("[data-door-aperture]");
     const pin=d.querySelector("[data-door-hinge-pin]"),m=leaf.getCTM(),offset=new DOMPoint(0,0).matrixTransform(m);
     const localHandle=new DOMPoint(0,0).matrixTransform(handle.getCTM()).matrixTransform(outline.getCTM().inverse());
     const point=outline.ownerSVGElement.createSVGPoint();point.x=localHandle.x;point.y=localHandle.y;
     const location=new DOMPoint(0,0).matrixTransform(handle.getCTM()),atPin=pin.x.baseVal.value+pin.width.baseVal.value*.5;
     const pinPress=new DOMPoint(atPin,0).matrixTransform(d.getCTM());
     out[id]={shape:d.dataset.fittedThreshold,matchingCurve:outline.getAttribute("d").includes("C")===bore.getAttribute("d").includes("C"),
       onSlab:outline.isPointInFill(point),hand:d.dataset.hingeSide,hingeError:Math.abs(offset.x-pinPress.x),
       latchX:location.x-offset.x,latchY:location.y-offset.y,clip:!!outline.closest("[clip-path]")};
   }
   return out;
 });
 for(const [name,d] of Object.entries(projection)){
  a.ok(d.matchingCurve&&d.onSlab&&d.hingeError<.01&&d.clip,JSON.stringify({name,d}));
 }
 a.equal(projection.square.shape,"rect");
 a.ok(projection["moving-left"].latchX>projection["open-left"].latchX);
 a.ok(projection["moving-left"].latchX<projection["closed-left"].latchX);
 for(const side of ["left","right"]){
  const flat=projection["closed-"+side],fold=projection["open-"+side];
  a.ok(flat.latchX*(side==="right"?-1:1)>55);
  a.ok(Math.abs(fold.latchX)<Math.abs(flat.latchX)*.4);
  a.ok(fold.latchY<flat.latchY);
 }
 await tab.evaluate(()=>{
  State.setRoom("mobench");Rooms.render();Dialogue.clear();document.activeElement.blur();
 });
 await tab.mouse.move(1152,45);
 await tab.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.01,null,{polling:60});
 if(art)await tab.screenshot({path:art+"/arched-closed-desktop.png"});
 const travel=tab.locator('[data-hs="mo-go-recess"]');await travel.press("Enter");
 await tab.waitForFunction(()=>State.get().room==="morecess"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),null,{polling:75});
 await tab.evaluate(()=>{
  // Compare the same physical room with its proof panel opened.
  const raw=State.flag("margin-of-error");
  State.setFlag("margin-of-error",{...(raw||{}),opened:true});
  State.setRoom("mobench");Rooms.render();Dialogue.clear();document.activeElement.blur();
 });
 await tab.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.01,null,{polling:60});
 await tab.mouse.move(1152,45);
 const pier=await tab.evaluate(()=>{
   const near=document.querySelector("#v_mo-recess [data-door-casing]").getBoundingClientRect();
   const far=document.querySelector("#v_mo-proof [data-door-casing]").getBoundingClientRect();
   return far.left-near.right;
 });
 a.ok(pier>=12,"Leave an actual wall pier between the two casings; got "+pier);
 if(art)await tab.screenshot({path:art+"/arched-open-desktop.png"});
 a.deepEqual(errors,[]);await tab.close();
 console.log("Fitted thresholds:",audit.rooms,"scanned rooms,",audit.handles,"mounted handles; arched and flat profiles, left/right hinges, clipped art and traversable exit");
};
(async()=>{
 if(art)mkdirSync(art,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await views(b);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
