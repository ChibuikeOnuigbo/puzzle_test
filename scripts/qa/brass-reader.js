"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const capture=process.env.HOUSE17_BRASS_CAPTURE;
async function run(b,touch,wide=false){
 const page=await b.newPage({isMobile:touch,hasTouch:touch,reducedMotion:"reduce",viewport:wide?{width:640,height:360}:touch?{width:320,height:750}:{width:1280,height:800}});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 const use=l=>touch?l.tap():l.press("Enter");
 const hit=id=>use(page.locator(`#scene-holder [data-hs="${id}"]`));
 const room=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await room(to);};
 const panel=page.getByRole("dialog",{name:"THE BRASS READER"});
 const control=(id,v="")=>use(panel.locator(`[data-reader-action="${id}"][data-reader-value="${v}"]`));
 const close=async()=>{await use(page.getByRole("button",{name:"Close",exact:true}).last());await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
 const state=()=>page.evaluate(()=>State.flag("brass-reader"));
 const stays=()=>page.evaluate(()=>State.flag("keypadSolved")===false||!State.flag("keypadSolved"));
 try{
  await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await page.locator("#loader").waitFor({state:"detached"});
  await use(page.locator("#btn-full-survey"));
  await page.evaluate(({touch})=>{
   for (const [k,v] of Object.entries({master:0,textSize:touch?1.4:1,quality:touch?"low":"high",fog:false,tiredness:false,reducedMotion:true}))Settings.set(k,v);
   for (const f of ["entered","act2","studyUnlocked","basementUnlocked","basementPower","annexProof",
     "signalRunComplete","signalReturnComplete","operator-order","report-filed"])State.setFlag(f);
   for(let i=0;i<3;i++)State.setFlag("survey-case-cut-"+i);
   State.get().counts.code=touch?"6941":"8463";
   State.get().investigation.encounter="restored";
   State.setRoom("basement");State.save();Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{touch});
  await hit("keypad");
  await panel.locator("[data-reader-scar]").waitFor({state:"visible"});
  a.equal(await panel.getByRole("button",{name:"Inspect scars"}).count(),0);
  a.equal(await panel.locator('[data-reader-action="stop"]').count(),4);
  a.equal(await panel.locator('[data-reader-action="pin"]').count(),15);
  await control("read");
  a.match(await panel.getByRole("status").textContent(),/incomplete/i);a.equal((await state()).fault,0);
  await close();
  await go("goup","hallway");
  await hit("gclock");await hit("brass-shoe");
  await go("goup","landing");await go("gostudy","study");
  await hit("drawer1");
  const notes=page.getByRole("dialog",{name:"LATCH SERVICE NOTE"});await notes.waitFor();
  a.equal(await notes.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await close();
  await go("sback","landing");await go("godown","hallway");await go("udoor","basement");
  await hit("brass-lug");await hit("keypad");await control("mount","shoe");await control("mount","lug");
  a.equal(await panel.locator("[data-reader-tool]").count(),2);
  await use(panel.locator("details summary"));
  const signs=panel.locator("[data-reader-scar]"),base=+await signs.getAttribute("data-reader-scar"),turn=+await signs.getAttribute("data-reader-direction");
  const clock=(await panel.locator("[data-reader-clock]").innerText()).replace(":","").split("").map(Number);
  const target=(base+400+turn*clock.reduce((sum,v,i)=>sum+v*(i+1),0))%4;
  await use(panel.locator("details summary"));
  const wrong=(target+1)%4;await control("stop",wrong);
  a.equal((await state()).sled,wrong);
  async function pins(){
   for(let i=0;i<3;i++){
    const raised=await panel.locator(`[data-reader-rail="${i}"] [data-reader-stud]:has([data-reader-witness])`).getAttribute("data-reader-stud");
    await control("pin",i+":"+raised);
   }
  }
  await pins();for(let i=0;i<3;i++)await control("read");
  a.equal((await state()).held,true);a.equal(await stays(),true);
  a.equal(await panel.locator("[data-reader-scar]").isVisible(),true);
  a.equal((await state()).fault,3,"looking at the frame never spends another attempt");
  await close();await page.reload();await page.locator("#loader").waitFor({state:"detached"});await use(page.locator("#btn-continue"));await room("basement");
  await hit("keypad");a.equal((await state()).held,true);
  await control("release");a.deepEqual((await state()).mounted,["shoe","lug"]);
  await control("stop",target);await pins();
  a.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  a.ok((await panel.locator('[data-reader-action="pin"]').first().boundingBox()).width>=24,"contact target at least 24px");
  if(capture){
   await page.evaluate(()=>document.activeElement.blur());
   await page.screenshot({path:capture+"/brass-visible-"+(wide?"landscape":touch?"phone":"desktop")+".png",animations:"disabled"});
  }
  await control("read");await page.waitForFunction(()=>State.flag("keypadSolved")===true);
  await hit("mdoor");for(const beat of ["short","short","long"])await use(page.locator(`.knock-btn[data-t="${beat}"]`));await room("memory");
  a.equal(await page.evaluate(()=>State.flag("finalOpen")),true);
  a.deepEqual(errors,[]);
  console.log("PASS "+(wide?"640 short landscape":touch?"320 touch":"1280 keyboard")+": physical parts, witnessed clock and scars, three wrong presses, reload, recovery, correct contacts and real sealed door");
 }finally{await page.close();}
}
(async()=>{if(capture)mkdirSync(capture,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false);await run(b,true);await run(b,true,true);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
