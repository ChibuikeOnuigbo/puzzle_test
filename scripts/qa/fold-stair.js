"use strict";
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const {chromium}=require("playwright-core");
const {readUnderline,jambFor}=require("../walk/fold-stair-route");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const output=process.env.HOUSE17_FOLD_ART||"artifacts/fold-stair";

async function visit(browser,n,touch,kind="fresh"){
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:720},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const failed=[];
  page.on("pageerror",error=>failed.push(error.message));
  page.on("console",m=>{if(m.type()==="error")failed.push(m.text());});
  page.setDefaultTimeout(10000);
  await page.addInitScript(()=>window.__QA__=true);
  const act=el=>touch?el.tap():el.press("Enter");
  const btn=name=>page.getByRole("button",{name,exact:true});
  const hotspot=id=>page.locator(`.hotspot[data-hs="${id}"]`);
  const hit=id=>act(hotspot(id));
  const shot=async path=>{
    await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
    await page.screenshot({path:`${output}/${path}.png`});
  };
  const ready=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,room)=>{await hit(id);await ready(room);};
  const close=async()=>{await act(btn("Close"));await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const mode=()=>page.evaluate(()=>FoldStair.mode());
  const resume=async room=>{await page.reload();await act(btn("Continue"));await ready(room);};
  const sign=i=>`fold-jamb-${i}`;
  const round=async id=>{await hit(id);await act(btn("Sound this jamb"));};
  try{
    await page.goto(url); await page.locator("#loader").waitFor({state:"hidden"});
    await act(btn(kind==="standard"?"Standard Visit":"Full Survey"));
    await page.evaluate(({n,touch,kind})=>{
      for(const [key,value] of Object.entries({reducedMotion:true,fog:false,master:0,quality:touch?"low":"high",textSize:touch?1.3:1}))Settings.set(key,value);
      State.get().counts.code=String(3600+n);
      for(const k of ["annexProof","signalRunComplete","blank-track-filed","blank-track-phase",
        "basementPower","basementUnlocked","annexVaultOpen","keypadSolved","operator-order","report-filed"])State.setFlag(k);
      State.setFlag("blank-track-phase","accepted");
      State.get().investigation.encounter="restored";
      for(let i=0;i<3;i++)State.setFlag("survey-case-cut-"+i);
      if(kind==="legacy")delete State.get().flags.foldStairRequired;
      State.setRoom("trackreceive"); Rooms.render();Game.refreshHUD();
    },{n,touch,kind});
    assert.equal(await hotspot("fold-entry").count(),0);
    await page.evaluate(()=>{State.setFlag("signalReturnComplete");Rooms.render();});
    if(kind!=="fresh"){
      assert.equal(await hotspot("fold-entry").count(),0);
      await page.evaluate(()=>{State.setRoom("basement");Rooms.render();});await hit("mdoor");
      await page.locator(".knock-btn").first().waitFor();
      assert.deepEqual(failed,[]);
      console.log(`PASS: ${kind} keeps the original sealed door`);
      return;
    }
    // Actual final-door action cannot bypass the new chapter.
    await page.evaluate(()=>{State.setRoom("basement");Rooms.render();});
    await hit("mdoor");
    assert.match(await page.getByRole("dialog",{name:"THE SEALED DOOR"}).innerText(),/Find the Fold Court/);
    assert.equal(await page.locator(".knock-btn").count(),0);await close();
    await page.evaluate(()=>{State.setRoom("trackreceive");Rooms.render();});
    await go("fold-entry","foldcourt");
    if(n===0) assert.equal(await page.evaluate(()=>{
      for(let code=0;code<10000;code++){
        const {right,strips,underside}=FoldStair.edition(code);
        const order=[...underside].reverse().join("");
        const matches=strips.flatMap((row,i)=>row.join("")===order?[i]:[]);
        if(matches.length!==1||matches[0]!==right)return code;
      }
      return -1;
    }),-1);
    assert.equal(await page.locator('#v_fold-face [data-fold-thread]').getAttribute("data-fold-thread"),"still");
    assert.equal(await page.locator('#v_fold-relay [data-fold-thread]').getAttribute("data-fold-thread"),"pulled");
    assert.equal(await hotspot("fold-stair").count(),0);
    await hit(sign(0));assert.match(await page.locator("#dialogue-text").innerText(),/fork and a wax foot/);
    await hit("fold-fork");
    await go("fold-face","foldlobby");
    await hit("fold-wall");
    assert.match(await page.getByRole("dialog",{name:"THE PAPER LOBBY"}).innerText(),/shadow toward the flame.*draught stops/s);
    await close();
    await go("fold-relay","foldrelay");
    await hit("fold-shoe");
    await hit("fold-under");
    await act(page.getByText("Read the marks",{exact:true}));
    assert.match(await page.locator(".popup-body details").innerText(),/Ring.*Ridge|Ridge.*Ring/s);
    const correct=await readUnderline(page);
    await close();await go("fold-court","foldcourt");
    const id=await jambFor(page,correct),other=sign((Number(id.at(-1))+1)%3);
    await hit(other);await act(btn("Fit the wax foot to the fork"));
    await round(other);
    assert.equal(await mode(),"shut");
    assert.equal(await hotspot("fold-face").count(),0);
    assert.equal(await hotspot(id).count(),0);
    assert.equal(await page.locator("[data-fold-watcher]").count(),1);
    if(n===0)await shot("court-collapsed");
    await page.evaluate(()=>Rooms.goto("foldlobby"));await ready("foldcourt");
    // Retreat and recovery remain available after a reload at fail state.
    await go("fold-tray","trackreceive");await go("fold-entry","foldcourt");
    await resume("foldcourt");assert.equal(await mode(),"shut");
    await go("fold-relay","foldrelay");
    assert.equal(await hotspot("fold-back").count(),0);
    assert.equal(await hotspot("fold-hide").count(),1);
    await hit("fold-hide");await act(btn("Pull the counterweight"));
    assert.equal(await mode(),"paper");
    assert.equal(await hotspot("fold-back").count(),1);
    await go("fold-court","foldcourt");
    if(n===1)await shot("court-phone");
    await round(id);
    assert.equal(await mode(),"open");
    assert.equal(await hotspot("fold-face").count(),0);
    if(n===0)await shot("court-restored");
    await go("fold-stair","foldstair");
    if(n===0)await shot("tenants-stair");
    await hit("fold-banister");
    assert.match(await page.getByRole("dialog",{name:"THE TENANTS’ STAIR"}).innerText(),/eleven notches/);await close();
    await resume("foldstair");
    assert.equal(await mode(),"open");
    await go("fold-court","foldcourt");await go("fold-tray","trackreceive");
    await go("track-service","projection");await go("basement","basement");
    await hit("mdoor");
    for(const pulse of ["short","short","long"])await act(page.locator(`.knock-btn[data-t="${pulse}"]`));
    await ready("memory");
    assert.equal(await page.evaluate(()=>State.flag("finalOpen")),true);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Folded Stair"]>0));
    assert.deepEqual(failed,[]);
    console.log(`PASS: edition ${n}, ${touch?"native 360px touch":"keyboard"}, both live edges disappear, retreat/reload/reset, restored stair and original knock`);
  }finally{await page.close();}
}
(async()=>{
  await mkdir(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    for(const [i,n] of [0,1,2,3,4,5].entries())await visit(browser,n,i%2===1);
    for(const kind of ["standard","legacy"])await visit(browser,0,false,kind);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
