"use strict";
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const {chromium}=require("playwright-core");
const {act,setBorrowShoes}=require("../walk/borrowed-wall-route");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const out=process.env.HOUSE17_BORROW_ART||"artifacts/borrowed-wall";

async function trial(browser,n,touch){
 const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:720},
   isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 await page.addInitScript(()=>window.__QA__=true);
 page.setDefaultTimeout(8500);
 const play=node=>touch?node.tap():node.press("Enter");
 const trigger=key=>play(act(page,key));
 const spot=key=>page.locator(`.hotspot[data-hs="${key}"]`);
 const hit=key=>play(spot(key));
 const button=name=>page.getByRole("button",{name,exact:true});
 const ready=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(key,room)=>{await hit(key);await ready(room);};
 const boot=async()=>{await page.locator("#loader").waitFor({state:"detached"});};
 const resume=async(room)=>{await page.reload();await boot();await play(button("Continue"));await ready(room);};
 const shot=async name=>{await page.locator(".popup-overlay.closing").last().waitFor({state:"hidden"});await page.screenshot({path:`${out}/${name}.png`});};
 const jam=()=>page.evaluate(()=>State.flag("borrowed-jam")===true);
 const track=act(page,"track");
 async function position(at,drag){
   if(!touch){await track.press("Home");for(let i=0;i<at;i++)await track.press("ArrowRight");return;}
   const box=await track.boundingBox(), y=Math.round(box.y+box.height*.5);
   const x=index=>Math.round(box.x+box.width*((index+.5)/3));
   if(!drag){await track.tap({position:{x:x(at)-box.x,y:y-box.y}});return;}
   const from=(at+1)%3, cdp=await page.context().newCDPSession(page);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x(from),y}]});
   for(let i=1;i<=4;i++)await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:Math.round(x(from)+(x(at)-x(from))*i/4),y}]});
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();
 }
 async function scan(kind){
   await trigger("use");
   if(await button("Fit the smoked glass").count())await play(button("Fit the smoked glass"));
   await track.waitFor();
   const material=page.locator("[data-puzzle-material]");
   assert.equal(await material.getAttribute("data-puzzle-material"),touch?"low":"high");
   assert.equal(await material.getAttribute("pointer-events"),"none");
   assert.ok(await material.locator("path").count()>=19);
   // Keep the optical tool raster-free without banning room artwork. Wall
   // textures and doorway previews belong to the surrounding room.
   assert.equal(await page.locator("[data-borrow-interaction] image").count(),0);
   const box=await track.boundingBox();
   assert.ok(box&&box.width>76);
   for(let i=0;i<3;i++){
     await position(i,false);
     if((await track.getAttribute("aria-valuetext")).includes("two brass pins")){
       const mark=Number(await page.locator("[data-borrow-mark]").getAttribute("data-borrow-mark"));
       await position((i+1)%3,false);
       await trigger("record");
       assert.match(await page.locator("#room-feedback").textContent(),/Only ink/);
       assert.equal(await jam(),false);
       assert.equal(await page.evaluate(k=>State.flag("borrowed-"+k),kind),undefined);
       await position(i,true);
       assert.equal(Number(await track.getAttribute("aria-valuenow")),i+1);
       if(n===0||n===7)await shot(kind+(touch?"-touch":"-desktop"));
       await trigger("record");
       assert.equal(await track.count(),0);
       assert.equal(await page.evaluate(k=>State.flag("borrowed-"+k),kind),mark);
       return 2-mark;
     }
   }
   throw Error("No registered plate was visible");
 }
 try{
   await page.goto(url);await boot();await play(button("Full Survey"));
   await page.evaluate(({n,touch})=>{
     for(const [key,value] of Object.entries({master:0,reducedMotion:true,fog:false,quality:touch?"low":"high"}))Settings.set(key,value);
     State.get().counts.code=String(3600+n);
     State.get().investigation.encounter="escaped";
     for(const flag of ["roomDeleted_child","skyFiled","sawArchive","survey-case-archive-0","survey-case-archive-1","survey-case-archive-2"])State.setFlag(flag);
     State.setRoom("diningroom");Rooms.render();Game.refreshHUD();
   },{n,touch});
   await trigger("use");assert.match(await page.locator("#dialogue-text").textContent(),/needs its brass frame/);
   await trigger("part");
   await go("serviceentry","servicepassage");await go("linen","linenroom");await trigger("part");
   const sill=await scan("sill");
   await go("service","servicepassage");await go("dining","diningroom");
   const jamb=await scan("jamb");
   await go("serviceentry","servicepassage");await go("linen","linenroom");
   await go("backlanding","gallery");await go("gback","landing");await hit("chwall");
   await trigger("commit");
   assert.match(await page.locator("#room-feedback").textContent(),/Set both/);
   assert.equal(await jam(),false);
   await setBorrowShoes(page,2-jamb,sill,play);await trigger("commit");
   assert.equal(await jam(),true);
   assert.equal(await page.locator("[data-borrow-curtain]").count(),1);
   if(n===0)await shot("landing-curtain");
   await resume("landing");assert.equal(await jam(),true);
   await go("gogallery","gallery");await go("linenentry","linenroom");
   await trigger("release");assert.equal(await jam(),false);
   await go("backlanding","gallery");await go("gback","landing");
   await hit("chwall");await setBorrowShoes(page,jamb,sill,play);await trigger("commit");
   assert.equal(await page.locator("[data-borrow-restored-seam]").count(),1);
   if(n===0)await shot("landing-seam");
   await resume("landing");assert.equal(await page.locator("[data-borrow-restored-seam]").count(),1);
   await hit("chwall");
   for(const beat of ["short","short","long"])await play(page.locator(`.knock-btn[data-t="${beat}"]`));
   await spot("gochild").waitFor();
   assert.equal(await page.evaluate(()=>Investigation.ready()),true);
   await go("gochild","childroom");
   assert.equal(await page.locator("[data-borrow-interaction]").count(),0);
   assert.deepEqual(errors,[]);
   console.log(`PASS ${n}: ${touch?"muted native 360px drag":"keyboard"}, two registered rails, safe decoy, live curtain, recover/reload, original knock and physical door.`);
 }finally{await page.close();}
}
(async()=>{
 await mkdir(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [i,n] of [0,7,18,28,41,53].entries())await trial(browser,n,i%2===1);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
