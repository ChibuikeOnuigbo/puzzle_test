"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const key="absent-caller";
async function run(b,width,edition,reverse){
 const touch=width<600,p=await b.newPage({viewport:{width,height:790},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"}),err=[];
 p.setDefaultTimeout(13000);
 p.on("pageerror",e=>err.push(e.message));p.on("console",e=>{if(e.type()==="error")err.push(e.text());});
 const use=el=>touch?el.tap():el.press("Enter");
 const hotspot=x=>p.locator('#scene-holder .hotspot[data-hs="ab-'+x+'"]'),hit=x=>use(hotspot(x));
 const wait=r=>p.waitForFunction(n=>State.get().room===n&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async r=>{await hit("to-"+r);await wait(r==="home"?"aprecord":"ab"+r);};
 const close=()=>p.keyboard.press("Escape");
 const panel=p.locator("[data-ab-relay]");
 try{
   await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await use(p.locator("#btn-full-survey"));
   await p.evaluate(seed=>{
     Object.entries({master:0,reducedMotion:true,tiredness:false,fog:false}).forEach(([k,v])=>Settings.set(k,v));
     State.setFlag("entered");State.setFlag("act2");State.setFlag("echo-joint",{proof:true,secured:true});
     State.setFlag("aperture-ward",{filed:true,opened:true});State.setFlag("absent-caller",{pardon:0});
     State.get().counts.code=String(seed);State.setRoom("aprecord");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },edition);
   await hit("enter");await wait("abstair");
   let idx,turn,mirrored;
   const glass=async()=>{
    await hit("foil");
    a.equal(Boolean(await p.evaluate(k=>State.flag(k).foil,key)),false,"the initial view cannot implicitly count the other frame");
    const fo=p.locator("[data-ab-foil]");
    await use(fo.locator("[data-ab-flip]"));await use(fo.locator("summary"));
    const clue=await fo.locator("details").innerText();
    idx=["single nick","split nick","loop notch"].findIndex(x=>clue.includes(x));mirrored=clue.includes("crease in reflection");
    a.ok(idx>=0);await close();await hit("take-reed");
   };
   const thread=async()=>{
     await hit("thread");turn=Number(await p.locator("[data-ab-thread]").getAttribute("data-ab-thread"));await close();await hit("take-lug");
   };
   if(reverse){
    await go("vent");await go("booth");await thread();await go("vent");await go("stair");
    await go("office");await glass();await go("stair");await go("vent");await go("booth");
   }else{
    await go("office");await glass();await go("stair");await go("vent");await go("booth");await thread();
   }
   await hit("join");
   const correct=((mirrored?2-idx:idx)+turn)%3;
   const ring=async band=>{await hit("relay");await use(panel.locator('[data-ab-band="'+band+'"]'));await use(panel.locator("[data-ab-ring]"));await panel.waitFor({state:"hidden"});};
   await ring((correct+1)%3);await wait("abvent");
   a.ok(await p.evaluate(k=>State.flag(k).restarts>0,key));
   await hit("cover");await go("booth");await ring(correct);await go("vent");await hit("cover");
   await hotspot("hold").waitFor();await hit("hold");
   a.equal(await p.evaluate(k=>State.flag(k).missing,key),true);
   const trapped=await p.evaluate(k=>State.flag(k).actor,key);
   await p.reload();await use(p.locator("#btn-continue"));await wait("abvent");
   a.deepEqual(await p.evaluate(k=>State.flag(k).actor,key),trapped);
   await go("booth");await go("switch");
   a.equal(await hotspot("to-echo").count(),0);
   await hit("seal");await go("sump");await hit("take-log");await hit("record");
   a.equal(await p.evaluate(k=>State.flag(k).recorded,key),true);
   for(const n of ["switch","booth","vent"])await go(n);
   await hit("cover");await hit("restore");a.equal(await p.evaluate(k=>State.flag(k).missing,key),false);
   await go("stair");await go("home");
   console.log("PASS Absent Caller",width,edition,"real alternate evidence order, retreat, held actor reload, protected exit and restored relay");
 }catch(e){console.error(await p.evaluate(k=>({room:State.get().room,state:State.flag(k),ui:document.body.innerText.slice(-400)}),key),err);throw e;}
 finally{await p.close();a.deepEqual(err,[]);}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,1280,5533,false);await run(b,360,2516,true);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
