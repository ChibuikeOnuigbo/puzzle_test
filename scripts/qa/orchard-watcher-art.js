"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_WATCHER_PROOF;
async function check(b,reduce,width){
 const p=await b.newPage({viewport:{width,height:width<450?790:800},reducedMotion:reduce?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await p.locator("#btn-full-survey").click();
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning(),null,{timeout:14000});
  await p.evaluate(({width,reduce})=>{
   Settings.set("quality",width<450?"low":"high");Settings.set("master",0);Settings.set("reducedMotion",reduce);
   State.get().counts.code="3000";
   State.setFlags({entered:true,"handoff-filed":true});
   const p=UnfiredPlate.edition(3000);for(let a=0;a<3;a++)for(let b=0;b<4;b++)for(let c=0;c<3;c++){
    const s={plate:a,turn:b,wedge:c,pressed:true,filed:true};if(UnfiredPlate.fit(p,s).ready)State.setFlag(UnfiredPlate.key,s);
   }
   const rig=ShiftDummy.edition(3000);for(const left of ShiftDummy.notches)for(const right of ShiftDummy.notches)for(const clutch of ShiftDummy.clutches){
    const s={left,right,clutch,seated:true,filed:true};if(ShiftDummy.conditions(rig,s).ready)State.setFlag(ShiftDummy.key,s);
   }
   const t=OrchardRunoff.session(3000);t.s.n=4;t.s.on=[4,null];
   State.setFlag(OrchardRunoff.key,t.s);State.setRoom("shiftlistener");Dialogue.clear();Rooms.render();
  },{width,reduce});
  await p.locator('#hotspots [data-hs="orchard-entry"]').click();
  const g=p.locator("#scene-holder>svg [data-runoff-gait]"),get=()=>g.getAttribute("data-runoff-gait").then(Number);
  await g.waitFor();await p.mouse.move(21,320);
  if(!reduce)await p.waitForFunction(()=>{
   const actor=document.querySelector("#scene-holder>svg [data-runoff-watcher]");
   return Number(actor?.getAttribute("opacity"))>.62&&Number(actor?.querySelector("[data-runoff-gait]")?.dataset.runoffGait)>=8;
  });
  const watch=p.locator('#hotspots [data-hs="orchard-watch"]');
  await watch.click();
  const frozen=await get();
  await p.waitForTimeout(650);
  a.equal(await get(),frozen,"observing freezes the gait, not just the world position");
  if(reduce)a.ok(frozen<8);
  await p.mouse.move(5,345);
  if(out)await p.screenshot({path:out+"/orchard-watcher-live-"+width+".png"});
  const hashes=await p.evaluate(()=>["low","medium","high"].map(q=>
   Array.from({length:8},(_,i)=>OrchardWatcherArt.bitmap(i,q).toDataURL())));
  for(const h of hashes)a.equal(new Set(h).size,8);
  a.notEqual(hashes[0][0],hashes[2][0]);
  if(out&&width>=1000){
   await p.evaluate(()=>{
     const sheet=document.createElement("section");
     sheet.style.cssText="position:fixed;left:24px;top:12px;z-index:999999;display:flex;gap:16px;padding:20px;background:#252822";
     sheet.setAttribute("aria-label","Orchard watcher sprite views");
     for(const dir of [0,1,2,4]){
       const sprite=OrchardWatcherArt.bitmap(dir,"high"),c=document.createElement("canvas");c.width=sprite.width;c.height=sprite.height;
       c.style.cssText="image-rendering:pixelated;width:208px;height:288px";c.getContext("2d").drawImage(sprite,0,0);sheet.append(c);
     }
     document.body.append(sheet);
   });
   await p.getByRole("region",{name:"Orchard watcher sprite views"}).screenshot({path:out+"/orchard-watcher-sprite-views.png"});
  }
  a.deepEqual(errors,[]);console.log("PASS Orchard watcher live frame",width,reduce?"reduced":"moving");
 }finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await check(b,false,1280);await check(b,true,360);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
