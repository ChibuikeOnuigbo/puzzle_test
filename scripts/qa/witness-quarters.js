"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const {visitWitnessQuarters}=require("../walk/witness-quarters");
async function test(b,w,edition,mode="full"){
 const phone=w<=600,ctx=await b.newContext({viewport:{width:w,height:794},isMobile:phone,hasTouch:phone,reducedMotion:"reduce"});
 const p=await ctx.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(12500);
 const input=loc=>phone?loc.tap():loc.press("Enter");
 const h=n=>p.locator('#scene-holder .hotspot[data-hs="wq-'+n+'"]');
 const hit=n=>input(h(n));
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const move=async(n,r)=>{await hit("to-"+n);await wait(r);};
 const state=()=>p.evaluate(()=>State.flag("witness-quarters"));
 const shot=async n=>{if(process.env.HOUSE17_WITNESS_SHOTS){
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
  await p.screenshot({path:process.env.HOUSE17_WITNESS_SHOTS+"/"+n+"-"+w+".png"});
 }};
 try{
   await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
   await input(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
   await p.evaluate(({edition,mode})=>{
     Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}).forEach(([k,v])=>Settings.set(k,v));
     State.setFlag("entered");State.setFlag("long-ward",{room:"record",proof:true,crossed:true});
     State.get().counts.code=String(edition);
     if(mode==="legacy")delete State.get().flags.witnessQuartersRequired;
     State.setRoom("longrecord");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{edition,mode});
   if(mode==="standard"){a.equal(await h("enter").count(),0);return;}
   a.equal(await p.evaluate(()=>WitnessRoom.pending()),mode==="full");
   await hit("enter");await wait("wqcross");
   if(mode==="legacy"){await move("home","longrecord");return;}
   await move("table","wqtable");await hit("seal");
   a.equal((await state()).strikes,0);a.equal(await h("to-testimony").count(),0);
   if(w===320){
      await move("crossing","wqcross");await move("pantry","wqpantry");await hit("line");await hit("ribbon");
      await move("tapestry","wqcloth");await hit("trace");await move("workshop","wqwork");
   }else{
      await move("crossing","wqcross");await move("tapestry","wqcloth");await hit("trace");
      await shot("witness-linen");await move("pantry","wqpantry");await hit("line");await hit("ribbon");
      await move("crossing","wqcross");await move("workshop","wqwork");
   }
   await hit("fork");await hit("join");await move("recess","wqrecess");await hit("prism");
   await move("table","wqtable");
   // The same slot geometry works for native finger movement and mouse drag.
   const original=(await state()).order;
   const [source,dest]=await Promise.all([h("pick-0").boundingBox(),h("pick-2").boundingBox()]);
   const a0={x:source.x+source.width/2,y:source.y+source.height/2},b0={x:dest.x+dest.width/2,y:dest.y+dest.height/2};
   const half={x:(a0.x+b0.x)/2,y:(a0.y+b0.y)/2};
   if(phone){
      const c=await ctx.newCDPSession(p);
      for(const [type,points] of [["touchStart",[a0]],["touchMove",[half]],["touchMove",[b0]],["touchEnd",[]]])
        await c.send("Input.dispatchTouchEvent",{type,touchPoints:points});
   }else{
      await p.mouse.move(a0.x,a0.y);await p.mouse.down();await p.mouse.move(b0.x,b0.y,{steps:12});await p.mouse.up();
   }
   await p.waitForFunction(s=>State.flag("witness-quarters")?.order[2]===s,original[0]);
   a.equal((await state()).picked,null);
   for(let i=0;i<3;i++)await hit("seal");
   a.equal((await state()).strikes,3);
   await p.reload();await input(p.locator("#btn-continue"));await wait("wqtable");
   a.equal((await state()).strikes,3);a.equal((await state()).whole,true);
   await move("workshop","wqwork");await hit("recover");a.equal((await state()).strikes,3);
   await move("recess","wqrecess");await hit("prism");await move("workshop","wqwork");await hit("recover");
   a.equal((await state()).strikes,0);
   await move("crossing","wqcross");await move("home","longrecord");
   await visitWitnessQuarters(p,(_p,id)=>hit(id.slice(3)),async()=>shot("witness-table"));
   a.equal(await p.evaluate(()=>WitnessRoom.done()),true);
   console.log("PASS witness",w,edition,"drag, orientation, distinct evidence, three-strike reload and readable return");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,wq:State.flag("witness-quarters"),
   ids:[...document.querySelectorAll("#scene-holder .hotspot")].map(q=>q.dataset.hs)})),errors);throw e;}
 finally{await ctx.close();a.deepEqual(errors,[]);}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [w,d] of [[1280,6417],[360,6430],[320,6428]])await test(b,w,d);
 await test(b,1280,6417,"standard");await test(b,1280,6417,"legacy");
 console.log("PASS fresh Full Survey, Standard and legacy");}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
