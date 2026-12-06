"use strict";
const a=require("node:assert/strict"),{mkdir}=require("node:fs/promises"),{chromium}=require("playwright-core");
const E=require("../../src/preview/etta-walk");
const root=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_ETTA_PROOF;
const errDiff=(want,have)=>Math.atan2(Math.sin(want-have),Math.cos(want-have));
const nearWall=[[3.45,2.56],[5.59,2.53],[6.65,2.46],[6.68,-2.57],[7.65,-2.58],[9.72,-2.55],[11.49,-.82],[11.49,.88],[12.31,.90]];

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
    const fr=page.frameLocator(".campaign-wing-shell iframe"),canvas=fr.locator("#scene");
    await canvas.waitFor({state:"visible"});
    const child=await (await page.locator(".campaign-wing-shell iframe").elementHandle()).contentFrame();
    await child.waitForFunction(()=>window.getDeletedWingState?.().frame>=4);
    const state=()=>child.evaluate(()=>getDeletedWingState());
    const read=await state();a.equal(!!read.paper,paper);
    a.equal(read.error,0);
    await shot(paper?"paper-start":"01-fixed-bends");
    const point=async (x,z)=>{
      const b=await canvas.boundingBox(),g=await canvas.evaluate(el=>[el.width,el.height]);
      const [w,h]=g,k=Math.min((w-24)/14.6,(h-100)/7.6),sx=(w-14.2*k)/2,sy=h*.46;
      return {x:b.x+(sx+x*k)*b.width/w,y:b.y+(sy+z*k)*b.height/h};
    };
    const face=async (x,z,y=1.54)=>{
      if(paper)return;
      for(let j=0;j<5;j++){
        const p=await child.evaluate(()=>getVaultPreviewState());
        const a=errDiff(Math.atan2(x-p.x,z-p.z),p.yaw),
          b=Math.atan2(y-p.y,Math.hypot(x-p.x,z-p.z))-p.pitch;
        if(Math.abs(a)<.018&&Math.abs(b)<.018)return;
        const box=await canvas.boundingBox(),fx=box.x+box.width*.48,fy=box.y+box.height*.48;
        await page.mouse.move(fx,fy);await page.mouse.down({button:"right"});
        await page.mouse.move(fx+Math.max(-320,Math.min(320,a/.007)),fy-b/.007,{steps:6});
        await page.mouse.up({button:"right"});
      }
      a.fail("Initial camera could not face the fixture");
    };
    const walk=async (x,z)=>{
      const source=await state();
      const goal=Math.hypot(x-source.x,z-source.z);
      if(goal<.12)return;
      if(paper){const q=await point(x,z);await page.touchscreen.tap(q.x,q.y);}
      else {await face(x,z);await page.keyboard.down("w");}
      try{await child.waitForFunction(([x,z])=>{const q=getDeletedWingState();return Math.hypot(q.x-x,q.z-z)<.13;},[x,z],{timeout:10000});}
      catch(e){throw Error(JSON.stringify({paper,want:[x,z],state:await state()})+" "+e.message);}
      finally{if(!paper)await page.keyboard.up("w");}
    };
    const use=async t=>{
      if(paper){const q=await point(t.x,t.z);await page.touchscreen.tap(q.x,q.y);}
      else {await face(t.x,t.z,t.y);await page.keyboard.press("e");}
    };
    await walk(.74,1.48);await use(E.tools.cloth);
    await child.waitForFunction(()=>getDeletedWingState().etta.cloth);
    await walk(1.14,.23);await walk(2.16,-.54);
    const s=E.locate(0);await use({x:s.x+.06,z:s.z+.1,y:.68});
    await child.waitForFunction(()=>getDeletedWingState().etta.loaded);
    await shot(paper?"paper-cloth":"02-cloth-on-rail");
    await walk(1.02,-.55);await walk(1.03,-1.66);await use({x:s.x-.40,z:s.z-.12,y:.78});
    await child.waitForFunction(()=>getDeletedWingState().etta.rail>.15);
    await walk(.89,-.32);
    await walk(1.19,.87);
    await walk(1.23,2.57);
    await walk(2.78,2.63);
    for(const [i,q] of nearWall.entries()){
      // Yield visibly at the crossing if the trolley has not cleared it.
      if(i===3)await child.waitForFunction(()=>getDeletedWingState().etta.rail>10);
      if(i===7)await child.waitForFunction(f=>getDeletedWingState().etta.rail>=f-.001,E.finish);
      await walk(...q);
      console.log("waypoint",paper?"paper":"webgl",i);
    }
    await child.waitForFunction(f=>getDeletedWingState().etta.rail>=f-.001,E.finish);
    // Face the near wall, or tap along it in fallback. The destination changes out of view.
    if(paper){const q=await point(12.18,1.16);await page.touchscreen.tap(q.x,q.y);}
    else await face(11.2,.9);
    await child.waitForFunction(()=>getDeletedWingState().etta.open);
    await walk(13.01,.69);await use(E.record);
    await child.waitForFunction(()=>getDeletedWingState().etta.impression);
    await page.waitForFunction(()=>State.flag("etta-rail-impression")===true);
    await shot(paper?"paper-impression":"03-real-impression");
    for(const q of [...nearWall].reverse())await walk(...q);
    await walk(2.78,2.63);await walk(1.23,2.57);await walk(1.19,.87);await walk(1.08,.13);
    await use(E.returnPoint);
    await page.locator(".campaign-wing-shell iframe").waitFor({state:"detached"});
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
