"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs/promises");
const {firstPerson}=require("./first-person-driver"),M=require("../../src/engine/ReturnedServings"),S=require("../../src/engine/ReturnedServingsSpace");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_SERVINGS_NATIVE_PROOF;
async function test(b,touch){
 const width=touch?360:928,seed=touch?3010:3007;
 const p=await b.newPage({viewport:{width,height:touch?790:622},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const box=p.locator(".bell-walk"),d=firstPerson(p,box,"__returnWagonNative",{touch,eye:1.6,pitchLimits:[-1.41,1],touchSteps:3,directTap:true});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const model=async()=>p.evaluate(()=>State.flag(ReturnedServings.key)||{station:0});
 const use=async k=>{
   const before=await d.state();
   await d.look(k.x,k.z,k.y);
   await d.wait(([kind,n])=>window.__returnWagonNative.focus?.kind===kind&&window.__returnWagonNative.focus?.n===n,[k.kind,k.n]);
   if(touch)await d.use(box.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
   if(k.kind==="turn")await d.wait(([i,angle])=>window.__returnWagonNative.angles[i]!==angle,[k.n,before.angles[k.n]]);
 };
 async function go(axis,num){
   for(let attempt=0;attempt<3;attempt++){
    const v=await d.state(),sign=Math.sign(num-v[axis]);if(Math.abs(num-v[axis])<=.056)return;
    await d.look(axis==="x"?num+sign*1.7:v.x,axis==="z"?num+sign*1.7:v.z,1.6);
    try{await d.hold(([axis,num,sign])=>(window.__returnWagonNative[axis]-num)*sign>=0,[axis,num,sign]);return;}
    catch(err){const after=await d.state();if(attempt===2||Math.abs(after[axis]-v[axis])<.055)throw err;}
   }
 }
 const shot=async name=>{if(out)await d.canvas.screenshot({path:out+"/servings-native-"+name+"-"+width+".png"});};
 try{
   await p.addInitScript(()=>window.__QA__=true);
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await d.use(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await p.evaluate(({touch,seed})=>{
    Settings.set("master",0);Settings.set("quality","low");Settings.set("reducedMotion",touch);
    State.get().counts.code=String(seed);State.setFlags({entered:true,"lockboxOpen":true,"wash-receipt-filed":true});
    State.setRoom("returnservingrail");Dialogue.clear();Rooms.render();
   },{touch,seed});
   await d.use(p.locator('#scene-holder>svg>#hotspots [data-hs="returns-native"]'));
   await d.canvas.waitFor();await d.wait(()=>window.__returnWagonNative?.room==="returnservingrail");
   await go("z",-4.43);a.equal((await d.state()).room,S.N);a.equal((await model()).seen,1);
   const orig=M.edition(seed).fit;
   await d.look(-.48,-5.25,.97);await shot("near-shelf");
   await go("z",-2.20);a.equal((await d.state()).room,S.R);
   await go("x",.89);await go("z",3.34);
   await go("x",.19);await go("z",4.89);
   a.equal((await d.state()).room,S.F);a.equal((await model()).seen,3);
   await d.look(0,6.24,.97);await shot("far-shelf");
   await go("z",3.23);a.equal((await d.state()).room,S.R);await go("x",.91);
   await go("z",-1.32);
   await use(S.spots(await model()).find(k=>k.kind==="roll"&&k.n===1));
   a.equal((await model()).station,0);
   for(let i=0;i<3;i++){
    for(let n=0;n<4;n++){
     const st=await model(),current=st.angles[i];
     if(current===orig[i])break;
     await use(S.spots(st).find(k=>k.kind==="turn"&&k.n===i));
    }
   }
   await shot("before-roll");
   for(let i=0;i<2;i++){
    await use(S.spots(await model()).find(k=>k.kind==="roll"&&k.n===1));
    await d.wait(o=>window.__returnWagonNative.station===o,i+1);
    if(!touch)await d.wait(([from,to])=>window.__returnWagonNative.rolling&&window.__returnWagonNative.wagonZ>from&&window.__returnWagonNative.wagonZ<to,[S.stops[i],S.stops[i+1]]);
    await d.wait(()=>!window.__returnWagonNative.rolling);
    await go("z",S.stops[i+1]-.19);
   }
   await go("z",2.83);
   await use(S.spots(await model()).find(k=>k.kind==="keep"));
   await d.wait(()=>window.__returnWagonNative.filed===true);
   await shot("tally");
   await d.use(p.getByRole("button",{name:"Room view",exact:true}));await box.waitFor({state:"hidden"});
   a.ok(await p.evaluate(()=>ReturnedServingsRoom.receipt()&&State.get().room==="returnservingrail"));
   a.deepEqual(errors,[]);
   console.log("PASS native returned servings",touch?"360 touch":"desktop","physical openings, both shelves and turn, snag, roll, tally");
 }catch(e){console.error({trace:await d.state().catch(()=>null),state:await model().catch(()=>null),errors});throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{if(!process.argv.includes("--phone-only"))await test(b,false);if(!process.argv.includes("--desktop-only"))await test(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
