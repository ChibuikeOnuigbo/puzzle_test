"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");
const URL=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const capture=process.env.HOUSE17_NELL_CAPTURE;
const saved=()=>State.flag("nell-passage-v1");
async function run(b,width,height,mobile,edition,adversarial){
  const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  p.setDefaultTimeout(6500);
  const spot=id=>p.locator('#hotspots [data-hs="np-'+id+'"]');
  const press=loc=>mobile?loc.tap():loc.click();
  const tap=id=>press(spot(id));
  const wait=r=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const go=async r=>{await tap("go-"+r);await wait(r);};
  const snap=async name=>{if(capture&&adversarial)await p.screenshot({path:capture+"/"+name+".png",animations:"disabled"});};
  try{
    await p.goto(URL);await press(p.locator("#btn-full-survey"));
    await p.evaluate(({edition,adversarial})=>{
      Settings.set("quality",adversarial?"high":"low");Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("tiredness",false);
      State.get().counts.code=String(edition).padStart(4,"0");
      State.setFlag("breath-register",{filed:true});State.setFlag("blind-landing",{filed:true,selected:"left"});
      if(!adversarial)State.setFlag("nellPassageRequired",false);
      State.setRoom("blindlanding");Rooms.render();Dialogue.clear();
    },{edition,adversarial});
    assert.equal(await p.evaluate(()=>NellRoom.pending()),adversarial);
    await tap("enter");await wait("nellstair");await snap("01-landing");
    assert.equal(await p.locator("[data-nell-landmark=cracked-radiator]").count(),1);
    assert.equal(await p.locator("[data-nell-sill-shadow]").count(),2);
    await go("nellcover");await tap("frame");await go("nellstair");
    await go("nellwork");
    assert.equal(await p.locator("[data-nell-bench-hardware]").getAttribute("pointer-events"),"none");
    assert.equal(await p.locator("[data-nell-tray-material]").count(),adversarial?1:0);
    assert.equal(await p.locator("[data-nell-rag-tip]").count(),1);
    assert.equal(await p.locator("[data-nell-destination='nellstair']").evaluate(e=>e.parentNode.hasAttribute("clip-path")),true);
    assert.equal(await p.locator("[data-nell-workshop-finish]").getAttribute("data-nell-workshop-finish"),adversarial?"high":"low");
    const beforeRag=await p.evaluate(saved);
    await tap("rag");
    await p.waitForFunction(()=>document.querySelector("[data-nell-tray-print]")!==null);
    assert.equal(await p.locator("[data-nell-bench-rag]").getAttribute("data-nell-cloth-raised"),"true");
    assert.deepEqual(await p.evaluate(saved),beforeRag);
    await p.evaluate(()=>document.activeElement?.blur());
    await snap("06-workbench-rag");
    await p.evaluate(()=>Dialogue.clear());
    await tap("film");await tap("mount");
    assert.equal(await spot("trace").count(),0);
    assert.equal(await p.locator("[data-nell-film-stand]").count(),1);
    assert.equal(await p.locator("[data-nell-film-stand] [data-nell-foot]").count(),2);
    assert.equal(await p.locator("[data-nell-film-stand] [data-nell-foot-bolt]").count(),4);
    assert.equal(await p.locator("[data-nell-turn-leaf] [data-nell-clue=lift]").count(),1);
    assert.equal(await p.locator("#np-bench-metal image").count(),adversarial?1:0);
    const frame=(await p.locator('[data-nell-room="nellwork"] [data-wall-frame]').getAttribute("data-wall-frame")).split(",").map(Number);
    const [x,y,frameWidth,frameHeight]=frame;
    assert.deepEqual(verify({x,y,width:frameWidth,height:frameHeight},{left:0,top:0,right:1280,floor:500}),[]);
    assert.equal(await p.locator("[data-nell-bench-wear]").count(),adversarial?1:0);
    if((await p.locator('[data-nell-reading="lift"]').textContent()).includes("Release face.")){
      assert.equal((await p.evaluate(saved)).marks&1,0,"the back of the film cannot record the contact face");
      await tap("turn");
    }
    assert.equal((await p.evaluate(saved)).marks&1,1);
    assert.equal(await p.locator("[data-nell-film-stand]").getAttribute("data-nell-film-face"),"contact");
    assert.equal(await p.locator("[data-nell-turn-leaf]").evaluate(n=>n.getAnimations().length),0,"reduced motion renders contact face directly");
    if(adversarial){
      await p.emulateMedia({reducedMotion:"no-preference"});
      await p.evaluate(()=>Settings.set("reducedMotion",false));
      await tap("turn");
      const animation=await p.locator("[data-nell-turn-leaf]").evaluate(n=>n.getAnimations().map(a=>a.effect.getTiming().duration));
      assert.ok(animation.includes(220),"only the leaf turns while fixed feet stay on the bench");
      assert.equal(await p.locator("[data-nell-foot]").evaluateAll(nodes=>nodes.every(n=>n.getAnimations().length===0)),true);
      assert.equal(await p.locator("[data-nell-film-stand]").getAttribute("data-nell-film-face"),"release");
      await p.evaluate(()=>Settings.set("reducedMotion",true));
      await p.emulateMedia({reducedMotion:"reduce"});
      await tap("turn");
    }
    await snap("02-lift");
    const read=label=>(label.match(/short|medium|long/g)||[]).join(",");
    const trace=read(await p.locator('[data-nell-reading="lift"]').textContent());
    const records={};
    await go("nellstair");
    for(const r of ["nellwest","nelleast"]){
      await go(r);records[r]=read(await p.locator('[data-nell-reading="sill"]').textContent());
      assert.equal(await spot("sill").count(),0);
      assert.notEqual((await p.evaluate(saved)).marks&(r==="nellwest"?2:4),0);
      const drawn=await p.locator('[data-nell-clue="sill"] [data-nell-cuts]').getAttribute("data-nell-cuts");
      const lengths={"1":"short","2":"medium","4":"long"};
      assert.equal(drawn.split(",").map(n=>lengths[n]).join(","),records[r]);
      await go("nellstair");
    }
    const witness=Object.keys(records).find(r=>records[r]===trace), copy=Object.keys(records).find(r=>r!==witness);
    assert.ok(witness&&copy);assert.notEqual(records[copy],trace);
    await go(copy);
    const coat=p.locator('[data-nell-resident="copy"]');
    assert.equal(await coat.count(),1);assert.equal(await coat.locator("[data-nell-floor-contact]").count(),1);
    assert.equal(await coat.locator("[data-nell-jaw-seep]").count(),1);
    assert.equal(await coat.locator("[data-nell-woven-detail]").count(),adversarial?1:0);
    assert.equal(await coat.locator("[data-nell-wrist]").count(),2);
    const stateBefore=await p.evaluate(saved);
    await tap("copy");
    await p.waitForFunction(()=>document.querySelector("#dialogue-text").textContent.includes("seam under its mouth"));
    assert.deepEqual(await p.evaluate(saved),stateBefore);
    await p.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
    await snap("05-the-copy-coat");
    await go("nellstair");

    await go(witness);await tap("speak");await snap("03-nell");
    await tap("screen");
    assert.equal(await p.locator("[data-nell-screen=across]").count(),1);
    await tap("escort");assert.equal((await p.evaluate(saved)).nell,2);
    await go("nellstair");await tap("board");
    if(adversarial){
      await tap("select-"+witness);
      for(let i=0;i<3;i++)await tap("fold");
      assert.equal((await p.evaluate(saved)).alarm,3);
      await p.reload();await press(p.locator("#btn-continue"));await wait("nellstair");
      await tap("select-"+copy);await tap("fold");
      assert.equal((await p.evaluate(saved)).missing,null);
      await go("nellcover");await tap("cover");await go("nellstair");
      if((await spot("select-"+copy).count())===0)await tap("board");
    }
    await tap("select-"+copy);await tap("fold");await snap("04-missing-bay");
    assert.equal(await p.locator("[data-nell-void]").getAttribute("data-nell-void"),copy);
    assert.equal(await spot("go-"+copy).count(),0);
    assert.equal(await p.locator("[data-nell-still-thread]").count(),1);
    assert.equal(await p.locator("[data-nell-sill-shadow]").count(),1);
    const before=(await p.evaluate(saved)).shade;
    if(adversarial){
      // The reopening lever restores this exact figure, and it stays static
      // on the watched landing, not just during a rapid script read.
      await tap("restore");assert.equal(await spot("go-"+copy).count(),1);
      assert.deepEqual((await p.evaluate(saved)).shade,before);
      await tap("board");await tap("fold");
      await go("nellcover");
      await press(p.getByRole("button",{name:"Pause",exact:true}));
      await p.waitForTimeout(1700);
      const frozen=(await p.evaluate(saved)).seconds;
      await p.waitForTimeout(1300);assert.equal((await p.evaluate(saved)).seconds,frozen);
      await press(p.getByRole("button",{name:"Resume",exact:true}));
      await p.waitForFunction(()=>State.flag("nell-passage-v1").missing===null,undefined,{timeout:19500});
      assert.deepEqual((await p.evaluate(saved)).shade,before);
      await go("nellstair");await tap("board");await tap("fold");
    }
    await go(witness);await tap("escort");await go("nellstair");await go("nellwork");
    if(adversarial){
      assert.equal(await p.locator("[data-nell-tray-print]").count(),0);
      assert.equal(await p.evaluate(()=>State.flag(HouseCleanup.liftRag.closed)),true);
      await tap("rag");await p.waitForFunction(()=>document.querySelector("[data-nell-tray-print]")!==null);
      assert.equal(await p.evaluate(()=>State.flag(HouseCleanup.liftRag.noticed)),true);
    }
    await tap("file");
    assert.equal(await p.evaluate(()=>NellRoom.done()&&!NellRoom.pending()),true);
    await go("nellstair");await go("blindlanding");
    assert.equal(await p.locator('#hotspots [data-hs="blind-stair"]').count(),1);
    assert.equal(await p.locator('#hotspots [data-hs="lintel-enter"]').count(),1);
    assert.deepEqual(errors,[]);
    console.log("PASS "+width+"x"+height+": real inputs, complementary cuts, witness, "+(adversarial?"jam/reload, pause and both restoration routes":"legacy Full Survey without the new case"));
  }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{
  await Promise.all([run(b,1280,720,false,5,true),run(b,320,568,true,16,false),run(b,568,320,true,17,false)]);
  const standard=await b.newPage();
  try{
    await standard.goto(URL);await standard.locator("#btn-new").click();
    await standard.evaluate(()=>{
      State.setFlag("breath-register",{filed:true});State.setFlag("blind-landing",{filed:true,selected:"left"});
      State.setRoom("blindlanding");Rooms.render();
    });
    assert.equal(await standard.locator('#hotspots [data-hs="np-enter"]').count(),0);
    assert.equal(await standard.evaluate(()=>NellRoom.pending()),false);
    console.log("PASS Standard mode does not receive the Returned Hem chapter");
  }finally{await standard.close();}
}
finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
