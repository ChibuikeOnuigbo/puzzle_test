"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {firstPerson}=require("./first-person-driver"),B=require("../../src/engine/WardBedMesh"),G=require("../../src/engine/LongWardGeometry");
const out=process.env.HOUSE17_BED_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function play(browser,quality){
 const touch=quality==="low",page=await browser.newPage({viewport:{width:touch?360:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),errs=[];
 const box=page.locator(".bell-walk"),d=firstPerson(page,box,"__wardGiantPose",{touch});
 page.on("pageerror",e=>errs.push(e.message));page.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url());});
 page.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
 await page.addInitScript(()=>window.__QA__=true);
 const shot=async name=>{if(out)await d.canvas.screenshot({path:out+"/ward-bed-"+quality+"-"+name+".png"});};
 try{
  await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});await d.use(page.locator("#btn-full-survey"));
  await d.wait(()=>State.get().room==="porch"&&!Rooms.transitioning());
  await page.evaluate(q=>{
   Settings.set("quality",q);Settings.set("master",0);Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("tiredness",false);
   State.setFlags({entered:true,"tether-court":{items:{witness:"inventory"},next:2,tethers:true}});
   const m=LongWard(PardonMeter,LongWardGeometry),s=m.fresh(12);
   Object.assign(s,{slat:true,felt:true,rubbed:true,hingeSeen:true,attached:true,crossed:true,bed:1});
   State.setFlag("long-ward",m.pack(s));State.setRoom("longbed");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },quality);
  await d.use(page.locator('#hotspots [data-hs="lw-world"]'));
  await d.canvas.waitFor();await d.wait(()=>window.__wardGiantPose?.bedFaces>0);
  a.equal((await d.state()).bedFaces,B.draw(()=>{},G.bed(1),quality));
  await d.look(0,.75,.77);await shot("initial");
  await d.hold(()=>window.__wardGiantPose?.z>-.67);
  await d.wait(()=>document.querySelector("[data-bell-view-cue]")?.textContent.includes("Drag the bed"));
  if(touch)await d.use(box.getByRole("button",{name:"Examine",exact:true}));
  else await page.keyboard.press("KeyR");
  await d.wait(()=>window.__wardGiantPose?.bedStop===2);
  const right=G.bed(2);
  await d.look(right.x,right.z,.73);await shot("moved");
  await d.use(page.getByRole("button",{name:"Room view",exact:true}));await box.waitFor({state:"hidden"});
  a.equal(await page.evaluate(()=>State.flag("long-ward").bed),2);
  a.deepEqual(errs,[]);
  console.log("PASS native moving caster assembly",quality,"real controls, shared physical bounds, retained position");
 }finally{await page.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const q of ["high","medium","low"])await play(b,q);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
