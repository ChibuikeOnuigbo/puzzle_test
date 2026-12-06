"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const B=require("../../src/engine/ButtonLedger");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const out=process.env.HOUSE17_TIDE_PROOF;
async function run(b,mobile,standard=false){
 const p=await b.newPage({viewport:mobile?{width:360,height:790}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const target=n=>p.locator('#hotspots [data-hs="tide-'+n+'"]');
 const activate=l=>mobile?l.tap():l.press("Enter");
 const hit=n=>activate(target(n));
 const wait=r=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const seed=mobile?1008:4120;
 const read=()=>p.evaluate(()=>State.flag("tide-cabinet"));
 async function shot(n){if(out)await p.screenshot({path:out+"/"+(mobile?"phone":"desktop")+"-"+n+".png",animations:"disabled"});}
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await activate(p.locator(standard?"#btn-new":"#btn-full-survey"));
  await p.waitForFunction(()=>!Rooms.transitioning());
  const e=B.edition(seed);
  await p.evaluate(({seed,e,mobile})=>{
    Settings.set("reducedMotion",mobile);Settings.set("master",0);
    State.setFlag("entered");State.setFlag("mile-of-rain",{crossed:true,proof:true});
    State.get().counts.code=String(seed);
    State.setFlag("button-ledger",{sleeve:true,placed:true,dials:e.order.map(q=>e.buttons[q]),filed:true});
    State.setRoom("hemhall");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,e,mobile});
  a.equal(await target("entry").count(),0,"Hem has to be filed");
  await p.evaluate(()=>{State.setFlag("hem-exchange",{guide:true,strip:true,filed:true,at:"entry"});Rooms.render();Game.refreshHUD();});
  if(standard){a.equal(await target("entry").count(),0);await p.evaluate(()=>Rooms.goto("tidegallery"));a.equal(await p.evaluate(()=>State.get().room),"hemhall");return;}
  a.equal(await p.locator('[data-doorway-projection="tidegallery"]').count(),1);
  await hit("entry");await wait("tidegallery");
  a.equal(await p.locator('[data-doorway-projection="tidecabinet"]').count(),1);
  a.equal(await p.locator('[data-doorway-projection="hemhall"]').count(),1);
  await shot("gallery");
  const odd=await p.locator('#scene-holder > svg > #layer-mid > [aria-label^="Wear plate:"]').getAttribute("aria-label");
  await hit("bead");await hit("cabinet");await wait("tidecabinet");
  const even=await p.locator('#scene-holder > svg > #layer-mid > [aria-label^="Wear plate:"]').getAttribute("aria-label");
  a.notEqual(odd,even);
  a.equal(await target("release").count(),0);
  await hit("cup");await hit("seat");await shot("cabinet");
  a.ok((await read()).seated);
  if(mobile){
    const zoom=p.locator("#btn-room-zoom");
    await zoom.tap();await p.locator("#stage.room-zoomed").waitFor();
    await p.locator("#scene-view").evaluate(el=>{el.scrollLeft=el.scrollWidth;el.scrollTop=(el.scrollHeight-el.clientHeight)/2;});
    await shot("zoom");
    await zoom.tap();await p.locator("#stage.room-zoomed").waitFor({state:"detached"});
  }
  for(let i=0;i<3;i++)await hit("release");
  a.equal((await read()).misses,3);a.equal(await target("release").count(),0);
  await p.reload();await activate(p.locator("#btn-continue"));await wait("tidecabinet");
  a.equal((await read()).misses,3);
  await hit("clear");a.equal((await read()).misses,0);
  const names=["bars","diamond","circle","triangle","square"],rows=Array.from({length:6},()=>[]);
  for(const m of (odd+"; "+even).matchAll(/row (\d): ([a-z, ]+)/g)){
    const row=Number(m[1])-1;if(m[2]!=="no drop")rows[row]=m[2].split(", ").map(x=>names.indexOf(x));
  }
  let solutions=[];
  for(let t=0;t<64;t++){
    const tilts=Array.from({length:6},(_,i)=>t&(1<<i)?1:-1);
    let j=2;if(tilts.every((d,i)=>{j+=d;return j>=0&&j<5&&!rows[i].includes(j);})&&j===2)solutions.push(tilts);
  }
  a.equal(solutions.length,1,"reading both visible plates gives one physically valid route");
  const s=await read();for(let i=0;i<6;i++)if(s.tilt[i]!==solutions[0][i]){
    await hit("flip-"+i);
    a.equal((await read()).tilt[i],solutions[0][i]);
  }
  await hit("release");a.equal((await read()).filed,true);
  await p.waitForFunction(()=>document.querySelector("[data-tide-roll] circle")?.getAttribute("cy")==="539");
  a.match(await p.evaluate(()=>TideCabinetRoom.journal()),/Nell was logged as a service delivery/);
  await shot("filed");await hit("gallery");await wait("tidegallery");await hit("hem");await wait("hemhall");
  a.ok(await p.evaluate(()=>State.get().chapterMs["The Tide Cabinet"]>0));
  a.deepEqual(errors,[]);
  console.log("PASS",mobile?"360px real touch":"desktop keyboard","in-world evidence, three failed rolls, unload/reload, found name and safe return");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await run(b,false);await run(b,true);await run(b,false,true);console.log("PASS Standard unchanged");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
