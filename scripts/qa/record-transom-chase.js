"use strict";
// Player-input capture of the real Transom checkpoint. The fixture unlocks
// prerequisites but never sets an actor position or progress during the demo.
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const {mkdirSync,writeFileSync}=require("node:fs"),path=require("node:path");
const output=process.env.HOUSE17_CHASE_OUTPUT||path.resolve("artifacts/transom-chase");
const root=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const wait=(p,filter,arg)=>p.waitForFunction(filter,arg,{timeout:8000});
const tape=p=>p.evaluate(()=>window.__transomTrace?.at(-1));
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
async function run(){
 mkdirSync(output,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const viewport={width:1360,height:820},c=await b.newContext({viewport,reducedMotion:"reduce",recordVideo:{dir:output,size:viewport}});
 await c.addInitScript(()=>{window.__QA__=true;});
 const p=await c.newPage(),errors=[],sequence={};
 p.on("pageerror",e=>errors.push(e.message));
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const video=p.video();
 let trace=[],box=null,begin=performance.now(),passed=false;
 const snap=async name=>{sequence[name]={...(await tape(p)),videoMs:Math.round(performance.now()-begin)};};
 const hold=async(keys,predicate,arg)=>{
  for(const k of keys)await p.keyboard.down(k);
  try{await wait(p,predicate,arg);}finally{for(const k of keys.slice().reverse())await p.keyboard.up(k);}
 };
 const turn=async to=>{
  for(let step=0;step<5;step++){
   const me=await tape(p),d=norm(to-me.yaw);
   if(Math.abs(d)<.028)return;
   const dx=Math.max(-238,Math.min(238,Math.round(d/.008)));
   const x=box.x+box.width*.53,y=box.y+box.height*.50;
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:7});await p.mouse.up();
   await p.waitForTimeout(48);
  }
  const me=await tape(p);assert.ok(Math.abs(norm(to-me.yaw))<.09,"actual drag did not turn around "+JSON.stringify(me));
 };
 try{
  begin=performance.now();
  await p.goto(root);
  await p.locator("#loader").waitFor({state:"detached"});
  await p.locator("#btn-full-survey").click();
  await p.evaluate(()=>{
    Settings.set("reducedMotion",true);Settings.set("quality","high");
    Settings.set("fog",false);Settings.set("tiredness",false);
    State.get().counts.code="6005";
    State.setFlag("entered");State.setFlag("act2");
    State.setFlag("last-procession",{proof:true,shifted:true,loadedSide:"port",crossed:true});
    State.setFlag("bell-exchange",{...BellExchange(HouseDirector).fresh(),proof:true});
    State.setFlag("mile-of-rain",{...MileOfRain(HouseDirector).fresh(),proof:true,crossed:true,branch:"west",gate:"held"});
    State.setFlag("transom-watch",{...TransomWatch.fresh(),room:"center",screen:2,joined:true,notice:1});
    State.setRoom("transomcross");Dialogue.clear();Rooms.render();Game.refreshHUD();
  });
  await p.locator('#scene-holder .hotspot[data-hs="transom-world"]').press("Enter");
  const cv=p.locator(".bell-walk canvas");
  await cv.waitFor();
  await wait(p,()=>window.__transomTrace?.at(-1)?.frozen===true);
  box=await cv.boundingBox(); assert.ok(box);
  await snap("gaze");
  await p.waitForTimeout(600);
  await snap("backStart");
  await hold(["KeyS"],()=>window.__transomTrace.at(-1).x<.61);
  await snap("backEnd");
  assert.equal(sequence.backEnd.frozen,true);
  assert.ok(sequence.backStart.x-sequence.backEnd.x>.7);
  assert.ok(Math.hypot(sequence.backStart.wx-sequence.backEnd.wx,sequence.backStart.wz-sequence.backEnd.wz)<.002);
  await p.waitForTimeout(400);
  await hold(["KeyW"],()=>window.__transomTrace.at(-1).x>2.74);
  await snap("awayStart");
  assert.equal(sequence.awayStart.frozen,true);
  await turn(0);
  await hold(["KeyW"],()=>window.__transomTrace.at(-1).z>2.19);
  await snap("creep");
  assert.equal(sequence.creep.pace,"creep");
  await wait(p,()=>window.__transomTrace.at(-1).pace==="quickening");
  await snap("quickening");
  assert.ok(Math.hypot(sequence.creep.wx-sequence.quickening.wx,sequence.creep.wz-sequence.quickening.wz)>.38);
  await turn(Math.PI/2);
  await snap("runStart");
  await hold(["Shift","KeyW"],()=>window.__transomTrace.at(-1).x>4.48);
  await snap("firstCorner");
  await turn(Math.PI);
  await hold(["Shift","KeyW"],()=>window.__transomTrace.at(-1).z< -1.19);
  await snap("secondCorner");
  await turn(Math.PI/2);
  await hold(["Shift","KeyW"],()=>window.__transomTrace.at(-1).x>5.39);
  await snap("pastBaffles");
  assert.equal(sequence.secondCorner.area,"screen-room");
  assert.ok(sequence.firstCorner.z>1.55&&sequence.secondCorner.z< -1);
  assert.ok(sequence.pastBaffles.x>5.37);
  await turn(0);
  await hold(["Shift","KeyW"],()=>window.__transomTrace.at(-1).z>.45);
  await p.waitForTimeout(220);
  await snap("end");
  const sample=await p.evaluate(()=>window.__transomTrace);
  const pursuit=sample.find(f=>f.pace==="pursuit"&&f.t>=sequence.quickening.t);
  assert.ok(pursuit,"the real actor must reach full pursuit in the recorded run");
  sequence.pursuit={...pursuit,videoMs:Math.round(sequence.quickening.videoMs+pursuit.t-sequence.quickening.t)};
  assert.deepEqual(errors,[]);
  passed=true;
 }finally{
  try{trace=await p.evaluate(()=>window.__transomTrace??[]);}catch{}
  writeFileSync(path.join(output,"capture.json"),JSON.stringify({passed,box,viewport,sequence,trace,errors},null,2)+"\n");
  await c.close();
  if(video)await video.saveAs(path.join(output,"gameplay-raw.webm"));
  await b.close();
 }
 console.log(JSON.stringify({passed,box,sequence,frames:trace.length}));
}
run().catch(error=>{console.error(error);process.exitCode=1;});
