"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const root=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const shots=process.env.HOUSE17_WEIGHT_SHOTS;
async function visit(browser,code,touch,legacy=false){
  const c=await browser.newContext({viewport:touch?{width:360,height:780}:{width:1280,height:800},
    isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const p=await c.newPage();
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  const action=el=>touch?el.tap():el.press("Enter");
  const hs=id=>p.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
  const hit=id=>action(hs(id));
  const wait=name=>p.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning(),name);
  const go=async(action,name)=>{await hit(action);await wait(name);};
  const state=()=>p.evaluate(()=>State.flag("weight-junction"));
  const close=async()=>{
    await action(p.getByRole("button",{name:"Close",exact:true}));
    await p.locator(".popup-overlay").waitFor({state:"hidden"});
  };
  const shot=async(name)=>{
    if(!shots||![9031,9032].includes(code))return;
    mkdirSync(shots,{recursive:true});
    await p.screenshot({path:`${shots}/${code}-${name}.png`});
  };
  const resume=async(name)=>{
    await p.reload();
    await p.locator("#loader").waitFor({state:"detached"});
    await action(p.locator("#btn-continue"));await wait(name);
  };
  const op=id=>p.locator(`[data-weight-op="${id}"]`);
  try{
    await p.goto(root);await p.locator("#loader").waitFor({state:"detached"});
    await action(p.locator(legacy==="standard"?"#btn-new":"#btn-full-survey"));
    await p.evaluate(({code,legacy})=>{
      Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
      State.get().counts.code=String(code);
      for(const [flag,value] of Object.entries({"borrowed-installed":true,annexProof:true,signalReturnComplete:true,
        "report-letter":true,"report-impression":true,"report-carbon":true,"report-line":true,entered:true}))State.setFlag(flag,value);
      State.get().investigation.encounter="restored";
      if(legacy==="old")delete State.get().flags.weightJunctionRequired;
      State.setRoom("childroom");Rooms.render();Game.refreshHUD();
    },{code,legacy});
    if(legacy){
      assert.equal(await hs("weight-entry").count(),0);
      assert.equal(await p.evaluate(()=>WeightRoom.pending()),false);
      await go("cback","landing");assert.deepEqual(errors,[]);return;
    }
    await go("weight-entry","weightjunction");await shot("junction");
    await hit("weight-bench");await action(op("hook"));await close();
    await go("weight-bell","weightbell");await hit("weight-bob");
    await go("weight-return","weightjunction");await go("weight-ledger","weightledger");
    assert.equal(await hs("weight-file").count(),0);
    await hit("weight-trace");
    const back=(await p.locator("[data-weight-back]").textContent()).split(", ").reverse().join(", ");
    await close();await go("weight-return","weightjunction");
    await hit("weight-bench");await action(op("fit"));await shot("scale");
    const relief=p.locator("[data-weight-relief]");
    const data=await relief.evaluateAll(b=>b.map(x=>[x.dataset.weightOp,x.dataset.weightRelief]));
    const fit=data.find(row=>row[1]===back)[0], wrong=data.find(row=>row[1]!==back)[0];
    for(let i=0;i<3;i++)await action(op(wrong));
    assert.equal((await state()).strikes,3);
    assert.equal(await hs("weight-bench").count(),0);
    await hit("weight-cover");
    assert.equal((await state()).strikes,0);
    await hit("weight-bench");await action(op(fit));
    await p.locator(".popup-overlay").waitFor({state:"hidden"});
    await hit("weight-fold");assert.equal((await state()).folded,false);
    const origin=await p.locator("#v_weight-ledger").getAttribute("transform");
    await hit("weight-ring");
    await p.waitForFunction(()=>State.flag("weight-junction").watcher.room==="weightbell");
    const original=(await state()).watcher.id;
    await hit("weight-fold");await shot("folded");
    assert.equal((await state()).watcher.suspended,true);
    assert.notEqual(await p.locator("#v_weight-ledger").getAttribute("transform"),origin);
    assert.equal(await hs("weight-bell").count(),0);
    assert.equal(await p.locator('#v_weight-hole [data-weight-tell="still-thread"]').count(),1);
    assert.equal(await p.locator('#v_weight-hole [data-weight-tell="floor-shadow"]').count(),0);
    await p.evaluate(()=>Rooms.goto("weightbell"));await wait("weightjunction");
    await resume("weightjunction");
    assert.equal((await state()).folded,true);
    assert.equal((await state()).watcher.id,original);
    await go("weight-ledger","weightledger");
    await hit("weight-trace");
    const timer=(await state()).remaining;
    await p.waitForTimeout(550);
    assert.equal((await state()).remaining,timer,"Inspection pauses the lever");
    await close();
    if(code===9032) {
      await p.waitForFunction(()=>!State.flag("weight-junction").folded,null,{timeout:22000});
      assert.equal(await hs("weight-file").count(),0);
      assert.equal((await state()).watcher.room,"weightbell");
      await go("weight-return","weightjunction");await hit("weight-fold");
      await go("weight-ledger","weightledger");
    }
    await shot("strip");await hit("weight-file");assert.equal((await state()).filed,true);
    await go("weight-return","weightjunction");await hit("weight-fold");
    assert.equal((await state()).watcher.id,original);
    assert.equal((await state()).watcher.room,"weightbell");
    assert.equal((await state()).watcher.suspended,false);
    assert.equal(await p.locator("#v_weight-ledger").getAttribute("transform"),origin);
    await go("weight-return","childroom");await go("cback","landing");
    assert.match(await p.evaluate(()=>WeightRoom.journal()),/same bell and watcher/);
    await resume("landing");
    assert.equal(await p.evaluate(()=>WeightRoom.done()),true);
    assert.deepEqual(errors,[]);
    console.log("PASS",code,touch?"360px native touch":"keyboard","three strikes, split clue, real graph removal, paused clock, restoration and saved strip");
  } finally {await c.close();}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try {
    for(const code of [9030,9031,9032,9033,9034,9035])await visit(b,code,code%2===1);
    for(const past of ["old","standard"])await visit(b,9030,false,past);
    console.log("PASS older Full Survey and Standard do not acquire a Weighing Junction gate.");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
