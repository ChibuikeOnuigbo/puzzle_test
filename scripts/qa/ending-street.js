"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_CODA_PROOF;
async function run(b,mode,destination,mobile){
 const page=await b.newPage({viewport:mobile?{width:360,height:760}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=el=>mobile?el.tap():el.press("Enter");
 try{
  await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});await use(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
  await page.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning());
  await page.evaluate(({mode,destination})=>{
   Settings.set("master",0);Settings.set("reducedMotion",true);State.setFlag("dispatchDestination",destination);
   if(mode==="remember")State.setFlag("returnDeliveryProof",destination);
   Game.ending(mode==="erase"?"erase":"remember");
  },{mode,destination});
  const options=page.locator(".ending-lookback"),art=options.locator("[data-ending-evidence] svg");
  const summary=options.locator("summary");
  if(mode==="standard"){a.equal(await options.count(),0);return;}
  a.equal(await art.count(),0,"no extra art or network until the player requests the view");
  a.equal(await page.evaluate(()=>document.activeElement?.tagName),"H2");
  const old=await page.evaluate(()=>[State.get().playMs,State.get().ending,ReturnDelivery.progress()]);
  await use(summary);await art.waitFor();
  const result=mode==="erase"?"empty":destination==="sleeve"?"sealed":"numbered";
  a.equal(await art.getAttribute("data-street-world"),result);
  const plate=art.locator('[id$="-v_numplate"]');
  if(mode==="erase"){
    a.equal(await plate.count(),0);
    a.equal(await art.locator("[data-gate-plaque]").count(),2);
  }else{
    a.equal(await plate.count(),1);
    a.equal(await plate.locator("text").count(),destination==="sleeve"?0:1);
  }
  const start=await art.getAttribute("viewBox");
  await use(options.locator('[data-street-view="close"]'));
  a.notEqual(await art.getAttribute("viewBox"),start);
  a.match(await options.locator("figcaption").textContent(),mode==="erase"?/no door/:destination==="sleeve"?/plate is blank/:/brass 17/);
  a.equal(await options.locator('[data-street-view="close"]').getAttribute("aria-pressed"),"true");
  await use(options.locator('[data-street-view="curb"]'));
  a.equal(await art.getAttribute("viewBox"),start);
  if(out&&!mobile){
   fs.mkdirSync(out,{recursive:true});
   await options.screenshot({path:`${out}/${result}-street.png`});
  }
  await use(summary);
  a.deepEqual(await page.evaluate(()=>[State.get().playMs,State.get().ending,ReturnDelivery.progress()]),old);
  a.equal(await page.evaluate(()=>document.documentElement.scrollWidth),mobile?360:1280);
  a.deepEqual(errors,[]);
  console.log("PASS",result,mobile?"touch":"keyboard","actual viewport, evidence, timing unchanged");
 }finally{await page.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,dest,mobile] of [["remember","register",false],["remember","sleeve",false],["remember","sleeve",true],["erase","register",false],["standard","register",true]])await run(b,mode,dest,mobile);console.log("FOCUSED_PASS");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
