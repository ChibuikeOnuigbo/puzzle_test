"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {mkdir}=require("node:fs/promises");
const path=require("node:path");

async function run(browser,n,mode="fresh"){
  const touch=n===3;
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const input=el=>touch?el.tap():el.press("Enter"), hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit=async id=>{
    if(!touch)return input(hs(id));
    const xy=await hs(id).evaluate(el=>{
      const b=el.getBoundingClientRect();
      for(const x of [.5,.25,.75])for(const y of [.5,.3,.7]){
        const xy=[b.x+b.width*x,b.y+b.height*y];if(document.elementFromPoint(...xy)===el)return xy;
      }
      return null;
    });
    assert.ok(xy,"Native touch target "+id);await page.touchscreen.tap(...xy);
  };
  const ready=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const travel=async(id,room)=>{await hit(id);await ready(room);};
  const dialog=name=>page.getByRole("dialog",{name,exact:true});
  const gone=()=>page.locator(".popup-overlay").last().waitFor({state:"hidden"});
  const close=async()=>{await page.keyboard.press("Escape");await gone();};
  const read=()=>page.evaluate(()=>State.flag("collector-run"));
  const reload=async room=>{await page.reload();await page.locator("#loader").waitFor({state:"hidden"});await input(page.locator("#btn-continue"));await ready(room);};
  const hide=async(id,name)=>{await hit(id);await dialog(name).waitFor();await input(page.getByRole("button",{name:"Let it pass the opening"}));await gone();};
  const bench=page.locator("[data-collector-bell]");
  const act=id=>input(bench.locator(`[data-collector-act="${id}"]`));
  const shot=async(name,clear=true)=>{
    const dir=process.env.HOUSE17_COLLECTOR_SHOTS;
    if(!dir||(n!==0&&n!==3))return;await mkdir(dir,{recursive:true});
    if(clear)await page.evaluate(()=>{Dialogue.clear();document.activeElement.blur();document.querySelectorAll(".mission-toast,.toast").forEach(e=>e.remove());});
    await page.screenshot({path:path.join(dir,`${name}-${touch?"phone":"desktop"}.png`)});
  };
  try{
    await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
    await page.locator("#loader").waitFor({state:"hidden"});
    await input(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({n,mode,touch})=>{
      for(const [k,v] of Object.entries({reducedMotion:touch,quality:touch?"low":"high",fog:false,tiredness:false,master:0}))Settings.set(k,v);
      State.get().counts.code=String(3100+n);
      if(mode==="legacy"){delete State.get().flags.collectorRunRequired;delete State.get().flags.referenceFileOptional;}
      const prior=["entered","act2","basementUnlocked","basementPower","portraitSorted","vacancyRegister"];
      for(const f of prior)State.setFlag(f);
      for(const i of [0,1,2])State.setFlag(`survey-case-west-${i}`);
      for(const r of ["hallway","kitchen","study"])State.get().investigation.cases[r]="confirmed";
      State.setRoom("childroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },{n,mode,touch});
    if (mode === "legacy") {
      await hit("cdrawings"); await page.locator("[data-survey-file=reference]").waitFor(); await close();
      await page.evaluate(()=> {
        for(const f of ["demo-filed","counterfoil-filed","referenceReplayComplete"]) State.setFlag(f);
        for(const i of [0,1,2]) State.setFlag(`survey-case-reference-${i}`);
      });
    } else if (mode === "fresh") {
      await page.evaluate(()=> {State.setFlag("portraitSorted",false);});
      await hit("cdrawings"); await page.locator("[data-survey-file=west]").waitFor(); await close();
      await page.evaluate(()=> {State.setFlag("portraitSorted");});
      assert.equal(await page.evaluate(() => Boolean(State.flag("demo-filed") || State.flag("counterfoil-filed") || State.flag("referenceReplayComplete"))),false);
    }
    await hit("cdrawings");await dialog("THE LAST DRAWING").waitFor();
    await input(page.getByRole("button",{name:"Look at the doorway"}));await gone();
    await hit("bed");await input(page.getByRole("button",{name:"Hold still"}));await gone();
    if(mode!=="fresh"){
      await travel("cback","landing");assert.equal(await read(),undefined);
      assert.equal(await page.evaluate(()=>Investigation.encounter()),"escaped");return;
    }
    await travel("cback","collectorpassage");
    assert.equal((await read()).alert,1);
    await shot("linen-passage");
    await hit("collector-felt");await dialog("THE FELT STRIP").waitFor();await close();
    await hit("collector-seam");assert.equal((await read()).alert,2);
    const shade=page.locator("#collector-shadow");assert.match(await shade.locator("g").first().getAttribute("transform"),/scale\(1.03\)/);
    await hit("collector-grate");await dialog("THE COLLECTOR FINDS THE SOUND").waitFor();
    await reload("collectorpassage");assert.equal((await read()).caught,true);
    await hit("collector-screen");await dialog("THE COLLECTOR FINDS THE SOUND").waitFor();
    await input(page.getByRole("button",{name:"Return to cover"}));await gone();
    assert.equal((await read()).felt,true);
    await hide("collector-screen","BEHIND THE LINEN SCREEN");
    assert.equal((await read()).hidden,"collectorpassage");
    await reload("collectorpassage");assert.equal((await read()).hidden,"collectorpassage");
    const approach=n<2?"grate":"duct";
    await travel("collector-"+approach,"collectorstair");
    assert.equal((await read()).route,approach);assert.equal((await read()).alert,n<2?1:0);
    await shot("bell-stair");
    await hit("collector-bell");await dialog("THE UNLINED BELL").waitFor();await close();
    const shelf=page.locator("[data-collector-shelf]");
    const shelfShadow=page.locator("[data-collector-shelf-shadow]");
    if(approach==="grate"){
      assert.equal(await shelf.getAttribute("data-collector-shelf"),"watched");
      assert.equal(await shelfShadow.count(),1);
      for(let i=0;i<2;i++){await hit("collector-clapper");assert.equal((await read()).clapper,undefined);}
      assert.equal((await read()).alert,1,"a cautious reach must not silently escalate the chase");
      await page.waitForFunction(()=>document.querySelector("#dialogue-text").textContent.includes("shadow covers the shelf"));
      await hide("collector-cabinet","UNDER THE CABINET");
      assert.equal(await shelfShadow.count(),0);
      await reload("collectorstair");
    }
    assert.equal(await shelf.getAttribute("data-collector-shelf"),"clear");
    await shot("clear-shelf");
    await hit("collector-clapper");await dialog("THE LOOSE CLAPPER").waitFor();await close();
    assert.equal((await read()).clapper,true);
    assert.equal(await hs("collector-clapper").count(),0);
    await hit("collector-bell");
    assert.equal(await bench.locator("select").count(),0);
    assert.equal(await bench.locator("svg [data-clapper-face]").count(),2);
    await shot("physical-clapper");
    await act("heel");assert.match(await bench.getByRole("status").innerText(),/heel has to stay bare/);
    assert.equal((await read()).alert,0,"a quiet trial fit does not ring the bell");
    assert.equal((await read()).fit,undefined);
    await act("strike");await act("left");
    assert.match(await bench.getByRole("status").innerText(),/Read the section drawing/);await close();
    await hit("collector-plan");await dialog("THE TWO BELL LINES").waitFor();
    const info=await dialog("THE TWO BELL LINES").locator("[data-bell-mouth]").allTextContents();await close();
    const correct=info.find(line=>line.includes("behind the brick turn")).split(" ")[0].toLowerCase();
    assert.equal(correct,n%2?"right":"left");
    const bad=correct==="left"?"right":"left";
    await hit("collector-bell");await act(bad);await gone();
    assert.equal((await read()).alert,1);
    if(n<2){
      await hit("collector-ladder");assert.equal((await read()).alert,2);
      await hit("collector-ladder");await dialog("THE COLLECTOR FINDS THE SOUND").waitFor();
      await input(page.getByRole("button",{name:"Return to cover"}));await gone();
      assert.equal((await read()).fit,true);assert.equal((await read()).plan,true);
    }
    await hide("collector-cabinet","UNDER THE CABINET");
    assert.equal((await read()).cabinetUsed,true);
    await hit("collector-bell");await act(correct);await gone();
    assert.equal((await read()).lured,true);assert.equal(await shade.count(),0);
    await hit("collector-ladder");await ready("collectorstair");assert.ok(!(await read()).baffle);
    await hit("collector-baffle");
    assert.equal((await read()).baffle,true);
    const mount=page.locator("#v_collector-baffle [data-door-leaf] [data-door-mounted]");
    assert.equal(await mount.count(),1);
    if(touch)assert.equal(await page.locator("#v_collector-baffle animateTransform").count(),0);
    else{
      const poses=await page.evaluate(()=>{
        const root=document.querySelector("#scene-holder svg"), plate=root.querySelector("#v_collector-baffle [data-door-mounted] rect");
        root.pauseAnimations();return [0,.13,.34].map(t=>{root.setCurrentTime(t);return plate.getBoundingClientRect().y;});
      });
      assert.ok(poses[0]<poses[1]&&poses[1]<poses[2],JSON.stringify(poses));
    }
    const way=n%2?"seam":"ladder";
    if(way==="seam"){await travel("collector-back","collectorpassage");await travel("collector-seam","landing");}
    else await travel("collector-ladder","landing");
    assert.equal((await read()).exit,way);
    assert.equal(await page.evaluate(()=>Investigation.encounter()),"escaped");
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Collector’s Round"]>0));
    await reload("landing");assert.equal((await read()).finished,true);
    assert.match(await page.evaluate(()=>CollectorRun.journal()),/Mara marked a quiet way/);
    assert.equal(await hs("chwall").count(),1);
  }finally{await page.close();assert.deepEqual(errors,[]);}
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{
   for(let n=0;n<4;n++)await run(browser,n);
   for(const m of ["standard","legacy"])await run(browser,0,m);
   console.log("Collector: real bedroom trigger, watched shelf and quiet reach, both refuge rooms and crossings and exits, both pipe layouts, failure/reload/recovery, mounted baffle animation/reduced motion, ear-free 360px touch, legacy and Standard passed.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
