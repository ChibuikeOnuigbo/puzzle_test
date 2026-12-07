"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
async function run(b,touch){
 const page=await b.newPage({viewport:touch?{width:360,height:720}:{width:1280,height:720},
    isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const use=loc=>touch?loc.tap():loc.click();
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
  await page.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await use(page.locator("#btn-new"));
  await page.evaluate(()=>{State.setRoom("kitchen");State.setFlag("entered");Dialogue.clear();Rooms.render()});
  const box=page.locator('#hotspots [data-hs="lockbox"]');
  await use(box);
  const wheels=page.getByRole("spinbutton"),status=page.locator(".keypad-lock [role=status]");
  a.equal(await wheels.count(),4);
  a.equal(await page.locator(".stock-type").getAttribute("open"),null);
  const latch=page.getByRole("button",{name:"Try the combination"});
  const get=i=>wheels.nth(i).getAttribute("aria-valuenow");
  if(!touch){
    const {x,y,width,height}=await wheels.first().boundingBox(),cx=x+width/2,cy=y+height/2;
    await page.mouse.move(cx,cy);await page.mouse.down();
    await page.mouse.move(cx,cy-51,{steps:6});await page.mouse.up();
    a.equal(await get(0),"3");
    await wheels.first().press("ArrowDown");a.equal(await get(0),"2");
  }else{
    await use(wheels.first());a.equal(await get(0),"1");
    await use(wheels.first());a.equal(await get(0),"2");
  }
  const code=await page.evaluate(()=>State.get().counts.code);
  let first=0;
  for(const [i,n] of [...code].entries()){
    let at=Number(await get(i));const target=i===0?(+n+1)%10:+n;
    if(i===0)first=+n;
    while(at!==target){
      if(touch)await use(wheels.nth(i));else await wheels.nth(i).press("ArrowUp");
      at=(at+1)%10;
    }
  }
  await use(latch);a.match(await status.innerText(),/code did not fit/i);
  if(touch){
    let at=Number(await get(0));while(at!==first){await use(wheels.first());at=(at+1)%10;}
  }else await wheels.first().press("ArrowDown");
  a.equal(await get(0),String(first));
  const out=process.env.HOUSE17_WHEELS_CAPTURE;
  if(out&&!touch)await page.screenshot({path:out,animations:"disabled"});
  await use(latch);await page.waitForFunction(()=>State.flag("lockboxOpen"));
  await use(box);a.equal(await page.evaluate(()=>State.hasItem("studyKey")),true);
  a.deepEqual(errors,[]);
  console.log("PASS "+(touch?"touch":"mouse/keyboard")+": physical wheel entry, wrong attempt, real latch, Study key");
 }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 await run(b,false);await run(b,true);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
