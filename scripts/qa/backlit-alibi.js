"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const R=require("../../src/engine/StilledReel"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_ALIBI_PROOF;
async function test(b,mode){
 const mobile=mode==="phone",key=mode==="key",standard=mode==="standard";
 const p=await b.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce",
   ...(out&&mode==="mouse"&&process.env.HOUSE17_ALIBI_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(String(e)));p.on("console",c=>{if(c.type()==="error")errors.push(c.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>mobile?l.tap():key?l.press("Enter"):l.click(),spot=id=>p.locator('#hotspots [data-hs="ba-'+id+'"]');
 const where=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const shot=async id=>{if(out&&mode!=="key")await p.screenshot({path:out+"/"+mode+"-"+id+".png"});};
 const d=(kind,i)=>p.locator('[data-ba-'+kind+'="'+i+'"]').getAttribute("d");
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await where("porch");
   const seed=mobile?4203:key?4506:4121,e=R.edition(seed),mark=1<<e.stale;
   await p.evaluate(({seed,mode})=>{
     Settings.set("quality",mode==="phone"?"low":mode==="key"?"medium":"high");Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.setFlag("mile-of-rain",{proof:true});State.setFlag("transom-watch",{proof:true,opened:true});State.get().counts.code=String(seed);State.setRoom("reelbay");Rooms.render();Game.refreshHUD();
   },{seed,mode});
   await where("reelbay");a.equal(await spot("in").count(),0);
   await p.evaluate(r=>{
     State.setFlag("stilled-reel",r);
     Rooms.render();
   },{feed:e.stale,earlySeen:mark,lateSeen:mark,sample:{feed:e.stale,slot:e.actual[e.stale]},filed:true});
   if(standard){a.equal(await spot("in").count(),0);await p.evaluate(()=>Rooms.goto("backlitalibi"));await where("reelbay");a.deepEqual(errors,[]);return;}
   a.equal(await spot("in").count(),1);
   await use(p.locator("#nav-right"));await where("backlitalibi");
   const left=p.locator("#v_ba-out"),[x,y,width,height]=(await left.getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(verify({x,y,width,height},{left:105,top:74,right:1175,floor:503}),[]);
   a.equal(await p.locator('[data-doorway-projection="reelbay"]').count(),1);
   a.equal(await p.locator("#ba-plaster image").count(),mobile?0:1);
   await use(spot("expose"));a.match(await p.locator("#room-feedback").textContent(),/lamp is still off/);
   await use(spot("arm"));a.equal(await p.locator("[data-ba-shadow]").count(),2);
   const before0=await d("shadow",0),before1=await d("shadow",1);
   await use(spot("lamp"));
   a.notEqual(await d("shadow",0),before0);a.notEqual(await d("shadow",1),before1);
   await use(spot("expose"));a.match(await p.locator("#room-feedback").textContent(),/edges still don’t match/);
   await shot("two-shadows");
   const seen=[];
   for(let l=0;l<3;l++){
     for(let j=0;j<3;j++){
       for(let k=0;k<3;k++){
         const first=await d("shadow",0)===await d("registration",0),second=await d("shadow",1)===await d("registration",1);
         seen.push([first,second]);
         if(first&&second)break;
         await use(spot("b"));
       }
       if(seen.at(-1).every(Boolean))break;
       await use(spot("a"));
     }
     if(seen.at(-1).every(Boolean))break;
     await use(spot("lamp"));
   }
   a.deepEqual(seen.at(-1),[true,true]);
   a.match(await p.locator("[data-ba-reading]").getAttribute("aria-label"),/Near shadow on its registration, far shadow on its registration/);
   await shot("aligned");
   await use(spot("expose"));await use(spot("take"));
   a.match(await p.evaluate(()=>BacklitAlibiRoom.journal()),/second pair of shoulders/);
   const ms=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Backlit Alibi"];});a.ok(ms>0);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await where("backlitalibi");
   a.ok(await p.evaluate(ms=>State.get().chapterMs["The Backlit Alibi"]>=ms,ms));
   a.equal(await spot("take").count(),0);
   await use(spot("out"));await where("reelbay");
   a.equal(await p.locator('[data-hs="reel-booth"]').count(),1);
   a.deepEqual(errors,[]);console.log("PASS",mode,"both live shadows, ordinary return, filed witness and Continue");
 }finally{const v=p.video();await p.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["standard","mouse","phone","key"])await test(b,mode);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
