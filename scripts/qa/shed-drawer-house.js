"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_SHED_HOUSE_PROOF;
const ready=(p,r)=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
async function fixture(b,touch){
 const w=touch?360:1280,p=await b.newPage({viewport:{width:w,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const use=l=>touch?l.tap():l.click(),hot=id=>use(p.locator(`#scene-holder>svg>#hotspots [data-hs="${id}"]`));
 const t=n=>p.evaluate(ms=>window.advanceShedClock(ms),n);
 const read=()=>p.locator("#scene-holder>svg [data-shed-drawer-open]").getAttribute("data-shed-drawer-open");
 const shot=async key=>{if(out){if(!touch)await p.mouse.move(w-5,30);await p.screenshot({path:`${out}/house-drawer-${key}-${w}.png`});}};
 const away=async n=>{await hot("rain-basin");await ready(p,"rainbasin");await t(n);await hot("rain-archive");await ready(p,"rainarchive");};
 try{
  await p.addInitScript(()=>{let time=1550000000000;Date.now=()=>time;window.advanceShedClock=ms=>{time+=ms;};});
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await ready(p,"porch");
  await p.evaluate(touch=>{
   Settings.set("quality",touch?"low":"high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   State.setFlags({entered:true,"bell-exchange":{proof:true},"mile-of-rain":{crossed:true,proof:true}});
   State.setRoom("rainarchive");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },touch);
  await hot("rain-drawer");a.equal(await read(),"1");await shot("left-open");
  await t(20000);a.equal(await read(),"1","the drawer doesn't close in view");
  await away(16999);a.equal(await read(),"1","one millisecond early doesn't close it");
  await away(17000);a.equal(await read(),"0");await shot("closed-by-house");
  await hot("rain-drawer");a.match(await p.locator("#room-feedback").textContent(),/left that open/);
  a.equal(await p.evaluate(()=>State.flag("mile-of-rain").proof),true);
  await away(17000);a.equal(await read(),"0");
  await p.evaluate(()=>RoomFeedback.clear());await hot("rain-drawer");
  a.equal(await p.locator("#room-feedback").textContent(),"");a.deepEqual(errors,[]);
  console.log("PASS House closes drawer offscreen",w,"17 active seconds, unchanged clue, one line");
 }finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{await fixture(b,false);await fixture(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
