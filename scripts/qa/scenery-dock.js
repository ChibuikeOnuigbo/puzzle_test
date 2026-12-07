"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{firstPerson}=require("./first-person-driver"),
 D=require("../../src/engine/SceneryDock");
const out=process.env.HOUSE17_SCENERY_PROOF,url=process.env.HOUSE17_QA_URL;
const mode=process.argv[2]||"desktop",touch=mode.startsWith("phone"),native=mode.includes("native"),fallback=mode==="fallback";
const seed=mode==="desktop"||mode==="phone-native"?3911:3910,finish=D.editions(seed).answer;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce",
 ...(mode==="native"&&out?{recordVideo:{dir:out,size:{width:960,height:600}}}:{})});
 p.setDefaultTimeout(21000);
 const errors=[],errorsAt=[],begin=Date.now(),times={};
 p.on("console",x=>{if(x.type()==="error")errors.push(x.text());});p.on("pageerror",e=>errors.push(e.message));
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const mark=k=>times[k]=Date.now()-begin;
 const l=p.locator("svg[data-scenery-dock]"),spot=id=>l.locator('#hotspots [data-hs="sd-'+id+'"]');
 const touchClick=el=>el.tap(),hit=el=>touch?touchClick(el):mode==="keyboard"?el.press("Enter"):el.click();
 const use=id=>hit(spot(id));
 const done=()=>p.waitForFunction(()=>document.querySelector("svg[data-scenery-dock]")?.dataset.sdBusy==="false");
 const ready=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const draw=async(id,e=p)=>{if(out)await e.screenshot({path:out+"/"+mode+"-"+id+".png"});};
 const approach=async(id)=>{await use(id);await done();};
 const receipt=()=>p.evaluate(()=>State.flag("scenery-dock"));
 try{
   await p.addInitScript(()=>{
     window.__QA__=true;
     if(location.search.includes("qaNoWebGL")){
       const fn=HTMLCanvasElement.prototype.getContext;
       HTMLCanvasElement.prototype.getContext=function(k,...args){return /^webgl/.test(k)?null:fn.call(this,k,...args);};
     }
   });
   await p.goto(fallback?url+"?qaNoWebGL":url);
   await p.locator("#loader").waitFor({state:"hidden"});
   await hit(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));await ready("porch");
   await p.evaluate(({seed,touch})=>{
     Settings.set("quality",touch?"low":seed%2?"high":"medium");Settings.set("reducedMotion",true);
     Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
     State.setFlag("entered");State.get().counts.code=String(seed);
     State.setFlag("glass-siding",{tilt:2,clean:true,filed:true,trace:true});
     State.setRoom("dressingloft");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,touch});
   await ready("dressingloft");
   const entry=p.locator('svg[data-dressing-loft] #hotspots [data-hs="dl-stage"]');
   a.equal(await entry.count(),0);
   await p.evaluate(()=>Rooms.goto("scenerydock"));
   a.equal(await p.evaluate(()=>State.get().room),"dressingloft");
   await p.evaluate(()=>{State.setFlag("dressing-loft",{kept:true,slot:1,seen:true});State.setRoom("glasssiding");Rooms.render();State.setRoom("dressingloft");Rooms.render();});
   await ready("dressingloft");
   if(mode==="standard"){
     a.equal(await entry.count(),0);await p.evaluate(()=>Rooms.goto("scenerydock"));
     a.equal(await p.evaluate(()=>State.get().room),"dressingloft");
     a.deepEqual(errors,[]);console.log("PASS stage stays out of Standard");return;
   }
   if(mode==="native-entry"){
     await hit(p.locator('svg[data-dressing-loft] #hotspots [data-hs="dl-world"]'));
     const panel=p.locator(".bell-walk");await panel.waitFor();
     const q=firstPerson(p,panel,"__dressingLoft",{eye:1.57});
     await q.wait(()=>!!window.__dressingLoft);
     await q.advance("z",2.25);
     await q.look(-1.76,3.166,1.24);
     await q.wait(()=>window.__dressingLoft?.control==="stage");
     await p.keyboard.press("KeyE");await ready("scenerydock");a.deepEqual(errors,[]);
     console.log("PASS native dressing loft through physical stage opening");return;
   }
   await hit(entry);await ready("scenerydock");await l.waitFor();mark("entered");await draw("01-entrance");
   if(fallback){
     await use("world");
     a.equal(await p.locator(".bell-walk").count(),0);
     a.match(await p.locator("#room-feedback").innerText(),/illustrated scenery dock/);
   }
   await approach("loft");await ready("dressingloft");
   await hit(entry);await ready("scenerydock");
   await approach("siding");await ready("glasssiding");
   await hit(p.locator('svg[data-glass-siding] #hotspots [data-hs="dl-entry"]'));await ready("dressingloft");
   await hit(entry);await ready("scenerydock");
   await approach("slot"+finish);
   a.match(await p.locator("#room-feedback").innerText(),/can’t see/);
   a.equal((await receipt())?.kept??false,false);
   await approach("lamp");mark("lamp");a.equal((await receipt()).lit,true);
   await approach("slot0");
   a.match(await p.locator("#room-feedback").innerText(),/painted wood/);
   if(native){
     await approach("push-right");a.ok((await receipt()).x>D.rail.min);
     if(finish===1){await approach("push-left");a.ok((await receipt()).x<D.stops[1]);}
     await use("world");
     const panel=p.locator(".bell-walk");await panel.waitFor();
     const q=firstPerson(p,panel,"__sceneryDock",{touch,eye:D.eye,directTap:true,touchSteps:4,timeout:19000});
     await q.wait(()=>!!window.__sceneryDock);
     if(finish===1){
       await q.advance("z",.14);await q.advance("x",D.stops[0]-.61);await q.advance("z",.73);
     }
     // A full body push, not JS setting the cart or an examine button.
     let here=await q.state();await q.look(here.x+3,here.z,D.eye);
     await draw("02-physical-push",q.canvas);mark("push");
     const target=D.stops[finish]-.014;
     await q.hold(k=>window.__sceneryDock?.position>=k,target);
     here=await q.state();a.ok(here.position>=target);a.equal(here.lit[finish],true);mark("projected");
     const slip=D.holders[finish];
     await q.advance("z",1.38);
     if(finish===2){
       await q.advance("x",1.53);await q.advance("z",2.55);await q.advance("x",2.39);
     }else{
       await q.advance("x",slip.x);await q.advance("z",2.31);
     }
     await q.look(slip.x,slip.z,slip.y);await q.wait(k=>window.__sceneryDock?.control===k,slip.id);
     await draw("03-lit-slip",q.canvas);
     if(touch)await q.use(panel.getByRole("button",{name:"Examine",exact:true}));else await p.keyboard.press("KeyE");
     await q.wait(()=>window.__sceneryDock?.kept===true);mark("receipt");await draw("04-slip-removed",q.canvas);
     await q.use(p.getByRole("button",{name:"Room view",exact:true}));await panel.waitFor({state:"hidden"});
     if(mode==="native"&&out)console.log("PROOF",JSON.stringify({times,recording:await p.video().path()}));
   }else{
     for(let i=1;i<=finish;i++){
       await approach("push-right");
       a.ok(Math.abs((await receipt()).x-D.stops[i])<.005);
     }
     await draw("02-projected");
     await approach("slot"+finish);mark("receipt");await draw("03-receipt");
   }
   a.equal((await receipt())?.kept,true);
   await approach("siding");await ready("glasssiding");
   await hit(p.locator('svg[data-glass-siding] #hotspots [data-hs="dl-entry"]'));await ready("dressingloft");
   await hit(entry);await ready("scenerydock");
   a.equal(await l.getAttribute("data-sd-finished"),"true");
   await approach("loft");await ready("dressingloft");
   a.deepEqual(errors,[]);
   console.log("PASS Scenery Dock",mode,"seed",seed,"test landmarks (wall-clock ms)",JSON.stringify(times));
 }catch(e){
   console.error("ERRORS",errors,errorsAt);console.error("TRACE",await p.evaluate(()=>({room:State.get().room,scenery:window.__sceneryDock,loft:window.__dressingLoft,fixed:window.__sceneryDockFixed,feedback:document.querySelector("#room-feedback")?.textContent,native:document.querySelector("[data-bell-view-cue]")?.textContent})).catch(()=>null));
   if(out)await draw("failed").catch(()=>{});throw e;
 }finally{await p.close();await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
