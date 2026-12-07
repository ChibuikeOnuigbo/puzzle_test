"use strict";
const a=require("node:assert/strict"),{mkdirSync,copyFileSync}=require("node:fs"),{join}=require("node:path");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_SHELF_PROOF;
if(!out)throw Error("Set HOUSE17_SHELF_PROOF to the output directory.");
(async()=>{
  mkdirSync(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  const size={width:1280,height:800},ctx=await b.newContext({viewport:size,reducedMotion:"no-preference",recordVideo:{dir:out,size}});
  const p=await ctx.newPage(),errors=[],start=Date.now();
  p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  p.on("pageerror",e=>errors.push(String(e)));
  const room=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning(),r);
  const at=id=>p.locator('#hotspots [data-hs="'+id+'"]');
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
    await p.locator("#btn-full-survey").click();
    await p.evaluate(()=>{
      Settings.set("quality","high");Settings.set("reducedMotion",false);Settings.set("master",0);Settings.set("fog",false);
      State.setFlags({entered:true,"wash-receipt-filed":true});State.get().counts.code="0387";
      const d=ServiceCourt.design(State.get().counts.code);
      State.setFlag("service-court",{screen:d.trail,side:d.trail,filed:true,gate:true});
      State.setRoom("keeperback");Rooms.render();Game.refreshHUD();Dialogue.clear();
    });
    await room("keeperback");await at("kb-shelf").click();await room("undershelf");
    await p.mouse.move(1273,793);await p.waitForTimeout(750);
    a.equal(await p.locator("[data-under-shelf-crawler]").count(),0);
    console.log("click seconds "+((Date.now()-start)/1000).toFixed(3));
    await at("us-plate").click();await p.mouse.move(1273,793);
    a.equal(await p.locator("[data-us-last-step]").getAttribute("data-us-last-step"),"yes");
    await p.waitForTimeout(1900);
    await p.screenshot({path:join(out,"Under-Shelf crawler after the plate.png")});
    a.deepEqual(errors,[]);
  }finally{await ctx.close();copyFileSync(await p.video().path(),join(out,"crawler-live.webm"));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
