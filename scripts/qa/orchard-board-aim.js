"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const expected=process.env.HOUSE17_ORCHARD_BASELINE?"retreat":"remove";
 try{
 for(const phone of [false,true]){
  const mode=phone?"portrait touch":"desktop keyboard";
  const page=await browser.newPage({viewport:phone?{width:360,height:790}:{width:1280,height:720},hasTouch:phone,isMobile:phone,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const box=page.locator(".bell-walk");
  await page.addInitScript(()=>window.__QA__=true);
  await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
  await page.locator("#loader").waitFor({state:"hidden"});
  if(phone)await page.locator("#btn-full-survey").tap();else await page.locator("#btn-full-survey").click();
  await page.waitForFunction(()=>!Rooms.transitioning()&&State.get().room==="porch");
  await page.evaluate(phone=>{
   const M=OrchardRunoff,S=OrchardRunoffSpace;
   Settings.set("quality",phone?"low":"high");Settings.set("reducedMotion",true);Settings.set("master",0);
   const t=M.session(0,{n:1,on:[0,null]});
   const p=S.station(t.e,t.s.n),d=S.deck(t.e,0);
   const x=p.x+.12,z=p.z,eyeY=1.6;
   const dx=p.x-d.u[0]*.32-d.v[0]*.14-x;
   const dz=p.z-d.u[1]*.32-d.v[1]*.14-z;
   const yaw=Math.atan2(dx,dz),pitch=Math.atan2(p.level+.013-eyeY,Math.hypot(dx,dz));
   if(t.s.on[0]!==0||!S.canLift(t.e,t.s,{x,z},0))throw Error("legal replay scene required");
   window.fixtureOrchard=t;
   const old=BellView.open;
   BellView.open=(api,scene)=>old({...api,position:()=>({...api.position(),x,z,eyeY,yaw,pitch})},scene);
   try{OrchardRunoffNative.open(t);}finally{BellView.open=old;}
  },phone);
  await box.waitFor();
  await page.waitForFunction(()=>!!window.__runoffNative?.focus);
  a.equal((await page.evaluate(()=>window.__runoffNative.focus)).action,expected,mode);
  if(!process.env.HOUSE17_ORCHARD_BASELINE){
   if(process.env.HOUSE17_ORCHARD_PROOF&&!phone)await box.locator("canvas").screenshot({path:process.env.HOUSE17_ORCHARD_PROOF+"/board-top-live.png"});
   if(phone)await box.getByRole("button",{name:"Examine",exact:true}).tap();else await page.keyboard.press("KeyE");
   await page.waitForFunction(()=>window.__runoffNative?.on[0]===null);
   a.deepEqual(await page.evaluate(()=>[window.__runoffNative.at,window.fixtureOrchard.s.on]),[1,[null,null]],mode);
  }
  a.deepEqual(errors,[]);
  console.log(mode,expected,process.env.HOUSE17_ORCHARD_BASELINE?"read only":"lifted without moving player or replacing item");
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
