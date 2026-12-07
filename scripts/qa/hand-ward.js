"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {playWard}=require("../walk/hand-ward");
const base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_WARD_PROOF;

async function trial(browser,{paper=false,edition=3600}={}){
  const page=await browser.newPage(paper?{isMobile:true,hasTouch:true,viewport:{width:390,height:830},reducedMotion:"reduce"}:
    {viewport:{width:1280,height:800},reducedMotion:"reduce"});
  if(paper)await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...options){
      return /webgl/i.test(type)?null:get.call(this,type,...options);
    };
  });
  page.setDefaultTimeout(18000);
  const errors=[];page.on("pageerror",e=>{errors.push(e.message);console.error(e);});
  const action=el=>paper?el.tap():el.press("Enter");
  const shot=async id=>{if(out)await page.screenshot({path:out+"/"+id+".png",animations:"disabled"});};
  try{
    await page.goto(base+"/?wingQA=1");
    await page.locator("#loader").waitFor({state:"hidden"});
    await action(page.locator("#btn-full-survey"));
    await page.waitForFunction(()=>!Rooms.transitioning());
    await page.evaluate(e=>{
      State.get().counts.code=String(e);
      State.setFlag(WarmCopy.key,{witness:"yard",intake:"slat"});
      State.setFlag("annexProof");State.setFlag("signalRunComplete");
      for(const [k,v] of Object.entries({quality:"low",reducedMotion:true,master:0,fog:false}))Settings.set(k,v);
      State.setRoom(WarmCopy.hall);Rooms.render();Game.refreshHUD();
    },edition);
    const entry=page.locator('.hotspot[data-hs="warm-ward"]');
    a.equal(await entry.count(),0);
    await page.evaluate(()=>{State.setFlag("etta-rail-impression");Rooms.render();});
    await action(entry);
    const paperChase=paper&&process.env.HOUSE17_WARD_PAPER_CHASE==="1";
    await playWard(page,{paper,edition,shot,catchOnce:!paper||paperChase,verifyBackstep:paper});
    await page.reload();
    await action(page.locator("#btn-continue"));
    await page.waitForFunction(()=>State.get().room==="warmvestibule"&&State.flag("hand-ward-card")===true);
    a.deepEqual(errors,[]);
    console.log("PASS",paper?"native touch without WebGL":"native desktop WebGL","castings, reversed cue, proof, two paths and reload");
  }finally{await page.close();}
}

(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    if(!process.argv.includes("--paper"))await trial(b);
    if(!process.argv.includes("--webgl"))await trial(b,{paper:true,edition:process.env.HOUSE17_WARD_PAPER_CHASE==="1"?3600:3601});
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
