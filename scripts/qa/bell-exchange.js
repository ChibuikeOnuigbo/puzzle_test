"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
const {visitBell}=require("../walk/bell-exchange");
async function run(b,w,code){
 const mobile=w<=600,c=await b.newContext({viewport:{width:w,height:790},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
 const p=await c.newPage(), errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const act=el=>mobile?el.tap():el.press("Enter");
 const hit=(_p,k)=>act(p.locator('#scene-holder .hotspot[data-hs="'+k+'"]'));
 try{
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
  await act(p.locator("#btn-full-survey"));
  await p.evaluate(code=>{
    Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
    State.setFlag("entered");State.setFlag("last-procession",{proof:true,shifted:true,loadedSide:"port",crossed:true});
    State.get().counts.code=String(code);State.setRoom("processionloading");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },code);
  await visitBell(p,hit,async(_p,id)=>{
    if(process.env.HOUSE17_BELL_SHOTS){
      await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
      await p.screenshot({path:process.env.HOUSE17_BELL_SHOTS+"/"+id+"-"+w+".png"});
    }
  });
  a.deepEqual(errors,[]);console.log("PASS exchange",w,code,"real knock target, absent doorway, proof and safe restoration");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,stage:document.querySelector("#stage").dataset.room,s:State.flag("bell-exchange"),spots:[...document.querySelectorAll("#scene-holder [data-hs]")].map(x=>x.dataset.hs)})),errors);throw e;}
 finally{await c.close();}
}
(async()=>{
const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{for(const [w,n] of [[1280,4110],[360,4121],[320,4124]])await run(b,w,n);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
