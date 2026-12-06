"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const W=require("../../src/preview/hand-ward");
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
    const frame=page.locator(".campaign-wing-shell iframe");
    const f=await (await frame.elementHandle()).contentFrame();
    const canvas=f.locator("#scene");
    const read=()=>f.evaluate(()=>getDeletedWingState());
    await f.waitForFunction(()=>window.getDeletedWingState?.().frame>4);
    a.equal(!!(await read()).paper,paper);
    const drag=async(dx,dy)=>{
      const b=await canvas.boundingBox(),x=b.x+b.width*.50,y=b.y+b.height*.48;
      await page.mouse.move(x,y);await page.mouse.down({button:"right"});
      await page.mouse.move(x+dx,y+dy,{steps:7});await page.mouse.up({button:"right"});
    };
    const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
    const face=async (x,z,y)=>{
      if(paper)return;
      for(let j=0;j<5;j++){
        const p=await f.evaluate(()=>getVaultPreviewState());
        const d=wrap(Math.atan2(x-p.x,z-p.z)-p.yaw);
        const t=Math.atan2(y-p.y,Math.hypot(x-p.x,z-p.z))-p.pitch;
        if(Math.abs(d)<.016&&Math.abs(t)<.016)return;
        await drag(Math.max(-310,Math.min(310,d/.007)),-t/.007);
      }
      a.fail("The pointer could not turn toward a physical fitting");
    };
    const point=async(x,z)=>{
      const box=await canvas.boundingBox(),[w,h]=await canvas.evaluate(c=>[c.width,c.height]);
      const k=Math.min((w-24)/14.6,(h-102)/7.6),sx=(w-13.31*k)/2,sy=h*.45;
      return {x:box.x+(sx+x*k)*box.width/w,y:box.y+(sy+z*k)*box.height/h};
    };
    const walk=async (x,z)=>{
      const i=await read();
      if(Math.hypot(x-i.x,z-i.z)<.12)return;
      if(paper){const q=await point(x,z);await page.touchscreen.tap(q.x,q.y);}
      else {await face(x,z,1.54);await page.keyboard.down("w");}
      try{
        await f.waitForFunction(([x,z])=>{const p=getDeletedWingState();return Math.hypot(x-p.x,z-p.z)<.13},[x,z],{timeout:10000});
      }catch(e){throw Error(JSON.stringify({want:[x,z],p:await read()})+" "+e.message);}
      finally{if(!paper)await page.keyboard.up("w");}
    };
    const use=async key=>{
      const t=W.targets[key];
      if(paper){const q=await point(t.x,t.z);await page.touchscreen.tap(q.x,q.y);}
      else {await face(t.x,t.z,t.y);await page.keyboard.press("e");}
    };

    // Prove with an actual held finger: the down control retreats without
    // turning the lamp. Synthetic DOM button presses cannot catch this.
    const backstep=async()=>{
      const initial=await read(),b=await f.locator('#touch [data-key="s"]').boundingBox();
      const touch=await page.context().newCDPSession(page);
      const exit=()=>touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      try{
        await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:3}]});
        await f.waitForFunction(i=>{
          const p=getDeletedWingState();
          return (p.x-i.x)*Math.sin(i.yaw)+(p.z-i.z)*Math.cos(i.yaw)<-.28;
        },initial,{timeout:2500});
      }catch(e){throw Error("Held backstep did not retreat along the beam: "+JSON.stringify({initial,actual:await read()}),{cause:e});}
      finally{await exit();await touch.detach();}
      const end=await read();
      await f.waitForFunction(n=>getDeletedWingState().frame>=n+4,end.frame);
      const idle=await read();
      a.ok(Math.hypot(idle.x-end.x,idle.z-end.z)<.025,"the control releases cleanly");
      a.ok(Math.abs(wrap(end.yaw-initial.yaw))<1e-6,"backstep keeps aim");
      a.equal(end.caught,initial.caught);
      return end;
    };
    if(paper){
      // A floor tap in open space establishes an eastward look.
      await walk(1.87,.04);
      await backstep();
    }
    await walk(2.23,-2.26);await shot(paper?"paper-hand":"01-room-visible-hand");await use("near");
    await f.waitForFunction(()=>getDeletedWingState().ward.nearHand);
    if(!paper||edition%2===0){
      // The active chase side is north in this edition. Lose the light
      // once, then take the other route with the retrieved casting intact.
      await walk(3.67,-1.81);await walk(paper?5.26:4.89,-1.82);await face(7.7,-1.82,1.23);
      await f.waitForFunction(()=>getDeletedWingState().frozen);
      await shot(paper?"paper-watcher-held":"01b-watcher");
      if(paper){
        const before=await read();
        const back=await backstep();
        a.equal(back.frozen,true);
        a.deepEqual(back.enemy,before.enemy,"held flashlight keeps the same enemy position");
        await shot("paper-watcher-backstep");
      }
      const light=f.locator("#flash");
      if(paper){
        await light.tap();
        a.equal(await light.getAttribute("aria-pressed"),"false");
      }else await page.keyboard.press("f");
      await f.waitForFunction(()=>getDeletedWingState().caught===1);
      a.equal((await read()).ward.nearHand,true);
      if(paper)await light.tap();else await page.keyboard.press("f");
    }
    const z=edition%2===0?1.83:-1.81;
    await walk(2.22,z);
    for(const x of [3.8,6.4,8.5,9.73])await walk(x,z);
    await walk(10.98,2.25);
    await use("far");await f.waitForFunction(()=>getDeletedWingState().ward.farHand);
    await walk(11.76,1.38);await walk(12.02,.09);
    await use("frame");await f.waitForFunction(()=>getDeletedWingState().ward.assembled);
    a.equal((await read()).ward.pressure.clear,false,"assembled castings alone do not expose the note");
    a.equal((await read()).ward.pressure.backWash,true);
    const planned=W.plan(edition);
    const turns=target=>target===-1?2:target===0?0:1;
    for(const [side,value] of [["left",planned[0]],["right",W.opposite(planned[1])]]){
      for(let j=0;j<turns(value);j++)await use(side);
    }
    await f.waitForFunction(()=>getDeletedWingState().ward.pressure.clear);
    await shot(paper?"paper-draft":"02-both-signs");
    await walk(12.02,-.93);await use("note");
    await page.waitForFunction(()=>State.flag("hand-ward-card")===true);
    await f.waitForFunction(()=>[0,1].includes(getDeletedWingState().ward.fold));
    await shot(paper?"paper-note":"03-note");
    await walk(11.15,.36);await walk(10.27,z);
    for(const x of [8.5,6.4,3.8,2.22])await walk(x,z);
    await walk(1.14,.04);await use("back");
    await frame.waitFor({state:"detached"});
    a.equal(await page.evaluate(()=>State.get().room),"warmvestibule");
    a.ok(await page.evaluate(()=>State.get().chapterMs["The Hand Signal Ward"]>0));
    await page.reload();
    await action(page.locator("#btn-continue"));
    await page.waitForFunction(()=>State.get().room==="warmvestibule"&&State.flag("hand-ward-card")===true);
    a.deepEqual(errors,[]);
    console.log("PASS",paper?"native touch without WebGL":"native desktop WebGL","castings, reversed cue, proof, two paths and reload",paper&&edition%2===0?"plus backward movement with an unmoving watcher":"");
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
