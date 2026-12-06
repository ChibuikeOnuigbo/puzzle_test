"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {visitLevelTable}=require("../walk/level-table");
const {solve:solveShadow}=require("../walk/second-shadow");
const {verify}=require("../../src/engine/DoorwayFit");
const out=process.env.HOUSE17_LEVEL_CAPTURE,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function test(b,mode,seed){
 const touch=mode==="touch",key=mode==="keyboard",quality=touch?"low":key?"medium":"high";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>touch?l.tap():key?l.press("Enter"):l.click();
 const hit=(_p,n)=>use(p.locator(`#hotspots [data-hs="${n}"]`));
 const ready=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));await ready("porch");
   const reference=await p.evaluate(({seed,quality})=>{
     State.setFlag("entered");State.get().counts.code=String(seed).padStart(4,"0");
     Settings.set("quality",quality);Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     return SecondShadow.edition(seed).reference;
   },{seed,quality});
   const stops=solveShadow(reference);
   await p.evaluate(stops=>{
     const e=SecondShadow.edition(State.get().counts.code),s=SecondShadow.init(e,{positions:stops,seen:3,lens:true,set:true});
     SecondShadow.act(s,e,"shadowbench","expose");SecondShadow.act(s,e,"shadowbench","axis");SecondShadow.act(s,e,"shadowbench","expose");
     assertShadowComplete(s);
     function assertShadowComplete(s){if(s.read!==3)throw Error("Setup must have an actual two-view plate.");}
     State.setFlag("second-shadow",s);State.setRoom("shadowbench");Rooms.render();Game.refreshHUD();
   },stops);
   const enter=p.locator('#hotspots [data-hs="lt-entry"]');
   assert.equal(await enter.count(),0,"an uncollected plate does not reveal the new case");
   await p.evaluate(()=>{
     const key="second-shadow",e=SecondShadow.edition(State.get().counts.code),s=SecondShadow.init(e,State.flag(key));
     SecondShadow.act(s,e,"shadowbench","lift");State.setFlag(key,s);Rooms.render();
   });
   if(mode==="standard"){assert.equal(await enter.count(),0);assert.equal(await p.evaluate(()=>LevelTableRoom.enabled()),false);console.log("PASS Standard unaffected");return;}
   assert.equal(await enter.count(),1);
   const spec=await p.locator('[data-wall-frame="1054,217,127,290"]').count();
   assert.equal(spec,1);
   assert.deepEqual(verify({x:1054,y:217,width:127,height:290},{left:83,top:87,right:1205,floor:508}),[]);
   const shot=async(_p,name)=>{
      const svg=p.locator("#scene-holder > svg");
      const frames=await svg.evaluate(n=>({wall:n.dataset.doorWall.split(",").map(Number),
       raw:[...n.querySelectorAll("[data-wall-frame]")].filter(k=>k.ownerSVGElement===n).map(k=>k.dataset.wallFrame.split(",").map(Number))}));
      const [left,top,right,floor]=frames.wall;
      for(const [x,y,width,height] of frames.raw)assert.deepEqual(verify({x,y,width,height},{left,top,right,floor}),[]);
      const panels=await svg.locator("[data-level-platen]").count();
      if(panels)assert.equal(await svg.locator("#lt-steel image").count(),touch?0:1);
      if(out&&mode!=="keyboard")await p.screenshot({path:out+"/"+mode+"-"+name+".png"});
   };
   await visitLevelTable(p,hit,shot,{arrow:key,resave:key,apply:use,recovery:!touch,gesture:touch});
   const record=await p.evaluate(()=>({receipt:LevelTableRoom.receipt(),time:State.get().chapterMs["The Level Table"]}));
   assert.match(record.receipt,/loose copper float/);assert.ok(record.time>0);
   assert.deepEqual(errors,[]);console.log("PASS "+mode+" "+quality+" linked visits, physical evidence, float and return");
 }finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,n] of [["mouse",62],["keyboard",101],["touch",149],["standard",89]])await test(b,mode,n);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
