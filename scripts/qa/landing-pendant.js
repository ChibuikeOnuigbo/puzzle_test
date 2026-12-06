"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises"),sharp=require("sharp");
const F=require("../../src/engine/FixedLanding"),G=require("../../src/engine/CagedPendant");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_PENDANT_PROOF;
const here=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
const t=F.session(17);
const positions=F.taps.flatMap(l=>F.taps.flatMap(r=>[true,false].map(v=>({left:l,right:r,bridge:v})))).find(s=>F.matching(s,t.e));
async function visit(b,q,side){
 const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});
 p.setDefaultTimeout(12000);const faults=[];p.on("pageerror",e=>faults.push(e.message));p.on("response",r=>{if(!r.ok())faults.push(r.url());});
 const canvas=p.locator(".bell-walk-stage canvas");
 await p.addInitScript(()=>{window.__QA__=true;});
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await p.locator("#btn-full-survey").click();await here(p,"porch");
   await p.evaluate(({q,side,positions})=>{
     for(const [k,v]of Object.entries({quality:q,master:0,reducedMotion:true,fog:false,tiredness:false}))Settings.set(k,v);
     State.setFlag("entered");State.get().counts.code="17";State.setFlag("printmaker-survey",{sealed:true,opened:true});
     if(side==="tally")State.setFlag(FixedLanding.key,{...positions,open:true});
     const [x,y,z]=side==="tally"?[-.42,2.57,4.56]:[-1.34,2.58,.08],eyeX=x-.11,eyeZ=side==="tally"?3.46:z-1.55,dx=x-eyeX,dz=z-eyeZ;
     State.setFlag("fixed-landing-walk-pose",{x:eyeX,z:eyeZ,yaw:Math.atan2(dx,dz),pitch:Math.atan2(y-1.57,Math.hypot(dx,dz)),lamp:false});
     State.setRoom(side==="tally"?"landingwitness":"fixedlanding");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{q,side,positions});
   await p.locator('#scene-holder>svg > #hotspots [data-hs="fl-world"]').press("Enter");
   await p.waitForFunction(s=>window.__fixedLandingWalk?.room===s,side);
   const camera=await p.evaluate(()=>window.__fixedLandingWalk);
   a.equal(camera.lamp,false);
   a.ok(Math.abs(camera.x-(side==="tally"?-.53:-1.45))<.01);
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const img=await canvas.screenshot(out?{path:out+"/"+side+"-"+q+".png"}:{});
   const {data,info}=await sharp(img).raw().toBuffer({resolveWithObject:true});
   let bright=0,middle=0,less=0;
   // Low uses a different shading budget, so test separation rather than claiming identical exposure.
   const brightCut=q==="low"?84:133;
   for(let y=Math.floor(info.height*.38);y<info.height*.61;y++)for(let x=Math.floor(info.width*.40);x<info.width*.60;x++){
     const i=(y*info.width+x)*info.channels,r=data[i],g=data[i+1],b=data[i+2];
     const l=.2126*r+.7152*g+.0722*b;
     if(l>brightCut)bright++;else if(l<60)less++;else middle++;
   }
   a.ok(bright>120&&less>200&&middle>300,"glass, matte surround and cooler metal separated: "+JSON.stringify({q,side,bright,less,middle}));
   a.equal(await p.locator(".bell-walk-popup [data-bell-toggle]").getAttribute("aria-pressed"),"false");
   await p.locator(".bell-walk-popup").getByRole("button",{name:"Room view"}).press("Enter");
   await here(p,side==="tally"?F.proof:F.room);
   console.log("PASS",side,q,G.sizes[q]+"-facet ceiling fixture renders with the flashlight off");
 }finally{await p.close();a.deepEqual(faults,[]);}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,
 args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const [q,side] of [["high","glass"],["medium","glass"],["low","glass"],["high","tally"]])await visit(b,q,side);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
