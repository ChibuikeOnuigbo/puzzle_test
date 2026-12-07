"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {solve:shadow}=require("../walk/second-shadow"),{solve,unpack,rollTo}=require("../walk/level-table");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_LEVEL_NATIVE;
async function test(b,mode){
 const touch=mode==="touch",lost=mode==="fallback";
 const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1100,height:740},
   hasTouch:touch,isMobile:touch,reducedMotion:touch||lost?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 if(lost)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...arg){return /^webgl/.test(k)?null:get.call(this,k,...arg);};});
 await p.addInitScript(()=>window.__QA__=true);
 const hit=(id)=>p.locator(`#hotspots [data-hs="${id}"]`)[touch?"tap":"click"]();
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async r=>{await hit("lt-to-"+r);await wait(r);};
 const canvas=p.locator(".bell-walk canvas");
 const shot=async name=>{if(out)await p.screenshot({path:out+"/"+name+".png"});};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey")[touch?"tap":"click"]();await wait("porch");
  await p.evaluate(({pos,touch,lost})=>{
   Settings.set("quality",touch||lost?"low":"medium");Settings.set("master",0);
   Settings.set("reducedMotion",touch||lost);Settings.set("fog",false);
   State.get().counts.code="4092";State.setFlag("entered");
   State.setFlag("second-shadow",{positions:pos,seen:3,lens:true,set:true,read:3,done:true});
   State.setRoom("levelbench");Rooms.render();Game.refreshHUD();
  },{pos:shadow(await p.evaluate(()=>SecondShadow.edition(4092).reference)),touch,lost});
  const tray=()=>p.locator("#scene-holder [data-level-ball]");
  if(lost){
    const before=await tray().getAttribute("data-level-at");
    await hit("lt-walk");a.equal(await canvas.count(),0);a.equal(await tray().getAttribute("data-level-at"),before);
    a.equal(await p.locator("#hotspots [data-hs=lt-dir-0]").count(),1);
    a.deepEqual(errors,[]);console.log("PASS first-person fallback leaves the same board");return;
  }
  await go("levelvest");const mouth=Number(await p.locator('#scene-holder [data-level-receiving]').getAttribute("data-level-receiving"));
  await go("levelmarks");const ink=Number(await p.locator('#scene-holder [data-level-impression]').getAttribute("data-level-impression"));
  await go("levelvest");await go("levelbench");
  const chart=unpack(await p.locator("#scene-holder [data-level-cell]").evaluateAll(nodes=>nodes.map(n=>({dataset:{...n.dataset}}))));
  const start=Number(await tray().getAttribute("data-level-at"));
  const correct=solve(chart,start,-1,ink,mouth),incorrect=solve(chart,start,-1,ink,1-mouth);
  const get=()=>p.evaluate(()=>window.__nativeLevelTable);
  async function open(){await hit("lt-walk");await canvas.waitFor();await p.waitForFunction(()=>window.__nativeLevelTable);}
  await open();
  const wrap=x=>((x+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  const pointer=touch?await p.context().newCDPSession(p):null;
  async function aim(yaw,pitch){
    for(let k=0;k<12;k++){
      const r=await canvas.boundingBox(),v=await get(),dx=wrap(yaw-v.yaw),dy=pitch-v.pitch;
      if(Math.abs(dx)/.008+Math.abs(dy)/.006<9)return;
      const x=r.x+r.width/2,y=r.y+r.height/2,tx=x+Math.max(-r.width*.38,Math.min(r.width*.38,dx/.008)),
        ty=y+Math.max(-r.height*.37,Math.min(r.height*.37,-dy/.006));
      if(pointer){
        await pointer.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
        for(let i=1;i<=4;i++)await pointer.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+(tx-x)*i/4,y:y+(ty-y)*i/4}]});
        await pointer.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(tx,ty,{steps:4});await p.mouse.up();}
    }
  }
  async function forward(){
    if(pointer){
      const r=await p.locator("[data-bell-move=up]").boundingBox();
      await pointer.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});
    }else{await canvas.focus();await p.keyboard.down("KeyW");}
    try{await p.waitForFunction(()=>window.__nativeLevelTable.z>-.65);}finally{
      if(pointer)await pointer.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      else await p.keyboard.up("KeyW");
    }
  }
  async function use(id){
    const target=await p.evaluate(id=>LevelTableSpace.targets(State.flag("level-table-v1")).find(v=>v.id===id),id);
    a.ok(target,id);
    const v=await get(),x=target.x-v.x,z=target.z-v.z;
    await aim(Math.atan2(x,z),Math.atan2(target.y-v.eyeY,Math.hypot(x,z)));
    if(id==="keep")a.equal((await get()).filed,false,"a camera drag must not collect the wax");
    try{await p.waitForFunction(id=>window.__nativeLevelTable.focus===id,id,{timeout:5000});}catch(e){console.error("NO TARGET",id,target,await get());throw e;}
    if(pointer)await p.locator("[data-bell-use]").tap();else await p.keyboard.press("KeyE");
  }
  async function roll(d,expected){
    await use("roll-"+d);
    await p.waitForFunction(({p,m,c})=>{const s=window.__nativeLevelTable;return s.at===p&&s.stamp===m&&s.caught===c&&!s.rolling;},expected,{timeout:9000});
  }
  await forward();
  if(touch){
    a.ok((await canvas.boundingBox()).width<=360);
    const d=correct[0],to=rollTo(chart,start,d);
    await roll(d,{p:to,m:chart[to].mark,c:false});
    await shot("level-native-portrait-touch");
    a.deepEqual(errors,[]);console.log("PASS 360×800 real touch movement, look and examine");return;
  }
  // The short audio/visual feedback can finish before SwiftShader completes
  // the next rendered frame. Observe it before turning the final rail.
  const drainCue=await p.evaluateHandle(()=>({seen:new Promise(resolve=>{
    const el=document.querySelector("[data-bell-view-cue]");
    const mo=new MutationObserver(()=>{
      if(!el.textContent.includes("returns the ball"))return;
      mo.disconnect();resolve(true);
    });
    mo.observe(el,{subtree:true,childList:true,characterData:true});
    setTimeout(()=>{mo.disconnect();resolve(false);},30000);
  })}));
  let pos=start,mark=-1;
  for(let i=0;i<incorrect.length;i++){
    pos=rollTo(chart,pos,incorrect[i]);if(chart[pos].mark>=0)mark=chart[pos].mark;
    const drain=i===incorrect.length-1;
    await roll(incorrect[i],{p:drain?start:pos,m:drain?-1:mark,c:false});
  }
  a.equal(await drainCue.evaluate(x=>x.seen),true,"wrong catch gives the return-pipe cue");
  await drainCue.dispose();
  pos=start;mark=-1;
  const d=correct[0],to=rollTo(chart,start,d);
  await roll(d,{p:to,m:chart[to].mark,c:false});
  await use("wash");await p.waitForFunction(start=>window.__nativeLevelTable.at===start&&window.__nativeLevelTable.stamp===-1,start);
  for(const [i,d] of correct.entries()){
    pos=rollTo(chart,pos,d);if(chart[pos].mark>=0)mark=chart[pos].mark;
    await roll(d,{p:pos,m:mark,c:i===correct.length-1});
    if(i===1){
      await shot("level-native-in-play");
      await p.keyboard.press("Escape");await canvas.waitFor({state:"detached"});
      await p.reload();await p.locator("#btn-continue").click();await wait("levelbench");
      a.equal(Number(await tray().getAttribute("data-level-at")),pos);
      await open();
    }
  }
  await use("keep");await p.waitForFunction(()=>window.__nativeLevelTable.filed);
  await aim(0,-.08);await canvas.focus();await p.keyboard.down("KeyS");
  try{await p.waitForFunction(()=>!document.querySelector(".bell-walk canvas"));}finally{await p.keyboard.up("KeyS");}
  a.equal(await p.evaluate(()=>State.get().room),"levelbench");
  a.ok(await p.evaluate(()=>LevelTableRoom.receipt()));
  a.deepEqual(errors,[]);console.log("PASS full first-person solve, wrong catch, manual wash, reload, receipt and walked exit");
 }finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});try{for(const m of (process.env.H17_NATIVE_MODES||"fallback,desktop,touch").split(","))await test(b,m);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
