"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_LANDING_PROOF;
async function run(browser,touch){
 const page=await browser.newPage({viewport:{width:touch?360:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const spot=id=>page.locator(`#hotspots [data-hs="${id}"]`);
 const use=l=>touch?l.tap():l.click();
 const ready=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await use(spot(id));await ready(r);};
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
   await use(page.locator(touch?"#btn-new":"#btn-full-survey"));await ready("porch");
   await page.evaluate(t=>{
     Settings.set("quality",t?"low":"high");Settings.set("fog",!t);Settings.set("reducedMotion",true);Settings.set("master",0);
     State.setFlag("entered");State.setRoom("landing");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },touch);
   const room=page.locator("#scene-holder > svg[data-upstairs-landing]");
   const wall=(await room.getAttribute("data-door-wall")).split(",").map(Number);
   const getFrames=()=>room.locator("[data-wall-frame]").evaluateAll(els=>els.filter(e=>!e.closest("[data-doorway-projection]")).map(el=>el.dataset.wallFrame.split(",").map(Number)));
   const fitted=await getFrames();
   assert.equal(fitted.length,4);
   for(const [x,y,width,height] of fitted)assert.deepEqual(verify({x,y,width,height},{left:wall[0],top:wall[1],right:wall[2],floor:wall[3]}),[]);
   const view=room.locator('#v_gopen [data-receiving-room="gallery"] [data-doorway-projection="gallery"]');
   assert.equal(await view.locator('[id$="-v_gwin"]').count(),1);
   assert.equal(await view.locator("[data-hs]").count(),0);
   if(out&&!touch){
     await page.mouse.move(1279,797);
     await page.screenshot({path:out+"/upstairs-landing.png",animations:"disabled"});
   }
   if(!touch){
     await page.keyboard.press("ArrowLeft");await ready("gallery");
   }else await go("gogallery","gallery");
   await go("gback","landing");
   await go("gofront","frontbedroom");
   await go("roomreturn","landing");
   await go("gochild","childroom");
   await go("cback","landing");
   await use(spot("closet"));
   assert.equal(await room.locator("#v_closet").getAttribute("data-prop-state"),"open");
   assert.equal(await room.locator("#v_torch").count(),1);
   assert.equal(await room.locator("#v_flashlight-battery").count(),1);
   await page.evaluate(()=>{State.setFlag("roomDeleted_child");Dialogue.clear();Rooms.render();Game.refreshHUD();});
   assert.equal(await room.locator("[data-landing-vanished]").count(),1);
   assert.equal(await spot("gochild").count(),0);
   assert.equal(await spot("chwall").count(),1);
   assert.equal((await getFrames()).length,3);
   await use(spot("gostudy"));await ready("landing");
   assert.equal(await room.locator("#v_sdoor [data-door-mounted=lock]").count(),2);
   await page.evaluate(()=>State.addItem("studyKey"));
   await go("gostudy","study");
   assert.equal(await page.evaluate(()=>State.flag("studyUnlocked")&&!State.hasItem("studyKey")),true);
   await go("sback","landing");
   assert.equal(await room.locator("#v_sdoor [data-door-mounted=lock]").count(),0);
   await go("godown","hallway");
   assert.deepEqual(errors,[]);
   console.log("PASS",touch?"360px touch":"desktop keyboard/mouse","four full wall frames, real Gallery, Front and Spare paths, closet, vanished door, first-use Study key");
 }finally{await page.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,false);await run(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
