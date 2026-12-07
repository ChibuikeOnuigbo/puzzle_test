"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises"),sharp=require("sharp");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_LANTERN_PROOF;
async function run(b,touch){
 const p=await b.newPage({viewport:{width:touch?360:1200,height:800},reducedMotion:"reduce",isMobile:touch,hasTouch:touch});
 const err=[];p.on("pageerror",e=>err.push(e.message));p.on("console",m=>{if(m.type()==="error")err.push(m.text());});
 const use=l=>touch?l.tap():l.click();
 await p.addInitScript(()=>window.__QA__=true);
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  await p.evaluate(touch=>{
   Settings.set("quality",touch?"low":"high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   State.setFlag("entered");State.get().counts.code="1413";const e=PinPocket.edition(1413);
   for(let axis=0;axis<2;axis++)for(let turn=0;turn<4;turn++){
    const s={source:true,seen:true,axis,closed:true,turn,held:true,done:true};
    if(PinPocket.init(e,s).done)State.setFlag("pin-pocket-v1",s);
   }
   State.setFlag("coat-shade-v1",{coat:2,stop:2,reverse:true});State.setRoom("coatrail");Rooms.render();Game.refreshHUD();
  },touch);
  await use(p.locator('#hotspots [data-hs="coat-walk"]'));
  await p.locator(".bell-walk canvas").waitFor();
  const cv=p.locator(".bell-walk canvas");
  const btn=p.getByRole("button",{name:"Lantern",exact:true});
  await p.waitForFunction(()=>window.__coatWalk?.lamp===true);
  const before=await p.evaluate(()=>{const {x,z,yaw,pitch,stop,reverse}=window.__coatWalk;return {x,z,yaw,pitch,stop,reverse};});
  const snap=async k=>cv.screenshot(out?{path:out+"/"+(touch?"phone":"desktop")+"-lantern-"+k+".png"}:{});
  const A=await snap("on");
  if(touch)await btn.tap();else await p.keyboard.press("KeyF");
  await p.waitForFunction(()=>window.__coatWalk?.lamp===false);
  const B=await snap("off");
  a.equal(await btn.getAttribute("aria-pressed"),"false");
  a.deepEqual(await p.evaluate(()=>{const {x,z,yaw,pitch,stop,reverse}=window.__coatWalk;return {x,z,yaw,pitch,stop,reverse};}),before);
  const decode=await Promise.all([A,B].map(img=>sharp(img).resize(256,144,{fit:"fill"}).removeAlpha().raw().toBuffer()));
  let warm=0,main=0;
  for(let y=0;y<144;y++)for(let x=0;x<256;x++){
   const i=3*(y*256+x),r=decode[0][i]-decode[1][i],blue=decode[0][i+2]-decode[1][i+2];
   if(r>10&&r>blue+3){warm++;if(x>85&&x<185&&y>30&&y<110)main++;}
  }
  a.ok(warm>150&&main>30,"the actual world, not just the visible cage, receives warm light");
  await use(p.getByRole("button",{name:"Room view",exact:true}));await cv.waitFor({state:"hidden"});
  a.equal(await p.evaluate(()=>State.get().room),"coatrail");
  a.deepEqual(err,[]);
  console.log("PASS",touch?"portrait touch":"desktop",warm,main,"warm pixels; visible lamp toggle and unchanged aim/state");
 }finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await run(b,false);await run(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
