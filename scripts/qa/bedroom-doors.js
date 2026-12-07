"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");
const out=process.env.HOUSE17_BED_CAPTURE;

async function run(b,mobile){
 const p=await b.newPage({viewport:mobile?{width:360,height:790}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const act=el=>mobile?el.tap():el.click();
 const spot=id=>p.locator(`#hotspots .hotspot[data-hs="${id}"]`);
 const go=async(id,target)=>{
   await act(spot(id));
   await p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),target);
 };
 const room=async r=>p.evaluate(r=>{State.setRoom(r);Dialogue.clear();Rooms.render();Game.refreshHUD();},r);
 const frame=async num=>{
   const svg=p.locator("#scene-holder > svg");
   const [left,top,right,floor]=(await svg.getAttribute("data-door-wall")).split(",").map(Number);
   const bounds=await svg.locator("[data-wall-frame]").evaluateAll(els=>els.filter(el=>!el.closest("[data-doorway-projection]")).map(el=>el.dataset.wallFrame.split(",").map(Number)));
   assert.equal(bounds.length,num);
   for(const [x,y,width,height] of bounds)assert.deepEqual(verify({x,y,width,height},{left,top,right,floor}),[]);
   await svg.locator("#hotspots").evaluate(g=>{
     const get=id=>g.querySelector(`[data-hs="${id}"]`)?.getBoundingClientRect();
     const bed=get("bed");
     for(const id of ["roomreturn","refuge-entry","neighbour-entry","surveyfolio"]){
       const el=get(id);
       if(el&&bed&&el.left<bed.right&&el.right>bed.left&&el.top<bed.bottom&&el.bottom>bed.top)throw Error(id+" overlaps the bed hitbox");
     }
   });
 };
 try{
   await p.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
   await p.locator("#loader").waitFor({state:"hidden"});
   await act(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning());
   await p.evaluate(m=>{
     Settings.set("quality",m?"low":"high");Settings.set("fog",false);Settings.set("reducedMotion",true);
     State.setFlag("entered");
   },mobile);
   await room("frontbedroom");await frame(1);
   assert.equal(await p.locator("#v_roomreturn [data-receiving-room]").count(),0);
   const far=p.locator('#v_roomwindow [data-bedroom-distance="far"]');
   assert.equal(await far.getAttribute("filter"),mobile?null:"url(#guest-garden-distance)");
   assert.equal(await far.locator("animate, [data-door-mounted], [data-bed-window-reeds]").count(),0);
   const foreground=p.locator("#scene-holder [data-bedroom-cabinet=front]");
   const fixture=foreground.locator('[data-fixture="bedside-front-lamp"]');
   assert.ok(await fixture.count());
   assert.ok(await foreground.locator('#v_bedside-front').evaluate(el=>{
     const b=el.getBBox();return b.width>=184&&b.y+b.height<535;
   }),"cabinet body is wide enough but rests near the wall");
   await act(spot("bedside-drawer"));assert.equal(await foreground.locator("[data-prop-drawer]").getAttribute("data-open"),"true");
   await act(spot("bedside-drawer"));assert.equal(await foreground.locator("[data-prop-drawer]").getAttribute("data-open"),"false");
   if(out&&!mobile){await p.mouse.move(1270,795);await p.evaluate(()=>{Dialogue.clear();RoomFeedback.clear();document.activeElement?.blur();});await p.screenshot({path:out+"/front-bedroom-window-and-cabinet.png",animations:"disabled"});}
   await room("westbedroom");await frame(1);
   assert.equal(await spot("neighbour-entry").count(),0);
   await p.evaluate(()=>{
     for(const id of ["portraitSorted","survey-case-west-0","survey-case-west-1","survey-case-west-2"])State.setFlag(id);
     State.get().investigation.encounter="restored";Rooms.render();Game.refreshHUD();Dialogue.clear();
   });
   await frame(3);
   await p.locator("#v_west-linen-chest").evaluate(chest=>{
     const bounds=chest.getBBox(), folio=document.querySelector("#v_surveyfolio");
     if(bounds.width<118||bounds.height<100||bounds.y+bounds.height>530)
       throw Error("The chest is too small or too far out from the wall");
     if(!folio || folio.getBoundingClientRect().right>chest.getBoundingClientRect().right)
       throw Error("The folio has slipped off the chest");
     const neighbour=document.querySelector("#v_neighbour-entry [data-door-casing]");
     if(chest.getBoundingClientRect().right>neighbour.getBoundingClientRect().left)
       throw Error("Chest crosses the Neighbour door casing");
   });
   const view=p.locator('#v_refuge-entry [data-receiving-room="refugeloft"]');
   assert.equal(await view.locator('[id$="-v_refuge-small-hammock"]').count(),1);
   assert.equal(await view.locator('[id$="-v_refuge-canvas"], [data-hs]').count(),0,"project the room, not hidden clues or controls");
   if(out&&!mobile){await p.mouse.move(1270,795);await p.screenshot({path:out+"/west-bedroom-all-exits.png",animations:"disabled"});}
   await go("refuge-entry","refugeloft");
   await go("refuge-west","westbedroom");
   await go("neighbour-entry","neighbourlanding");
   await go("neighbour-out","westbedroom");
   await go("roomreturn","gallery");
   assert.deepEqual(errors,[]);
   console.log("PASS",mobile?"360 touch":"desktop mouse","three physically separated West doors, return to gallery, no corner/bed collision");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,false);await run(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
