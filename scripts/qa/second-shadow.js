"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
const {visitSecondShadow}=require("../walk/second-shadow"),url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const out=process.env.HOUSE17_SECOND_SHADOW_PROOF;
async function test(b,mode,seed,q){
 const phone=mode==="phone",standard=mode==="standard",legacy=mode==="legacy";
 const p=await b.newPage({viewport:phone?{width:360,height:800}:{width:1280,height:800},hasTouch:phone,isMobile:phone,reducedMotion:"reduce"});
 p.setDefaultTimeout(11000);
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url());});
 const apply=l=>phone?l.tap():mode==="mouse"?l.click():l.press("Enter");
 const n=id=>p.locator(`#scene-holder > svg #hotspots [data-hs="${id}"]`);
 const hit=(_,id)=>apply(n(id));
 const ready=room=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning(),room);
 const shot=async(_,name)=>{
   if(out&&mode==="mouse"){
    await p.mouse.move(1267,778);await p.evaluate(()=>document.activeElement?.blur());
    await p.screenshot({path:out+"/"+name+".png",animations:"disabled"});
   }
 };
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await apply(p.locator(standard?"#btn-new":"#btn-full-survey"));await ready("porch");
   await p.evaluate(({seed,q,legacy})=>{
     State.setFlags({entered:true,"roster-filed":true,"report-line":true,"report-carbon":true,annexProof:true,signalReturnComplete:true});
     State.get().investigation.encounter="restored";State.get().counts.code=String(seed);
     if(legacy)delete State.get().flags.secondShadowRequired;
     const m=NameSiding,e=m.edition(seed),s=m.restore({swatches:15,brass:63},e);
     for(const step of m.path(e))m.act(s,e,"move",step);
     m.act(s,e,"lift");m.act(s,e,"send");State.setFlag("name-siding",s);
     Settings.set("quality",q);Settings.set("master",0);Settings.set("fog",false);
     State.setRoom("nameoffice");State.save();Rooms.render();Game.refreshHUD();
   },{seed,q,legacy});
   await ready("nameoffice");
   a.equal(await n("ss-entry").count(),standard||legacy?0:1);
   a.equal(await n("ns-back").count(),1);
   if(standard||legacy){a.equal(await p.evaluate(()=>SecondShadowRoom.pending()),false);a.deepEqual(errs,[]);console.log("PASS "+mode+" unaffected");return;}
   a.equal(await p.evaluate(()=>SecondShadowRoom.pending()),true);
   await visitSecondShadow(p,hit,shot,{apply,wrong:true,resume:true,direct:phone?null:mode});
   a.equal(await p.evaluate(()=>SecondShadowRoom.pending()),false);
   a.equal(await n("ns-back").count(),1);
   const elapsed=await p.evaluate(()=>State.get().chapterMs["The Second Shadow"]);
   a.ok(elapsed>0);
   a.deepEqual(errs,[]);
   console.log("PASS "+mode+" "+q+" two observable shadows, two exposures, hot lamp recovery, Continue, report evidence");
 }catch(e){console.error("Browser errors",errs);throw e;}finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [m,s,q] of [["mouse",4021,"high"],["keyboard",9066,"medium"],["phone",1293,"low"],["legacy",8274,"high"],["standard",6742,"low"]])await test(b,m,s,q);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
