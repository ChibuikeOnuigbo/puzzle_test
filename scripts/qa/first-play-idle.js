"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function run(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:800},
   isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const act=l=>touch?l.tap():l.click();
 const time=()=>page.evaluate(()=>{
   State.logTime();
   return {foreground:State.get().playMs,active:FirstPlay.session()?.activity?.milliseconds};
 });
 const jump=ms=>page.clock.fastForward(ms);
 try {
   await page.clock.install({time:new Date()});
   await page.goto(new URL("?playtest=first",base).href);
   await page.locator("#loader").waitFor({state:"hidden"});
   await act(page.locator("#btn-full-survey"));
   await page.waitForFunction(()=>!!FirstPlay.session()?.runtimeAtStart);
   const first=await time();
   await jump(181000);
   const quiet=await time();
   assert.ok(quiet.foreground-first.foreground>=180000);
   assert.equal(quiet.active,90000);
   await page.evaluate(()=>document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowUp",bubbles:true})));
   if(!touch)await page.mouse.move(500,410);
   await jump(11000);
   const ignored=await time();
   assert.equal(ignored.active,90000,"passive and synthetic events grant no further credit");
   if(touch){
     const r=await page.locator("#scene-view").boundingBox();
     await page.touchscreen.tap(r.x+r.width*.42,r.y+r.height*.10);
   }else await page.keyboard.press("KeyZ");
   await jump(22000);
   const engaged=await time();
   assert.ok(engaged.active-ignored.active>=21000&&engaged.active-ignored.active<24000);
   await act(page.locator("#btn-menu"));
   await page.getByRole("dialog",{name:"PAUSED"}).waitFor();
   const parked=await time();
   await jump(121000);
   assert.deepEqual(await time(),parked);
   await act(page.getByRole("button",{name:"Resume",exact:true}));
   await jump(12000);
   const resumed=await time();
   assert.ok(resumed.active-parked.active>=11000);
   await page.evaluate(()=>State.save());
   await page.reload();await page.locator("#loader").waitFor({state:"hidden"});
   await act(page.locator("#btn-continue"));
   const continued=await time();
   assert.ok(continued.active>=resumed.active&&continued.active-resumed.active<2000);
   await jump(18000);
   assert.ok((await time()).active-continued.active>=17000);
   assert.deepEqual(errors,[]);
   console.log(`PASS ${touch?"touch":"keyboard"}: idle cutoff, trusted input, pause, and Continue`);
 } finally {await page.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(browser,false);await run(browser,true);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
