"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const {verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_SILT_PROOF;
const mod=n=>(n+3)%3,delta=(from,to)=>[0,1,-1][mod(to-from)];
async function test(b,mode){
 const touch=mode==="phone",keys=mode==="key";
 const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:mode==="desktop"?"no-preference":"reduce"});
 const errs=[];p.on("pageerror",e=>errs.push(String(e)));p.on("console",c=>{if(c.type()==="error")errs.push(c.text());});p.on("response",r=>{if(r.status()>=400)errs.push(r.status()+": "+r.url());});
 try{
   const use=x=>touch?x.tap():keys?x.press("Enter"):x.click();
   const spot=id=>p.locator('#hotspots [data-hs="sn-'+id+'"]'),hit=id=>use(spot(id));
   const where=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
   const attr=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector("#scene-holder>svg")?.getAttribute("data-sn-"+k)===v,[k,String(v)]);
   const shot=async id=>{if(out&&!keys)await p.screenshot({path:out+"/"+mode+"-"+id+".png"});};
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator("#btn-full-survey"));await where("porch");
   await p.evaluate(({quality,seed})=>{
     Settings.set("quality",quality);Settings.set("master",0);Settings.set("fog",false);State.setFlag("entered");
     State.get().counts.code=String(seed);State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
     State.setRoom("lowercistern");Rooms.render();Game.refreshHUD();
   },{quality:touch?"low":keys?"medium":"high",seed:touch?4119:keys?4588:4120});
   await where("lowercistern");
   a.equal(await p.locator('[data-doorway-projection="siltnursery"]').count(),1);
   const [x,y,width,height]=(await p.locator("#sn-entry-door").getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(verify({x,y,width,height},{left:105,top:68,right:1175,floor:502}),[]);
   await hit("in");await where("siltnursery");await attr("out",false);
   a.equal(await p.locator("#scene-holder [data-sn-foot]").count(),4);
   a.equal(await p.locator("#scene-holder [data-sn-wet-jaw]").count(),touch?0:1);
   a.equal(await p.locator('#scene-holder #sn-wet image').count(),touch?0:1);
   const source=p.locator('#scene-holder [data-fixture="sn-enamel-pendant"]');
   a.equal(await source.getAttribute('data-emitter'),'644,155');
   a.equal(await source.locator('.fixture-glass').count(),1);
   const surface=p.locator('#scene-holder [data-sn-iron-weather]');
   a.equal(await surface.count(),touch?0:1);
   if(!touch) {
     a.equal(await surface.getAttribute('clip-path'),'url(#sn-iron-cut)');
     a.equal(await surface.getAttribute('pointer-events'),'none');
   }
   const routes=p.locator('#scene-holder #sn-gutter-routes');
   a.equal(await routes.locator('path[stroke="#a38964"]').count(),2,"exactly one dry channel in each bank");
   a.equal(await routes.locator('path[stroke="#4d6970"]').count(),4,"two wet channels in each bank");
   a.equal(await routes.locator('path[stroke-dasharray][stroke-width=\".95\"]:not([stroke=\"#59443c\"])').count(),mode==="desktop"?6:0);
   const parts=await p.evaluate(()=>{
    const rat=document.querySelector("#scene-holder>svg [data-sn-rat]"),rail=document.getElementById("sn-cage-front");
    const plane=document.querySelector("#scene-holder>svg [data-sn-rat-track]"),drop=document.querySelector("#scene-holder>svg [data-sn-loose-drop]");
    return {below:!!(rat.compareDocumentPosition(rail)&Node.DOCUMENT_POSITION_FOLLOWING),cut:plane.getAttribute("clip-path"),
      dropSeparate:drop?drop.parentElement===plane&&!rat.contains(drop):null,bars:rail.children.length};
   });
   a.equal(parts.below,true);
   a.equal(parts.cut,"url(#sn-rat-travel)");
   a.equal(parts.dropSeparate,touch?null:true);
   a.ok(parts.bars>=18);
   await shot("gutter-table");

   const clue=async (name,label)=>Number(await p.getByRole("img",{name:label,exact:true}).getAttribute("data-nursery-"+name));
   const origin=await clue("hole","Paw prints at the near hole"),dry=await clue("gutter","Dry gutter"),dest=await clue("cage","Brass spindle behind this cage");
   a.notEqual(origin,dry);a.notEqual(dry,dest);
   const turn=async (id,value)=>{await hit(id);await attr(id,1);if(value===-1){await hit(id);await attr(id,-1);}};
   if(!touch){
     await hit("lift");await attr("running",false);
     a.match(await p.locator("#room-feedback").textContent(),/won’t leave/);
   }
   await hit("cloth");a.equal(await spot("cloth").count(),0);
   if(!touch){
     await hit("lift");await attr("running",true);await attr("running",false);
     a.match(await p.locator("#room-feedback").textContent(),/foot in that water/);
   }
   await turn("a",delta(origin,dry));
   if(!touch){
     await hit("lift");await attr("running",true);await attr("running",false);
     a.match(await p.locator("#room-feedback").textContent(),/cage is empty/);
   }
   await turn("b",delta(dry,dest));await hit("lift");await attr("running",true);
   await p.waitForFunction(()=>/translate\((\d+)/.exec(document.querySelector("[data-sn-rat]").getAttribute("transform"))?.[1]>530);
   if(mode==="desktop"){
     const foot=p.locator('[data-sn-foot="1"]');
     const planted=await foot.getAttribute("d");
     await p.waitForFunction(d=>document.querySelector("[data-sn-foot='1']")?.getAttribute("d")!==d,planted);
   }
   await shot("rat-on-route");
   if(mode==="desktop"&&process.env.HOUSE17_RAT_PROOF){
    await p.waitForFunction(()=>{
     const scene=document.querySelector("#scene-holder>svg"),r=scene.querySelector("[data-sn-rat]");
     return scene.dataset.snRunning==="true"&&Number(r.dataset.snWorldX)>883&&Number(r.dataset.snWorldX)<931;
    });
    await shot("rat-entering-cage");
   }
   console.log("DRAW ORDER PASS",mode,"masked rat and detached bead are behind the actual front bars");
   await attr("running",false);await attr("out",true);
   await hit("take");await attr("filed",true);
   const ms=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Silt Nursery"];});a.ok(ms>0);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));
   await where("siltnursery");await attr("filed",true);a.ok(await p.evaluate(ms=>State.get().chapterMs["The Silt Nursery"]>=ms,ms));
   await hit("out");await where("lowercistern");await use(p.locator('[data-hs="lc-exit"]'));await where("dryingservice");
   a.deepEqual(errs,[]);console.log("PASS",mode,"visible dry route, moving rat, real spindle, Continue and shared exit");
 }finally{await p.close();}
}
(async()=>{if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["desktop","phone","key"])await test(b,mode);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
