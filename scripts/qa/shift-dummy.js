"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const {verify}=require("../../src/engine/DoorwayFit"),{visitShiftDummy}=require("../walk/shift-dummy");
const out=process.env.HOUSE17_SHIFT_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function play(browser,mode,seed){
 const touch=mode==="phone",key=mode==="keys",legacy=mode==="legacy",standard=mode==="standard";
 const page=await browser.newPage({viewport:{width:touch?360:1280,height:touch?740:800},isMobile:touch,hasTouch:touch,
   reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const errs=[];
 page.on("pageerror",e=>errs.push(e.message));page.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url());});
 page.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
 const use=l=>touch?l.tap():key?l.press("Enter"):l.click();
 const spot=id=>page.locator(`#hotspots [data-hs="${id}"]`),entry=spot("shift-entry");
 const hit=(_,id)=>use(spot(id));
 const here=r=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
   await use(page.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
   await page.evaluate(({seed,mode})=>{
     Settings.set("quality",mode==="phone"?"low":mode==="keys"?"medium":"high");Settings.set("reducedMotion",mode!=="mouse");
     Settings.set("master",0);Settings.set("fog",false);State.get().counts.code=String(seed);
     State.setFlags({entered:true,"handoff-filed":true});State.setRoom("coldrange");Rooms.render();
     if(mode==="legacy")delete State.get().flags.shiftDummyRequired;
   },{seed,mode});
   a.equal(await entry.count(),0);
   await page.evaluate(()=>{
     const e=UnfiredPlate.edition(State.get().counts.code);
     for(let plate=0;plate<3;plate++)for(let turn=0;turn<4;turn++)for(let wedge=0;wedge<3;wedge++){
       const s={plate,turn,wedge,pressed:true,filed:true};
       if(UnfiredPlate.fit(e,s).ready)State.setFlag(UnfiredPlate.key,s);
     }
     Rooms.render();Game.refreshHUD();
   });
   if(standard||legacy){
     a.equal(await page.evaluate(()=>ShiftDummyRoom.pending()),false);
     a.equal(await entry.count(),legacy?1:0);
     await hit(page,"unfired-to-sootbay");await here("sootbay");
     console.log("PASS",mode,"no new report gate; complete Cold Range return");
     return;
   }
   a.equal(await entry.count(),1);
   a.equal(await page.evaluate(()=>ShiftDummyRoom.pending()),true);
   await visitShiftDummy(page,hit,async(_,name)=>{
     const {bounds,doors,clips}=await page.locator("#scene-holder>svg").evaluate(s=>{
       const [left,top,right,floor]=s.dataset.doorWall.split(",").map(Number);
       const doors=[...s.querySelectorAll("[data-wall-frame]")].filter(n=>n.ownerSVGElement===s)
         .map(n=>n.dataset.wallFrame.split(",").map(Number));
       const boxes=[...s.querySelectorAll("#hotspots .hotspot")];
       const clips=boxes.flatMap((n,i)=>boxes.slice(i+1).flatMap(m=>{
         const a=n.getBoundingClientRect(),b=m.getBoundingClientRect();
         return Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1?[n.dataset.hs+" / "+m.dataset.hs]:[];
       }));
       return {bounds:{left,top,right,floor},doors,clips};
     });
     for(const [x,y,width,height] of doors)a.deepEqual(verify({x,y,width,height},bounds),[]);
     a.deepEqual(clips,[]);
     if(out&&!key){
       await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.03);
       if(!touch)await page.mouse.move(1260,788);
       await page.screenshot({path:`${out}/${mode}-${name}.png`});
     }
   },{recover:true,reload:key,use});
   await hit(page,"unfired-to-sootbay");await here("sootbay");
   a.equal(await page.evaluate(()=>ShiftDummyRoom.pending()),false);
   await page.reload();await use(page.locator("#btn-continue"));await here("sootbay");
   a.ok(await page.evaluate(()=>ShiftDummyRoom.receipt()));
   console.log("PASS",mode,"visible clue scene, no overlap, wrong chock retry, unfiled preview, filed card and safe return");
 }finally{await page.close();a.deepEqual(errs,[]);}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,seed]of [["mouse",2338],["keys",2423],["phone",2817],["legacy",2813],["standard",2810]])await play(b,mode,seed);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
