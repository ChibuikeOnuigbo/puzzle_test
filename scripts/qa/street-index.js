"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {mkdir}=require("node:fs/promises");
const path=require("node:path");

async function run(browser,seed,mode="new"){
  const touch=seed===7;
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const input=el=>touch?el.tap():el.press("Enter");
  const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit=async id=>{
    if(!touch)return input(hs(id));
    const xy=await hs(id).evaluate(el=>{
      const b=el.getBoundingClientRect();
      for(const x of [.5,.25,.75])for(const y of [.5,.3,.7]){
        const xy=[b.x+b.width*x,b.y+b.height*y];if(document.elementFromPoint(...xy)===el)return xy;
      }
      return null;
    });
    assert.ok(xy,"native touch target "+id);
    await page.touchscreen.tap(...xy);
  };
  const ready=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const travel=async(id,room)=>{await hit(id);await ready(room);};
  const dialog=name=>page.getByRole("dialog",{name,exact:true});
  const close=async()=>{await input(page.getByRole("button",{name:"Close",exact:true}).last());await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const work=page.locator("[data-street-index]");
  const act=id=>input(work.locator(`[data-index-act="${id}"]`));
  const f=id=>page.evaluate(id=>State.flag("street-index-"+id),id);
  const reply=()=>work.getByRole("status").innerText();
  const shots=process.env.HOUSE17_INDEX_SHOTS;
  const shot=async name=>{
    if(!shots || (seed!==0&&seed!==7))return;
    await mkdir(shots,{recursive:true});
    await page.evaluate(()=>{document.querySelectorAll(".mission-toast").forEach(n=>n.remove());document.activeElement.blur();});
    await page.screenshot({path:path.join(shots,`${name}-${touch?"phone":"desktop"}.png`)});
  };
  try{
    await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
    await page.locator("#loader").waitFor({state:"hidden"});
    await input(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({seed,mode,touch})=>{
      for(const [k,v] of Object.entries({reducedMotion:true,quality:touch?"low":"high",fog:false,master:0,tiredness:false}))Settings.set(k,v);
      State.get().counts.code=String(1024+seed);
      State.get().investigation.encounter="restored";
      if(mode==="legacy")delete State.get().flags.streetIndexEnabled;
      // Isolate Street Index -> Witness Desk from unrelated fresh-run report gates.
      // Their real solves are covered by the full campaign and Office Report suite.
      if(mode==="new"){
        const inScope=new Set(["nightRosterRequired","officeReportRequired","surveyHandoffRequired","witnessDeskRequired"]);
        for(const k of Object.keys(State.get().flags))if(k.endsWith("Required")&&!inScope.has(k))delete State.get().flags[k];
      }
      for(const flag of ["entered","act2","basementUnlocked","basementPower","annexProof","signalReturnComplete","report-letter","report-impression","report-carbon","report-line","roster-filed"])State.setFlag(flag);
      if(mode!=="beforeHandoff")State.setFlag("handoff-filed");
      State.setRoom(mode==="standard"?"basement":"handoff");Rooms.render();Game.refreshHUD();Dialogue.clear();
    },{seed,mode,touch});
    if(mode!=="new"){
      assert.equal(await page.evaluate(()=>StreetIndex.available()),false);
      assert.equal(await hs("index-entry").count(),0);
      return null;
    }
    await hit("index-chime");assert.equal(await f("mended"),undefined);
    await travel("index-entry","streetindex");
    assert.equal(await page.locator("[data-panel-crack]").count(),1);
    await page.evaluate(()=>Dialogue.clear());await shot("index-before");
    await hit("index-press");await dialog("THE EMPTY INDEX FRAME").waitFor();await close();
    await hit("index-tool");await dialog("THE PRESSURE SKIN").waitFor();await close();
    await travel("index-back","handoff");
    await hit("index-fork");await dialog("THE SPLIT BRASS FORK").waitFor();await close();
    await travel("index-entry","streetindex");await hit("index-press");
    await work.locator("select").selectOption("smooth");await act("fit");assert.match(await reply(),/slips out/);
    await work.locator("select").selectOption("lip");await act("fit");await act("before");
    const before=(await work.locator("[data-index-trace]").getAttribute("data-index-trace")).split(",").map(Number);
    assert.equal(before.filter(Boolean).length,1);
    await close();await travel("index-back","handoff");await hit("index-chime");
    assert.equal(await f("mended"),true);
    await travel("index-entry","streetindex");
    assert.equal(await page.locator("[data-panel-crack]").count(),0);
    await page.evaluate(()=>Dialogue.clear());await shot("index-mended");
    await hit("index-press");await act("after");
    await input(work.locator("summary")); await shot("index-impressions");
    const [rawBefore,rawAfter]=await work.locator("[data-index-trace]").evaluateAll(nodes=>nodes.map(el=>el.dataset.indexTrace));
    const compare=rawAfter.split(",").map((n,i)=>[+n-before[i],i]).filter(([v])=>v>0).sort((a,b)=>b[0]-a[0]);
    assert.equal(rawBefore,before.join(","));
    assert.deepEqual(compare.map(x=>x[0]),[3,1]);
    const answer=compare.map(x=>x[1]);
    await act("site-"+answer[0]);await act("site-"+answer[1]);await act("send");
    assert.match(await reply(),/drawer/);assert.ok(!(await f("faults")));
    await close();await hit("index-ledger");await dialog("A NOTE IN THE INDEX DRAWER").waitFor();await close();
    await hit("index-press");await act("send");assert.match(await reply(),/exactly two/);
    await act("site-"+answer[1]);await act("site-"+answer[0]);
    for(let i=0;i<3;i++)await act("send");
    await dialog("THE PRESS HAS A VISITOR").waitFor();assert.equal(await f("faults"),3);
    await page.reload();await page.locator("#loader").waitFor({state:"hidden"});
    await input(page.locator("#btn-continue"));await ready("streetindex");
    await hit("index-press");await dialog("THE PRESS HAS A VISITOR").waitFor();await close();
    await travel("index-back","handoff");await hit("index-chime");assert.equal(await f("faults"),0);
    await travel("index-entry","streetindex");await hit("index-press");
    await act("site-"+answer[0]);await act("site-"+answer[1]);await act("send");
    await dialog("THE STREET COPY").waitFor();
    assert.match(await dialog("THE STREET COPY").innerText(),/unclaimed departure record/);
    await close();assert.ok(await page.evaluate(()=>State.get().chapterMs["The Street Index"]>0));
    await page.reload();await page.locator("#loader").waitFor({state:"hidden"});
    await input(page.locator("#btn-continue"));await ready("streetindex");
    await hit("index-ledger");await dialog("THE STREET COPY").waitFor();await close();
    assert.match(await page.evaluate(()=>StreetIndex.journal()),/ink vanished/);
    await travel("index-back","handoff");await travel("handoff-down","basement");
    await hit("office-line");await dialog("THE WITNESS DESK").waitFor();
    return answer.join(",");
  }finally{await page.close();assert.deepEqual(errors,[]);}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    const solves=[];
    for(let n=0;n<8;n++)solves.push(await run(browser,n));
    assert.equal(new Set(solves).size,8);
    for(const m of ["beforeHandoff","standard","legacy"])await run(browser,0,m);
    console.log("Street Index: eight distinct ordered solutions, two-part tool, no waiting, physical room crossing, reversed pull rejection, reload while jammed, recovery and repeatable receipt, 360px native touch, old saves and Witness Desk passed.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
