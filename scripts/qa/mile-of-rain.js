"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
const {visitRain}=require("../walk/mile-of-rain");
async function run(b,w,code,mode="full"){
 const mobile=w<=600,c=await b.newContext({viewport:{width:w,height:790},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 const act=x=>mobile?x.tap():x.press("Enter");
 const spot=n=>p.locator('#scene-holder .hotspot[data-hs="rain-'+n+'"]');
 const hit=n=>act(spot(n));
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(n,r)=>{await hit(n);await wait(r);};
 const snap=()=>p.evaluate(()=>State.flag("mile-of-rain"));
 try{
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await act(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
  const room=await p.evaluate(({code,mode})=>{
   for(const [k,v] of Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}))Settings.set(k,v);
   State.setFlag("entered");State.setFlag("last-procession",{proof:true,shifted:true,loadedSide:"port",crossed:true});
   State.setFlag("bell-exchange",{...BellExchange(HouseDirector).fresh(),proof:true});
   State.get().counts.code=String(code);
   if(mode==="legacy")delete State.get().flags.mileOfRainRequired;
   const id=BellExchange(HouseDirector).edition(code).proofRoom==="wash-archive"?"bellwash":"belldry";
   State.setRoom(id);Dialogue.clear();Rooms.render();Game.refreshHUD();return id;
  },{code,mode});
  if(mode==="standard"){a.equal(await spot("enter").count(),0);a.deepEqual(errors,[]);return;}
  a.equal(await p.evaluate(()=>RainRoom.pending()),mode==="full");
  if(mode==="legacy"){await go("enter","raingallery");await go("home",room);a.deepEqual(errors,[]);return;}
  await go("enter","raingallery");await go("gutter","raingutter");await hit("float");await hit("crest");
  const drift=+(await p.locator("[data-rain-drift]").getAttribute("data-rain-drift"));
  await go("gallery","raingallery");await go("workshop","rainworkshop");await hit("scoop");await hit("fit");
  await go("gallery","raingallery");await go("west","rainwest");await hit("drop");
  const turn=+(await p.locator("[data-rain-turn]").getAttribute("data-rain-turn"));
  const correct=drift^turn?"west":"east",fake=correct==="west"?"east":"west";
  await go("gallery","raingallery");await hit("look");
  const n=Number(await p.locator("[data-rain-notch]").getAttribute("data-rain-notch"));
  await hit("height-"+n);await hit("pour-"+fake);
  a.equal((await snap()).gate,"surged");a.equal(await p.locator("[data-rain-flood]").count(),1);
  await p.reload();await act(p.locator("#btn-continue"));await wait("raingallery");
  a.equal((await snap()).rebound,true);
  await go("workshop","rainworkshop");await hit("drain");a.equal((await snap()).gate,"surged");
  await hit("cover");await hit("drain");a.equal((await snap()).gate,"stilled");
  await go("gallery","raingallery");await hit("look");await hit("height-"+(n%3+1));await hit("pour-"+correct);
  a.equal((await snap()).gate,"surged");
  await go("workshop","rainworkshop");await hit("cover");await hit("drain");await go("gallery","raingallery");await go("home",room);
  // The guided Rain route continues through Transom and Tether when
  // their gates are active. Keep complete IDs for those child scenes.
  await visitRain(p,(_p,id)=>act(p.locator('#scene-holder .hotspot[data-hs="'+id+'"]')),async()=>{
    if(process.env.HOUSE17_RAIN_SHOTS){
     await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
     await p.screenshot({path:process.env.HOUSE17_RAIN_SHOTS+"/rain-gallery-"+w+".png"});
    }
  });
  await go("enter","raingallery");await go("gutter","raingutter");await hit("watermark");
  a.equal((await snap()).watermark,true);
  await go("gallery","raingallery");await go("workshop","rainworkshop");await hit("drain");await go("basin","rainbasin");
  await go("archive","rainarchive");await go("basin","rainbasin");await go("workshop","rainworkshop");
  a.equal(await p.evaluate(()=>RainRoom.done()),true);
  a.deepEqual(errors,[]);console.log("PASS rain",w,code,correct,"wrong height, wrong branch, wet reload, cover, optional watermark and dry bypass");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,rain:State.flag("mile-of-rain"),ids:[...document.querySelectorAll("#scene-holder [data-hs]")].map(x=>x.dataset.hs)})),errors);throw e;}
 finally{await c.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{for(const [w,n] of [[1280,4110],[360,4124],[320,4121]])await run(b,w,n);
for(const m of ["standard","legacy"])await run(b,1280,4121,m);
console.log("PASS Standard and legacy");}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
