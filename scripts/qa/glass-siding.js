"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const D=require("../../src/engine/DressersDouble"),url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_GLASS_PROOF;
async function play(b,{q,seed,touch=false,keyboard=false,standard=false,video=false}){
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:800},isMobile:touch,hasTouch:touch,
   reducedMotion:"reduce",...(video&&out?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 if(touch)await p.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...args){return /webgl/.test(k)?null:original.call(this,k,...args);};});
 const ready=id=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const act=l=>touch?l.tap():keyboard?l.press("Enter"):l.click();
 const spot=id=>p.locator('#hotspots [data-hs="gs-'+id+'"]');
 const svg=p.locator("#scene-holder > svg");
 const equal=(key,value)=>p.waitForFunction(({key,value})=>document.querySelector("#scene-holder > svg")?.getAttribute(key)===value,{key,value},{timeout:14000});
 const file=()=>p.evaluate(()=>State.flag("glass-siding"));
 async function capture(name){if(out){await p.mouse.move(1,1);await p.screenshot({path:out+"/"+name+"-"+seed+".png"});}}
 async function go(id,r){await act(spot(id));await ready(r);}
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await act(p.locator(standard?"#btn-new":"#btn-full-survey"));await ready("porch");
   await p.evaluate(({q,seed})=>{
     Settings.set("quality",q);Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.get().counts.code=String(seed);State.setFlag("entered");State.setRoom("dressersorting");
     Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{q,seed});
   a.equal(await spot("entry").count(),0);
   await p.evaluate(d=>{State.setFlag("dressers-double",d);Dialogue.clear();Rooms.render();Game.refreshHUD();},{...D.relief(D.edition(seed)),seen:3,tray:"intact",filed:true});
   if(standard){
     a.equal(await spot("entry").count(),0);
     await p.evaluate(()=>Rooms.goto("glasssiding"));
     a.equal(await p.evaluate(()=>State.get().room),"dressersorting");
     a.deepEqual(errors,[]);console.log("PASS Standard keeps the original routing");return;
   }
   a.equal(await p.locator("[data-doorway-projection=glasssiding]").count(),1);
   a.equal(await p.locator("[data-doorway-projection=glasssiding] [data-gs-reflection]").count(),0);
   await go("entry","glasssiding");
   a.equal(await svg.getAttribute("data-glass-siding"),"illustrated");
   a.equal(await p.locator("[data-gs-dust]").count(),1);
   a.equal(await svg.locator("[data-gs-trace=false]").count(),1);
   a.equal(await p.locator("[data-doorway-projection=glasssiding] [data-gs-trace]").count(),0);
   const shapes=await svg.locator("[data-gs-trace=false] path").count();
   a.ok(q==="low"?shapes<150:shapes>150,"floors and mark use restrained quality tiers: "+shapes);
   if(!touch&&!keyboard)await capture("cloth-down");
   await act(spot("trace"));a.equal((await file()).trace,true);
   a.match(await p.locator("#room-feedback").textContent(),/Someone held on/);
   a.equal(await svg.locator("[data-gs-trace=true]").count(),1);
   a.equal(await spot("trace").count(),0);
   if(keyboard&&process.env.HOUSE17_MEASURE_GLASS_PAINT==="expect-clean")
     a.equal(await p.evaluate(()=>document.activeElement?.dataset?.hs),"gs-torch");
   if(!touch&&!keyboard)await capture("cloth-lifted");
   await act(spot("clean"));a.equal((await file()).clean,true);
   if(!touch){
     await act(spot("torch"));await act(spot("forward"));
     await equal("data-gs-alert","true");
     a.equal(await p.locator("[data-gs-warning]").count(),1);
     await equal("data-gs-at","shelf");await equal("data-gs-at","cover");
     a.match(await p.locator("#room-feedback").textContent(),/back under cover/);
     a.equal((await file()).clean,true);
   }else{
     await act(spot("forward"));await equal("data-gs-at","shelf");
     await act(spot("cover"));await equal("data-gs-at","cover");
     a.equal((await file()).clean,true);
   }
   const toward=seed%2?"left":"right";
   await act(spot(toward));await act(spot(toward));
   await equal("data-gs-tilt","2");await equal("data-gs-frozen","true");
   a.equal(await p.locator("[data-gs-clipped] [data-gs-reflection]").count(),1);
   const still=await p.locator("[data-gs-reflection]").getAttribute("data-gs-frame");
   await capture("aligned");
   if(!touch&&!keyboard){
     await act(spot("aim"));await equal("data-gs-frozen","false");
     await act(spot("aim"));await equal("data-gs-frozen","true");
   }
   a.equal(await spot("take").count(),0);
   if(video)await p.waitForTimeout(325);
   await act(spot("forward"));await equal("data-gs-at","shelf");
   a.equal(await svg.getAttribute("data-gs-frozen"),"true");
   a.equal(+(await p.locator("[data-gs-reflection]").getAttribute("data-gs-frame"))%4,+still%4);
   await capture("at-pin");
   if(!touch&&!keyboard&&process.env.HOUSE17_MEASURE_GLASS_PAINT){
     await p.waitForTimeout(140);
     const measured=await p.evaluate(async()=>{
       let redraws=0;
       const observe=new MutationObserver(records=>{redraws+=records.length;});
       observe.observe(document.getElementById("gs-view"),{childList:true});
       await new Promise(resolve=>setTimeout(resolve,800));observe.disconnect();
       return redraws;
     });
     console.log("stationary first-person SVG scene replacements in 800ms:",measured);
     if(process.env.HOUSE17_MEASURE_GLASS_PAINT==="expect-clean")a.equal(measured,0);
   }
   await act(spot("take"));await equal("data-gs-filed","true");
   a.match(await p.evaluate(()=>GlassSidingRoom.journal()),/Nell.*impression/);
   const before=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Glass Siding"];});
   a.ok(before>0);
   if(video)await p.waitForTimeout(700);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await act(p.locator("#btn-continue"));await ready("glasssiding");
   await equal("data-gs-filed","true");await equal("data-gs-at","cover");
   a.equal(await svg.locator("[data-gs-trace=true]").count(),1);
   a.ok(await p.evaluate(ms=>State.get().chapterMs["The Glass Siding"]>=ms,before));
   await go("exit","dressersorting");await go("entry","glasssiding");await equal("data-gs-filed","true");
   await go("exit","dressersorting");a.equal(await p.locator('#hotspots [data-hs="dd-back"]').count(),1);
   a.deepEqual(errors,[]);
   console.log("PASS",q,seed,touch?"360px touch without WebGL":keyboard?"keyboard":"mouse", "reflection, fail/retreat, pin, save and ordinary exit");
 }finally{
   const recording=p.video();await p.close();if(recording)console.log("VIDEO "+await recording.path());
 }
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
   for(const mode of [{q:"high",seed:4120,video:!!process.env.HOUSE17_GLASS_VIDEO},{q:"low",seed:4119,touch:true},
        {q:"medium",seed:4132,keyboard:true},{q:"low",seed:4141,touch:true,standard:true}])await play(b,mode);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
