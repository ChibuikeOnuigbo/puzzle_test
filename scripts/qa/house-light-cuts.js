"use strict";
const assert=require("node:assert/strict");
const {mkdirSync,writeFileSync}=require("node:fs");
const {join}=require("node:path");
const {chromium}=require("playwright-core");
const sharp=require("sharp");
const out=process.env.HOUSE17_LIGHT_CAPTURE;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function lab(browser,width,height,quality,touch,record=false){
  const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,
    reducedMotion:"no-preference",...(record?{recordVideo:{dir:out,size:{width,height}}}:{})});
  await context.addInitScript(()=>{window.__QA__=true;});
  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const use=el=>touch?el.tap():el.click();
  const field=page.locator("[data-house-field]");
  const setRoom=async id=>{
    await page.evaluate(({id,quality})=>{
      for(const [k,v] of Object.entries({quality,reducedMotion:false,houseLightCuts:true,fog:false,master:0,tiredness:false}))Settings.set(k,v);
      State.setFlag("entered"); State.setFlag("basementPower"); State.setFlag("hallLampOn");
      State.setRoom(id);Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{id,quality});
    await page.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  };
  const pose=async kind=>{
    assert.equal(await page.evaluate(k=>HouseLightCuts.proof(k),kind),true,kind);
    await field.waitFor();
    assert.equal(await page.locator("#scene-holder").getAttribute("data-house-light-cut"),kind);
  };
  const screenshots=async name=>{if(out&&!touch)await page.screenshot({path:join(out,name+".png")});};
  const restore=()=>field.waitFor({state:"detached",timeout:10000});
  const sample=()=>page.evaluate(()=>[...document.querySelectorAll("[data-house-field]")].map(f=>({opacity:+f.getAttribute("opacity"),inputs:+f.dataset.houseField})));
  try{
    await page.goto(url);
    await use(page.locator("#btn-full-survey"));
    await setRoom("kitchen");
    await page.mouse.move(width-2,3);
    await screenshots("kitchen-before");
    if(record)await page.waitForTimeout(1100);
    await pose("blink");
    await page.waitForFunction(()=>Number(document.querySelector("[data-house-field]")?.getAttribute("opacity"))>.43);
    await restore();
    if(record)await page.waitForTimeout(850);
    await pose("cut");
    await page.waitForFunction(()=>document.querySelector("[data-house-field]")?.getAttribute("opacity")==="1.000");
    const lowest=await sample();
    assert.equal(lowest[0].inputs,1);
    const dataUrl=await field.getAttribute("href");
    const {data,info}=await sharp(Buffer.from(dataUrl.split(",")[1],"base64")).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const p=(x,y)=>Array.from(data.subarray((Math.floor(y*info.height/720)*info.width+Math.floor(x*info.width/1280))*info.channels)).slice(0,3);
    const sky=p(689,173), rim=p(644,344), corner=p(1232,677);
    const counter=p(583,397), farCounter=p(455,397), stile=p(626,397);
    assert.equal(info.width,quality==="low"?96:quality==="medium"?128:160);
    assert.ok(counter[2]>farCounter[2]+18 && counter[2]>counter[0]+22);
    if(quality!=="low")assert.ok(counter[2]>stile[2]+1,"the steel stile darkens the blue stripe");
    console.log("kitchen pixels",quality,{sky,rim,counter,farCounter,stile,corner});
    assert.ok(sky[2]>=195&&sky[0]<160,"real glass retains the visible sky without warming");
    assert.ok(rim[2]>rim[0]+15&&rim[2]>corner[2]+18,"cool local spill, dark far corner");
    assert.ok(await page.locator('[data-fixture=kitchen-pendant] .fixture-glass').evaluate(n=>+n.style.opacity<.002));
    assert.ok(await page.locator("[data-fixture-beam=kitchen-pendant]").evaluate(n=>+n.style.opacity<.002));
    assert.equal(await page.locator("#btn-menu").isVisible(),true);
    const bounce=page.locator("[data-house-window-bounce]");
    assert.equal(await bounce.count(),1);
    assert.equal(await bounce.getAttribute("opacity"),"1.000");
    assert.equal(await bounce.getAttribute("pointer-events"),"none");
    const composite=async()=>{const {data,info}=await sharp(await page.screenshot()).removeAlpha().raw().toBuffer({resolveWithObject:true});
      const surface=await page.locator("#scene-holder > svg").boundingBox();
      const pixel=(x,y)=>{const i=(Math.round(surface.y+y*surface.height/720)*info.width+Math.round(surface.x+x*surface.width/1280))*info.channels;return [...data.subarray(i,i+3)];};
      return {sill:pixel(586,305),enamel:pixel(583,444),corner:pixel(1198,602)};
    };
    const seen=await composite();
    await bounce.evaluate(n=>n.style.visibility="hidden");
    const old=await composite();await bounce.evaluate(n=>n.style.visibility="");
    assert.ok(seen.sill[2]>=old.sill[2]+14 && seen.enamel[2]>=old.enamel[2]+5,JSON.stringify({seen,old}));
    assert.ok(Math.abs(seen.corner[2]-old.corner[2])<=3);
    await screenshots("kitchen-cut");
    await restore();
    assert.equal(await page.locator('[data-fixture=kitchen-pendant] .fixture-glass').evaluate(n=>n.style.opacity),"");
    assert.equal(await bounce.count(),0);
    if(record)await page.waitForTimeout(850);
    if(!touch){
      await page.evaluate(()=>{State.setFlag("falseKitchen");Rooms.render();});
      await pose("cut");assert.equal(await bounce.count(),0);assert.equal((await sample())[0].inputs,0,"copied kitchen is not a source of outside sky");
      await page.evaluate(()=>{State.setFlag("falseKitchen",false);Rooms.render();});
      await restore();
    }
    await setRoom("hallway");
    await pose("cut");
    const hallSources=await page.locator("#scene-holder [data-receiving-room][data-view-kind=open]").evaluateAll(nodes=>
      nodes.filter(n=>!n.parentElement?.closest("[data-receiving-room]")).map(n=>n.dataset.receivingRoom));
    assert.ok(hallSources.includes("kitchen"),"the kitchen is a real receiving room");
    assert.ok((await sample())[0].inputs>=1 && (await sample())[0].inputs<=hallSources.length,
      "ordinary open doorways supply light without counting nested renders");
    await page.waitForFunction(()=>document.querySelector("[data-house-field]")?.getAttribute("opacity")==="1.000");
    await screenshots("hallway-cut");
    assert.equal(await page.evaluate(()=>State.flag("hallLampOn")),true,"no puzzle switch writes");
    // Opening any overlay interrupts the cosmetic effect without trapping input.
    await use(page.locator("#btn-hint"));
    await restore();
    await page.evaluate(()=>Popups.closeAll());
    await setRoom("frontbedroom");
    assert.equal(await page.evaluate(()=>HouseLightCuts.proof("cut")),false);
    await setRoom("basement");
    await pose("blink");
    assert.ok((await sample())[0].inputs>0,"independent CRT and keypad ambient");
    await restore();
    await page.evaluate(()=>Settings.set("reducedMotion",true));
    assert.equal(await page.evaluate(()=>HouseLightCuts.proof("blink")),false);
    await page.evaluate(()=>{Settings.set("reducedMotion",false);Settings.set("houseLightCuts",false);});
    assert.equal(await page.evaluate(()=>HouseLightCuts.proof("blink")),false);
    await page.evaluate(()=>Settings.set("houseLightCuts",true));
    await page.emulateMedia({reducedMotion:"reduce"});
    assert.equal(await page.evaluate(()=>HouseLightCuts.proof("cut")),false);
    assert.deepEqual(errors,[]);
    console.log("light cuts PASS",width,quality,"blink, outage, window/open-door/CRT spill, overlay cancel and opt-outs");
  }finally{
    await context.close();
    if(record)writeFileSync(join(out,"recorded-path.txt"),await page.video().path());
  }
}
(async()=>{
  if(out)mkdirSync(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{await lab(b,1280,800,"high",false,!!process.env.HOUSE17_LIGHT_VIDEO);
    await lab(b,360,800,"low",true);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
