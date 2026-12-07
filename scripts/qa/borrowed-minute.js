"use strict";
const a=require("node:assert/strict"),{mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_BORROWED_PROOF;
async function visit(b,{seed=4120,mode="desktop",standard=false}={}){
 const touch=mode==="phone",keyboard=mode==="keyboard";
 const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce",
   ...(out&&mode==="desktop"&&!standard&&process.env.HOUSE17_BORROWED_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 if(touch)await p.addInitScript(()=>{const c=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes("webgl")?null:c.call(this,t,...a);};});
 const spot=id=>p.locator('#hotspots [data-hs="'+id+'"]');
 const act=l=>touch?l.tap():keyboard?l.press("Enter"):l.click();
 const hit=id=>act(spot("bm-"+id));
 const room=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const wait=opts=>p.waitForFunction(opts=>Object.entries(opts).every(([name,value])=>document.querySelector("#scene-holder > svg")?.getAttribute("data-bm-"+name)===value),opts);
 const walk=async id=>{await hit("walk-"+id);await wait({stop:id,moving:"false"});};
 const screenshot=async name=>{if(out&&mode!=="keyboard")await p.screenshot({path:out+"/"+mode+"-"+name+".png"});};
 const go=async(id,name)=>{await hit(id);await room(name);};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await act(p.locator(standard?"#btn-new":"#btn-full-survey"));
   await room("porch");
   await p.evaluate(({seed,mode})=>{
     Settings.set("quality",mode==="phone"?"low":mode==="keyboard"?"medium":"high");Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.setFlag("wash-receipt-filed");
     State.get().counts.code=String(seed);
     const d=ServiceCourt.design(State.get().counts.code);
     State.setFlag("service-court",{screen:d.trail,side:d.trail,filed:true,gate:true});
     State.setRoom("undershelf");State.save();Rooms.render();Game.refreshHUD();
   },{seed,mode});
   await room("undershelf");
   if(standard){a.equal(await spot("bm-enter").count(),0);await p.evaluate(()=>Rooms.goto("borrowedminute"));
     await room("undershelf");a.deepEqual(errors,[]);return;}
   a.equal(await spot("bm-enter").count(),0);
   await p.evaluate(()=>{
     const d=UnderShelfGeometry.layout(State.get().counts.code);
     const cart=UnderShelfGeometry.rails.findIndex((_,i)=>UnderShelf.sheltered(d,i));
     State.setFlag("under-shelf",{cart,phase:"filed"});Rooms.render();Game.refreshHUD();
   });
   const opening=p.locator('[data-doorway-projection="borrowedminute"]');
   a.equal(await opening.count(),1);a.equal(await opening.locator("[data-bm-foil],[data-bm-figure]").count(),0);
   const oldFrame=(await p.locator("#bm-annex-door").getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(verify({x:oldFrame[0],y:oldFrame[1],width:oldFrame[2],height:oldFrame[3]},{left:134,top:81,right:1148,floor:493}),[]);
   await go("enter","borrowedminute");await wait({phase:"idle",stop:"desk"});
   a.equal(await spot("bm-record").getAttribute("aria-disabled"),"true");
   a.equal(await spot("bm-walk-pocket").count(),0);
   await go("exit","undershelf");await go("enter","borrowedminute");
   const echo=seed%2?"right":"left",live=echo==="right"?"left":"right";
   await walk("foil");await hit("takefoil");await wait({foil:"true"});
   await walk("desk");await hit("record");await wait({phase:"recording"});
   if(mode==="desktop"){await hit("reset");await wait({phase:"idle",foil:"true"});await hit("record");await wait({phase:"recording"});}
   await walk(echo);await p.waitForTimeout(1350);
   await hit("seal");await wait({phase:"ready"});
   await screenshot("recorded");
   await walk("desk");await hit("play");await wait({phase:"playing"});
   if(mode==="desktop"){
     await wait({phase:"ready",open:"false"});
     a.match(await p.locator("#room-feedback").textContent(),/both plates/);
     await hit("play");await wait({phase:"playing"});
   }
   // The live player moves with the same timings as the earlier recorded walk.
   await walk(live);await wait({open:"true",phase:"opened"});
   await screenshot("drawer");
   await walk("pocket");await hit("witness");await wait({filed:"true"});
   a.match(await p.evaluate(()=>BorrowedMinuteRoom.journal()),/alone/);
   a.equal(await p.locator("[data-doorway-projection=emptyshift]").count(),1);
   const split=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Borrowed Minute"];});
   a.ok(split>0);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await act(p.locator("#btn-continue"));
   await room("borrowedminute");await wait({phase:"idle",filed:"true",open:"true",stop:"desk"});
   a.ok(await p.evaluate(ms=>State.get().chapterMs["The Borrowed Minute"]>=ms,split));
   await go("exit","undershelf");await act(spot("us-out"));await room("keeperback");
   a.deepEqual(errors,[]);
   console.log("PASS",mode,echo,"real motion, foil, overlapping plates, drawer, Continue and ordinary exits");
 }finally{const video=p.video();await p.close();if(video)console.log("VIDEO "+await video.path());}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
   for(const m of [{standard:true},{seed:4120,mode:"desktop"},{seed:4121,mode:"phone"},{seed:4122,mode:"keyboard"}]){
     if(process.argv[2]&&m.mode!==process.argv[2])continue;
     await visit(b,m);
   }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
