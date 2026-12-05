"use strict";
const a=require("node:assert/strict"), {mkdirSync}=require("node:fs"), {join}=require("node:path");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const out=process.env.HOUSE17_WAITING_PROOF;
const [porch,awning,desk,street]=["porch","signalawning","signalbooth","signalstreet"];
async function visit(browser,edition,input,standard=false){
 const touch=input==="touch", capture=!!out&&input==="mouse"&&edition===0&&!standard;
 const viewport=touch?{width:360,height:800}:{width:1280,height:800};
 const p=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,reducedMotion:capture?"no-preference":"reduce",
   ...(capture?{recordVideo:{dir:out,size:viewport}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(10500);
 const click=el=>touch?el.tap():input==="key"?el.press("Enter"):el.click();
 const spot=id=>p.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
 const hit=id=>click(spot(id));
 const here=id=>p.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await here(to);};
 const reboot=async id=>{await p.reload();await click(p.locator("#btn-continue"));await here(id);};
 const snap=()=>p.evaluate(()=>WaitingSignal.state(State.flag(WaitingSignal.key)));
 const shot=async name=>{
   if(!capture)return;
   await p.evaluate(()=>document.activeElement?.blur?.());
   await p.mouse.move(1,790);
   await p.waitForTimeout(390);
   await p.screenshot({path:join(out,name+".png")});
 };
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await click(p.locator(standard?"#btn-new":"#btn-full-survey"));await here(porch);
   await p.evaluate(({edition,touch,capture})=>{
     for(const [k,v] of Object.entries({master:0,reducedMotion:!capture,tiredness:false,fog:false,quality:touch?"low":"high"}))Settings.set(k,v);
     State.get().counts.code=String(3600+edition);
     State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
   },{edition,touch,capture});
   a.equal(await spot("signal-entry").count(),0);
   await go("door","hallway");a.equal(await p.evaluate(()=>State.hasItem("houseKey")),false);
   await p.evaluate(()=>{
     State.setFlag("returnDelivery");State.setFlag("dispatchDestination","register");
     State.setFlag("returnFrameFiled");
     State.setRoom("porch");Rooms.render();Game.refreshHUD();
   });
   await here(porch);
   if(standard){
     a.equal(await spot("signal-entry").count(),0);
     await p.evaluate(()=>Rooms.goto("signalawning"));await here(porch);
     a.deepEqual(errors,[]);return;
   }
   a.equal(await p.locator('[data-signal-path]').count(),1);
   a.equal(await spot("returngate18").count(),1);
   await p.evaluate(()=>{Dialogue.clear();RoomFeedback.clear();});
   await shot("street-entry");await go("signal-entry",awning);
   a.equal(await p.locator('[data-signal-actor="gate"]').count(),1);
   a.equal(await p.locator('#scene-holder [data-signal-figure="witness"]').count(),1);
   await shot("watchman-at-gate");
   await hit("signal-cross");await here(awning);
   a.match(await p.locator("#room-feedback").innerText(),/still at the gate/);
   if(!capture){
     await hit("signal-look");
     const popup=p.getByRole("dialog",{name:"UNDER THE AWNING"});
     a.match(await popup.innerText(),new RegExp(edition===0?"left alcove":"right alcove"));
     await click(p.getByRole("button",{name:"Close",exact:true}));
   }
   await go("signal-desk",desk);
   await hit("signal-strike");a.match(await p.locator("#room-feedback").innerText(),/swallow/);
   await hit("signal-shutter-"+edition);await hit("signal-strike");
   a.match(await p.locator("#room-feedback").innerText(),/waiting figure/);
   a.equal((await snap()).actor,null);
   await hit("signal-shutter-"+edition);await hit("signal-shutter-"+(1-edition));
   if(!capture)await reboot(desk);
   await shot("quiet-side-sheltered");
   await hit("signal-strike");a.equal((await snap()).actor,1-edition);
   a.equal(await p.locator('#scene-holder [data-signal-rattle="sharp"]').count(),1);
   await go("signal-back",awning);
   a.equal(await p.locator('[data-signal-actor="'+(edition===0?"right":"left")+'"]').count(),1);
   await shot("clear-gate");
   await go("signal-cross",street);await shot("waiting-witness");
   a.equal(await p.locator('#scene-holder [data-signal-figure="witness"]').count(),1);
   if(!capture)await reboot(street);
   await hit("signal-witness");a.equal((await snap()).met,true);
   a.match(await p.evaluate(()=>WaitingRoom.journal()),/warning between neighbours/);
   a.ok(await p.evaluate(()=>State.get().chapterMs["The Waiting Signal"]>0));
   await go("signal-return",awning);await go("signal-home",porch);
   if(!capture&&input==="key"&&edition===0){
     await p.evaluate(()=>{State.setFlag("waiting-signal",false);Rooms.render();});
     const {visitWaiting}=require("../walk/waiting-signal-route");
     await visitWaiting(p,(_,id)=>hit(id),async()=>{},go);
     a.equal((await snap()).met,true);
   }
   a.equal(await spot("mat").count(),1);a.equal(await spot("returngate18").count(),1);
   a.deepEqual(errors,[]);
   console.log("PASS",edition,input,"protected waiting side, sound-directed watchman, return and saved witness");
 }finally{
   await p.close();
   if(capture)console.log("RECORD",await p.video().path());
 }
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{
   for(const [edition,input] of [[0,"mouse"],[1,"mouse"],[0,"touch"],[1,"touch"],[0,"key"],[1,"key"]])await visit(b,edition,input);
   await visit(b,0,"mouse",true);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
