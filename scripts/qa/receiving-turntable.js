"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core"),
 {firstPerson}=require("./first-person-driver"),T=require("../../src/engine/ReceivingTurntable"),S=require("../../src/engine/ReceivingTurntableSpace");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_RECEIVING_PROOF;
const desktopSeed=4140,touchSeed=4142,nativeSeed=4140; // Two physical dock bearings in the illustrated route.
const view=p=>p.locator(".bell-walk");
const waitRoom=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
const checkErrors=p=>{const a=[];p.on("pageerror",e=>a.push(e.message));p.on("console",e=>{if(e.type()==="error")a.push(e.text());});return a;};
const spot=(p,id)=>p.locator(`#scene-holder>svg>#hotspots [data-hs="${id}"]`);
const state=p=>p.evaluate(()=>State.flag(ReceivingTurntable.key));
const sceneText=p=>p.locator("#room-feedback").textContent();
const record=process.argv.includes("--record");
const nativeMode=process.argv.includes("--native"),touchNative=process.argv.includes("--touch-native"),fallback=process.argv.includes("--fallback");
async function prime(p,seed,touch,{qual,reduce=true}={}){
 const use=target=>touch?target.tap():target.click();
 await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
 await use(p.locator("#btn-full-survey"));await waitRoom(p,"porch");
 await p.evaluate(({seed,qual,reduce})=>{
   State.get().counts.code=String(seed);State.setFlag("entered");
   for(const [k,v] of Object.entries({quality:qual,master:0,reducedMotion:reduce,fog:false,tiredness:false}))Settings.set(k,v);
   const e=TwoTines.edition(seed),s=TwoTines.fresh();s.seen=3;
   TwoTines.act(e,s,"material",e.material);TwoTines.act(e,s,"slide",e.slot);
   for(let i=0;i<e.phase;i++)TwoTines.act(e,s,"turn",1);
   TwoTines.act(e,s,"strike");TwoTines.act(e,s,"take");State.setFlag(TwoTines.key,s);
   State.setRoom("creasedpress");Dialogue.clear();Rooms.render();Game.refreshHUD();
 },{seed,qual:qual??(touch?"low":"high"),reduce});
 await use(spot(p,"crease-to-stock"));await waitRoom(p,T.home);
 a.equal(await spot(p,"rt-entry").count(),0,"stock room has its ordinary door without the returned record");
 await p.evaluate(seed=>{
   const e=CreasedAddress.edition(seed);
   State.setFlag(CreasedAddress.key,{...CreasedAddress.fresh(),stock:e.stock,reverse:e.reverse,x:e.x,y:e.y,folds:3,pressed:true,filed:true,noticed:true});
   Rooms.render();Game.refreshHUD();
 },seed);
 await use(spot(p,"rt-entry"));await waitRoom(p,T.service);
 return use;
}
async function fixed(b,touch){
 const width=touch?360:1280;
 const p=await b.newPage({viewport:{width,height:touch?790:800},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
 const errors=checkErrors(p),seed=touch?touchSeed:desktopSeed,e=T.pattern(seed);
 const shot=(n)=>out?p.screenshot({path:out+`/receiving-${n}-${width}.png`}):Promise.resolve();
 try{
   const use=await prime(p,seed,touch,{reduce:touch}),hit=id=>use(spot(p,"rt-"+id));
   const restore=await state(p);a.equal(restore.stop,0);
   a.equal(await p.locator("#scene-holder>svg>#layer-back [data-rt-socket]").count(),3);
   a.equal(await p.locator("#scene-holder>svg>#layer-back #rt-witness").count(),1,"the comparison is visible without its own button");
   if(!touch)await p.mouse.move(width-5,30);
   await shot("gallery");
   await hit("lane");a.match(await sceneText(p),/can’t take my weight/);await waitRoom(p,T.service);
   const wrong=(e.trueStop+1)%3;
   for(let i=0;i<wrong;i++){await hit("plus");await p.waitForFunction(n=>State.flag(ReceivingTurntable.key).stop===n,i+1);}
   await hit("shoe-"+T.rims.indexOf(e.trueRim));await hit("catch");
   a.match(await sceneText(p),/strikes the rim/);
   a.equal((await state(p)).docked,false);
   await hit("shoe-"+T.rims.indexOf(e.sockets[wrong].rim));await hit("catch");a.equal((await state(p)).docked,true);
   await hit("lane");a.match(await sceneText(p),/bricked-up/);await waitRoom(p,T.service);
   await hit("minus");a.match(await sceneText(p),/catch is still seated/);
   await hit("catch");await hit("minus");
   await p.waitForFunction(n=>State.flag(ReceivingTurntable.key).stop===n,e.trueStop);
   await hit("shoe-"+T.rims.indexOf(e.trueRim));await hit("catch");
   await hit("lane");await waitRoom(p,T.alcove);
   if(!touch)await p.mouse.move(width-5,30);
   await shot("alcove");
   await hit("note");a.equal((await state(p)).proof,true);
   await hit("back");await waitRoom(p,T.service);await hit("home");await waitRoom(p,T.home);
   a.equal(await p.evaluate(()=>Boolean(ReceivingTurntableRoom.receipt())),true);
   a.deepEqual(errors,[]);console.log("PASS Receiving fixed actual route",width,"false tread, catch, walk, permanent retreat, shared journal");
 }catch(e){console.error(JSON.stringify({room:await p.evaluate(()=>State.get().room).catch(()=>null),s:await state(p).catch(()=>null),errors}));throw e;}
 finally{await p.close();}
}
async function native(b,touch,failGPU){
 const width=touch?360:1000;
 const p=await b.newPage({viewport:{width,height:touch?790:720},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference",
   ...(record?{recordVideo:{dir:out,size:{width:900,height:648}}}:{})});
 const videoStart=Date.now(),checkpoint={};
 const c=view(p),d=firstPerson(p,c,"__receivingNative",{touch,eye:1.58,touchSteps:4,directTap:true,timeout:35000,pitchLimits:[-1.23,1.03]});
 const errors=checkErrors(p),e=T.pattern(nativeSeed);
 const shot=n=>out?d.canvas.screenshot({path:out+`/receiving-native-${n}-${width}.png`}):Promise.resolve();
 const go=async(axis,to)=>{const v=await d.state();if(Math.abs(v[axis]-to)<.061)return;await d.advance(axis,to);};
 async function face(o){
   await d.look(o.x,o.z,o.y);await d.wait(([id,n])=>window.__receivingNative?.focus?.id===id&&window.__receivingNative?.focus?.n===n,[o.id,o.n]);
 }
 const press=()=>touch?d.use(c.getByRole("button",{name:"Examine",exact:true})):p.keyboard.press("KeyE");
 async function activate(o){await face(o);await press();}
 try{
   await p.addInitScript(()=>{window.__QA__=true;});
   if(failGPU)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /^webgl/.test(t)?null:get.call(this,t,...a);};});
   const use=await prime(p,nativeSeed,touch,{qual:touch?"low":"medium",reduce:touch});
   await use(spot(p,"rt-native"));
   if(failGPU){
     a.equal(await d.canvas.count(),0);a.match(await sceneText(p),/illustrated view/);
     await use(spot(p,"rt-home"));await waitRoom(p,T.home);a.deepEqual(errors,[]);
     console.log("PASS Receiving no-WebGL retreat",width);return;
   }
   await d.canvas.waitFor();await d.wait(()=>!!window.__receivingNative);
   await shot("gallery");
   // A real W/up input cannot enter the dark opening before the latch.
   await d.look(0,0,1.58);
   if(!touch){await p.keyboard.down("KeyW");await p.waitForTimeout(900);await p.keyboard.up("KeyW");}
   a.equal((await d.state()).room,T.service);
   await go("z",-3.39);
   checkpoint.wind=Date.now()-videoStart;
   await activate(S.left);
   await d.wait(()=>window.__receivingNative.stop===2&&!window.__receivingNative.turning);
   await activate(S.right);
   await d.wait(()=>window.__receivingNative.stop===0&&!window.__receivingNative.turning);
   if(record)await p.waitForTimeout(280);
   await go("z",-3.46);
   await activate(S.shoes[T.rims.indexOf(e.trueRim)]);
   await go("x",.22);await go("z",-3.16);
   await activate(S.catchAt);
   await d.wait(()=>window.__receivingNative.docked);
   await go("x",0);checkpoint.cross=Date.now()-videoStart;await go("z",2.70);
   a.equal((await d.state()).room,T.alcove,"cross physical causeway instead of moving room flags");
   await shot("alcove");
   const n=S.note(e);await activate(n);
   await d.wait(()=>window.__receivingNative.saved);checkpoint.note=Date.now()-videoStart;
   if(record)await p.waitForTimeout(1050);
   await go("z",-2.84);a.equal((await d.state()).room,T.service);
   if(touch){await d.use(p.getByRole("button",{name:"Room view",exact:true}));}
   else {await go("x",-.32);await go("z",-3.52);await activate(S.back);}
   await c.waitFor({state:"hidden"});await waitRoom(p,touch?T.service:T.home);
   if(record)console.log("RECEIVING CLIP",JSON.stringify({...checkpoint,file:await p.video().path()}));
   a.equal(await p.evaluate(()=>Boolean(ReceivingTurntableRoom.receipt())),true);
   a.deepEqual(errors,[]);console.log("PASS Receiving native actual route",width,"blocked before latch, walked deck both ways and recovered exact note");
 }catch(e){console.error(JSON.stringify({v:await d.state().catch(()=>null),s:await state(p).catch(()=>null),errors}));throw e;}
 finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{if(fallback){await native(b,false,true);await native(b,true,true);}
 else if(nativeMode||touchNative)await native(b,touchNative,false);else{await fixed(b,false);await fixed(b,true);}}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
