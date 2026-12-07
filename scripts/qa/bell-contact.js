"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),{mkdir}=require("node:fs/promises");
const base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_BELL_CONTACT_PROOF;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function run(b,mobile){
 const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.setDefaultTimeout(30000);
 await p.addInitScript(()=>{window.__QA__=true;});
 const click=async l=>{if(mobile)return l.tap();await l.focus();return p.keyboard.press("Enter");};
 const read=()=>p.evaluate(()=>window.__bellContact);
 const held=async(name,code,run)=>{
   if(!mobile){await p.keyboard.down(code);try{return await run();}finally{await p.keyboard.up(code);}}
   const rec=await p.locator('.bell-walk [data-bell-move="'+name+'"]').boundingBox(),cdp=await p.context().newCDPSession(p);
   a.ok(rec);
   try{
     await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:rec.x+rec.width/2,y:rec.y+rec.height/2,id:8}]});
     return await run();
   }finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
 };
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:6500,polling:23});
 const hit=id=>click(p.locator('#hotspots [data-hs="bell-'+id+'"]'));
 const state=()=>p.evaluate(()=>State.flag("bell-exchange"));
 const ready=room=>wait(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 async function seed(proof){
   await p.evaluate(proof=>{
     for(const [k,v] of Object.entries({quality:"medium",fog:false,reducedMotion:true,tiredness:false,master:0}))Settings.set(k,v);
     State.setFlag("entered");State.get().counts.code="4124";
     State.setFlag("last-procession",{proof:true,shifted:true,loadedSide:"port",crossed:true});
     State.setFlag("bell-exchange",{...BellExchange(HouseDirector).fresh(),room:"stairs",chain:true,wax:true,spool:true,proof,
        guard:"wash-archive",decoyRoom:"wash-archive",decoyArrived:true,searchHold:8});
     State.setRoom("bellstairs");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },proof);
   await ready("bellstairs");
   await hit("walk-view");
   await wait(()=>!!window.__bellContact);
   await held("up","KeyW",()=>wait(()=>window.__bellContact.player.z>-.065));
   const initial=await read(),desired=Math.atan2(initial.keeper.x-initial.player.x,initial.keeper.z-initial.player.z);
   const pixels=wrap(desired-initial.player.yaw)/.008;
   const canvas=await p.locator(".bell-walk canvas").boundingBox();
   // Start the phone yaw gesture in clear camera space above the movement pad.
   const mid=canvas.x+canvas.width/2,y=canvas.y+canvas.height*(mobile?.22:.43),x=mid-pixels/2;
   if(mobile){
     const cdp=await p.context().newCDPSession(p);
     try{
       await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:3}]});
       for(let i=1;i<=6;i++)await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+i*pixels/6,y,id:3}]});
       await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
     }finally{await cdp.detach();}
   }else{
     await p.mouse.move(x,y);await p.mouse.down();
     await p.mouse.move(x+pixels,y,{steps:6});await p.mouse.up();
   }
   await wait(a=>Math.abs(Math.atan2(Math.sin(window.__bellContact.player.yaw-a),Math.cos(window.__bellContact.player.yaw-a)))<.025,desired);
 }
 try{
   await p.goto(base);await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await seed(true);
   await held("up","KeyW",async()=>{
     await wait(()=>window.__bellContact?.gap>=.439&&window.__bellContact?.gap<.51&&window.__bellContact?.keeper.frozen);
     const start=await read();
     await p.waitForTimeout(360);
     const end=await read();
     a.ok(end.gap>=.439&&end.player.x<end.keeper.x);
     a.ok(Math.hypot(start.player.x-end.player.x,start.player.z-end.player.z)<.10);
     a.ok(Math.hypot(start.keeper.x-end.keeper.x,start.keeper.z-end.keeper.z)<.0001);
     a.ok(Number.isInteger(start.keeper.frame)&&start.keeper.frame>=0&&start.keeper.frame<32);
     a.equal(end.keeper.frame%4,start.keeper.frame%4,"the lit actor never skip-steps");
     if(out)await p.screenshot({path:out+"/bell-keeper-contact-"+(mobile?360:1280)+".png",animations:"disabled"});
   });
   if(mobile){
     const before=await read();
     await held("down","KeyS",()=>wait(x=>window.__bellContact.player.x<x-.52,before.player.x));
     a.ok(Math.abs(wrap(before.player.yaw-(await read()).player.yaw))<.002);
   }else{
     await held("strafeL","KeyA",()=>wait(()=>window.__bellContact.player.z>.86));
     await held("up","KeyW",()=>wait(()=>window.__bellContact.player.x>3.56));
     a.ok((await read()).gap>=.439);
   }
   await click(p.getByRole("button",{name:"Room view",exact:true}));
   await p.locator(".bell-walk").waitFor({state:"hidden"});
   if(!mobile){
     await seed(false);
     await held("up","KeyW",()=>wait(()=>window.__bellContact?.gap>=.439&&window.__bellContact?.gap<.51&&window.__bellContact?.keeper.frozen));
     await p.keyboard.press("KeyF");await p.locator(".bell-walk").waitFor({state:"hidden"});
     await ready("belltower");
     a.equal((await state()).spool,true);
   }
   a.deepEqual(errors,[]);
   console.log("PASS Bell keeper contact",mobile?"360px native touch with backward retreat":"keyboard sidestep and recoverable capture");
 }catch(error){console.error(await read().catch(()=>null),errors);throw error;}finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await run(b,false);await run(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
