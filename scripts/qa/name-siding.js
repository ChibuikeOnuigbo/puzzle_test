"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
const {visitNameSiding}=require("../walk/name-siding"),url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const out=process.env.HOUSE17_NAME_SIDING_PROOF;
async function test(b,mode,seed,q){
 const touch=mode==="phone",standard=mode==="standard",legacy=mode==="legacy";
 const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:touch?"reduce":"no-preference"});
 p.setDefaultTimeout(9000);
 const errors=[];p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("pageerror",e=>errors.push(String(e)));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const apply=l=>touch?l.tap():mode==="mouse"?l.click():l.press("Enter");
 const n=id=>p.locator(`#scene-holder>svg #hotspots [data-hs="${id}"]`),hit=(_,id)=>apply(n(id));
 const ready=id=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning(),id);
 const shot=async(_,name)=>{if(out&&mode==="mouse"){await p.mouse.move(1267,791);await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/"+name+".png",animations:"disabled"});}};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await apply(p.locator(standard?"#btn-new":"#btn-full-survey"));await ready("porch");
   await p.evaluate(({seed,q,legacy})=>{
      Settings.set("quality",q);Settings.set("master",0);Settings.set("fog",false);Settings.set("reducedMotion",q==="low");
      if(legacy)delete State.get().flags.nameSidingRequired;
      State.setFlags({entered:true,"roster-filed":true,"report-line":true,"report-carbon":true,annexProof:true,signalReturnComplete:true});
      State.get().investigation.encounter="restored";State.get().counts.code=String(seed);
      State.setRoom("nightroster");State.save();Rooms.render();Game.refreshHUD();
   },{seed,q,legacy});
   await ready("nightroster");
   a.equal(await n("ns-entry").count(),legacy||standard?0:1);
   // The ordinary exit belongs to the roster, not the new survey request.
   a.equal(await n("roster-back").count(),1);
   if(legacy||standard){a.deepEqual(errors,[]);console.log("PASS "+mode+" unaffected");return;}
   const size=await visitNameSiding(p,hit,shot,{apply,wrong:true,resume:true,observeMotion:touch?"off":"on"});
   a.equal(await p.evaluate(()=>NameSidingRoom.pending()),false);
   a.ok(await p.evaluate(()=>NameSidingRoom.receipt()));
   a.deepEqual(errors,[]);
   console.log("PASS "+mode+" "+q+" "+size+" moves using live plaques, blocked evidence, reset, Continue and shipment");
 }catch(error){console.error("Browser errors:",errors);console.error(await p.locator("#scene-holder").evaluate(el=>el.innerHTML.slice(0,600)));throw error;}finally{await p.close();}
}
(async()=>{if(out)fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{for(const [mode,seed,q]of [["mouse",3820,"high"],["keyboard",4578,"medium"],["phone",8419,"low"],["legacy",7291,"high"],["standard",5569,"low"]])await test(b,mode,seed,q);}
finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
