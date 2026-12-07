"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs"),{verify}=require("../../src/engine/DoorwayFit");
const R=require("../../src/engine/StilledReel"),M=require("../../src/engine/BacklitAlibi");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_TENSION_PROOF;
async function test(b,mode){
 const mobile=mode==="phone",key=mode==="key",standard=mode==="standard";
 const p=await b.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile,
   reducedMotion:mode==="mouse"?"no-preference":"reduce",
   ...(out&&mode==="mouse"&&process.env.HOUSE17_TENSION_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(String(e)));p.on("console",c=>{if(c.type()==="error")errors.push(c.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>mobile?l.tap():key?l.press("Enter"):l.click(),spot=id=>p.locator('#hotspots [data-hs="ts-'+id+'"]');
 const where=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const attr=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector("#scene-holder>svg")?.getAttribute("data-ts-"+k)===v,[k,String(v)]);
 const shot=async n=>{if(out&&!key)await p.screenshot({path:out+"/"+mode+"-"+n+".png"});};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await where("porch");
   const seed=mobile?4203:key?4508:4121,reel=R.edition(seed),mark=1<<reel.stale;
   await p.evaluate(({seed,mode,reel})=>{
     Settings.set("quality",mode==="phone"?"low":mode==="key"?"medium":"high");Settings.set("master",0);Settings.set("fog",false);
     Settings.set("reducedMotion",mode!=="mouse");State.setFlag("entered");State.get().counts.code=String(seed);
     State.setFlag("mile-of-rain",{proof:true});State.setFlag("transom-watch",{proof:true,opened:true});
     State.setFlag("stilled-reel",reel);State.setRoom("backlitalibi");Rooms.render();Game.refreshHUD();
   },{seed,mode,reel:{feed:reel.stale,earlySeen:mark,lateSeen:mark,sample:{feed:reel.stale,slot:reel.actual[reel.stale]},filed:true}});
   await where("backlitalibi");a.equal(await spot("in").count(),0);
   await p.evaluate(s=>{State.setFlag("backlit-alibi",s);Rooms.render();},{...M.edition(seed),armed:true,printed:true,filed:true});
   if(standard){a.equal(await spot("in").count(),0);await p.evaluate(()=>Rooms.goto("tensionshelf"));await where("backlitalibi");a.deepEqual(errors,[]);return;}
   a.equal(await spot("in").count(),1);await use(p.locator("#nav-right"));await where("tensionshelf");
   const door=p.locator("#v_ts-out"),[x,y,width,height]=(await door.getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(verify({x,y,width,height},{left:104,right:1176,top:76,floor:512}),[]);
   a.equal(await p.locator('[data-doorway-projection="backlitalibi"]').count(),1);
   a.equal(await p.locator("#ts-grain image").count(),mobile?0:1);a.equal(await p.locator("[data-ts-leg]").count(),8);
   await attr("place",0);a.equal(await spot("take").count(),0);
   a.equal(await p.locator("#v_ts-cross path").count(),3);
   a.equal(await p.locator("#v_ts-back path").count(),2);
   await p.waitForFunction(()=>Math.abs(+document.querySelector("[data-ts-ground-shadow]").getAttribute("cx")-644)<.3);
   if(!mobile){
     await use(spot("cross"));await attr("moving",true);
     await p.waitForFunction(()=>{const p=document.querySelector("[data-ts-creature]")?.getAttribute("transform");return Number(/translate\(\d+\.\d+ (\d+)/.exec(p)?.[1])>336;});
     await shot("caught-from-rail");await attr("moving",false);await attr("place",0);
     a.match(await p.locator("#room-feedback").textContent(),/felt the rail move/);
   }
   await use(spot("rod"));
   const intact=p.getByRole("button",{name:"Attach the hook to the unbroken strand",exact:true});
   const line=(await intact.getAttribute("data-hs")).replace("ts-","");
   if(!mobile){
     const wrong=p.getByRole("button",{name:"Attach the hook to a frayed strand",exact:true}).first();
     await use(wrong);a.match(await p.locator("#room-feedback").textContent(),/won’t hold/);
   }
   await use(spot(line));
   a.match(await p.locator("[data-ts-guide]").getAttribute("transform"),/translate\(0\.00 8\)/);
   a.match(await p.locator("[data-ts-loaded-cord]").getAttribute("d"),/161$/);
   if(mode==="mouse"){
     await use(spot("release"));await attr("moving",true);
     await use(spot("out"));await where("backlitalibi");
     await use(p.locator("#nav-right"));await where("tensionshelf");
     await attr("lured",false);a.equal(await spot("release").count(),1);
   }
   await use(spot("release"));await attr("moving",true);
   await p.waitForFunction(()=>{const n=document.querySelector("[data-ts-creature]")?.getAttribute("transform");
     return Math.abs(Number(/translate\((\d+)/.exec(n)?.[1])-644)>74;});
   await p.waitForFunction(()=>Math.abs(+document.querySelector("[data-ts-ground-shadow]").getAttribute("cx")-644)>74);
   await shot("follows-weighted-thread");
   await attr("moving",false);await attr("lured",true);
   await use(spot("cross"));await attr("place",1);
   await use(spot("reach"));await attr("place",2);
   await use(spot("take"));await attr("filed",true);
   const ms=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Tension Shelf"];});a.ok(ms>0);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await where("tensionshelf");
   await attr("filed",true);a.ok(await p.evaluate(ms=>State.get().chapterMs["The Tension Shelf"]>=ms,ms));
   await use(spot("out"));await where("backlitalibi");
   await use(p.locator('[data-hs="ba-out"]'));await where("reelbay");
   a.deepEqual(errors,[]);console.log("PASS",mode,"recovering rail catch, weighted line lure, safe shelf, Continue and both exits");
 }finally{const v=p.video();await p.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["standard","mouse","phone","key"])await test(b,mode);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
