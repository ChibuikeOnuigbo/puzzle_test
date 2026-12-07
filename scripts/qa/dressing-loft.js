"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver"),
 D=require("../../src/engine/DressersDouble"),L=require("../../src/engine/DressingLoft");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_DRESSING_PROOF;
const mode=process.argv[2]||"desktop",touch=mode.startsWith("phone"),native=mode.includes("native"),moving=mode==="native-motion",fallback=mode==="fallback";
const seed=touch?4119:4120,trace="__dressingLoft";
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},isMobile:touch,hasTouch:touch,
  reducedMotion:moving?"no-preference":"reduce",
  ...(mode==="native-motion"&&out?{recordVideo:{dir:out,size:{width:960,height:600}}}:{})});
 p.setDefaultTimeout(20000);
 const start=Date.now(),times={},errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const ready=id=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const bnr=p.locator('#scene-holder>svg[data-dressing-loft]'),loc=k=>p.locator(`#scene-holder>svg>#hotspots [data-hs="dl-${k}"]`);
 const act=l=>touch?l.tap():mode==="keyboard"?l.press("Enter"):l.click();
 const hit=k=>act(loc(k));
 const view=(key,val)=>p.waitForFunction(([key,val])=>document.querySelector('#scene-holder>svg[data-dressing-loft]')?.dataset[key]===val,[key,val]);
 const go=async k=>{await hit(k);await view("dlLocation",k);await view("dlWalking","false");};
 const shot=async(n,el=p)=>{if(out)await el.screenshot({path:out+"/"+mode+"-"+n+".png"});};
 try{
   await p.addInitScript(()=>{
     window.__QA__=true;
     if(window.location.search.includes("qaNoWebGL")){
       const old=HTMLCanvasElement.prototype.getContext;
       HTMLCanvasElement.prototype.getContext=function(kind, ...rest){return /^webgl/.test(kind)?null:old.call(this,kind,...rest);};
     }
   });
   await p.goto(fallback?url+"?qaNoWebGL":url);
   await p.locator("#loader").waitFor({state:"hidden"});await act(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));await ready("porch");
   await p.evaluate(({seed,touch,moving,dd})=>{
     Settings.set("quality",touch?"low":"high");Settings.set("reducedMotion",true);
     Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
     State.setFlag("entered");State.get().counts.code=String(seed);State.setFlag("dressers-double",dd);
     State.setFlag("glass-siding",{tilt:2,clean:true,filed:true,trace:true});
     State.setRoom("glasssiding");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,touch,moving,dd:{...D.relief(D.edition(seed)),seen:3,tray:"intact",filed:true}});
   if(mode==="standard"){
     a.equal(await p.locator("svg[data-glass-siding] #v_dl-entry").count(),0);
     await p.evaluate(()=>Rooms.goto("dressingloft"));
     a.equal(await p.evaluate(()=>State.get().room),"glasssiding");
     a.deepEqual(errors,[]);console.log("PASS Dressing Loft not added to Standard Visit");return;
   }
   a.equal(await p.locator("svg[data-glass-siding] #v_dl-entry").count(),1);
   await hit("entry");await ready("dressingloft");await view("dlLocation","start");
   if(moving)await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)===0);
   await shot("overview");
   if(fallback){
     await hit("world");a.equal(await p.locator(".bell-walk").count(),0);
     a.match(await p.locator("#room-feedback").innerText(),/illustrated loft/);
   }
   const proof=await bnr.locator("[data-dl-mark]").getAttribute("data-dl-mark");
   const setting=await p.evaluate(mark=>DressingLoft.edition(State.get().counts.code).order.indexOf(mark),proof);
   a.ok([1,2].includes(setting));
   await hit("watch");await view("dlWatch","true");await go("left");await hit("tag");
   a.match(await p.locator("#room-feedback").innerText(),/brass guides/);
   await go("right");await go("sill");
   if(mode==="caught"){
     await hit("fold-next");await view("dlSetting","1");
     await hit("torch");await view("dlLocation","start");
     a.match(await p.locator("#room-feedback").innerText(),/opening is still clear/);
     a.equal(await p.evaluate(()=>State.flag(DressingLoft.key).slot),1);
     await hit("exit");await ready("glasssiding");
     await hit("entry");await ready("dressingloft");await view("dlSetting","1");
     a.deepEqual(errors,[]);console.log("PASS Dressing Loft capture keeps the new screen stop and ordinary exits");return;
   }
   if(native){
     if(moving)await p.evaluate(()=>Settings.set("reducedMotion",false));
     await hit("world");
     const panel=p.locator(".bell-walk"),d=firstPerson(p,panel,trace,{touch,timeout:12500,directTap:true});
     await panel.waitFor();await d.wait(()=>Boolean(window.__dressingLoft));
     async function use(o,id){
       try{await d.look(o.x,o.z,o.y);}catch(e){
         // A real short touch on the paper is also a valid direct pick.
         if(!(touch&&id==="rail"&&(await d.state())?.kept))throw e;
       }
       if(touch&&id==="rail"&&(await d.state())?.kept)return;
       await d.wait(x=>window.__dressingLoft?.control===x,id);
       if(touch)await d.use(panel.getByRole("button",{name:"Examine",exact:true}));
       else await p.keyboard.press("KeyE");
     }
     const sight=await d.state();await d.look(sight.actor.x,sight.actor.z,sight.actor.y);
     await d.wait(()=>window.__dressingLoft?.frozen===true);
     times.frozen=Date.now()-start;await shot("watching",d.canvas);
     for(let i=1;i<=setting;i++){
       await use(L.forward,"fold-next");
       await d.wait(n=>!window.__dressingLoft?.sweeping&&window.__dressingLoft?.slot===n,i);
     }
     times.folded=Date.now()-start;
     const at=await d.state();
     // The keeper is still active. Look back and retreat around the edge
     // of the screen instead of turning your back on it from point-blank.
     await d.look(at.actor.x,at.actor.z,at.actor.y);
     await d.wait(()=>window.__dressingLoft?.frozen===true);
     await shot("folded",d.canvas);
     times.retreat=Date.now()-start;
     await d.hold(()=>window.__dressingLoft?.z>=2.32,null,{back:true,sprint:!touch});
     const after=await d.state();
     a.ok(L.dist(at,after)>1.55);
     a.equal(after.frozen,true);
     times.shelf=Date.now()-start;
     await shot("backpedal",d.canvas);
     await use(L.rail,"rail");await d.wait(()=>window.__dressingLoft?.kept===true);
     times.record=Date.now()-start;await shot("schedule",d.canvas);
     await act(p.getByRole("button",{name:"Room view",exact:true}));
     await panel.waitFor({state:"hidden"});await view("dlFinished","true");
     if(moving&&out)console.log("DRESSING LOFT CLIP",JSON.stringify({times,file:await p.video().path()}));
   }else{
     for(let i=1;i<=setting;i++){await hit("fold-next");await view("dlSetting",String(i));}
     await go("pocket");await hit("rail");await view("dlFinished","true");
     await shot("schedule");
     await go("flank");await go("left");await go("start");
     await hit("exit");await ready("glasssiding");await hit("entry");await ready("dressingloft");await view("dlFinished","true");
   }
   a.deepEqual(errors,[]);
   console.log("PASS Dressing Loft",mode,setting,"physical choices, schedule and return");
 }catch(e){console.error("BROWSER",errors);console.error("TRACE",await p.evaluate(()=>({native:window.__dressingLoft,walker:window.__dressingLoftFixed,fixed:document.querySelector("[data-dressing-loft]")?.outerHTML.slice(0,420)})).catch(()=>null));throw e;}
 finally{await p.close();await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
