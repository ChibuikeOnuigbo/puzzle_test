"use strict";
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const {chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");

async function check(page,quality,touch,out){
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  await page.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await page.locator("#loader").waitFor({state:"hidden"});
  const act=el=>touch?el.tap():el.click();
  const spot=id=>page.locator(`#hotspots [data-hs="${id}"]`);
  const ready=room=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const stage=page.locator("#scene-holder > svg");
  await act(page.locator("#btn-full-survey"));
  await ready("porch");
  await page.evaluate(q=>{
    Settings.set("quality",q);Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("master",0);
    State.get().counts.code="4120";State.setFlag("entered");State.setFlag("bell-exchange",{proof:true});
    State.setFlag("wash-receipt-filed");State.setFlag("mile-of-rain",{crossed:true,proof:false});
    State.setRoom("stockwash");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },quality);
  const geometry=async n=>{
    assert.equal(await stage.locator("[data-service-tier]").getAttribute("data-service-tier"),quality);
    const [l,t,r,f]=(await stage.getAttribute("data-door-wall")).split(",").map(Number);
    const frames=await stage.locator("[data-wall-frame]").evaluateAll(els=>els.map(el=>el.dataset.wallFrame.split(",").map(Number)));
    assert.equal(frames.length,n);
    for(const [x,y,w,h] of frames)assert.deepEqual(verify({x,y,width:w,height:h},{left:l,top:t,right:r,floor:f}),[]);
    assert.equal(await stage.locator("[data-service-lamp]").count(),1);
    assert.equal(await stage.locator("[data-service-puddle]").count(),1);
    const urls=await stage.locator('[data-service-tier] pattern image').evaluateAll(images=>images.map(image=>image.getAttribute("href")));
    assert.equal(urls.length,quality==="low"?0:3);
    for(const url of urls)assert.ok(url.endsWith(`-${quality}.webp`),url);
  };
  const shot=async name=>{
    if(!out)return;
    await page.mouse.move(0,0);
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
    await page.screenshot({path:`${out}/${name}-${quality}.png`,animations:"disabled"});
  };
  await geometry(2);
  assert.equal(await stage.locator("#v_stock-carrier [data-carrier-state]").count(),1);
  await shot("washhouse");
  await act(spot("stock-pantry"));await ready("stockpantry");
  await act(spot("stock-wash"));await ready("stockwash");
  await act(spot("stock-underpaint"));await ready("underpaintstudio");
  await page.evaluate(()=>{
    State.setRoom("rainarchive");Dialogue.clear();Rooms.render();Game.refreshHUD();
  });
  await geometry(1);
  assert.equal(await spot("button-entry").count(),0);
  assert.equal(await spot("transom-enter").count(),0);
  await act(spot("rain-proof"));
  await page.waitForFunction(()=>RainRoom.done());
  await geometry(3);
  assert.equal(await spot("rain-proof").count(),0);
  assert.equal(await stage.locator("[data-service-rain-mark]").count(),1);
  await page.evaluate(()=>Dialogue.clear());
  await shot("record-shed");
  await act(spot("button-entry"));await ready("buttonhooks");
  await act(spot("button-home"));await ready("rainarchive");
  await act(spot("transom-enter"));await ready("transomcross");
  await act(spot("transom-to-home"));await ready("rainarchive");
  await act(spot("rain-basin"));await ready("rainbasin");
  assert.deepEqual(errors,[]);
  console.log("PASS",quality,touch?"touch":"mouse","Washhouse and Shed art, wall frames, proof and all exits");
}
(async()=>{
  const out=process.env.HOUSE17_SERVICE_SHOTS;
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    for(const [q,touch] of [["high",false],["medium",false],["low",true]]){
      const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
      p.setDefaultTimeout(10000);
      try{await check(p,q,touch,out);}finally{await p.close();}
    }
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
