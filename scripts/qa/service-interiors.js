"use strict";
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const {chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");

async function check(page,quality,touch,out){
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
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
  assert.equal(await stage.locator('[data-doorway-projection="stockpantry"]').count(),1);
  assert.equal(await stage.locator('[data-doorway-projection="stockpantry"] [id$="-v_stock-ledger"]').count(),0);
  assert.equal(await stage.locator("#v_stock-carrier [data-carrier-state]").count(),1);
  await shot("washhouse");
  const trace=k=>stage.locator(`[data-service-trace="${k}"]`);
  const grain=async k=>{
    const tiles=trace(k).locator("[data-trace-grain]");
    assert.equal(await tiles.count(),quality==="low"?0:1);
    if(quality!=="low")assert.equal(await tiles.getAttribute("href"),`art/service-traces/${k}-${quality}.webp`);
  };
  const notice=()=>page.locator("#room-feedback").textContent();
  const compareNotice=async re=>assert.match(await notice(),re);
  const selectTrace=async id=>{
    const t=spot(id);
    if(quality==="medium"){await t.focus();await page.keyboard.press("Enter");}
    else await act(t);
  };
  const bench=stage.locator("#layer-mid > [data-service-washbench]");
  const stream=bench.locator("[data-wash-stream]");
  const evidence=()=>page.evaluate(()=>["filed","fit","clip","paper","cradle","jam","view"].map(WashReceipt.get));
  const before=await evidence();
  const photo=quality==="high";
  if(photo){
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.evaluate(()=>Settings.set("reducedMotion",false));
  }
  assert.equal(await stream.evaluate(n=>getComputedStyle(n).opacity),"0");
  await selectTrace("stock-rinse");
  assert.equal(await bench.getAttribute("data-wash-running"),"");
  await compareNotice(/runs rusty, then clear/);
  assert.deepEqual(await evidence(),before);
  assert.equal(await stream.evaluate(n=>getComputedStyle(n).animationName),photo?"wash-rinse-flow":"none");
  if(photo){
    await page.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector("[data-wash-stream]")).opacity)>.6);
    if(out)await page.screenshot({path:`${out}/washhouse-valve-live.png`});
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.evaluate(()=>Settings.set("reducedMotion",true));
  }
  await page.waitForFunction(()=>!document.querySelector("[data-wash-running]"));
  await page.evaluate(()=>RoomFeedback.clear());
  await selectTrace("stock-rinse");
  assert.equal(await notice(),"","a repeated rinse does not repeat the line");
  await page.waitForFunction(()=>!document.querySelector("[data-wash-running]"));
  await grain("wash");
  assert.equal(await trace("wash").getAttribute("data-trace-open"),"0");
  assert.equal(await trace("wash").locator("[data-trace-scratches]").count(),0);
  await selectTrace("stock-rag");
  assert.equal(await trace("wash").getAttribute("data-trace-open"),"1");
  assert.equal(await trace("wash").locator("[data-trace-scratches]").count(),1);
  await compareNotice(/Not the scratches/);
  if(quality==="medium")assert.equal(await page.evaluate(()=>document.activeElement?.dataset.hs),"stock-rag");
  await shot("washhouse-trace");
  await act(spot("stock-pantry"));await ready("stockpantry");
  await act(spot("stock-wash"));await ready("stockwash");
  assert.equal(await trace("wash").getAttribute("data-trace-open"),"1");
  await selectTrace("stock-rag");
  assert.equal(await trace("wash").getAttribute("data-trace-open"),"0");
  await act(spot("stock-underpaint"));await ready("underpaintstudio");
  await page.evaluate(()=>{
    State.setRoom("rainarchive");Dialogue.clear();Rooms.render();Game.refreshHUD();
  });
  await geometry(1);
  await grain("shed");
  assert.equal(await trace("shed").getAttribute("data-trace-open"),"0");
  await selectTrace("rain-backing");
  await compareNotice(/Four marks again/);
  assert.equal(await trace("shed").locator("[data-trace-scratches]").count(),1);
  await shot("record-shed-trace");
  assert.equal(await spot("button-entry").count(),0);
  assert.equal(await spot("transom-enter").count(),0);
  const through=id=>stage.locator(`[data-doorway-projection="${id}"]`);
  assert.equal(await through("rainbasin").count(),1);
  assert.equal(await through("buttonhooks").count(),0);
  assert.equal(await through("transomcross").count(),0);
  await act(spot("rain-proof"));
  await page.waitForFunction(()=>RainRoom.done());
  await geometry(3);
  assert.equal(await spot("rain-proof").count(),0);
  assert.equal(await stage.locator("[data-service-rain-mark]").count(),1);
  const shedTable=stage.locator("[data-service-desk]");
  assert.equal(await shedTable.locator("[data-shed-drawer]").count(),1);
  assert.equal(await shedTable.locator("[data-shed-stretcher]").count(),1);
  const feet=await shedTable.locator("[data-shed-leg]").evaluateAll(legs=>legs.map(g=>({id:g.dataset.shedLeg,y:+g.dataset.floorY,shadow:+g.querySelector("ellipse").getAttribute("cy")})));
  assert.equal(new Set(feet.map(x=>x.id)).size,4);
  assert.ok(feet.every(f=>f.y===f.shadow),"all four feet sit on their own floor contact");
  assert.ok(Math.min(...feet.filter(f=>f.id.startsWith("front")).map(f=>f.y))>Math.max(...feet.filter(f=>f.id.startsWith("back")).map(f=>f.y)));

  const targets=["rainbasin","buttonhooks","transomcross"];
  const geometryFor=async id=>stage.locator(`[data-shed-door="${id}"]`).evaluate(frame=>{
    const aperture=frame.querySelector("[data-receiving-room]");
    const projection=aperture.querySelector("[data-doorway-projection]");
    const bead=frame.querySelector("[data-shed-inner-bead]");
    const cut=frame.querySelector("clipPath").id;
    return {focus:+projection.dataset.yaw,fit:aperture.getAttribute("clip-path")===`url(#${cut})`,
      beadFront:!!(aperture.compareDocumentPosition(bead)&Node.DOCUMENT_POSITION_FOLLOWING),
      clipsFog:[...aperture.querySelectorAll("[data-doorway-fog]")].every(f=>!!f.closest("[data-doorway-clipped]")?.getAttribute("clip-path")),
      fog:aperture.querySelectorAll("[data-doorway-fog]").length};
  });
  assert.equal(await through("rainbasin").locator("[data-basin-seep]").count(),1);
  assert.equal(await through("buttonhooks").locator("[data-button-coat]").count(),3);
  assert.equal(await through("buttonhooks").locator("[data-button-tag], [data-button-sleeve-art], [role=img]").count(),0);
  assert.equal(await through("transomcross").locator("[data-transom-lamp-pool]").count(),1);
  assert.equal(await through("transomcross").locator("[data-transom-actor]").count(),0);
  assert.equal(await stage.locator("[data-doorway-projection] [data-hs], [data-doorway-projection] #hotspots").count(),0);
  await page.evaluate(()=>{Settings.set("fog",true);Rooms.render();});
  const at=await Promise.all(targets.map(geometryFor));
  assert.ok(at[0].focus<at[1].focus&&at[1].focus<0&&at[2].focus>0);
  assert.ok(at.every(x=>x.fit&&x.beadFront&&x.clipsFog&&x.fog===(quality==="low"?0:1)));
  assert.equal(await stage.locator("[data-doorway-outbound]").count(),0);
  await shot("record-shed-mist");
  await page.evaluate(()=>{Settings.set("fog",false);Rooms.render();});
  assert.equal(await stage.locator("[data-doorway-fog]").count(),0);

  await page.evaluate(()=>Dialogue.clear());
  await shot("record-shed");
  await act(spot("button-entry"));await ready("buttonhooks");
  assert.equal(await stage.locator("[data-button-coat][role=img]").count(),3);
  assert.equal(await stage.locator("[data-button-coat] [data-button-tag]").count(),3);
  await act(spot("button-home"));await ready("rainarchive");
  await act(spot("transom-enter"));await ready("transomcross");
  await act(spot("transom-to-home"));await ready("rainarchive");
  await act(spot("rain-basin"));await ready("rainbasin");
  assert.deepEqual(errors,[]);
  console.log("PASS",quality,touch?"touch":quality==="medium"?"keyboard":"mouse","traces, continuity, tier grain, wall frames, original proof and all exits");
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
