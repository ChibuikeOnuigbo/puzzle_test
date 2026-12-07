"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const H=require("../../src/engine/TideCabinetSpatial"),M=require("../../src/engine/TideCabinet"),B=require("../../src/engine/ButtonLedger");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_TIDE_NATIVE_PROOF,seed=4120;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function run(b,mobile=false,paper=false){
 const p=await b.newPage({viewport:mobile?{width:360,height:790}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(paper=>{window.__QA__=true;if(paper){const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...v){return k==="webgl"?null:old.call(this,k,...v);};}},paper);
 const click=l=>mobile?l.tap():l.press("Enter");
 const loc=n=>p.locator('#hotspots [data-hs="tide-'+n+'"]');
 const box=p.locator(".bell-walk"),canvas=box.locator("canvas");
 const wait=(f,arg)=>p.waitForFunction(f,arg,{timeout:10000,polling:25});
 const read=()=>p.evaluate(()=>window.__tideView);
 const shot=async n=>{if(out)await p.screenshot({path:out+"/"+(mobile?"phone":"desktop")+"-"+n+".png",animations:"disabled"});};
 async function entry(){
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await click(p.locator("#btn-full-survey"));await wait(()=>!Rooms.transitioning());
   await p.evaluate(({seed,e})=>{
     Settings.set("reducedMotion",true);Settings.set("master",0);
     State.setFlag("entered");State.setFlag("mile-of-rain",{crossed:true,proof:true});State.get().counts.code=String(seed);
     State.setFlag("button-ledger",{sleeve:true,placed:true,dials:e.order.map(q=>e.buttons[q]),filed:true});
     State.setFlag("hem-exchange",{guide:true,strip:true,filed:true,at:"entry"});
     State.setRoom("hemhall");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,e:B.edition(seed)});
   await click(loc("entry"));await wait(()=>!Rooms.transitioning()&&State.get().room==="tidegallery");
   await click(loc("world"));
 }
 async function face(x,z,y=1.57){
   for(let i=0;i<9;i++){
     const v=await read(),d=wrap(Math.atan2(x-v.x,z-v.z)-v.yaw),u=Math.atan2(y-1.57,Math.hypot(x-v.x,z-v.z))-v.pitch;
     if(Math.abs(d)<.024&&Math.abs(u)<.027)return;
     const r=await canvas.boundingBox(),dx=Math.max(-r.width*.8,Math.min(r.width*.8,d/.008)),dy=Math.max(-r.height*.58,Math.min(r.height*.58,-u/.006));
     const x0=r.x+(r.width-dx)/2,y0=r.y+(r.height-dy)/2,n=Math.min(7,Math.max(1,Math.floor(Math.hypot(dx,dy)/8)));
     if(mobile){
       const c=await p.context().newCDPSession(p);
       try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:3}]});
         for(let k=1;k<=n;k++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+dx*k/n,y:y0+dy*k/n,id:3}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
       }finally{await c.detach();}
     }else{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+dx,y0+dy,{steps:n});await p.mouse.up();}
   }
   a.fail("not facing "+[x,z,y]);
 }
 async function hold(fn){
   if(!mobile){
     await p.keyboard.down("KeyW");
     try{await fn();}finally{await p.keyboard.up("KeyW");}
   }else{
     const c=await p.context().newCDPSession(p),r=await box.locator('[data-bell-move="up"]').boundingBox();
     try{
       await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:6}]});
       await fn();
     }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
   }
 }
 async function march(x,z){
   const v=await read();if(Math.hypot(x-v.x,z-v.z)<.12)return;
   await face(x,z);
   await hold(()=>wait(({x,z,sx,sz})=>{
     const v=window.__tideView,dx=x-sx,dz=z-sz,d=Math.hypot(dx,dz);
     return !!v&&(Math.hypot(x-v.x,z-v.z)<.125||((x-v.x)*dx+(z-v.z)*dz)/d<=0&&Math.abs((v.x-sx)*dz-(v.z-sz)*dx)/d<.16);
   },{x,z,sx:v.x,sz:v.z}));
 }
 async function use(id){
   const q=H.fittings.find(o=>o.name===id);await face(q.x,q.z,q.y);
   await wait(label=>document.querySelector("[data-bell-view-cue]")?.textContent===label,q.label);
   if(mobile)await box.getByRole("button",{name:"Examine",exact:true}).tap();
   else await p.keyboard.press("KeyE");
 }
 try{
   await entry();
   if(paper){
     await p.getByText("3D is unavailable. The illustrated cabinet is fully playable.").waitFor();
     a.equal(await box.count(),0);await click(loc("bead"));a.equal(await p.evaluate(()=>State.flag("tide-cabinet").bead),true);return;
   }
   await wait(()=>!!window.__tideView);
   await march(.57,-1.07);await use("grip-mark");
   await wait(()=>document.querySelector("[data-bell-view-cue]")?.textContent.includes("losing their grip"));
   await shot("grip-mark");
   a.equal((await read()).bead,false);
   await march(3.29,-.76);await use("bead");await wait(()=>window.__tideView.bead);
   await march(3.23,1.08);await face(4.89,1.08);await shot("portal");
   await march(4.82,1.08);a.equal((await read()).physicalRoom,"tidecabinet");
   await march(6.32,1.08);await use("runoff");
   await wait(()=>document.querySelector("[data-bell-view-cue]")?.textContent.includes("washed this in a hurry"));
   await shot("runoff");
   a.equal((await read()).cup,false);
   await march(4.73,-.80);await use("cup");await wait(()=>window.__tideView.cup);
   await march(6.14,-.82);await use("seat");await wait(()=>window.__tideView.seated);
   await march(6.12,.10);await face(6.13,-1.88,1.56);await shot("cabinet");
   if(!mobile){
     await march(7.54,-.84);await use("release");await wait(()=>window.__tideView.misses===1);
     await march(6.91,-.76);
     const target=M.edition(seed).target.tilt;
     for(let i=0;i<6;i++)if((await read()).tilt[i]!==target[i]){
       await use("flip-"+i);await wait(({i,d})=>window.__tideView.tilt[i]===d,{i,d:target[i]});
     }
     await march(7.55,-.85);await use("release");await wait(()=>window.__tideView.filed);
     await face(7.03,-1.88,1.25);await shot("filed");
   }
   const prior=await read();
   await click(p.locator('.bell-walk-popup .popup-foot button'));
   await wait(()=>State.get().room==="tidecabinet"&&!Rooms.transitioning());
   await p.reload();await click(p.locator("#btn-continue"));await wait(()=>State.get().room==="tidecabinet"&&!Rooms.transitioning());
   await click(loc("world"));await wait(()=>window.__tideView);
   a.ok(Math.hypot((await read()).x-prior.x,(await read()).z-prior.z)<.02);
   a.equal((await read()).filed,!mobile);
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"360px touch: both trace remarks, threshold, parts, exact Continue":"keyboard: both trace remarks, threshold, wrong/right bead, exact Continue");
 }catch(e){console.error({mobile,paper,trace:await read().catch(()=>null),errors});throw e;}
 finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});try{
 if(!process.argv[2]||process.argv[2]==="--desktop")await run(b);
 if(!process.argv[2]||process.argv[2]==="--touch")await run(b,true);
 if(!process.argv[2]||process.argv[2]==="--map"){await run(b,true,true);console.log("PASS no-WebGL illustrated fallback");}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
