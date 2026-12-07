"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),fs=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 const p=await browser.newPage({acceptDownloads:true,viewport:{width:360,height:790},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 const errors=[],writes=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("request",request=>{if(!["GET","HEAD"].includes(request.method()))writes.push(request.method());});
 const key="house17_save_v1";
 try{
  await p.goto(url);
  a.equal(await p.locator(".first-play-note").count(),0);
  await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({room:"porch",independent:true})),key);
  const original=await p.evaluate(k=>localStorage.getItem(k),key);
  await p.goto(new URL("?playtest=first",url).href);
  a.match(await p.locator(".first-play-note").innerText(),/Nothing uploads/);
  a.equal(await p.locator("#btn-new").isVisible(),false);
  await p.locator("#btn-full-survey").click();
  await p.waitForFunction(()=>typeof FirstPlay.session()?.runtimeAtStart==="string");
  const start=await p.evaluate(()=>FirstPlay.session());
  a.match(start.runtimeAtStart,/^[a-f0-9]{64}$/);
  await p.locator("#btn-menu").click();
  const before=await p.evaluate(()=>{State.logTime();return State.get().playMs;});
  await p.waitForTimeout(500);
  a.equal(await p.evaluate(()=>{State.logTime();return State.get().playMs;}),before);
  const saveProgress=async()=>{
    const progress=p.getByRole("button",{name:"Download progress",exact:true});
    const [download]=await Promise.all([p.waitForEvent("download"),progress.tap()]);
    a.equal(download.suggestedFilename(),"house-17-progress.json");
    await p.getByRole("status").filter({hasText:"Saved locally"}).waitFor();
    return JSON.parse(fs.readFileSync(await download.path(),"utf8"));
  };
  const recordedProgress=await saveProgress();
  a.equal(recordedProgress.format,3);
  a.equal(recordedProgress.playtestMode,"first-play-checkpoint");
  a.equal(recordedProgress.route,"in-progress");
  a.equal(recordedProgress.foregroundMilliseconds,before);
  a.equal(recordedProgress.ending,null);
  a.equal(recordedProgress.destination,null);
  a.equal(recordedProgress.attestedFirstPlay,undefined);
  a.equal(recordedProgress.finishedAt,undefined);
  a.equal(recordedProgress.runId,start.runId);
  a.equal(recordedProgress.build,"house17-blind-v2");
  a.equal(recordedProgress.activity.basis,"recent-input-v1");
  a.ok(recordedProgress.activity.milliseconds>0&&recordedProgress.activity.milliseconds<=before);
  a.equal(await p.evaluate(()=>FirstPlay.session().activity.milliseconds),recordedProgress.activity.milliseconds);
  a.equal(recordedProgress.runtimeAtCapture,start.runtimeAtStart);
  a.equal(recordedProgress.chapter,"The Delivery");
  a.ok(!Object.hasOwn(recordedProgress,"chronicle")&&!Object.hasOwn(recordedProgress,"name")&&!Object.hasOwn(recordedProgress,"url"));
  await p.getByRole("button",{name:"Resume",exact:true}).click();
  const chapters=[["transomcross","Transom Watch"],["tethercross","Tether Court"],["longward","The Long Ward"],
    ["wqtable","Witness Quarters"],["ejland","The Echo Joint"],["apland","The Aperture Ward"],
    ["abstair","The Absent Caller"],["pmstair","The Printmaker’s Survey"],
    ["handoff","The Transfer Landing"],["streetindex","The Street Index"],
    ["rainbench","The Rain Bench"],["chalkyard","The Chalk Yard"],
    ["sillwitness","The Green Sill"],["dryingdrop","The Blanket Drop"],["neighbourlanding","The Neighbour’s Landing"],["offsetprint","The Offset Print"],["signalawning","The Waiting Signal"],
    ["quietmask","The Quiet Mask Table"],["hushedusher","The Hushed Usher"],["unclaimedrow","The Unclaimed Row"],["sluice","The Street Below"]];
  for(const [room,name] of chapters){
    await p.evaluate(room=>State.setRoom(room),room);
    await p.waitForTimeout(42);
    const slice=await p.evaluate(name=>{State.logTime();return State.get().chapterMs[name];},name);
    a.ok(slice>0,name+" was recorded");
  }
  await p.evaluate(()=>{
    // A completed player returning through the physical Sluice must not
    // accrue its seconds to the later splice or old reference frame.
    State.setFlag("sluice-escaped",true);State.setFlag("finalOpen",true);State.setRoom("sluice");
  });
  const beforeSluice=await p.evaluate(()=>{State.logTime();return State.get().chapterMs["The Street Below"];});
  await p.waitForTimeout(85);
  const afterSluice=await p.evaluate(()=>{State.logTime();return State.get().chapterMs["The Street Below"];});
  a.ok(afterSluice>beforeSluice,"the completed Sluice retains its own chapter clock");
  await p.evaluate(()=>State.setFlag("finalOpen",false));
  // A fixture for aggregate time an older save knew but could no longer name.
  await p.evaluate(()=>{State.setRoom("porch");State.get().playMs+=4321;State.save();});
  const kept=await p.evaluate(()=>({...State.get().chapterMs}));
  await p.reload();
  await p.locator("#btn-continue").click();
  a.equal(await p.evaluate(()=>FirstPlay.session().runId),start.runId);
  a.equal(await p.evaluate(k=>localStorage.getItem(k),key),original);
  await p.locator("#btn-menu").click();
  const resumed=await saveProgress();
  a.equal(resumed.runId,recordedProgress.runId);
  a.ok(resumed.foregroundMilliseconds>recordedProgress.foregroundMilliseconds);
  a.ok(resumed.activity.milliseconds>recordedProgress.activity.milliseconds);
  a.equal(resumed.chapterMilliseconds["Earlier time (chapter not recorded)"],4321);
  await p.getByRole("button",{name:"Resume",exact:true}).click();
  await p.evaluate(()=>Game.ending("erase"));
  await p.locator("details.ending-timing summary").click();
  await p.locator("#end-timing").click();
  a.match(await p.locator("#first-play-result").innerText(),/Confirm/);
  await p.locator("#end-first-play").check();
  const [dl]=await Promise.all([p.waitForEvent("download"),p.locator("#end-timing").click()]);
  const data=JSON.parse(fs.readFileSync(await dl.path(),"utf8"));
  a.equal(data.format,2);a.equal(data.playtestMode,"self-attested-first-play");
  a.equal(data.route,"erase");a.equal(data.runtimeAtStart,start.runtimeAtStart);a.equal(data.runtimeAtFinish,start.runtimeAtStart);
  a.equal(data.runId,start.runId);a.equal(data.attestedFirstPlay,true);
  a.ok(data.foregroundMilliseconds>0);a.ok(data.finishedAt>=data.startedAt);
  for(const [,name] of chapters)a.ok(data.chapterMilliseconds[name]>=kept[name],name+" survived reload and export");
  a.equal(data.chapterMilliseconds["Earlier time (chapter not recorded)"],4321);
  a.equal(Object.values(data.chapterMilliseconds).reduce((total,ms)=>total+ms,0),data.foregroundMilliseconds);
  a.equal(Object.values(data.activity.chapters).reduce((total,ms)=>total+ms,0),data.activity.milliseconds);
  a.ok(data.activity.milliseconds<=data.foregroundMilliseconds);
  a.equal(data.activity.chapters["Earlier time (chapter not recorded)"],undefined);
  a.ok(!Object.hasOwn(data,"chronicle")&&!Object.hasOwn(data,"url")&&!Object.hasOwn(data,"name"));
  a.deepEqual(writes,[]);a.deepEqual(errors,[]);
  await p.goto(url);
  a.equal(await p.evaluate(k=>localStorage.getItem(k),key),original);
  a.equal(await p.locator(".first-play-note").count(),0);
  await p.locator("#btn-full-survey").tap();
  await p.getByRole("dialog",{name:"START OVER?"}).getByRole("button",{name:"New game",exact:true}).tap();
  await p.waitForFunction(()=>Survey.enabled()&&document.getElementById("menu").classList.contains("hidden"));
  await p.locator("#btn-menu").tap();
  await p.getByRole("dialog",{name:"PAUSED"}).waitFor();
  a.equal(await p.getByRole("button",{name:"Download progress",exact:true}).count(),0);
  console.log("PASS first-play opt-in, private pause checkpoints, save isolation, resume, no uploads and separate attested completion");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
