"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {verify}=require("../../src/engine/DoorwayFit");
const F=require("../../src/engine/FalseRookery");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_ROOKERY_PROOF;
const wait=(p,r)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.025,r);
async function run(b,mode,seed,q){
 const mouse=mode==="mouse",touch=mode==="phone",legacy=mode==="legacy",standard=mode==="standard";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:touch?740:800},hasTouch:touch,isMobile:touch,reducedMotion:mouse?"no-preference":"reduce"});
 p.setDefaultTimeout(12000);
 const errors=[];p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const h=id=>p.locator(`#scene-holder > svg > #hotspots [data-hs="${id.startsWith("rk-")?id:"rk-"+id}"]`);
 const art=p.locator("#scene-holder>svg");
 const use=l=>touch?l.tap():mouse?l.click():l.press("Enter");
 const act=id=>use(h(id));
 const go=async(id,to)=>{await act(id);await wait(p,to);};
 const state=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector("#scene-holder>svg")?.dataset[k]===v,[k,v]);
 const line=()=>p.locator("#room-feedback").textContent();
 const beats=id=>art.locator(`#v-rk-${id} [data-rk-pulse]`).evaluateAll(ns=>ns.map(n=>n.dataset.rkPulse).join(","));
 const shot=async n=>{if(mouse&&out){await p.mouse.move(11,790);await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/"+n+".png"});}};
 const frame=async(id,to)=>{
   const box=art.locator("#v-rk-"+id);
   const parts=await box.evaluate(e=>{
     const [x,y,width,height]=e.dataset.wallFrame.split(",").map(Number);
     const [left,top,right,floor]=e.ownerSVGElement.dataset.doorWall.split(",").map(Number);
     return [{x,y,width,height},{left,top,right,floor}];
   });
   a.deepEqual(verify(...parts),[]);
   a.equal(await box.locator(`[data-doorway-projection="${to}"]`).count(),1);
 };
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await wait(p,"porch");
   await p.evaluate(({seed,q,mouse,legacy})=>{
     if(legacy)delete State.get().flags.falseRookeryRequired;
     State.get().counts.code=String(seed);State.get().investigation.encounter="restored";
     State.setFlags({entered:true,basementPower:true,annexProof:true,signalReturnComplete:true,
       "report-letter":true,"report-impression":true});
     Settings.set("quality",q);Settings.set("master",0);Settings.set("reducedMotion",!mouse);Settings.set("fog",false);
     State.setRoom("study");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,q,mouse,legacy});
   a.equal(await p.evaluate(()=>FalseRookeryRoom.pending()),!legacy&&!standard);
   await use(p.locator('#scene-holder>svg> #hotspots [data-hs="type"]'));
   if(legacy){
     await p.locator("[data-report-work=carbon]").waitFor({state:"visible"});
     console.log("PASS legacy carbon alignment stays reachable without the new chapter");
     return;
   }
   if(!standard){
     await p.getByRole("heading",{name:"THE FALSE ROOKERY"}).waitFor();await p.keyboard.press("Escape");
     await p.waitForFunction(()=>Popups.count()===0);
   }
   await p.evaluate(()=>{Popups.closeAll();State.setRoom("conservatory");Dialogue.clear();Rooms.render();Game.refreshHUD();});
   if(standard){a.equal(await h("entry").count(),0);console.log("PASS Standard no additional hatch");return;}
   await go("entry",F.indoor);await frame("back",F.home);await frame("out",F.outdoor);
   await act("align");a.match(await line(),/strip and the vane/);
   await act("strip");await state("rkCall","true");
   a.equal((await beats("strip")).split(",").length,3);
   await go("out",F.outdoor);await frame("back",F.indoor);
   await act("vane");await state("rkVane","true");
   await act("branch0");a.match(await line(),/adjust the strip/);
   const vane=await h("vane").getAttribute("aria-label");
   const target=vane.split(" ").at(-1);
   await shot("01-garden-vane-and-perches");
   await go("back",F.indoor);
   if((await h("turn").getAttribute("aria-label")).split(" ").at(-1)!==target){
     await act("align");a.match(await line(),/chipped edges/);await act("turn");
   }
   await act("align");await state("rkViewed","true");
   const expected=await beats("result");a.equal(expected.split(",").length,3);
   await shot("02-adjusted-call-strip");
   await go("out",F.outdoor);
   await shot("04-garden-after-alignment");
   const paths=await Promise.all([0,1,2].map(i=>beats("branch"+i)));
   const selected=paths.indexOf(expected);a.ok(selected>=0);a.equal(paths.filter(v=>v===expected).length,1);
   await act("branch"+((selected+1)%3));a.match(await line(),/shadow stayed put/);
   if(mouse){
     await act("branch"+selected);
     await art.locator("[data-rk-flying]").waitFor();
     await shot("05-rook-leaves-the-branch");
     await wait(p,F.nest);
   }else await go("branch"+selected,F.nest);
   await frame("back",F.outdoor);
   await shot("03-seam-ruling-in-the-roost");
   await act("file");await state("rkFiled","true");
   a.equal(await p.evaluate(()=>FalseRookeryRoom.pending()),false);
   await p.reload();await use(p.locator("#btn-continue"));await wait(p,F.nest);await state("rkFiled","true");
   await go("back",F.outdoor);await frame("nest",F.nest);await go("back",F.indoor);await go("back",F.home);
   a.equal(await p.evaluate(()=>FalseRookeryRoom.pending()),false);
   await p.evaluate(()=>{State.setRoom("study");Dialogue.clear();Rooms.render();Game.refreshHUD();});
   await use(p.locator('#scene-holder>svg> #hotspots [data-hs="type"]'));
   await p.locator("[data-report-work=carbon]").waitFor({state:"visible"});
   console.log("PASS",mode,q,"visual clues, mismatch, retained ruling, Continue, ordinary returns and report gate");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [m,s,q]of [["mouse",5215,"high"],["phone",5218,"low"],["key",5217,"medium"],["legacy",5220,"medium"],["standard",5221,"low"]])await run(b,m,s,q);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
