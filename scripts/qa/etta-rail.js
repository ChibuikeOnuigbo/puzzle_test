"use strict";
const a=require("node:assert/strict"),{mkdir}=require("node:fs/promises"),{chromium}=require("playwright-core");
const {playRail}=require("../walk/etta-rail");
const root=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_ETTA_PROOF;
async function run(browser,paper){
  const page=await browser.newPage(paper?{viewport:{width:390,height:804},isMobile:true,hasTouch:true,reducedMotion:"reduce"}:
    {viewport:{width:1152,height:744},reducedMotion:"reduce"});
  page.setDefaultTimeout(20000);
  if(paper)await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...options){
      return /webgl/i.test(type)?null:get.call(this,type,...options);
    };
  });
  const errors=[];page.on("pageerror",e=>{errors.push(e.message);console.error(e);});
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const press=el=>paper?el.tap():el.press("Enter");
  const shot=async name=>{if(out)await page.screenshot({path:out+"/"+name+".png",animations:"disabled",timeout:30000});};
  try{
    await page.goto(root+"/?wingQA");
    await page.locator("#loader").waitFor({state:"hidden"});
    await press(page.locator("#btn-full-survey"));
    await page.waitForFunction(()=>!Rooms.transitioning());
    await page.evaluate(quality=>{
      Settings.set("quality",quality);Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
      State.setFlag("annexProof");State.setFlag("signalRunComplete");
      State.setFlag(WarmCopy.key,{intake:"slat"});
      State.setRoom(WarmCopy.niche);Rooms.render();Game.refreshHUD();
    },process.env.HOUSE17_ETTA_QUALITY||"low");
    const opening=page.locator('.hotspot[data-hs="warm-etta-rail"]');
    await page.waitForFunction(()=>!Rooms.transitioning()&&!Popups.count());
    a.equal(await opening.count(),0,"the doorway only takes shape after the two names are read");
    await press(page.locator('.hotspot[data-hs="warm-witness"]'));
    const note=page.getByRole("dialog",{name:"BETWEEN THE CLOTHS"});
    a.match(await note.innerText(),/Etta and Mara/);
    await press(note.getByRole("button",{name:"Close",exact:true}));
    await page.waitForFunction(()=>!Popups.count());
    await press(opening);
    await playRail(page,{paper,shot});
    a.deepEqual(errors,[]);
    a.equal(await page.evaluate(()=>State.get().room),"warmrecess");
    a.ok(await page.evaluate(()=>State.get().chapterMs["Etta’s Service Rail"]>0));
    await page.reload();
    await press(page.locator("#btn-continue"));
    await page.waitForFunction(()=>State.get().room==="warmrecess"&&State.flag("etta-rail-impression")===true);
    a.match(await page.evaluate(()=>CampaignWing.dreamJournal()),/what could carry weight/);
    console.log("PASS",paper?"native touch, no WebGL":"native mouse and keyboard, WebGL","loaded cloth, anchored rail, impression, safe return, reload");
  }finally{await page.close();}
}

(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    if(!process.argv.includes("--paper"))await run(browser,false);
    if(!process.argv.includes("--webgl"))await run(browser,true);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
