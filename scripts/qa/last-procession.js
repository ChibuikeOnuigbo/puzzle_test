"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),path=require("node:path");
async function drive(b,width,edition,mode){
  const mobile=width<=600,c=await b.newContext({viewport:{width,height:820},hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?"reduce":"no-preference"});
  if(mobile)await c.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...params){return /webgl/i.test(type)?null:original.apply(this,[type,...params]);};
  });
  const p=await c.newPage(),errors=[];p.setDefaultTimeout(18500);
  p.on("pageerror",err=>errors.push(err.message));
  p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const act=x=>mobile?x.tap():x.press("Enter");
  const spot=k=>p.locator('#scene-holder .hotspot[data-hs="procession-'+k+'"]');
  const hit=k=>act(spot(k));
  const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const go=async(k,r)=>{await hit(k);await wait(r);};
  const state=()=>p.evaluate(()=>State.flag("last-procession"));
  const shot=async id=>{
    if(!process.env.HOUSE17_PROCESSION_SHOTS)return;
    await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
    await p.screenshot({path:path.join(process.env.HOUSE17_PROCESSION_SHOTS,id+"-"+width+".png")});
  };
  const note=async()=>Number(await p.locator("[data-procession-notation]").getAttribute("data-procession-notation"));
  try{
    await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
    await act(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await p.evaluate(({edition,mode})=>{
      Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
      State.setFlag("entered");
      State.setFlag("breath-register",{...BreathRegister.fresh(),filed:true});
      State.setFlag("blind-landing",{...BlindLanding(HouseDirector).fresh(),selected:true,filed:true});
      State.setFlag("lintel-survey",{...LintelSurvey(EntityAI).fresh(),open:true,proof:true});
      State.get().counts.code=String(edition);
      if(mode==="legacy")delete State.get().flags.lastProcessionRequired;
      State.setRoom("lintelplate");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{edition,mode});
    if(mode==="standard"){
      a.equal(await spot("enter").count(),0);
      await p.evaluate(()=>Rooms.goto("processiongallery"));await wait("lintelplate");return;
    }
    a.equal(await p.evaluate(()=>ProcessionRoom.pending()),mode==="full");
    await go("enter","processiongallery");
    const holder=p.locator("#scene-holder");
    if(!mobile)await p.waitForFunction(()=>document.querySelector("#scene-holder").dataset.processionRender==="webgl");
    a.equal(await holder.getAttribute("data-procession-render"),mobile?"svg":"webgl");
    if(mode==="legacy"){await go("home","lintelplate");a.deepEqual(errors,[]);return;}
    await go("anchor","processionanchor");const arrow=await note();
    await hit("sight");await hit("cord");await go("gallery","processiongallery");
    await go("brake","processionbrake");const mirror=await note();await hit("pulley");await hit("hook");
    await go("gallery","processiongallery");await go("anchor","processionanchor");await hit("splice");await go("gallery","processiongallery");
    a.equal(await spot("pull-port").count(),0);
    await hit("look");
    let good=-1,bad=-1;
    for(let i=0;i<3;i++){
      await hit("tension-"+i);
      const fixed=await p.locator("[data-rail-anchor]").getAttribute("data-rail-anchor");
      const line=await p.locator("[data-rail-line]").getAttribute("data-rail-line");
      if(fixed===line)good=i;else bad=i;
    }
    a.ok(good>=0&&bad>=0);
    const right=["port","starboard"][arrow^mirror],fake=right==="port"?"starboard":"port";
    await hit("tension-"+bad);await go("pull-"+right,"processionbrake");
    a.equal((await state()).jammed,true);a.equal((await state()).spliced,true);
    await p.reload();await act(p.locator("#btn-continue"));await wait("processionbrake");
    await hit("reset");a.equal((await state()).jammed,false);
    await go("gallery","processiongallery");await hit("look");await hit("tension-"+good);
    await go("pull-"+fake,"processionbrake");await hit("reset");await go("gallery","processiongallery");
    await hit("look");await hit("tension-"+good);await shot("procession-witness-line");
    if(!mobile){
      // Screenshot startup can hide the deliberate asynchronous GPU mount.
      await p.waitForFunction(()=>document.querySelector("#scene-holder").dataset.processionRender==="webgl");
      await p.evaluate(()=>document.querySelector("#scene-holder canvas").getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
      await p.waitForFunction(()=>document.querySelector("#scene-holder").dataset.processionRender==="svg");
      a.equal(await p.locator("[data-rail-line]").count(),1);
    }
    await hit("pull-"+right);
    a.equal(await spot(fake).count(),0);a.equal((await state()).shifted,true);
    await shot("procession-shifted");
    await p.evaluate(id=>Rooms.goto(id),"procession"+fake);await wait("processiongallery");
    await go(right,"procession"+right);await go("loading","processionloading");await hit("proof");
    a.equal(await p.evaluate(()=>ProcessionRoom.done()&&!ProcessionRoom.pending()),true);
    a.match(await p.evaluate(()=>ProcessionRoom.receipt()),/before the official bell/);
    await go(right,"procession"+right);await go("gallery","processiongallery");await go("brake","processionbrake");
    await hit("reset");
    a.equal((await state()).released,true);
    a.equal((await state()).loadedSide,right);
    a.equal(await spot("reset").count(),0);
    // Emulate a real old save created by the pre-fix reset, without changing
    // the edition, proof, or active room. Then use native controls to return.
    if(width===360){
      await p.evaluate(()=>{
        const old={...State.flag("last-procession"),shifted:false,loadedSide:null};
        delete old.released;
        State.setFlag("last-procession",old);
      });
      await p.reload();await act(p.locator("#btn-continue"));await wait("processionbrake");
      a.equal(await spot("reset").count(),0);
    }
    await go("gallery","processiongallery");
    a.equal(await spot(fake).count(),1);a.equal(await p.evaluate(()=>ProcessionRoom.done()),true);
    await go(fake,"procession"+fake);
    a.equal(await spot("loading").count(),0);
    await p.evaluate(()=>Rooms.goto("processionloading"));await wait("procession"+fake);
    await go("gallery","processiongallery");
    await go(right,"procession"+right);await go("loading","processionloading");
    const bell=p.locator('#hotspots [data-hs="bell-enter"]');
    a.equal(await bell.count(),1);
    if(width===360){
      await act(bell);await wait("bellstairs");
      await act(p.locator('#hotspots [data-hs="bell-home"]'));
      await wait("processionloading");
    }
    a.equal(await spot("proof").count(),0);
    await go(right,"procession"+right);await go("gallery","processiongallery");
    await go("home","lintelplate");a.deepEqual(errors,[]);
    console.log("PASS Last Procession",width,edition,right,"both wrong pulls, reload, GPU/fallback, protected shift, proof, restored empty deck and a usable loading return");
  }catch(error){
    console.error(await p.evaluate(()=>({room:State.get().room,render:document.querySelector("#scene-holder").dataset.processionRender,hotspots:[...document.querySelectorAll("#scene-holder .hotspot")].map(x=>x.dataset.hs),state:State.flag("last-procession")})),errors);
    throw error;
  }finally{await c.close();}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try{for(const [w,n] of [[1280,4110],[360,4121],[320,4124]])await drive(b,w,n,"full");
    for(const mode of ["standard","legacy"])await drive(b,1280,4110,mode);
    console.log("PASS Standard and legacy independently");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
