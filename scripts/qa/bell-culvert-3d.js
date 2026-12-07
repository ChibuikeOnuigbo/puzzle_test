"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),{mkdir}=require("node:fs/promises");
const base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_CULVERT_PROOF;
async function run(b,mobile,edition,original){
 const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(17000);await p.addInitScript(()=>{window.__QA__=true;});
 const click=l=>mobile?l.tap():l.press("Enter");
 const spot=id=>p.locator('#hotspots [data-hs="'+id+'"]');
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:9500,polling:24});
 const ready=r=>wait(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await click(spot(id));await ready(r);};
 const active=()=>p.evaluate(()=>window.__bellContact);
 const handle=p.locator(".bell-walk");
 const shot=async type=>{if(out)await p.screenshot({path:out+"/"+type+"-"+(mobile?360:1280)+".png",animations:"disabled"});};
 async function held(name,code,fn){
   if(!mobile){await p.keyboard.down(code);try{return await fn();}finally{await p.keyboard.up(code);}}
   const btn=await handle.locator('[data-bell-move="'+name+'"]').boundingBox(),c=await p.context().newCDPSession(p);
   a.ok(btn);
   try{
     await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:btn.x+btn.width/2,y:btn.y+btn.height/2,id:8}]});
     return await fn();
   }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
 }
 async function open(){
   await click(spot("bell-walk-view"));await wait(()=>!!window.__bellContact);
   await held("right","ArrowRight",()=>wait(()=>window.__bellContact.player.yaw>1.51));
   a.ok(Math.abs((await active()).player.yaw-Math.PI/2)<.19);
 }
 try{
   await p.goto(base);await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await p.evaluate(({edition,original})=>{
     for(const [k,v] of Object.entries({quality:"low",master:0,reducedMotion:true,fog:false,tiredness:false}))Settings.set(k,v);
     State.get().counts.code=String(edition).padStart(4,"0");State.setFlag("entered");
     State.setFlag("last-procession",{proof:true,shifted:true,loadedSide:"port",crossed:true});
     const model=BellExchange(HouseDirector);
     State.setFlag("bell-exchange",{...model.fresh(),room:"stairs",proof:true,spool:true,chain:true,wax:true,
       deleted:original,imprint:model.edition(edition).material,guard:original,seen:false});
     State.setRoom("bellstairs");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{edition,original});
   a.equal(await spot("rain-enter").count(),1);
   await open();await held("up","KeyW",()=>wait(()=>window.__bellContact.player.x>1.28));
   await shot("open");
   await held("up","KeyW",()=>wait(()=>window.__bellContact.player.x>2.13));
   a.equal((await active()).player.room,"stairs");
   a.match(await handle.locator("[data-bell-view-cue]").textContent(),/rain culvert/);
   if(mobile)await handle.getByRole("button",{name:"Examine",exact:true}).tap();else await p.keyboard.press("KeyE");
   await ready("raingallery");await p.reload();await click(p.locator("#btn-continue"));await ready("raingallery");
   await go("rain-home","bellstairs");
   await go("bell-tower","belltower");await go("bell-bench","bellbench");await click(spot("bell-restore"));
   await go("bell-tower","belltower");await go("bell-stairs","bellstairs");
   a.equal(await spot("rain-enter").count(),0);
   await open();await held("up","KeyW",()=>p.waitForTimeout(700));
   a.ok((await active()).player.x<.50,"the 3D wall came back, not just the destination label");
   a.equal(await handle.getByRole("button",{name:"Examine",exact:true}).getAttribute("aria-disabled"),"true");
   await shot("closed");
   await click(p.getByRole("button",{name:"Room view",exact:true}));
   await handle.waitFor({state:"hidden"});
   a.equal(await p.evaluate(()=>State.get().room),"bellstairs");
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"360px native touch":"desktop keyboard",original,"real walk into Rain, Continue, return and wall after restoration");
 }catch(e){console.error(await active().catch(()=>null),await p.evaluate(()=>State.get().room).catch(()=>null),errors);throw e;}
 finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await run(b,false,4124,"wash-archive");await run(b,true,4125,"dry-archive");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
