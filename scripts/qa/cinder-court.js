"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const C=require("../../src/preview/cinder-court");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_CINDER_PROOF;
async function trial(browser,paper,touch=false){
  const mobile=paper||touch;
  const page=await browser.newPage(mobile?{hasTouch:true,isMobile:true,reducedMotion:"reduce",viewport:{width:360,height:800}}:
    {reducedMotion:"reduce",viewport:{width:1280,height:800}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const press=l=>mobile?l.tap():l.press("Enter");
  const shot=async n=>{if(out)await page.screenshot({path:out+"/"+(paper?"paper-":touch?"touch-webgl-":"webgl-")+n+".png",animations:"disabled"});};
  if(paper)await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...options){
      return /webgl/i.test(type)?null:original.call(this,type,...options);
    };
  });
  try{
    await page.goto(url+"/?wingQA=1");await page.locator("#loader").waitFor({state:"hidden"});
    await press(page.locator("#btn-full-survey"));
    await page.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
    const edition=paper?13:7;
    await page.evaluate(({edition,mobile})=>{
      const {set}=Settings;
      set("quality",mobile?"low":"high");set("reducedMotion",true);set("fog",false);set("master",0);
      State.get().counts.code=String(edition).padStart(4,"0");State.setFlag("entered");
      State.setFlag("breath-register",{filed:true});State.setFlag("blind-landing",{filed:true});
      State.setFlag("lintel-survey",{open:true,proof:false});
      State.setRoom("lintelplate");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{edition,mobile});
    const entry=page.locator('#hotspots [data-hs="cinder-entry"]');
    a.equal(await entry.count(),0);
    await press(page.locator('#hotspots [data-hs="lintel-proof"]'));
    await entry.waitFor();
    await press(entry);
    const frame=page.locator(".campaign-wing-shell iframe"),f=await (await frame.elementHandle()).contentFrame(),canvas=f.locator("#scene");
    const read=()=>f.evaluate(()=>getDeletedWingState());
    await f.waitForFunction(()=>getDeletedWingState().frame>4);
    a.equal(!!(await read()).paper,paper);a.equal((await read()).error,0);
    const cdp=touch?await page.context().newCDPSession(page):null;
    const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
    const useKey=()=>touch?f.locator("#use").tap():page.keyboard.press("e");
    async function beginWalk(){
      if(!touch)return page.keyboard.down("w");
      const b=await f.locator('[data-key="w"]').boundingBox();
      await send("touchStart",[{x:b.x+b.width/2,y:b.y+b.height/2,id:27}]);
    }
    const endWalk=()=>touch?send("touchEnd",[]):page.keyboard.up("w");
    const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
    async function face(x,z,y=1.54){
      const b=await canvas.boundingBox(),cx=b.x+b.width/2,cy=b.y+b.height*.48;
      for(let j=0;j<12;j++){
        const p=await f.evaluate(()=>getVaultPreviewState());
        const d=wrap(Math.atan2(x-p.x,z-p.z)-p.yaw),up=Math.atan2(y-p.y,Math.hypot(x-p.x,z-p.z))-p.pitch;
        if(Math.abs(d)<.018&&Math.abs(up)<.018)return;
        const dx=Math.max(-b.width*.43,Math.min(b.width*.43,d/.007));
        if(touch){
          const dy=Math.max(-b.height*.26,Math.min(b.height*.26,-up/.007));
          await send("touchStart",[{x:cx,y:cy,id:17}]);
          for(let i=1;i<=7;i++)await send("touchMove",[{x:cx+dx*i/7,y:cy+dy*i/7,id:17}]);
          await send("touchEnd",[]);
          continue;
        }
        await page.mouse.move(cx,cy);await page.mouse.down({button:"right"});await page.mouse.move(cx+dx,cy-up/.007,{steps:7});await page.mouse.up({button:"right"});
      }
      a.fail("Could not aim at "+[x,z,y]);
    }
    async function tapWorld(x,z){
      const b=await canvas.boundingBox(),[w,h]=await canvas.evaluate(c=>[c.width,c.height]);
      const {left,right,near,far}=C.bounds,k=Math.max(1,Math.min((w-24)/(right-left+1.3),(h-102)/(far-near+1.3))),sx=(w-(right+left)*k)/2,sy=h*.45;
      await page.touchscreen.tap(b.x+(sx+x*k)*b.width/w,b.y+(sy+z*k)*b.height/h);
    }
    async function walk(x,z){
      const start=await read();
      if(Math.hypot(start.x-x,start.z-z)<.11)return;
      if(paper)await tapWorld(x,z);
      else{await face(x,z);await beginWalk();}
      try{
        await f.waitForFunction(({x,z,sx,sz,paper})=>{
          const p=getDeletedWingState(),dx=x-sx,dz=z-sz,n=Math.hypot(dx,dz);
          if(Math.hypot(x-p.x,z-p.z)<.125)return true;
          // Catch a frame just beyond the target as well as one just before:
          // the model runs at rAF cadence, not the same cadence as the test.
          return !paper&&n>0&&((x-p.x)*dx+(z-p.z)*dz)/n<=0&&Math.abs((p.x-sx)*dz-(p.z-sz)*dx)/n<.18;
        },{x,z,sx:start.x,sz:start.z,paper},{timeout:6500,polling:22});
      }catch(e){throw Error(JSON.stringify({want:[x,z],actual:await read()})+" "+e.message);}
      finally{if(!paper)await endWalk();}
    }
    async function use(t){
      if(paper)await tapWorld(t.x,t.z);
      else{await face(t.x,t.z,t.y);await useKey();}
      const n=(await read()).frame;
      await f.waitForFunction(i=>getDeletedWingState().frame>=i+2,n);
    }
    const T=C.targets;
    if(!paper)await shot("entry");
    await walk(2.5,-2.42);
    if(!paper)await face(T.stamp.x,T.stamp.z,T.stamp.y);
    await shot("stencil");await use(T.stamp);a.equal((await read()).cinder.stamp,true);
    const first=[[2.57,-1.61],[4.86,-1.84],[5.25,-1.53]],bench=[[6.97,-1.67],[7.11,-1.91],[8.12,-2.06]];
    for(const q of first)await walk(...q);
    const match=C.edition(edition).needle;
    for(let i=0;i<3&&(await read()).cinder.aim!==match;i++)await use(T.lamp);
    a.equal((await read()).cinder.aim,match);
    await walk(...bench[0]);
    for(let i=0;i<3&&(await read()).cinder.mask!==match;i++)await use(T.mask);
    a.equal((await read()).cinder.mask,match);a.equal((await read()).cinder.lit,true);
    for(const q of bench.slice(1))await walk(...q);
    if(!paper)await face(T.receiver.x,T.receiver.z,T.receiver.y);
    await shot("beam");await use(T.receiver);a.equal((await read()).cinder.open,true);
    const last=[[9.22,-2.09],[10.40,-2.09],[12.77,-1.95],[12.81,-.72],[13.52,-.93]];
    for(const q of last)await walk(...q);
    await use(T.record);
    await page.waitForFunction(()=>State.flag("cinder-court-proof")===true);
    a.equal((await read()).caught,0);await shot("tracing");
    for(const q of last.slice(0,-1).reverse())await walk(...q);
    if(!mobile&&process.argv.includes("--chase")){
      await walk(10.40,-2.09);
      await walk(10.35,-.18);
      a.equal((await read()).caught,0);
      const e=(await read()).enemy;
      await face(e.x,e.z,e.y);
      await f.waitForFunction(()=>getDeletedWingState().frozen);
      await shot("porter");
      await page.keyboard.press("f");await page.keyboard.down("w");
      try{await f.waitForFunction(()=>getDeletedWingState().caught===1,undefined,{timeout:6500});}
      finally{await page.keyboard.up("w");}
      const recovered=await read();
      a.ok(recovered.cinder.stamp&&recovered.cinder.open&&recovered.cinder.note);
      a.ok(await page.evaluate(()=>State.flag("cinder-court-proof")));
      await walk(1.05,-.36);
    }else{
      for(const q of [...bench.slice().reverse(),...first.slice().reverse(),[1.05,-2.03],[1.05,-.36]])await walk(...q);
    }
    if(paper)await tapWorld(T.home.x,T.home.z);
    else{await face(T.home.x,T.home.z,T.home.y);await useKey();}
    await frame.waitFor({state:"detached"});
    await page.reload();await press(page.locator("#btn-continue"));
    await page.waitForFunction(()=>State.get().room==="lintelplate"&&State.flag("cinder-court-proof"));
    a.match(await page.evaluate(()=>CampaignWing.cinderJournal()),/porter’s tracing/);
    a.ok(await page.evaluate(()=>State.get().chapterMs["The Cinder Court"]>0));
    await press(entry);
    const revisit=await (await frame.elementHandle()).contentFrame();
    await revisit.waitForFunction(()=>window.getDeletedWingState?.()?.cinder?.open);
    a.equal(await revisit.evaluate(()=>getDeletedWingState().cinder.note),true);
    await press(page.locator("[data-wing-back]"));
    await frame.waitFor({state:"detached"});
    a.deepEqual(errors,[]);
    console.log("PASS Cinder Court",paper?"360px touch, no WebGL":touch?"360px held touch, native WebGL":"keyboard, native WebGL","physical light path, safe aisle and saved tracing");
  }finally{await page.close();}
}
(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    if(process.argv.includes("--touch-webgl"))await trial(b,false,true);
    else{
      if(!process.argv.includes("--paper"))await trial(b,false);
      if(!process.argv.includes("--webgl"))await trial(b,true);
    }
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
