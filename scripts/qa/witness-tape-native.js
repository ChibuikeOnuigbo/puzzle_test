"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver"),
 T=require("../../src/engine/ReceivingWitnessTape"),S=require("../../src/engine/ReceivingWitnessTapeSpace");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_WITNESS_PROOF;
const touch=process.argv.includes("--touch"),fallback=process.argv.includes("--fallback"),video=process.argv.includes("--record");
const floorReel=process.argv.includes("--floor-reel");
const width=touch?360:1280,height=touch?790:800;
const selector=p=>p.locator(".bell-walk");
const by=(p,id)=>p.locator(`#scene-holder>svg>#hotspots [data-hs="tape-${id}"]`);
const ready=(p,id)=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference",
  ...(video?{recordVideo:{dir:out,size:{width:960,height:600}}}:{})});const start=Date.now();
 const c=selector(p),d=firstPerson(p,c,"__witnessTapeNative",{touch,eye:1.57,touchSteps:4,directTap:true,timeout:37000,pitchLimits:[-1.30,.98]});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const use=x=>touch?x.tap():x.click(),seed=4140,e=T.edition(seed),times={};
 const shot=n=>out?d.canvas.screenshot({path:out+`/witness-native-${n}-${width}.png`}):Promise.resolve();
 const go=async(axis,to)=>{const v=await d.state();if(Math.abs(v[axis]-to)<.065)return;await d.advance(axis,to);};
 const press=()=>touch?d.use(c.getByRole("button",{name:"Examine",exact:true})):p.keyboard.press("KeyE");
 const focus=async o=>{await d.look(o.x,o.z,o.y);await d.wait(([k,i])=>window.__witnessTapeNative?.control?.id===k&&window.__witnessTapeNative?.control?.slot===i,[o.id,o.slot]);};
 const act=async o=>{await focus(o);await press();};
 try{
   await p.addInitScript(()=>{window.__QA__=true;});
   if(fallback)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /^webgl/.test(t)?null:get.call(this,t,...a);};});
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await ready(p,"porch");
   await p.evaluate(({seed,q,touch})=>{
      State.get().counts.code=String(seed);State.setFlag("entered");
      for(const [k,v] of Object.entries({quality:q,master:0,reducedMotion:touch,fog:false,tiredness:false}))Settings.set(k,v);
      const e=TwoTines.edition(seed),t=TwoTines.fresh();t.seen=3;
      TwoTines.act(e,t,"material",e.material);TwoTines.act(e,t,"slide",e.slot);
      for(let i=0;i<e.phase;i++)TwoTines.act(e,t,"turn",1);
      TwoTines.act(e,t,"strike");TwoTines.act(e,t,"take");State.setFlag(TwoTines.key,t);
      const v=CreasedAddress.edition(seed);
      State.setFlag(CreasedAddress.key,{...CreasedAddress.fresh(),stock:v.stock,reverse:v.reverse,x:v.x,y:v.y,folds:3,pressed:true,filed:true,noticed:true});
      const r=ReceivingTurntable.pattern(seed);
      State.setFlag(ReceivingTurntable.key,{...ReceivingTurntable.fresh(),proof:true,stop:r.trueStop,docked:true,chock:true,spare:r.trueRim,room:ReceivingTurntable.alcove});
      State.setRoom("receivingalcove");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,q:touch?"low":"high",touch});
   await use(by(p,"entry"));await ready(p,S.corridor);
   await use(by(p,"walk"));
   if(fallback){
     a.equal(await c.count(),0);a.match(await p.locator("#room-feedback").textContent(),/illustrated view/);
     await use(by(p,"home"));await ready(p,"receivingalcove");a.deepEqual(errors,[]);console.log("PASS Witness no-WebGL exit",width);return;
   }
   await d.canvas.waitFor();await d.wait(()=>!!window.__witnessTapeNative);
   if(floorReel){
     await go("z",-1.88);await go("x",1.24);await focus(S.debris);await shot("floor-before");
     a.equal((await d.state()).reelMoved,false);
     const raw=await p.evaluate(()=>JSON.stringify(State.flag(ReceivingWitnessTape.key)));
     times.nudge=Date.now()-start;await press();await d.wait(()=>window.__witnessTapeNative.reelMoved);
     await p.waitForTimeout(430);await shot("floor-after");
     await focus(S.debrisMoved);
     await press();await p.getByText("The loose end catches on the break.",{exact:true}).waitFor();
     a.equal(await p.evaluate(()=>JSON.stringify(State.flag(ReceivingWitnessTape.key))),raw);
     await use(p.getByRole("button",{name:"Room view",exact:true}));
     await c.waitFor({state:"hidden"});await ready(p,S.corridor);
     await p.locator('[data-rwt-debris="1"] [data-rwt-exposed]').waitFor();
     a.equal(await p.evaluate(()=>State.flag("receiving-witness-floor-reel")),true);
     if(out)await p.screenshot({path:out+`/witness-reel-sync-${width}.png`});
     a.deepEqual(errors,[]);
     if(video)console.log("FLOOR REEL CLIP",JSON.stringify({...times,file:await p.video().path()}));
     console.log("PASS Witness floor reel",width,"physical reach, optional interaction, shared persistent placement");
     return;
   }
   await go("x",.28);await act(S.plate);await d.wait(()=>window.__witnessTapeNative.plate);
   await go("x",-1.12);await d.look(-1.12,1.78,1.34);times.walk=Date.now()-start;
   await go("z",1.79);a.equal((await d.state()).room,S.booth);
   await shot("booth");times.at=Date.now()-start;
   const still=(await d.state()).draws;
   await d.look(-.19,3,1.67);await p.waitForTimeout(270);
   a.equal((await d.state()).draws,still,"camera-only motion does not upload the fixed CRT frame again");
   for(const [k,feed] of [0,1].entries()){
      const c=S.deck[k],F=Array.from({length:T.frames},(_,i)=>i);
      const align=F.find(i=>T.frame(e,feed,i).needle);
      async function set(target){
        const u=(await d.state()).local[feed],n=(target-u+T.frames)%T.frames;if(!n)return;
        await go("x",c.advance.x-.012);await focus(c.advance);
        for(let i=1;i<=n;i++){await press();await d.wait(([f,x])=>window.__witnessTapeNative.local[f]===x,[feed,(u+i)%T.frames]);}
      }
      await set(align);await act(c.sync);
      await d.wait(([f,x])=>window.__witnessTapeNative.aligned[f]===x,[feed,align]);
      await set((5+e.lag[feed]+T.frames)%T.frames);await act(c.mark);
      await d.wait(i=>window.__witnessTapeNative.strips[i]!==null,feed);
   }
   await go("x",.075);await d.look(.04,3.11,1.53);await shot("matched");
   await act(S.read);await d.wait(()=>window.__witnessTapeNative.filed);times.filed=Date.now()-start;
   await go("x",-1.13);await go("z",-1.77);a.equal((await d.state()).room,S.corridor);
   await go("x",.37);await act(S.take);await d.wait(()=>window.__witnessTapeNative.recovered);times.took=Date.now()-start;
   await shot("order");await go("x",-1.06);await act(S.back);
   await c.waitFor({state:"hidden"});await ready(p,"receivingalcove");
   a.equal(await p.evaluate(()=>Boolean(ReceivingWitnessTapeRoom.receipt())),true);a.deepEqual(errors,[]);
   if(video)console.log("WITNESS CLIP",JSON.stringify({...times,file:await p.video().path()}));
   console.log("PASS Witness native",width,"physical corridor, marks, actual paper and return; stationary CRT cache");
 }catch(e){console.error(errors,await d.state().catch(()=>null));throw e;}
 finally{await p.close();await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
