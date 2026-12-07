"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {join}=require("node:path");
const {chromium}=require("playwright-core");
const output=process.env.HOUSE17_BASEMENT_CAPTURE;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const cases=[
  {width:1280,height:800,quality:"high"},
  {width:760,height:405,quality:"medium",touch:true},
  {width:360,height:800,quality:"low",touch:true},
];
async function check(browser,{width,height,quality,touch=false},before=false){
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  const hit=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const use=locator=>touch?locator.tap():locator.click();
  const room=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(hotspot,dest)=>{await use(hit(hotspot));await room(dest);};
  const capture=async name=>{
    if(!output)return;
    await page.mouse.move(width-2,2);
    await page.screenshot({path:join(output,name+"-"+quality+"-"+width+".png")});
  };
  try{
    await page.goto(url);
    await use(page.locator("#btn-full-survey"));
    await page.evaluate(quality=>{
      for(const [key,value] of Object.entries({quality,master:0,fog:false,reducedMotion:true,tiredness:false}))Settings.set(key,value);
      for(const key of ["entered","act2","basementUnlocked","basementPower","operator-order","gate-negative-filed","sluice-escaped",
        "sluiceEscapeRequired","hangingDocketRequired","surveyHandoffRequired","handoff-filed","referenceReplayComplete"])State.setFlag(key);
      State.get().counts.code="4029";
      State.setRoom("basement");State.save();Dialogue.clear();Rooms.render();Game.refreshHUD();
    },quality);
    await room("basement");
    if(!before&&quality!=="low"){
      // Large campaign builds can fill Resource Timing before the first
      // recorder image loads. Check the visible SVG binding and decode the
      // exact local file instead of depending on an unrelated timing buffer.
      const tube=page.locator('#scene-holder [data-security-crt="on"] image[href$="/crt-4.webp"]');
      await tube.waitFor({state:"attached"});
      const pixels=await tube.evaluate(async node=>{
        const image=new Image();
        image.src=new URL(node.getAttribute("href"),document.baseURI).href;
        await image.decode();
        return [image.naturalWidth,image.naturalHeight];
      });
      assert.ok(pixels[0]>16&&pixels[1]>16,"the installed CAM 04 image decodes at real dimensions");
    }
    await capture(before?"before":"service-bays");
    if(before)return;

    const art=await page.evaluate(()=>[...document.querySelectorAll("#scene-holder image[href*=basement-security]")].map(node=>node.getAttribute("href")));
    const textures=[...new Set(art)];
    assert.equal(textures.length,quality==="low"?0:8);
    for(const asset of textures)assert.ok((await page.request.get(new URL(asset,url).href)).ok(),asset);
    assert.equal(await page.locator("[data-security-crt=on]").count(),4);
    assert.equal(await page.locator("[data-security-crt=off]").count(),1);
    assert.equal(await page.locator("[data-security-tube]").count(),5);
    assert.equal(await page.locator("[data-security-foot-contact]").count(),5);
    assert.equal(await page.locator("[data-security-lens-glint]").count(),quality==="low"?0:5);
    assert.equal(await page.locator("[data-security-sweep]").count(),0);
    await use(hit("mon2"));
    await page.locator(".recorder-channels [data-channel='2']").waitFor({state:"visible"});
    assert.equal(await page.locator(".recorder-channels [data-channel='2']").getAttribute("aria-pressed"),"true");
    await page.evaluate(()=>Popups.closeAll());
    await page.evaluate(()=>{State.setFlag("basementPower",false);Dialogue.clear();Rooms.render();});
    assert.equal(await hit("mon2").count(),0);
    assert.equal(await page.locator("[data-security-crt=off]").count(),5);
    await use(hit("breaker"));
    await page.locator("[data-dead-feed]").waitFor({state:"visible"});
    assert.equal(await page.evaluate(()=>State.flag("basementPower")),false);
    // The challenge still gates Full Survey; the direct switch models Standard.
    await page.evaluate(()=>{Popups.closeAll();State.setFlag("deadFeedRequired",false);});
    await use(hit("breaker"));
    await page.waitForFunction(()=>State.flag("basementPower")&&document.querySelectorAll("[data-security-crt=on]").length===4);
    await room("basement");
    await page.evaluate(()=>Dialogue.clear());

    const collision=await page.evaluate(()=>{
      const hits=[...document.querySelectorAll("#scene-holder .hotspot")];
      function overlaps(a,b){
        return a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
      }
      const pairs=hits.flatMap((a,i)=>hits.slice(i+1).filter(b=>overlaps(a.getBBox(),b.getBBox()))
        .map(b=>[a.dataset.hs,b.dataset.hs]));
      const unclickable=hits.flatMap(node=>{
        const box=node.getBoundingClientRect();
        return document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)!==node?[node.dataset.hs]:[];
      });
      return {pairs,unclickable};
    });
    assert.deepEqual(collision,{pairs:[],unclickable:[]});
    for(const key of ["projectionentry","hd-enter","sluice-inlet","handoff-lift-return","mdoor","goup","mon2","mon5","keypad"])assert.equal(await hit(key).count(),1,key);
    const fitting = await page.evaluate(() => {
      const ids = ["hd-entry","sluice-inlet","handoff-lift-return"];
      return ids.map(id => {
        const hatch = document.getElementById("v_"+id);
        const base = hatch.querySelector("[data-hatch-sill]").getBBox();
        const plate = hatch.querySelector("[data-hatch-mounted=label]").getBBox();
        return {id, kind:hatch.dataset.floorHatch,
          mounted:plate.x>=base.x && plate.x+plate.width<=base.x+base.width
            && plate.y>=base.y && plate.y+plate.height<=base.y+base.height};
      });
    });
    assert.deepEqual(fitting, ["hd-entry","sluice-inlet","handoff-lift-return"].map(id=>({id,kind:"stair",mounted:true})));
    assert.equal(await page.locator("#v_hd-entry[data-fitted-threshold]").count(),0);
    await go("projectionentry","projection");
    await go("basement","basement");
    await go("hd-enter","hdentry");
    await go("hd-go-home","basement");
    await go("sluice-inlet","sluice");
    await go("sluice-out","basement");
    await go("handoff-lift-return","handoff");
    await page.evaluate(()=>{State.setRoom("basement");State.save();});
    await page.reload();
    await use(page.locator("#btn-continue"));
    await room("basement");
    await go("goup","hallway");
    assert.equal(await page.locator("#v_udoor[data-floor-hatch=lid] [data-hatch-mounted=lock]").count(),1);
    await go("udoor","basement");
    await page.evaluate(()=>{State.setFlag("keypadSolved");State.setFlag("finalOpen");Rooms.render();});
    await go("mdoor","memory");
    assert.deepEqual(errors,[]);
    console.log("PASS basement",quality,width,"CRT imagery, reduced motion, CAM 03, power restore, zero overlapping targets; Reels, Wire Stairs, Sluice, Transfer, Hallway and steel door");
  }finally{await page.close();}
}
(async()=>{
  if(output)mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    if(process.env.HOUSE17_BASEMENT_BASELINE)await check(browser,cases[0],true);
    else for(const each of cases) await check(browser,each);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
