"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const U=require("../../src/engine/UnheardFloor"),B=require("../../src/engine/ButtonLedger"),T=require("../../src/engine/TideCabinet");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_UNHEARD_PROOF,seed=4120;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
async function run(b,mobile=false,paper=false,standard=false){
 const p=await b.newPage({viewport:mobile?{width:360,height:790}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.stack||e.message));
 await p.addInitScript(paper=>{
   window.__QA__=true;
   if(paper){
     const old=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(k,...options){return k==="webgl"?null:old.call(this,k,...options);};
   }
 },paper);
 const click=l=>mobile?l.tap():l.press("Enter");
 const loc=n=>p.locator('#hotspots [data-hs="unheard-'+n+'"]');
 const tide=p.locator('#hotspots [data-hs="tide-unheard"]');
 const box=p.locator(".bell-walk"),canvas=box.locator("canvas");
 const wait=(f,arg)=>p.waitForFunction(f,arg,{timeout:10000,polling:24});
 const read=()=>p.evaluate(()=>window.__unheardView);
 const map=n=>p.locator('svg[data-unheard-map="'+n+'"]');
 const route=U.edition(seed),correct=route.rhythm.indexOf(route.wanted);
 const shot=async n=>{if(out)await p.screenshot({path:out+"/"+(paper?"map":mobile?"phone":"desktop")+"-"+n+".png",animations:"disabled"});};
 async function setup(){
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await click(p.locator(standard?"#btn-new":"#btn-full-survey"));await wait(()=>!Rooms.transitioning());
   await p.evaluate(({seed,e,answer})=>{
     Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.setFlag("mile-of-rain",{crossed:true,proof:true});State.get().counts.code=String(seed);
     State.setFlag("button-ledger",{sleeve:true,placed:true,dials:e.order.map(q=>e.buttons[q]),filed:true});
     State.setFlag("hem-exchange",{guide:true,strip:true,filed:true,at:"entry"});
     State.setRoom("tidecabinet");Dialogue.clear();Rooms.render();Game.refreshHUD();
     window.__setupTideAnswer=answer;
   },{seed,e:B.edition(seed),answer:T.edition(seed).target.tilt});
   a.equal(await tide.count(),0,"nothing before the Tide ribbon");
   await p.evaluate(()=>{
     State.setFlag("tide-cabinet",{cup:true,bead:true,seated:true,tilt:window.__setupTideAnswer,misses:0,filed:true});
     delete window.__setupTideAnswer;Rooms.render();Game.refreshHUD();
   });
   if(standard){
     a.equal(await tide.count(),0,"Standard does not inherit the Full Survey branch");
     await p.evaluate(()=>Rooms.goto("unheardfloor"));a.equal(await p.evaluate(()=>State.get().room),"tidecabinet");
     return;
   }
   a.equal(await p.locator('[data-doorway-projection="unheardfloor"]').count(),1);
   await click(tide);await wait(()=>!Rooms.transitioning()&&State.get().room==="unheardfloor");
   await click(loc("world"));
 }
 async function face(x,z,y=1.57){
   for(let i=0;i<13;i++){
     const v=await read(),d=wrap(Math.atan2(x-v.x,z-v.z)-v.yaw),
       u=Math.atan2(y-1.57,Math.hypot(x-v.x,z-v.z))-v.pitch;
     if(Math.abs(d)<.041&&Math.abs(u)<.036)return;
     const r=await canvas.boundingBox();
     const dx=Math.max(-r.width*.80,Math.min(r.width*.80,d/.008)),dy=Math.max(-r.height*.62,Math.min(r.height*.62,-u/.006));
     const x0=r.x+(r.width-dx)/2,y0=r.y+(r.height-dy)/2,n=Math.min(7,Math.max(1,Math.floor(Math.hypot(dx,dy)/8)));
     if(mobile){
       const c=await p.context().newCDPSession(p);
       try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:3}]});
         for(let k=1;k<=n;k++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+dx*k/n,y:y0+dy*k/n,id:3}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
       }finally{await c.detach();}
     }else{
       await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+dx,y0+dy,{steps:n});await p.mouse.up();
     }
   }
   a.fail("not facing "+[x,z,y]);
 }
 async function hold(fn,keys=["KeyW"]){
   if(!mobile){
     for(const key of keys)await p.keyboard.down(key);
     try{await fn();}finally{for(const key of keys)await p.keyboard.up(key);}
   }else{
     const d={KeyW:"up",KeyS:"down",KeyA:"left",KeyD:"right"};
     const c=await p.context().newCDPSession(p);
     const points=await Promise.all(keys.map(async(k,i)=>{
       const r=await box.locator('[data-bell-move="'+d[k]+'"]').boundingBox();
       return {x:r.x+r.width/2,y:r.y+r.height/2,id:6+i};
     }));
     try{
       await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
       await fn();
     }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
   }
 }
 async function march(x,z){
   const v=await read();if(Math.hypot(x-v.x,z-v.z)<.13)return;
   await face(x,z);
   await hold(()=>wait(({x,z,sx,sz})=>{
     const v=window.__unheardView,dx=x-sx,dz=z-sz,d=Math.hypot(dx,dz);
     return !!v&&(Math.hypot(x-v.x,z-v.z)<.13||((x-v.x)*dx+(z-v.z)*dz)/d<=0&&Math.abs((v.x-sx)*dz-(v.z-sz)*dx)/d<.18);
   },{x,z,sx:v.x,sz:v.z}));
 }
 async function use(id){
   const q=U.fittings[id];await face(q.x,q.z,q.y);
   await wait(label=>document.querySelector("[data-bell-view-cue]")?.textContent===label,q.label);
   if(mobile)await box.getByRole("button",{name:"Examine",exact:true}).tap();
   else await p.keyboard.press("KeyE");
 }
 async function orbit(x,z){
   for(let i=0;i<45;i++){
     let v=await read();if(length(v,{x,z})<.17)return;
     const k=v.keeper;await face(k.x,k.z,k.y);v=await read();
     const dx=x-v.x,dz=z-v.z,f=Math.sin(v.yaw)*dx+Math.cos(v.yaw)*dz,r=Math.cos(v.yaw)*dx-Math.sin(v.yaw)*dz;
     const keys=[],h=Math.max(Math.abs(f),Math.abs(r));
     if(Math.abs(f)>.44*h)keys.push(f>0?"KeyW":"KeyS");
     if(Math.abs(r)>.44*h)keys.push(r>0?"KeyD":"KeyA");
     const step=Math.min(.30,h*.83);
     await hold(()=>wait(({x,z,step})=>{
       const v=window.__unheardView;return v&&Math.hypot(v.x-x,v.z-z)>=step;
     },{x:v.x,z:v.z,step}),keys);
   }
   a.fail("did not reach "+[x,z]);
 }
 try{
   await setup();
   if(standard)return;
   if(paper){
     await p.getByText("3D is unavailable. The illustrated route still reaches all three treads.").waitFor();
     const go=async id=>{await click(loc("walk-"+id));await map(id).waitFor();};
     for(const id of ["northDoor","northCover","northEnd","fork","pad0","pad1","pad2"])await go(id);
     a.equal(await p.evaluate(()=>State.flag("unheard-floor").samples),7);
     await shot("samples");
     for(const id of ["turn","southEnd","southDoor","press"])await go(id);
     await click(loc("file"+((correct+1)%3)));
     a.equal(await p.evaluate(()=>State.flag("unheard-floor").filed),false);
     await click(loc("file"+correct));
     a.equal(await p.evaluate(()=>State.flag("unheard-floor").filed),true);
     await go("entry");await click(loc("out"));await wait(()=>State.get().room==="tidecabinet");return;
   }
   await wait(()=>!!window.__unheardView);
   if(!mobile){
     const atlas=await p.evaluate(()=>{
       const mesh=UnheardFloorArt.mesh,q=Settings.get("quality");
       Settings.set("quality","high");
       const cells=Array.from({length:32},(_,i)=>mesh.sprite(i));
       const pixels=cells.map(canvas=>canvas.toDataURL());
       const contact=cells.every(c=>{
         const ctx=c.getContext("2d"),floor=ctx.getImageData(0,91,c.width,7).data;
         return c.width===52&&c.height===98&&floor.some((v,i)=>i%4===3&&v>127);
       });
       const keeper={position:{x:0,z:0},frozen:true,facing:0,stride:.1},v={x:1,z:1};
       const fixed=mesh.angle(v,keeper)===mesh.angle(v,{...keeper,stride:.62});
       Settings.set("quality","low");const low=mesh.sprite(0).toDataURL();
       Settings.set("quality",q);
       return {directions:new Set(pixels.filter((_,i)=>i%4===0)).size,walk:new Set(pixels.slice(0,4)).size,contact,fixed,tiers:low!==pixels[0]};
     });
     a.equal(atlas.directions,8);a.ok(atlas.walk>=3);a.ok(atlas.contact&&atlas.fixed&&atlas.tiers);
   }
   await march(2.44,-1.58);
   await use("north");await wait(()=>window.__unheardView.closed==="north");
   await march(3.18,-1.87);await face(5.2,-1.87);
   await hold(async()=>{
     await wait(()=>window.__unheardView.x>3.45);
     await p.waitForTimeout(350);
   });
   a.ok((await read()).x<3.55,"solid gate stops held forward input");
   await shot("gate");
   await march(2.50,-1.56);await use("north");await wait(()=>window.__unheardView.closed===null);
   await march(3.17,-1.87);await march(6.30,-1.87);
   a.equal(await box.getAttribute("data-walk-shelter"),"true");
   await shot("shelter");
   if(mobile){
     const saved=await read();
     await click(p.locator(".bell-walk-popup .popup-foot button"));await box.waitFor({state:"detached"});
     await p.reload();await click(p.locator("#btn-continue"));
     await wait(()=>!Rooms.transitioning()&&State.get().room==="unheardfloor");
     await click(loc("world"));await wait(()=>!!window.__unheardView);
     a.ok(length(saved,await read())<.02,"Continue restores the exact touch position");
     return;
   }
   await march(10.64,-1.86);await march(11.80,-1.86);
   await orbit(13.0,-1.86);await wait(()=>window.__unheardView.samples&1);
   await orbit(13.74,0);await wait(()=>window.__unheardView.samples&2);
   await orbit(13,1.86);await wait(()=>window.__unheardView.samples===7);
   await shot("keeper");
   const k=(await read()).keeper;await face(k.x,k.z,k.y);await wait(()=>window.__unheardView?.frozen);
   await shot("keeper-frozen");
   await p.keyboard.press("KeyF");await box.waitFor({state:"detached",timeout:13000});
   a.equal(await p.evaluate(()=>State.flag("unheard-floor").samples),7,"capture never takes the recorded evidence");
   await map("entry").waitFor();
   await click(loc("world"));await wait(()=>!!window.__unheardView);
   await march(1.37,1.70);await use("file"+correct);await wait(()=>window.__unheardView.filed);
   await shot("filed");await march(1.25,-.42);await use("out");await wait(()=>State.get().room==="tidecabinet");
   a.match(await p.evaluate(()=>UnheardFloorRoom.journal()),/before the dispatch bell/);
   a.ok(await p.evaluate(()=>State.get().chapterMs["The Unheard Floor"]>0));
 }catch(e){console.error({mobile,paper,trace:await read().catch(()=>null),state:await p.evaluate(()=>State.flag("unheard-floor")).catch(()=>null),errors});throw e;}
 finally{await p.close();}
 a.deepEqual(errors,[]);
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
   const mode=process.argv[2];if(!mode||mode==="--desktop"){await run(b);console.log("PASS desktop native: solid gate, cover, real samples, freeze, capture and safe filing");}
   if(!mode||mode==="--touch"){await run(b,true);console.log("PASS 360px touch: gate contact, real passage and exact Continue");}
   if(!mode||mode==="--map"){await run(b,true,true);console.log("PASS no WebGL: both routes, all treads and wrong/right filing");}
   if(!mode||mode==="--standard"){await run(b,false,false,true);console.log("PASS Standard unchanged");}
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
