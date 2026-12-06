"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core");
const {solve}=require("../walk/second-shadow"),S=require("../../src/engine/SecondShadowSpace");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_SECOND_WALK;
async function boot(p,touch=false,seed=4021){
 await p.addInitScript(()=>{window.__QA__=true;});
 await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await p.locator("#btn-full-survey")[touch?"tap":"click"]();
 await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
 await p.evaluate(({seed,touch})=>{
  State.setFlags({entered:true,"roster-filed":true,"report-line":true,"report-carbon":true,annexProof:true,signalReturnComplete:true});
  State.get().investigation.encounter="restored";State.get().counts.code=String(seed);
  const m=NameSiding,e=m.edition(seed),s=m.restore({swatches:15,brass:63},e);
  for(const f of m.path(e))m.act(s,e,"move",f);m.act(s,e,"lift");m.act(s,e,"send");State.setFlag("name-siding",s);
  Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("fog",false);
  State.setRoom("nameoffice");State.save();Rooms.render();Game.refreshHUD();
 },{seed,touch});
 await p.locator('#scene-holder [data-hs="ss-entry"]')[touch?"tap":"click"]();
 await p.waitForFunction(()=>State.get().room==="shadowlanding"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
}
async function desktop(b){
 const p=await b.newPage({viewport:{width:1080,height:720},reducedMotion:"reduce"}),errs=[];
 p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
 const canvas=p.locator(".bell-walk canvas"),enter=p.locator('#scene-holder [data-hs="ss-walk"]');
 const cue=p.locator("[data-bell-view-cue]");
 const get=()=>p.evaluate(()=>window.__secondShadowWalk);
 const wait=(fn,inpt)=>p.waitForFunction(fn,inpt,{polling:25,timeout:12000});
 const shot=async key=>{if(out)await canvas.screenshot({path:out+"/"+key+".png"});};
 try{
  await boot(p);
  await p.evaluate(()=>Settings.set("quality","low"));
  const counts=await p.evaluate(()=>{
    const e=SecondShadow.edition(State.get().counts.code),s=SecondShadow.init(e);
    return ["high","medium","low"].map(q=>SecondShadowWalkArt.world.buildMesh({s,e},q).pos.length);
  });
  assert.ok(counts[0]>counts[1]&&counts[1]>counts[2]);
  await enter.click();await canvas.waitFor();await wait(()=>window.__secondShadowWalk);
  const wrap=y=>((y+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  async function aim(yaw,pitch){
   const r=await canvas.boundingBox();pitch=Math.max(-1,Math.min(1,pitch));
   for(let k=0;k<9;k++){
    const a=await get(),dx=wrap(yaw-a.yaw),dy=pitch-a.pitch;
    if(Math.abs(dx)<.018&&Math.abs(dy)<.018)return;
    const X=Math.max(-r.width*.40,Math.min(r.width*.40,dx/.008)),
     Y=Math.max(-r.height*.38,Math.min(r.height*.38,-dy/.006));
    const x=r.x+r.width*.50,y=r.y+r.height*.50;
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+X,y+Y,{steps:4});await p.mouse.up();
    await p.waitForTimeout(35);
   }
   throw Error("Aim drift "+JSON.stringify(await get())+" "+errs.join(";"));
  }
  async function walk(axis,target){
   await aim(0,-.09);
   const a=await get(),forward=target>a[axis];
   if(Math.abs(target-a[axis])<.044)return;
   const k=axis==="x"?(forward?"KeyD":"KeyA"):(forward?"KeyW":"KeyS");
   let prior=a[axis],stalled=0;
   for(let tries=0;tries<20+Math.ceil(Math.abs(target-prior)/.35);tries++){
    await canvas.focus();await p.keyboard.down(k);
    try{
     await p.waitForFunction(({a,t,f})=>{
       const r=window.__secondShadowWalk;return r&&(f?r[a]>=t:r[a]<=t);
     },{a:axis,t:target,f:forward},{polling:25,timeout:2700});
     return;
    }catch(e){
     const now=(await get())[axis];
     stalled=Math.abs(now-prior)<.035?stalled+1:0;prior=now;
     if(stalled>2)throw Error("Walk blocked "+axis+" "+target+" "+JSON.stringify(await get())+" "+e);
    }
    finally{await p.keyboard.up(k);}
   }
   throw Error("Walking control did not reach "+axis+" "+target+" "+JSON.stringify(await get()));
  }
  async function touch(name,target){
   const now=await get(),pnt=target??S.targets({
     positions:now.positions,set:now.set,lens:now.lens,read:now.read,done:now.done},now.room).find(v=>v.name===name);
   assert.ok(pnt,name);
   const dx=pnt.x-now.x,dz=pnt.z-now.z;
   await aim(Math.atan2(dx,dz),Math.atan2(pnt.y-now.eyeY,Math.hypot(dx,dz)));
   try{await wait(n=>window.__secondShadowWalk.focus===n,name);}
   catch{throw Error("Expected "+name+"; "+JSON.stringify(await get())+" target "+JSON.stringify(pnt));}
   await canvas.focus();await p.keyboard.press("KeyE");
   await p.waitForTimeout(55);
  }
  async function read(name){
   await touch(name);
   await cue.filter({hasText:/notch; from the left/}).waitFor();
   const t=await cue.textContent(),arr=t.match(/(\d(?:, \d)+)\./)[1].split(", ").map(Number);
   return /^Right/.test(t)?arr.reverse():arr;
  }
  await walk("z",.78);
  const straight=await read("read-square");await shot("01-real-square-sight");
  await walk("z",.02);await walk("x",-5.59);
  assert.equal((await get()).room,S.side);
  const raked=await read("read-raked");await shot("02-real-oblique-glass");
  const answer=solve([straight,raked]);console.log("observed both real views");
  await touch("take");await wait(()=>window.__secondShadowWalk.lens);
  await walk("x",5.52);assert.equal((await get()).room,S.bench);
  await walk("z",.88);await touch("fit");await wait(()=>window.__secondShadowWalk.set);
  await touch("expose");await touch("expose");
  await wait(()=>window.__secondShadowWalk.jammed);
  await shot("03-real-cooling-shade");await touch("dark");await wait(()=>!window.__secondShadowWalk.jammed);
  await walk("z",.17);
  for(const [i,n] of answer.entries()){
   const stop=S.slot(i,n);await touch(`slide-${i}-${n}`,stop);
   await wait(([row,n])=>window.__secondShadowWalk.positions[row]===n,[i,n]);
  }
  await walk("z",.89);await touch("expose");await wait(()=>window.__secondShadowWalk.read===1);
  await touch("axis");await wait(()=>window.__secondShadowWalk.mode===1);await touch("expose");
  await wait(()=>window.__secondShadowWalk.read===3);
  await shot("04-real-plate-aligned");await walk("z",-.36);await touch("lift");
  await wait(()=>window.__secondShadowWalk.done);
  await walk("z",.03);await walk("x",.08);
  await canvas.focus();await p.keyboard.down("KeyS");
  try{await wait(()=>State.get().room==="nameoffice"&&!Rooms.transitioning());}
  finally{await p.keyboard.up("KeyS");}
  assert.ok(await p.evaluate(()=>SecondShadowRoom.receipt()));
  assert.deepEqual(errs,[]);
  console.log("PASS native two sights, lenses, all blade targets, heat recovery, proof and walked exit");
 }finally{await p.close();}
}
async function alternative(b,lost){
 const p=await b.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 try{
  if(lost)await p.addInitScript(()=>{const gl=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,...a){return k.startsWith("webgl")?null:gl.call(this,k,...a);};
  });
  await boot(p,true,3483);await p.locator('[data-hs="ss-walk"]').tap();
  if(lost){
   assert.equal(await p.locator(".bell-walk canvas").count(),0);
   await p.locator('[data-hs="ss-go-shadowoblique"]').tap();
   await p.waitForFunction(()=>State.get().room==="shadowoblique"&&!Rooms.transitioning());
   assert.equal(await p.locator('#scene-holder [data-shadow-profile="raked"]').count(),1);
   console.log("PASS no-WebGL keeps the illustrated physical clue");
  }else{
   const stage=p.locator(".bell-walk");await stage.waitFor();
   const btn=stage.getByRole("button",{name:"Walk forward",exact:true}),r=await btn.boundingBox(),cdp=await p.context().newCDPSession(p);
   const pos={x:r.x+r.width/2,y:r.y+r.height/2};
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pos]});
   try{await p.waitForFunction(()=>window.__secondShadowWalk?.z>-1.42);}
   finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
   assert.equal(await stage.getAttribute("data-walk-portrait"),"true");
   assert.equal(await stage.evaluate(n=>n.scrollWidth<=n.clientWidth),true);
   console.log("PASS portrait touch motion and uncropped controls");
  }
 }finally{await p.close();}
}
(async()=>{
 if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await alternative(b,false);await alternative(b,true);await desktop(b);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
