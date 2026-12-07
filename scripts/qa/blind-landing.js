"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
const {visitNellPassage}=require("../walk/nell-passage");
const {visitLintelSurvey}=require("../walk/lintel-survey");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
async function run(b,width,edition,mode="full"){
  const mobile=width<=600,c=await b.newContext({viewport:{width,height:780},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const act=l=>mobile?l.tap():l.press("Enter");
  const target=id=>p.locator('#scene-holder .hotspot[data-hs="blind-'+id+'"]');
  const hit=id=>act(target(id));
  const wait=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const go=async(id,room)=>{await hit(id);await wait(room);};
  try{
    await p.goto(url);await act(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await p.evaluate(({edition,width,mode})=>{
      for(const [k,v] of Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}))Settings.set(k,v);
      State.setFlag("entered");State.setFlag("office-gallery",{filed:true});
      State.setFlag("stone-hoist",{...StoneHoist.fresh(),parts:3,assembled:true,datumSeen:true,lipSeen:true,slot:1,moved:true,filed:true});
      State.setFlag("breath-register",{...BreathRegister.fresh(),parts:3,coupled:true,rubbing:true,feeder:true,sleeve:0,sealed:true,filed:true});
      State.get().counts.code=String(edition);
      if(mode==="legacy")delete State.get().flags.blindLandingRequired;
      // Keep the joined test scoped to the Far Face, not the next Act.
      State.setFlag("lastProcessionRequired",false);
      State.setRoom("quietward");Dialogue.clear();Rooms.render();Game.refreshHUD();
      if(width===320)document.documentElement.style.setProperty("--tx","1.35");
    },{edition,width,mode});
    if(mode==="standard"){
      a.equal(await target("entry").count(),0);
      await p.evaluate(()=>Rooms.goto("blindlanding"));await wait("quietward");
      a.deepEqual(errors,[]);return;
    }
    await go("entry","blindlanding");
    if(mode==="legacy"){
      a.equal(await p.evaluate(()=>BlindRoom.pending()),false);
      await go("stair","quietward");a.deepEqual(errors,[]);return;
    }
    await go("left","blindrecessleft");await hit("plate");
    await go("landing","blindlanding");await go("right","blindrecessright");await hit("anchor");await go("landing","blindlanding");
    a.equal(await target("shift").count(),0);
    await hit("down");await hit("fit");
    let correct=-1,bad=-1;
    for(let i=0;i<3;i++){
      await hit("pose-"+i);
      const fixed=await p.locator("[data-fixed-pin]").getAttribute("data-fixed-pin");
      const moving=await p.locator("[data-plate-pin]").getAttribute("data-plate-pin");
      if(fixed===moving)correct=i;else bad=i;
    }
    a.ok(correct>=0&&bad>=0);
    await hit("pose-"+bad);await hit("shift");
    a.equal(await p.locator("[data-blind-view]").getAttribute("data-blind-view"),"down");
    await p.reload();await act(p.locator("#btn-continue"));await wait("blindlanding");
    a.equal(await p.locator("[data-blind-view]").getAttribute("data-blind-view"),"down");
    await hit("pose-"+correct);await hit("shift");
    a.equal(await p.locator("[data-blind-view]").getAttribute("data-blind-view"),"front");
    const left=p.locator('[data-blind-arch="left"]'),right=p.locator('[data-blind-arch="right"]');
    const falseSide=await left.getAttribute("data-blind-fate")==="void"?"left":"right";
    const fake=falseSide==="left"?left:right, real=falseSide==="left"?right:left, realSide=falseSide==="left"?"right":"left";
    a.equal(await fake.locator("[data-contact-shadow]").count(),0);
    a.equal(await fake.locator("[data-ribbon]").getAttribute("data-ribbon"),"still");
    a.equal(await real.locator("[data-contact-shadow]").count(),1);
    a.equal(await real.locator("[data-ribbon]").getAttribute("data-ribbon"),"drawn");
    a.equal(await target(falseSide).count(),0);
    await p.evaluate(id=>Rooms.goto(id),"blindrecess"+falseSide);await wait("blindlanding");
    await go(realSide,"blindrecess"+realSide);await hit("receipt");
    a.match(await p.evaluate(()=>BlindRoom.receipt()),/second witness as Nell/);
    await go("landing","blindlanding");
    if(width===1280||width===360){
      const clickId=(_page,id)=>act(p.locator('#hotspots .hotspot[data-hs="'+id+'"]'));
      a.equal(await p.evaluate(()=>!NellRoom.done()&&!LintelRoom.done()),true);
      a.equal(await p.locator('[data-hs="lintel-enter"]').count(),1,"Nell's hem must not gate the Far Face");
      const first=width===1280?visitLintelSurvey:visitNellPassage;
      const second=width===1280?visitNellPassage:visitLintelSurvey;
      await first(p,clickId);
      a.deepEqual(await p.evaluate(()=>[NellRoom.done(),LintelRoom.done()]),width===1280?[false,true]:[true,false]);
      await second(p,clickId);
      await p.reload();await act(p.locator("#btn-continue"));await wait("blindlanding");
      a.deepEqual(await p.evaluate(()=>[NellRoom.done(),LintelRoom.done()]),[true,true]);
      console.log("PASS joined branches",width,width===1280?"Far Face first":"Nell first","both receipts survive Continue");
    }
    await go("stair","quietward");
    a.deepEqual(errors,[]);console.log("PASS Blind Landing",width,edition,falseSide,"two independent tells, bad alignment reload, graph enforcement and return");
  }finally{await c.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    for(const [w,n] of [[1280,1147],[360,1152],[320,1166]])await run(b,w,n);
    for(const mode of ["standard","legacy"])await run(b,1280,1147,mode);
    console.log("PASS Standard and legacy separately");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
