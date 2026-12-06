"use strict";
const a=require("node:assert/strict"),{mkdirSync,copyFileSync}=require("node:fs"),{join}=require("node:path");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_WIND_PROOF;
(async()=>{
 if(!out)throw Error("Set HOUSE17_WIND_PROOF to the output directory.");
 mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 const dims={width:1280,height:800};
 const context=await b.newContext({viewport:dims,recordVideo:{dir:out,size:dims},reducedMotion:"no-preference"});
 const page=await context.newPage(),video=page.video(),start=Date.now(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const scene=page.locator("#scene-holder>svg");
 const spot=id=>scene.locator('.hotspot[data-hs="'+id+'"]');
 const mark=()=>((Date.now()-start)/1000).toFixed(3);
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
   await page.locator("#btn-full-survey").click();
   await page.evaluate(()=>{
     Settings.set("quality","high");Settings.set("reducedMotion",false);Settings.set("fog",false);Settings.set("master",0);
     State.get().counts.code="4325";State.setFlag("entered");State.setFlag("act2");State.setFlag("portraitSorted");
     State.get().investigation.encounter="restored";
     State.setRoom("windapron");State.setFlag("shut-wind",{pose:0,lip:true,sawWet:true,sawDry:true});
     Dialogue.clear();RoomFeedback.clear();Rooms.render();Game.refreshHUD();
   });
   await spot("sw-turn-right").waitFor();
   await page.mouse.move(1268,744);
   await page.waitForTimeout(450);
   console.log("Steady scene",mark());
   await spot("sw-turn-right").click();
   await page.waitForTimeout(700);
   await page.mouse.move(1268,744);
   a.equal(await scene.getAttribute("data-wind-pose"),"1");
   a.equal(await scene.locator('[data-sw-floor-current="connected"]').count(),1);
   await page.waitForTimeout(650);
   await spot("sw-pocket").click();
   await scene.locator('[data-wind-flow="connected"]').waitFor();
   await page.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await page.mouse.move(1268,744);
   await page.waitForTimeout(950);
   await spot("sw-file").click();
   a.equal(await page.evaluate(()=>State.flag("shut-wind").filed),true);
   a.deepEqual(errors,[]);
   await page.mouse.move(1268,744);
   await page.waitForTimeout(850);
   console.log("Proof collected",mark());
 }finally{
   await context.close();
   if(video)copyFileSync(await video.path(),join(out,"shut-wind-live.webm"));
   await b.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
