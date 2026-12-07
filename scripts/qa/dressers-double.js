"use strict";
const a=require("node:assert/strict"),{mkdir}=require("node:fs/promises"),{chromium}=require("playwright-core");
const T=require("../../src/engine/TideCabinet"),F=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_DRESSER_PROOF;
const ready=p=>room=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
function details(e){return {cup:true,bead:true,seated:true,tilt:T.edition(e).target.tilt,misses:0,filed:true};}
async function startup(p,seed,quality,standard=false){
 await p.addInitScript(()=>{window.__QA__=true;});
 await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
 await p.locator(standard?"#btn-new":"#btn-full-survey").click();
 await ready(p)("porch");
 await p.evaluate(({seed,quality,t})=>{
   Settings.set("quality",quality);Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   State.setFlag("entered");State.get().counts.code=String(seed);State.setFlag("tide-cabinet",t);
   State.setRoom("unheardfloor");State.save();Dialogue.clear();Rooms.render();Game.refreshHUD();
 },{seed,quality,t:details(seed)});
}
async function attest(p,quality){
 const svg=p.locator("#scene-holder > svg");
 const [l,t,r,b]=(await svg.getAttribute("data-door-wall")).split(",").map(Number);
 const rects=await svg.locator("[data-wall-frame]").evaluateAll(xs=>xs.filter(e=>!e.closest("[data-doorway-projection]")).map(el=>el.dataset.wallFrame.split(",").map(Number)));
 a.ok(rects.length>=1);
 for(const [x,y,w,h] of rects)a.deepEqual(F.verify({x,y,width:w,height:h},{left:l,top:t,right:r,floor:b}),[]);
 a.equal(await svg.locator(":scope > #layer-back > [data-dresser-grain]").count(),quality==="low"?0:1);
 const blocked=svg.locator("[data-doorway-projection] [data-dresser-trace], [data-doorway-projection] [data-dresser-tray], [data-doorway-projection] [data-hs]");
 a.equal(await blocked.count(),0);
}
async function round(b,options){
 const {quality="high",touch=false,keyboard=false,seed=4120,reverseOrder=false,standard=false}=options;
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const z=ready(p),spot=k=>p.locator('#hotspots [data-hs="dd-'+k+'"]');
 const act=async l=>touch?l.tap():keyboard?l.press("Enter"):l.click();
 const go=async(k,id)=>{await act(spot(k));await z(id);};
 const flag=()=>p.evaluate(()=>State.flag("dressers-double"));
 const shot=async n=>{
   if(!out||standard)return;
   await p.evaluate(()=>{RoomFeedback.clear();document.activeElement?.blur?.();});
   await p.mouse.move(1,3);
   await p.screenshot({path:out+"/"+n+"-"+seed+".png",animations:"disabled"});
 };
 try{
   await startup(p,seed,quality,standard);
   a.equal(await spot("entry").count(),0);
   await p.evaluate(()=>{
     State.setFlag("unheard-floor",{samples:7,filed:true,at:"entry"});Rooms.render();Game.refreshHUD();
   });
   if(standard){
     a.equal(await spot("entry").count(),0);
     await p.evaluate(()=>Rooms.goto("dresserbench"));a.equal(await p.evaluate(()=>State.get().room),"unheardfloor");
     a.deepEqual(errors,[]);console.log("PASS Standard Visit does not inherit the dresser");return;
   }
   await go("entry","dresserbench");
   await attest(p,quality);
   const face=p.locator("#v_dd-rig [data-dresser-mask]");
   a.equal(await face.count(),quality==="low"?0:1);
   if(quality!=="low")a.equal(await face.getAttribute("href"),`art/dressers-double/wax-mask-${quality}.webp`);
   a.equal(await p.locator('[data-doorway-projection="dressershoe"]').count(),1);
   a.equal(await p.locator('[data-doorway-projection="dressersorting"]').count(),1);
   await act(spot("feed"));
   a.equal((await flag()).tray,"empty");
   await go("out","unheardfloor");
   await go("entry","dresserbench");
   const views={shoe:"dressershoe",sort:"dressersorting"},clues={};
   for(const k of reverseOrder?["sort","shoe"]:["shoe","sort"]){
     await go(k,views[k]);await attest(p,quality);
     const node=p.locator("[data-dresser-trace]");
     clues[k]={index:+await node.getAttribute("data-index"),edge:await node.getAttribute("data-tab-edge")};
     a.ok(Number.isInteger(clues[k].index)&&clues[k].index>=0&&clues[k].index<=5);
     await shot(k);await go("back","dresserbench");
     if(Object.keys(clues).length===1){await act(spot("feed"));a.equal((await flag()).tray,"empty");}
   }
   a.equal((await flag()).seen,3);
   const bank=async which=>p.locator('[data-dresser-rack="'+which+'"] [data-dresser-index]').evaluateAll(
     rows=>rows.map(el=>[+el.dataset.dresserIndex,+el.dataset.rackHeight]));
   const correct=async()=> (await bank("upper"))[clues.shoe.index][1]===2&&
      (await bank("lower"))[clues.sort.index][1]===0&& (await flag()).reverse===(clues.sort.edge==="right");
   if(await correct())await act(spot("high"));
   await act(spot("feed"));a.ok(await spot("clear").count());
   const jam=await flag();a.notEqual(jam.tray,"empty");await shot("misfeed");
   const before=await p.evaluate(()=>{State.save();return State.get().chapterMs["The Dresser’s Double"];});
   a.ok(before>0);
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await act(p.locator("#btn-continue"));await z("dresserbench");
   a.deepEqual(await flag(),jam);
   a.ok(await p.evaluate(ms=>State.get().chapterMs["The Dresser’s Double"]>=ms,before));
   await act(spot("clear"));
   if((await flag()).reverse!==(clues.sort.edge==="right"))await act(spot("reverse"));
   for(let attempts=0;(await bank("upper"))[clues.shoe.index][1]!==2&&attempts<6;attempts++)await act(spot("high"));
   for(let attempts=0;(await bank("lower"))[clues.sort.index][1]!==0&&attempts<6;attempts++)await act(spot("low"));
   a.ok(await correct());
   await shot("rig");
   await act(spot("feed"));a.equal((await flag()).tray,"intact");
   await shot("intact");
   await act(spot("take"));a.equal((await flag()).filed,true);
   a.match(await p.evaluate(()=>DressersDoubleRoom.journal()),/own replacement/);
   a.equal(await spot("feed").count(),0);
   await go("out","unheardfloor");await go("entry","dresserbench");
   a.equal(await spot("take").count(),0);
   a.deepEqual(errors,[]);
   console.log("PASS",seed,quality,touch?"touch":keyboard?"keyboard":"mouse","both visible guides, normal doors, wrong tray/reload, and original list");
 }finally{await p.close();}
}
async function native(b){
 const seed=4120,p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 try{
   await startup(p,seed,"high");
   await p.evaluate(()=>{State.setFlag("unheard-floor",{samples:7,filed:true,at:"entry",view:{room:"entry",x:.91,z:1.7,yaw:Math.PI*1.5,pitch:0}});Rooms.render();Game.refreshHUD();});
   await p.locator('[data-hs="unheard-world"]').click();
   const c=p.locator(".bell-walk-stage canvas");
   await c.waitFor();await p.waitForFunction(()=>window.__unheardView?.x===.91);
   if(out)await p.screenshot({path:out+"/native-threshold.png"});
   await c.focus();await p.keyboard.down("KeyW");
   try{await ready(p)("dresserbench");}finally{await p.keyboard.up("KeyW");}
   a.equal(await p.locator(".bell-walk").isVisible(),false);
   await p.locator('#hotspots [data-hs="dd-out"]').click();await ready(p)("unheardfloor");
   await p.locator('#hotspots [data-hs="unheard-out"]').click();await ready(p)("tidecabinet");
   await p.locator('#hotspots [data-hs="tide-unheard"]').click();await ready(p)("unheardfloor");
   a.equal(await p.locator('#hotspots [data-hs="dd-entry"]').count(),1);
   a.deepEqual(errors,[]);
   console.log("PASS true WebGL: walked through Dresser threshold and kept the original Tide exit");
 }finally{await p.close();}
}
async function motion(b){
 const seed=4129,p=await b.newPage({viewport:{width:1280,height:800},
     ...(out?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const spot=id=>p.locator('#hotspots [data-hs="dd-'+id+'"]');
 try{
   await startup(p,seed,"high");
   await p.evaluate(()=>{
     State.setFlag("unheard-floor",{samples:7,filed:true,at:"entry"});
     const e=DressersDouble.edition(State.get().counts.code),settings=DressersDouble.relief(e);
     State.setFlag("dressers-double",{...settings,reverse:!settings.reverse,seen:3,tray:"empty"});
     Rooms.render();Game.refreshHUD();
     Settings.set("reducedMotion",false);
   });
   await spot("entry").click();
   await ready(p)("dresserbench");
   await p.evaluate(()=>{window.ddLampProof=document.querySelector("#scene-holder [data-fixture=dd-ceiling]");});
   await p.mouse.move(2,2);
   await p.waitForTimeout(370);
   await spot("reverse").click();
   await p.waitForFunction(()=>Math.abs(Number(document.querySelector("[data-dresser-disc=lower]")?.getAttribute("transform")?.match(/scale\(([^ ]+)/)?.[1])-1)>.1);
   await p.waitForFunction(()=>document.querySelector("[data-dresser-disc=lower]")?.getAttribute("transform")?.startsWith("scale(1 "));
   await spot("feed").click();
   await p.locator("[data-dresser-paper-flight]").waitFor();
   if(out)await p.screenshot({path:out+"/paper-in-motion.png"});
   await p.locator("[data-dresser-paper-flight]").waitFor({state:"detached"});
   await p.locator("[data-dresser-tray=intact]").waitFor();
   await spot("take").click();
   await p.waitForFunction(()=>State.flag("dressers-double")?.filed===true);
   await p.mouse.move(2,2);
   await p.waitForTimeout(630);
   a.deepEqual(errors,[]);
   a.equal(await p.evaluate(()=>!!window.ddLampProof&&window.ddLampProof===document.querySelector("#scene-holder [data-fixture=dd-ceiling]")),true);
   console.log("PASS live plate flips, paper and cams animate, take completes without remounting light");
 }finally{const video=p.video();await p.close();if(video)console.log("VIDEO "+await video.path());}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
   if(process.argv.includes("--native"))return await native(b);
   if(process.argv.includes("--motion"))return await motion(b);
   for(const o of [{seed:4120},{quality:"medium",keyboard:true,seed:4133,reverseOrder:true},
      {quality:"low",touch:true,seed:4119},{quality:"high",touch:true,seed:4129,reverseOrder:true},{standard:true}])await round(b,o);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
