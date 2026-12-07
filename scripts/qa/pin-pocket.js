"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {visitPinPocket}=require("../walk/pin-pocket"),{verify}=require("../../src/engine/DoorwayFit");
const out=process.env.HOUSE17_POCKET_CAPTURE,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function run(b,mode,seed){
 const touch=mode==="touch",key=mode==="key",standard=mode==="standard";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=el=>touch?el.tap():key?el.press("Enter"):el.click(),hit=(_p,id)=>use(p.locator(`#hotspots [data-hs="${id}"]`));
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(standard?"#btn-new":"#btn-full-survey"));
   await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await p.evaluate(({seed,touch,key})=>{
     Settings.set("quality",touch?"low":key?"medium":"high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.get().counts.code=String(seed);State.setFlag("entered");
     State.setRoom("levelbench");Rooms.render();Game.refreshHUD();
   },{seed,touch,key});
   assert.equal(await p.locator('#hotspots [data-hs="pp-entry"]').count(),0,"The new rooms appear only after the original wax evidence.");
   await p.evaluate(()=>{
     const e=LevelTable.edition(State.get().counts.code);
     State.setFlag("level-table-v1",{at:e.basins[e.source],seen:3,stamp:e.ink,caught:true,filed:true});
     Rooms.render();
   });
   if(standard){assert.equal(await p.locator('#hotspots [data-hs="pp-entry"]').count(),0);console.log("PASS Standard untouched");return;}
   assert.equal(await p.locator('#hotspots [data-hs="pp-entry"]').count(),1);
   const ratio=await p.locator("#v_pp-entry").evaluate(el=>+el.dataset.doorWidth/+el.dataset.doorHeight);
   assert.ok(ratio>=.36,"the filed workshop passage fits inside its actual bore");

   await visitPinPocket(p,hit,async(_,name)=>{
      const state=await p.locator("#scene-holder > svg").evaluate(s=>{
        const [left,top,right,floor]=s.dataset.doorWall.split(",").map(Number);
        const f=[...s.querySelectorAll("[data-wall-frame]")].filter(n=>n.ownerSVGElement===s).map(n=>n.dataset.wallFrame.split(",").map(Number));
        return {wall:{left,top,right,floor},f,grain:!!s.querySelector("#pp-paper-grain")};
      });
      assert.equal(state.grain,!touch);
      for(const [x,y,width,height] of state.f)assert.deepEqual(verify({x,y,width,height},state.wall),[]);
      if(out)await p.screenshot({path:out+"/"+mode+"-"+name+".png"});
   },{retry:!touch,reload:key,apply:use});
   assert.ok(await p.evaluate(()=>PinPocketRoom.receipt()));
   assert.deepEqual(errors,[]);console.log("PASS",mode,"visible sheet and pins, both folds, real press and open return");
 }finally{await p.close();}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{for(const [m,n] of [["mouse",9582],["key",8354],["touch",5023],["standard",4621]])await run(b,m,n);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
