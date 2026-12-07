"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core");
const {firstPerson}=require("./first-person-driver"),M=require("../../src/engine/DryStairWitnesses"),S=require("../../src/engine/DryStairSpace");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_DRY_NATIVE_PROOF;
async function test(b,touch){
 const width=touch?360:870,seed=3000,e=M.edition(seed),p=await b.newPage({viewport:{width,height:touch?790:610},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const box=p.locator(".bell-walk"),d=firstPerson(p,box,"__dryStairNative",{touch,eye:1.6,pitchLimits:[-1.41,.9],touchSteps:3,directTap:true});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const stage=async()=>p.evaluate(()=>State.flag(DryStairWitnesses.key)||{});
 const wait=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(x,z,axis,limit,direction)=>{
    await d.look(x,z,1.6);await d.hold(([axis,limit,sign])=>sign*(window.__dryStairNative[axis]-limit)>=0,[axis,limit,direction]);
 };
 const hit=async item=>{
   await d.look(item.x,item.z,item.y);
   await d.wait(([kind,n])=>window.__dryStairNative.focus?.kind===kind&&window.__dryStairNative.focus?.n===n,[item.kind,item.n]);
   if(touch)await d.use(box.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
 };
 try{
   await p.addInitScript(()=>window.__QA__=true);
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await d.use(p.locator("#btn-full-survey"));await wait("porch");
   await p.evaluate(({touch,seed})=>{
    Settings.set("master",0);Settings.set("quality",touch?"low":"medium");Settings.set("reducedMotion",true);
    State.get().counts.code=String(seed).padStart(4,"0");State.setFlags({entered:true,"handoff-filed":true,"office-gallery":{parts:3,tool:true,position:2,bank:0,pulse:true,attention:0,held:false,filed:true}});
    const {e,s}=CornerDeposition.state(seed),face=e.impressions[1];s.faces=CornerDeposition.all.find(r=>r[0]===face.front&&r[4]===face.top).slice();
    CornerDeposition.operate(s,e,"paper",e.paper);CornerDeposition.operate(s,e,"press");CornerDeposition.operate(s,e,"keep");
    State.setFlag(CornerDeposition.key,s);
    const E=WitnessLining.edition(seed),R=WitnessLining.restore(E,{route:[E.start,...E.trace.map(r=>r.to)]});
    WitnessLining.act(R,E,"tension");WitnessLining.act(R,E,"take");State.setFlag(WitnessLining.key,R);
    State.setRoom("drystairjunction");Dialogue.clear();Rooms.render();
   },{touch,seed});
   await d.use(p.locator('#hotspots [data-hs="drystair-native"]'));
   await box.locator("canvas").waitFor();await d.wait(()=>window.__dryStairNative?.room==="drystairjunction");
   await go(0,-.28,"z",touch?.47:.16,-1);
   if(touch){
     // Touch-end can span several frames on software-rendered phones.
     // Recenter using actual input before committing to the aperture.
     const v=await d.state();
     if(v.z>.33)await go(0,-.5,"z",.29,-1);
     const offset=await d.state();
     if(offset.z<-.34)await go(0,.6,"z",-.19,1);
   }
   if(!touch){
    await go(-2.80,.12,"x",-2.73,-1);
    a.equal((await d.state()).room,S.L);
    const desired=Array.from({length:10},(_,i)=>[i%5,i<5?0:1]).find(([stop,face])=>M.railOk(e,{stop,face}));
    a.ok(desired);
    if(desired[1]!==0)await hit(S.flip);
    await hit(S.stops[desired[0]]);await hit(S.seat);await p.waitForFunction(()=>State.flag(DryStairWitnesses.key)?.seat);
    if(out)await d.canvas.screenshot({path:out+"/dry-stair-native-rail.png"});
    await hit(S.railProof);a.equal((await stage()).first,"rail");
    const spot=await d.state();await go(0,spot.z,"x",-.1,1);
   }
   const here=await d.state();await go(2.21,here.z,"x",2.12,1);
   a.equal((await d.state()).room,S.R);a.equal((await d.state()).peek,0);
   const entered=await d.state();if(entered.z>.14)await go(entered.x,-.24,"z",.10,-1);
   await hit(S.witness);a.equal((await stage()).seen,1);
   const near=await d.state();await go(3.40,near.z,"x",3.19,1);
   a.equal((await d.state()).peek,1);
   await hit(S.witness);a.equal((await stage()).seen,3);
   const index=e.cards.findIndex((_,card)=>M.shutterOk(e,{seen:3,card}));
   const reach=async item=>{
     const {x,z}=await d.state(),dx=item.x-x;
     if(Math.abs(dx)>.38){
       const side=Math.sign(dx);
       await go(item.x+side*.42,z,"x",item.x-side*.25,side);
     }
     await hit(item);
   };
   await reach(S.cards[index]);await reach(S.lift);a.ok((await stage()).fit);
   if(out)await d.canvas.screenshot({path:out+"/dry-stair-native-shutter-"+width+".png"});
   await reach(S.shutterProof);a.equal((await stage()).shutter,true);
   await d.use(p.getByRole("button",{name:"Room view",exact:true}));await box.waitFor({state:"hidden"});
   await wait(S.R);
   a.equal((await stage()).first,touch?"shutter":"rail");a.deepEqual(errors,[]);
   console.log("PASS Dry Stair native",touch?"360 touch":"desktop","real openings, in-world proof and shared illustrated return");
 }catch(err){console.error(await d.state().catch(()=>null),await stage().catch(()=>null),errors);throw err;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-background-timer-throttling"]});
 try{if(!process.argv.includes("--phone-only"))await test(b,false);if(!process.argv.includes("--desktop-only"))await test(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
