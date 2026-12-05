"use strict";
const a=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {mkdirSync}=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000", shots=process.env.HOUSE17_HOIST_SHOTS;
async function run(browser,code,width,mode){
  const touch=width<=600;
  const c=await browser.newContext({viewport:{width,height:touch?760:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  const p=await c.newPage(), errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const target=id=>p.locator('#scene-holder .hotspot[data-hs="'+id+'"]');
  const act=el=>touch?el.tap():el.press("Enter");
  const hit=id=>act(target(id));
  const wait=dest=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),dest);
  const go=async(id,to)=>{await hit(id);await wait(to);};
  const read=async id=>{
    await hit(id);
    const n=Number(await p.locator("[data-hoist-reading]").getAttribute("data-hoist-reading"));
    await act(p.getByRole("button",{name:"Close",exact:true}));
    await p.locator(".popup-overlay").waitFor({state:"hidden"});
    return n;
  };
  async function reopen(room){
    await p.reload();await p.locator("#loader").waitFor({state:"detached"});
    await act(p.locator("#btn-continue"));await wait(room);
  }
  const shot=async name=>{if(shots){mkdirSync(shots,{recursive:true});await p.screenshot({path:shots+"/"+width+"-"+name+".png"});}};
  const s=()=>p.evaluate(()=>State.flag("stone-hoist"));
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"detached"});
    await act(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await p.evaluate(({code,mode,width})=>{
      Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("master",0);
      State.get().counts.code=String(code);
      for(const k of ["entered","basementPower","annexProof","signalReturnComplete","roster-filed","handoff-filed","report-letter","report-impression","report-carbon","report-line"])State.setFlag(k);
      if(mode!=="early") State.setFlag("office-gallery",{filed:true});
      if(mode==="legacy") delete State.get().flags.stoneHoistRequired;
      State.get().investigation.encounter="restored";
      State.setRoom("handoff");Dialogue.clear();Rooms.render();Game.refreshHUD();
      if(width===320)document.documentElement.style.setProperty("--tx","1.35");
    },{code,mode,width});
    if(mode==="standard"||mode==="early"){
      a.equal(await target("hoist-entry").count(),0);
      await p.evaluate(()=>Rooms.goto("stonehoist"));await wait("handoff");
      a.deepEqual(errors,[]);return;
    }
    a.equal(await p.evaluate(()=>HoistRoom.pending()),mode!=="legacy");
    if(mode==="legacy"){
      await go("hoist-entry","stonehoist");await go("hoist-home","handoff");
      await reopen("handoff");a.equal(await p.evaluate(()=>HoistRoom.pending()),false);
      a.deepEqual(errors,[]);return;
    }
    await go("hoist-entry","stonehoist");
    await hit("hoist-transfer");a.equal((await s()).moved,false);
    a.equal(await target("hoist-left").count(),0);
    await p.evaluate(()=>Rooms.goto("hoistledger"));await wait("stonehoist");
    await shot("porter");
    await hit("hoist-gauge");const datum=await read("hoist-seam");
    await go("hoist-right","hoistapron");
    const lip=await read("hoist-underside");await hit("hoist-bob");
    await shot("apron");
    await go("hoist-back","stonehoist");await hit("hoist-assemble");
    await hit("hoist-transfer");a.equal((await s()).moved,false);
    const options=await p.locator("[data-foot]").evaluateAll(es=>es.map(e=>[+e.dataset.foot,+e.dataset.lip]));
    const height=options.findIndex(([h])=>h!==datum);
    const clearance=options.findIndex(([,l])=>l<lip);
    for(const [i,reason] of [[height,"floor"],[clearance,"shoulder"]]){
      await hit("hoist-face-"+i);await hit("hoist-transfer");
      a.equal(await p.locator("[data-hoist-contact]").getAttribute("data-hoist-contact"),reason);
      if(width===320&&reason==="shoulder")await reopen("stonehoist");
      a.equal((await s()).jam,reason);a.equal(await target("hoist-left").count(),0);
      await hit("hoist-release");a.equal((await s()).jam,"");
    }
    const good=options.findIndex(([h,l])=>h===datum&&l>=lip);
    await hit("hoist-face-"+good);await hit("hoist-transfer");
    a.equal(await target("hoist-right").count(),0);
    await p.evaluate(()=>Rooms.goto("hoistapron"));await wait("stonehoist");
    await shot("crossing");await go("hoist-left","hoistledger");await hit("hoist-proof");
    await shot("ledger");
    await go("hoist-back","stonehoist");await go("hoist-home","handoff");await reopen("handoff");
    a.equal(await p.evaluate(()=>HoistRoom.done()),true);
    a.match(await p.evaluate(()=>HoistRoom.receipt()),/Mara recorded the door clearance/);
    a.equal(await p.evaluate(()=>HoistRoom.pending()),false);
    a.deepEqual(errors,[]);console.log("PASS",code,width,"both jams, unarmed lever, actual gate, return, proof, reload");
  }finally{await c.close();}
}
async function verifyMotion(browser,reducedMotion){
  const c=await browser.newContext({viewport:{width:1280,height:800},reducedMotion});
  const p=await c.newPage(), errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  try{
    await p.goto(url);await p.locator("#btn-full-survey").click();
    await p.evaluate(()=>{
      for(const [k,v] of Object.entries({reducedMotion:false,master:0,fog:false,tiredness:false}))Settings.set(k,v);
      State.setFlag("entered");State.setFlag("office-gallery",{filed:true});
      const d=StoneHoist.layout(State.get().counts.code);
      // The fresh route and solution are exercised above; this isolates motion preference.
      State.setFlag("stone-hoist",{...StoneHoist.fresh(),parts:3,assembled:true,datumSeen:true,lipSeen:true,
        slot:d.options.findIndex(x=>x.foot===d.datum&&x.lip>=d.shoulder)});
      State.setRoom("stonehoist");Dialogue.clear();Rooms.render();Game.refreshHUD();
      const animate=Element.prototype.animate;
      window.porterMotion=[];
      Element.prototype.animate=function(k,options){
        if(this.hasAttribute("data-hoist-porter"))window.porterMotion.push(options.duration);
        return animate.call(this,k,options);
      };
    });
    await p.locator('#scene-holder [data-hs="hoist-transfer"]').click();
    await p.locator('[data-hoist-shifted="true"]').waitFor();
    a.deepEqual(await p.evaluate(()=>window.porterMotion),reducedMotion==="reduce"?[]:[620]);
    await p.waitForFunction(()=>!document.querySelector("[data-hoist-porter]").getAnimations().length);
    a.equal(await p.locator("[data-hoist-porter]").getAttribute("transform"),"translate(950 58)");
    a.deepEqual(errors,[]);console.log("PASS porter motion",reducedMotion);
  }finally{await c.close();}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    for(const [code,width] of [[7715,1280],[7732,320],[7741,360]])await run(b,code,width,"full");
    for(const mode of ["standard","early","legacy"])await run(b,7715,1280,mode);
    console.log("PASS Standard, pre-gallery, and legacy save");
    for(const preference of ["no-preference","reduce"])await verifyMotion(b,preference);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
