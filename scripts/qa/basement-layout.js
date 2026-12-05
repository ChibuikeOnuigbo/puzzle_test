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
    await capture(before?"before":"service-bays");
    if(before)return;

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
    await go("udoor","basement");
    await page.evaluate(()=>{State.setFlag("keypadSolved");State.setFlag("finalOpen");Rooms.render();});
    await go("mdoor","memory");
    assert.deepEqual(errors,[]);
    console.log("PASS basement",quality,width,"zero overlapping targets; Reels, Wire Stairs, Sluice, Transfer, Hallway and steel door");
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
