"use strict";
const a=require("node:assert/strict"),{join}=require("node:path"),{mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core"),{returnControls}=require("../walk/ash-return-route");
const url=(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000").replace(/\/+$/,"")+"/";
const out=process.env.HOUSE17_LISTENING_PROOF, viewport={width:1050,height:680};
const hit='[data-hs="wing-listening"]';
async function entry(p,tap,mobile,wait=true){
 await p.goto(url+"?wingQA=1");
 await tap(p.locator("#btn-full-survey"));
 await p.evaluate(mobile=>{
   for(const key of ["entered","act2","basementPower","annexProof","signalReturnComplete","wing-pressure-foil"])State.setFlag(key);
   State.setRoom("study");Settings.set("tiredness",false);Settings.set("fog",false);
   if(mobile){Settings.set("quality","low");Settings.set("reducedMotion",true);Settings.set("master",0);}
   Rooms.render();
 },mobile);
 a.equal(await p.locator(hit).count(),0);
 await p.evaluate(()=>{State.setFlag("wing-erased-census");Rooms.render();});
 await tap(p.locator(hit));
 if(!wait)return null;
 const frame=p.locator(".campaign-wing-panel iframe");await frame.waitFor();
 return (await frame.elementHandle()).contentFrame();
}
async function play(browser,mobile){
 const view=mobile?{width:390,height:790}:viewport;
 const p=await browser.newPage({viewport:view,isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference"});
 const errors=[],notes=[];
 p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(14000);
 let controls;
 const tap=loc=>mobile?loc.tap():loc.click();
 const shot=async tag=>{if(out)await p.screenshot({path:join(out,(mobile?"touch-":"keyboard-")+tag+".png")});};
 try{
   const inner=await entry(p,tap,mobile);
   controls=await returnControls(p,inner,mobile,{driveTimeout:23000});
   const {canvas,turn,drive,nudge,read}=controls;
   await inner.waitForFunction(()=>getDeletedWingState()?.listening&&getDeletedWingState().frame>4);
   const use=()=>mobile?tap(inner.locator("#use")):canvas.press("e");
   const aim=async (x,z)=>{const s=await read();await turn(Math.atan2(x-s.x,z-s.z));};
   async function along(axis,target,{run=false,tolerance=.07}={}){
     await turn(axis==="x"?Math.PI/2:0);
     const x=(await read())[axis];
     if(Math.abs(x-target)>tolerance)await drive(x<target?"w":"s",axis,target,run&&x<target);
   }
   async function alignZ(lo,hi){
     await turn(0);
     for(let i=0;i<14;i++){
       const z=(await read()).z;
       if(z>=lo&&z<=hi)return;
       await nudge(z<lo?"w":"s");
     }
     const z=(await read()).z;
     a.ok(z>=lo&&z<=hi,"Native alignment did not land on the visible floor lane: "+z);
   }
   await shot("entry");
   await along("x",2.22);
   if(!mobile){
     await along("z",2.26);
     await aim(3.15,2.92);await use();
     a.ok((await read()).ring>0);notes.push("remote bell");
     await along("z",1.34);await alignZ(1.10,1.50);
     await along("x",10.84,{run:true});
     a.ok((await read()).ear.z>2.25,"listener followed the pipe and cleared the short lane");
   }else{
     await along("z",-2.40);
     await alignZ(-2.72,-2.35);
     await along("x",10.84,{run:true});
     a.equal((await read()).ring,0,"the carpet route never needs the bell");
     a.ok(Math.abs((await read()).ear.z-1.69)<.12,"the carpet left the listener in place");
   }
   let s=await read();notes.push("crossed");
   a.equal(s.caught,0);
   a.equal(s.error,0);
   await shot("far-lintel");
   // The far station is safe. Verify flat-copy rejection independently.
   await along("z",1.09);
   await along("x",12.99);await aim(13.91,1.13);await use();
   a.equal((await read()).listeningProof,false);
   await inner.locator("#trap-caption").filter({hasText:"Flat ink"}).waitFor();
   await along("z",-1.09);
   await aim(13.91,-1.13);await use();
   await p.waitForFunction(()=>CampaignWing.listened());
   s=await read();a.equal(s.listeningProof,true);
   await shot("raised-impression");
   await along("z",0);await alignZ(-.45,.45);
   await turn(Math.PI/2);
   if(mobile){
     const cdp=await p.context().newCDPSession(p),key=await inner.locator('[data-key="w"]').boundingBox();
     await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:key.x+key.width/2,y:key.y+key.height/2,id:7}]});
     try{await p.waitForFunction(()=>!CampaignWing.isOpen());}
     finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
   }else{
     await canvas.focus();await p.keyboard.down("w");
     try{await p.waitForFunction(()=>!CampaignWing.isOpen());}
     finally{await p.keyboard.up("w");}
   }
   a.equal(await p.evaluate(()=>State.get().room),"study");
   a.ok(await p.evaluate(()=>State.get().chapterMs["The Listening Vault"]>0));
   a.match(await p.evaluate(()=>CampaignWing.journal()),/six worker marks and one bell/);
   await p.reload();await tap(p.locator("#btn-continue"));
   a.equal(await p.evaluate(()=>CampaignWing.listened()&&CampaignWing.census()&&State.get().chapterMs["The Listening Vault"]>0),true);
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"native touch / low / reduced / carpet":"keyboard / WebGL / iron and bell","with visible proof, escape and reload");
 }catch(e){console.error("STATE",notes,await controls?.read().catch(()=>null),errors);throw e;}
 finally{await controls?.dispose()?.catch(()=>{});await p.close();}
}
async function fallback(browser){
 const p=await browser.newPage();
 try{
  await p.addInitScript(()=>{if(location.pathname.includes("/src/preview/")){const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==="webgl"?null:original.call(this,t,...a);};}});
  await entry(p,loc=>loc.click(),false,false);
  await p.getByText(/could not start WebGL/).waitFor();
  await p.getByRole("button",{name:"Back to Study"}).click();
  a.equal(await p.evaluate(()=>State.get().room==="study"&&!CampaignWing.isOpen()&&!CampaignWing.listened()),true);
  console.log("PASS no-WebGL fallback leaves the campaign usable");
 }finally{await p.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const args=new Set(process.argv.slice(2));
  if(args.has("--fallback-only"))await fallback(b);
  else{
    if(!args.has("--touch-only"))await play(b,false);
    if(!args.has("--keyboard-only"))await play(b,true);
    if(!args.size)await fallback(b);
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
