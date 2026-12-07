"use strict";
const a=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {mkdirSync,writeFileSync}=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const shots=process.env.HOUSE17_CORK_SHOTS;
async function run(b,seed,width,old=""){
  const touch=!!width,c=await b.newContext({viewport:{width:width||1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  const p=await c.newPage(),errors=[];
  const hs=id=>p.locator(`#scene-holder [data-hs="${id}"]`);
  const action=el=>touch?el.tap():el.press("Enter");
  const hit=id=>action(hs(id));
  const wait=dest=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&Number(getComputedStyle(document.querySelector("#fader")).opacity)===0,dest);
  const go=async(id,dest)=>{await hit(id);await wait(dest);};
  const reload=async room=>{await p.reload();await p.locator("#loader").waitFor({state:"detached"});await action(p.locator("#btn-continue"));await wait(room);};
  const shot=async name=>{if(shots&&(seed===6055||seed===6056)){mkdirSync(shots,{recursive:true});await p.screenshot({path:`${shots}/${seed}-${name}.png`});}};
  const state=()=>p.evaluate(()=>State.flag("cork-walk"));
  const readTreads=()=>p.locator("#scene-holder [data-cork-studs]").evaluateAll(el=>el.map(x=>Number(x.dataset.corkStuds)));
  p.on("pageerror",e=>errors.push(e.message));
  try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"detached"});
    await action(p.locator(old==="standard"?"#btn-new":"#btn-full-survey"));
    await p.evaluate(({seed,old,width})=>{
      Settings.set("reducedMotion",true);Settings.set("quality",width?"low":"high");Settings.set("master",0);Settings.set("fog",false);
      State.get().counts.code=String(seed);
      for(const k of ["entered","report-letter","report-impression","report-carbon","report-line","annexProof","signalReturnComplete","studyUnlocked"])State.setFlag(k);
      State.get().investigation.encounter="restored";
      if(old==="legacy")delete State.get().flags.corkWalkRequired;
      if(old==="early")delete State.get().flags["report-impression"];
      State.setRoom("study");Dialogue.clear();Rooms.render();Game.refreshHUD();
      if(width===320)document.documentElement.style.setProperty("--tx","1.35");
    },{seed,old,width});
    if(old){
      a.equal(await hs("cork-entry").count(),0);
      await p.evaluate(()=>Rooms.goto("corkbench"));await wait("study");
      a.equal(await p.evaluate(()=>CorkRoom.pending()),false);
      a.deepEqual(errors,[]);return;
    }
    await go("cork-entry","corkbench");
    await hit("cork-shoe");
    await go("cork-run","corkwalk");await hit("cork-lining");
    const initial=await readTreads();
    await hit("cork-tread-0");a.equal((await state()).alert,0);
    await go("cork-back","corkbench");await hit("cork-fit");await hit("cork-guide");
    const readings=await p.locator("[data-cork-wet]").evaluateAll(el=>el.map(x=>Number(x.dataset.corkWet)));
    a.equal(readings.length,2);
    await shot("guides");
    a.equal(await hs("cork-guide").count(),0);
    a.equal(await p.locator(".popup-overlay:visible").count(),0);
    await go("cork-run","corkwalk");
    const coat=await p.locator("[data-hound-coat]").getAttribute("data-hound-coat");
    a.equal(coat,seed%2===0?"soot":"patched");
    const hound=p.locator("[data-cork-hound]");
    a.equal(await hound.locator("[data-cork-paw]").count(),4);
    a.equal(await hound.locator("[data-cork-material]").count(),touch?0:1);
    a.equal(await hound.locator("[data-cork-seep]").count(),touch?0:1);
    const order=await hound.evaluate(h=>{
      const behind=h.closest("[data-cork-live-grate]"),front=h.ownerSVGElement.querySelector("[data-cork-front-bars]");
      return behind.getAttribute("clip-path")==="url(#cork-grate-view)"&&!!(behind.compareDocumentPosition(front)&Node.DOCUMENT_POSITION_FOLLOWING);
    });
    a.ok(order,"each claw and all mouth details must be behind the same foreground grate");
    if(seed===6056)await p.emulateMedia({reducedMotion:"no-preference"});
    if(seed===6056)await p.evaluate(()=>Settings.set("reducedMotion",false));
    let record=null;const frames=[];
    if(seed===6056&&shots&&process.env.HOUSE17_CORK_CLIP){
      record=await p.context().newCDPSession(p);
      record.on("Page.screencastFrame",({data,metadata,sessionId})=>{
        record?.send("Page.screencastFrameAck",{sessionId}).catch(()=>{});
        frames.push({data,at:metadata.timestamp||Date.now()/1000});
      });
      await record.send("Page.startScreencast",{format:"jpeg",quality:83,maxWidth:1000,maxHeight:625});
      await p.waitForTimeout(270);
    }
    const wrong=initial.findIndex(x=>x&readings[0]);
    for(let i=1;i<=3;i++){
      await hit("cork-tread-"+wrong);a.equal((await state()).alert,i);
      if(seed===6056){
        await p.waitForFunction(()=>Number(document.querySelector("[data-cork-hound]")?.dataset.corkTravel)>=3);
        a.ok(await hound.locator('[data-cork-paw][data-cork-foot-y="0.00"]').count()>=2);
        if(record)await p.waitForTimeout(430);
      }else a.equal(await hound.getAttribute("data-cork-travel"),null);
    }
    if(seed===6056)await p.waitForFunction(()=>[...document.querySelectorAll("[data-cork-paw]")].every(p=>p.dataset.corkFootY==="0.00"));
    a.equal(await hs("cork-tread-0").count(),0);
    await shot("search");
    const puddle=hound.locator('[data-cork-drip-phase="floor"]');
    const currentDrip=()=>p.locator('#scene-holder [data-cork-drip-phase="fall"]');
    if(seed===6056){
      await currentDrip().waitFor({state:"visible"});
      const before=Number(await currentDrip().getAttribute("data-cork-drip-y"));
      await p.waitForFunction(y=>Number(document.querySelector("#scene-holder [data-cork-drip-phase=fall]")?.dataset.corkDripY)>y+2,before);
      a.equal(await currentDrip().evaluate(n=>n.closest("[data-cork-live-grate]").getAttribute("clip-path")),"url(#cork-grate-view)");
      await shot("falling");
      await puddle.waitFor({state:"visible"});
      const land=Number(await puddle.getAttribute("data-cork-drip-y"));
      a.ok(land>=448&&land<=462,"drop lands inside the actual guarded floor");
      await p.waitForTimeout(90);
      a.equal(Number(await puddle.getAttribute("data-cork-drip-y")),land);
      await shot("landed");
    }else a.equal(await hound.locator("[data-cork-drip-phase]").count(),0);

    if(seed===6055)await reload("corkwalk");
    a.equal((await state()).alert,3);
    await hit("cork-hide");a.equal((await state()).cover,"checking");
    await hit("cork-yield");a.equal((await state()).cover,"passed");
    if(record){
      await p.waitForTimeout(520);await record.send("Page.stopScreencast");await record.detach();record=null;
      a.ok(frames.length>=10);const dir=shots+"/hound-frames";mkdirSync(dir,{recursive:true});
      const times=frames.map(({data,at},i)=>{const file="frame-"+String(i).padStart(3,"0")+".jpg";
       writeFileSync(dir+"/"+file,Buffer.from(data,"base64"));return {file,at};});
      writeFileSync(dir+"/times.json",JSON.stringify(times));
    }
    await hit("cork-stand");a.equal((await state()).alert,0);
    for(const [i,r] of readings.entries()){
      a.equal(Number(await p.locator("#scene-holder [data-cork-wet]").getAttribute("data-cork-wet")),r);
      const good=(await readTreads()).findIndex(m=>(m&r)===0);
      a.ok(good>=0);await hit("cork-tread-"+good);
      a.equal((await state()).stage,i+1);
    }
    await hit("cork-proof");
    a.equal(await p.evaluate(()=>CorkRoom.done()),true);
    a.match(await p.evaluate(()=>CorkRoom.receipt()),/The quiet route ledger/);
    await go("cork-back","corkbench");await go("cork-home","study");
    await reload("study");
    a.equal(await p.evaluate(()=>CorkRoom.done()),true);
    a.deepEqual(errors,[]);
    console.log("PASS",seed,touch?`${width}px native touch`:"keyboard","both banks, three-strike recovery, proof and reload");
  }finally{await c.close();}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    if(process.argv.includes("--drip-only")){await run(b,6056,0);await run(b,6055,360);return;}
    for(const [seed,w] of [[6054,0],[6055,360],[6056,0],[6057,320],[6058,0],[6059,360]])await run(b,seed,w);
    for(const old of ["standard","legacy","early"])await run(b,6054,0,old);
    console.log("PASS Standard, older Full Survey and pre-impression absence.");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
