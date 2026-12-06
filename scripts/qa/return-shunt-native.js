"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_SHUNT_NATIVE;
const Scale=require("../../src/engine/ReturnShuntSpace");
async function boot(p,touch=false,edition=4229){
 await p.addInitScript(()=>{window.__QA__=true;});
 await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
 await p.locator("#btn-full-survey")[touch?"tap":"click"]();
 await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning());
 await p.evaluate(({touch,edition})=>{
   for(const [k,v] of Object.entries({quality:touch?"low":"high",reducedMotion:touch,fog:false,tiredness:false,master:0}))Settings.set(k,v);
   State.get().counts.code=String(edition);State.setFlag("entered");
   State.setFlag("tether-court",{items:{witness:"inventory"},next:2,tethers:true});
   const m=LongWard(PardonMeter,LongWardGeometry),s=m.fresh(0);
   Object.assign(s,{slat:true,felt:true,rubbed:true,hingeSeen:true,attached:true,crossed:true,proof:true,bed:0});
   State.setFlag("long-ward",m.pack(s));State.setRoom("longrecord");Dialogue.clear();Rooms.render();Game.refreshHUD();
 },{touch,edition});
 await p.locator('[data-hs="rs-entry"]')[touch?"tap":"click"]();
 await p.waitForFunction(()=>State.get().room==="shuntworks"&&!Rooms.transitioning());
}
async function desktop(b,materials=false){
 const p=await b.newPage({viewport:{width:1280,height:800}});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
 const face=p.locator("#scene-holder .hotspot[data-hs=rs-world]"),canvas=p.locator(".bell-walk canvas");
 const get=()=>p.evaluate(()=>window.__shuntNative||null);
 const wait=(fn,input)=>p.waitForFunction(fn,input,{polling:23,timeout:13000});
 const shot=async id=>{if(out)await canvas.screenshot({path:out+"/"+id+".png"});};
 try{
  await boot(p);
  const tiers=await p.evaluate(()=>{
   const M=ReturnShunt(HouseDirector),s=M.initial("shuntworks"), t={s,e:M.edition(4229)};
   return ["high","medium","low"].map(q=>ReturnShuntNativeArt.mesh.buildMesh(t,q).pos.length/9);
  });
  assert.ok(tiers[0]>tiers[1]&&tiers[1]>tiers[2],"lower graphics tiers draw fewer detail triangles");
  await face.click();await canvas.waitFor();
  await wait(()=>window.__shuntNative);
  function wrap(v){return ((v+Math.PI)%(2*Math.PI)+2*Math.PI)%(Math.PI*2)-Math.PI;}
  async function aim(yaw,pitch){
    pitch=Math.max(-1,Math.min(1,pitch));
    const r=await canvas.boundingBox();
    for(let i=0;i<8;i++){
      const a=await get();
      const y=wrap(yaw-a.yaw),t=pitch-a.pitch;
      if(Math.abs(y)<.012&&Math.abs(t)<.012)return;
      const X=Math.max(-r.width*.38,Math.min(r.width*.38,y/.008));
      const Y=Math.max(-r.height*.37,Math.min(r.height*.37,-t/.006));
      const x=r.x+r.width*.50,z=r.y+r.height*.50;
      await p.mouse.move(x,z);await p.mouse.down();await p.mouse.move(x+X,z+Y,{steps:3});await p.mouse.up();
      await p.waitForTimeout(27);
    }
    throw Error("Aim drift at "+JSON.stringify(await get())+"; "+errs.join("; "));
  }
  async function walk(key,target){
    await aim(0,-.10);const now=await get(),forward=target>now[key];
    if(Math.abs(target-now[key])<.045)return;
    const movement=key==="x"?(forward?"KeyD":"KeyA"):(forward?"KeyW":"KeyS");
    let failure;
    for(let retry=0;retry<6;retry++){
      await canvas.focus();
      await p.keyboard.down(movement);
      try{
        await p.waitForFunction(({key,target,forward})=>forward?window.__shuntNative[key]>=target:window.__shuntNative[key]<=target,
          {key,target,forward},{polling:25,timeout:2700});
        return;
      }catch(e){failure=e;}finally{await p.keyboard.up(movement);}
    }
    throw Error("Walk blocked for "+key+" to "+target+" from "+JSON.stringify(await get())+": "+failure);

  }
  async function point(name,where){
    const go=Scale.points.find(q=>(q.id===name||name.startsWith("mark-")&&q.id==="mark")&&q.room===where);
    assert.ok(go,name);
    const at=await get(),x=go.x-at.x,z=go.z-at.z,y=go.y-at.eyeY;
    await aim(Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z)));
    const actual=(await get()).status;
    if(name==="mark-any")return actual;
    if(actual!==name)throw Error("Expected "+name+", saw "+actual+" "+JSON.stringify(await get()));
    await p.keyboard.press("KeyE");await p.waitForTimeout(35);
  }
  async function baffle(){
    if(Math.abs((await get()).x)>1.08)await walk("z",-.42);
    // Approach side of the tall plate; straight ahead is physically blocked.
    await walk("x",-.98);await walk("z",1.34);await walk("x",.08);await walk("z",3.61);
    await walk("x",1.26);await walk("z",5.01);await walk("x",-.27);
  }
  async function deskAt(x){
    if((await get()).covered)await p.keyboard.press("KeyC");
    await walk("x",1.25);await walk("z",3.54);await walk("x",.06);await walk("z",1.39);
    await walk("x",-1.06);await walk("z",-.74);await walk("x",x);
  }
  if(materials){
    await baffle();await p.keyboard.press("KeyC");await wait(()=>window.__shuntNative.covered);
    await point("wind",Scale.cover);await wait(()=>State.flag("return-shunt")?.winding);
    await shot("05-native-woven-baffle");
    assert.equal(await canvas.evaluate(n=>n.getContext("webgl").getError()),0);
    assert.deepEqual(errs,[]);return console.log("PASS native baffle materials at all tiers and real crouched cover");
  }
  await walk("x",-1.11);await walk("z",-.42);await walk("x",-4.37);
  const westMark=await point("mark-any",Scale.west);
  await walk("x",4.36);
  const eastMark=await point("mark-any",Scale.east);
  const tone=(westMark||eastMark||"").replace(/^mark-/,"");assert.ok(["cup","reed"].includes(tone));console.log("looked at both scales");
  await baffle();await point("wind",Scale.cover);await deskAt(-.48);
  await point("trip",Scale.desk);console.log("trip state",JSON.stringify(await get()));await wait(()=>window.__shuntNative.phase==="missing");
  const absent=(await get()).gone,side=absent===Scale.east?1:-1;
  await walk("x",side*1.25);await walk("z",-.42);await aim(side*Math.PI/2,0);
  await p.keyboard.down("KeyW");await p.waitForTimeout(1050);await p.keyboard.up("KeyW");
  assert.ok((await get()).x*side<2.62-Scale.radius+.005,"solid through the old doorway");
  await walk("x",side*1.05);await aim(side*Math.PI/2,-.05);await shot("01-solid-returned-wall");console.log("closed jamb confirmed");
  // If standing at the left edge, first move away from the solid wall.
  await baffle();await p.keyboard.press("KeyC");
  await wait(()=>window.__shuntNative.covered);
  await point(tone,Scale.cover);await wait(()=>window.__shuntNative.visible);
  const who=(await get()).visible;console.log("weight on bay scale");
  await deskAt(.30);await point("swap",Scale.desk);console.log("swap state",JSON.stringify(await get()));
  await wait(()=>window.__shuntNative.phase==="traded");assert.equal((await get()).visible,null);
  await walk("x",side*1.29);await walk("z",-.42);await walk("x",side*4.47);
  await point("lift",absent);await wait(()=>State.flag("return-shunt")?.sheet);
  await shot("02-scale-impression");
  // Come back around the desk, never through the central body.
  await walk("x",side*1.23);await walk("z",-.90);await walk("x",.01);
  await point("return",Scale.desk);await wait(()=>window.__shuntNative.phase==="echo-returned");
  assert.deepEqual((await get()).visible,who,"same location, facing and pose");
  const other=-side;
  await walk("x",other*1.61);await walk("z",-.09);
  await aim(other*Math.PI/2,0);await shot("03-same-runner-returns");
  if(out&&process.env.HOUSE17_SHUNT_CLIP){
    const cdp=await p.context().newCDPSession(p),frames=[];
    cdp.on("Page.screencastFrame",({data,metadata,sessionId})=>{
     cdp.send("Page.screencastFrameAck",{sessionId}).catch(()=>{});
     frames.push({data,at:metadata.timestamp??Date.now()/1000});
    });
    await cdp.send("Page.startScreencast",{format:"jpeg",quality:79,maxWidth:960,maxHeight:600});
    await p.waitForTimeout(420);
    const before=await get();await p.keyboard.down("KeyS");
    try{await p.waitForTimeout(720);}finally{await p.keyboard.up("KeyS");}
    const after=await get();assert.ok(Math.hypot(before.x-after.x,before.z-after.z)>.25);
    await p.waitForTimeout(510);await cdp.send("Page.stopScreencast");await cdp.detach();
    assert.ok(frames.length>=5);
    await fs.mkdir(out+"/frames",{recursive:true});
    const times=await Promise.all(frames.map(async({data,at},k)=>{
     const png="frame-"+String(k).padStart(3,"0")+".jpg";await fs.writeFile(out+"/frames/"+png,Buffer.from(data,"base64"));return {png,at};
    }));
    await fs.writeFile(out+"/frames/seconds.json",JSON.stringify(times));
    await walk("x",other*1.61);await walk("z",-.09);
  }
  await point(other>0?"verify-east":"verify-west",Scale.desk);
  await baffle();await walk("x",.38);await point("file",Scale.cover);await wait(()=>window.__shuntNative.done);
  await deskAt(-.10);await walk("x",.10);
  await aim(0,-.10);await p.keyboard.down("KeyS");
  try{await wait(()=>State.get().room==="longrecord"&&!Rooms.transitioning());}
  finally{await p.keyboard.up("KeyS");}
  assert.equal(await p.evaluate(()=>State.flag("return-shunt").done),true);
  assert.deepEqual(errs,[]);
  console.log("PASS actual native walking, solid missing jamb, band identity, evidence, cover and exit");
 }finally{await p.close();}
}
async function alternative(b,lost){
 const p=await b.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 try{
  if(lost)await p.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(s,...opts){return s.startsWith("webgl")?null:original.call(this,s,...opts);};
  });
  await boot(p,true,4231);
  await p.locator('[data-hs="rs-world"]').tap();
  if(lost){
   assert.equal(await p.locator(".bell-walk canvas").count(),0);
   await p.locator('[data-hs="rs-go-shunteast"]').tap();
   await p.waitForFunction(()=>State.get().room==="shunteast"&&!Rooms.transitioning());
   console.log("PASS touch fallback without WebGL still uses the live bay");
  }else{
   const stage=p.locator(".bell-walk");await stage.waitFor();
   const move=stage.getByRole("button",{name:"Walk forward",exact:true}),rect=await move.boundingBox();
   const cdp=await p.context().newCDPSession(p);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]});
   try{await p.waitForFunction(()=>window.__shuntNative?.z>-1.45);}
   finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
   assert.equal(await stage.evaluate(e=>e.scrollWidth<=e.clientWidth),true);
   console.log("PASS portrait native controls remain inside the dialog");
  }
 }finally{await p.close();}
}
(async()=>{
 if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  if(process.argv.includes("--materials"))await desktop(b,true);
  else{await alternative(b,false);await alternative(b,true);await desktop(b);}
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
