"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver"),
 D=require("../../src/engine/SceneryDock"),fs=require("node:fs");
const mode=process.argv[2]||"desktop",touch=mode==="phone",moving=mode==="desktop",house=mode==="house",
 url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_SCENERY_PROOF;
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:moving?"no-preference":"reduce"});
 p.setDefaultTimeout(20000);
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const shot=async(n,e=p)=>{if(out)await e.screenshot({path:out+"/"+mode+"-"+n+".png",timeout:45000,animations:"disabled"});};
 const hit=e=>touch?e.tap():mode==="keyboard"?e.press("Enter"):e.click();
 const loc=id=>p.locator('svg[data-scenery-dock] #hotspots [data-hs="sd-'+id+'"]'),lift=()=>hit(loc("rag"));
 const phase=(n,comparison="equal")=>p.waitForFunction(([n,s])=>{
   const v=window.__sceneryDockFixed?.canvas;
   return s==="between"?v>.12&&v<.88:v===n;
 },[n,comparison],{polling:17});
 try{
   await p.addInitScript(house=>{
     window.__QA__=true;
     if(house){let n=1600000000000;Date.now=()=>n;window.sceneryAdvance=ms=>{n+=ms;};}
   },house);
   await p.goto(url);
   await p.locator("#loader").waitFor({state:"hidden"});
   await hit(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning());
   await p.evaluate(({moving,touch})=>{
     Settings.set("quality",touch?"low":moving?"high":"medium");
     Settings.set("reducedMotion",!moving);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.setFlag("glass-siding",{tilt:2,clean:true,filed:true,trace:true});
     State.setFlag("dressing-loft",{kept:true,slot:1,seen:true});
     State.setFlag("scenery-dock",{lit:true,x:1.16,kept:false});State.setRoom("scenerydock");
     Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{moving,touch});
   // Keep our visual snapshots stable, not the real cloth animation.
   await p.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await phase(0);await shot("01-cloth-down");
   const saved=await p.evaluate(()=>State.flag("scenery-dock"));
   await lift();if(moving)await phase(0,"between");
   await phase(1);a.match(await p.locator("#room-feedback").innerText(),/actual handprint/);
   await shot("02-under-cloth");
   if(house){
     const advance=ms=>p.evaluate(ms=>{window.sceneryAdvance(ms);State.logTime();},ms);
     const ready=r=>p.waitForFunction(name=>State.get().room===name&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
     const away=async n=>{
       await hit(loc("loft"));await ready("dressingloft");await advance(n);
       await hit(p.locator('svg[data-dressing-loft] #hotspots [data-hs="dl-stage"]'));await ready("scenerydock");
     };
     await advance(34000);await phase(1);
     await away(16999);await phase(1);
     await away(17000);await phase(0);
     await shot("03-house-lowered");
     await lift();await phase(1);
     a.match(await p.locator("#room-feedback").innerText(),/House folded it back/);
     a.deepEqual(await p.evaluate(()=>State.flag("scenery-dock")),saved);a.deepEqual(errors,[]);
     console.log("PASS Canvas preserved while watched or early; folded after 17 active seconds away");
     return;
   }
   await hit(loc("world"));const panel=p.locator(".bell-walk");
   await panel.waitFor();const d=firstPerson(p,panel,"__sceneryDock",{touch,eye:D.eye,directTap:true});
   await d.wait(()=>!!window.__sceneryDock);
   await d.look(D.rag.x,D.rag.z,D.rag.y);
   await d.wait(()=>window.__sceneryDock?.control==="rag");
   await shot("03-native-lifted",d.canvas);
   if(touch)await d.use(panel.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
   await d.wait(()=>window.__sceneryDock?.canvas===0);
   await shot("04-native-covered",d.canvas);
   await d.use(p.getByRole("button",{name:"Room view",exact:true}));
   await panel.waitFor({state:"hidden"});await phase(0);a.deepEqual(await p.evaluate(()=>State.flag("scenery-dock")),saved);
   await hit(loc("loft"));
   await p.waitForFunction(()=>State.get().room==="dressingloft"&&!Rooms.transitioning());a.deepEqual(errors,[]);
   console.log("PASS Canvas dressing",mode,"native/fixed, optional, state untouched");
 }catch(e){console.error(errors,await p.evaluate(()=>({room:State.get().room,scene:window.__sceneryDockFixed,native:window.__sceneryDock,message:document.querySelector("#room-feedback")?.textContent})));if(out)await shot("failed").catch(()=>{});throw e;}
 finally{await p.close();await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
