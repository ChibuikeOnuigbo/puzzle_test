"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const F=require("../../src/engine/BlindInterval"),L=require("../../src/engine/FixedLanding"),{verify}=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_BLIND_INTERVAL_PROOF;
const room=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.025,id);
async function run(browser,mode,quality,seed){
 const desktop=mode==="mouse",touch=mode==="touch",standard=mode==="standard";
 const p=await browser.newPage({viewport:{width:touch?360:1280,height:desktop?800:touch?727:800},hasTouch:touch,isMobile:touch,
   reducedMotion:desktop?"no-preference":"reduce"});
 p.setDefaultTimeout(10000);
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const h=id=>p.locator(`#scene-holder>svg > #hotspots [data-hs="${id.startsWith("fl-")?id:"bi-"+id}"]`);
 const svg=p.locator("#scene-holder>svg");
 const use=l=>touch?l.tap():mode==="key"?l.press("Enter"):l.click();
 const act=id=>use(h(id));
 const go=async(id,to)=>{await act(id);await room(p,to);};
 const val=key=>svg.getAttribute("data-bi-"+key);
 const sceneAttr=(attr)=>svg.locator("#bi-props ["+attr+"]").getAttribute("transform");
 const projection=async(id,to)=>a.equal(await svg.locator(`#v-bi-${id} [data-doorway-projection="${to}"]`).count(),1);
 const pressState=(phase,hold)=>p.waitForFunction(([phase,hold])=>{const n=document.querySelector("#scene-holder>svg")?.dataset;return n?.biPhase===phase&&n.biBusy==="false"&&n.biHeld===hold;},[String(phase),String(hold)]);
 const frame=(id)=>svg.locator("#v-bi-"+id).evaluate(el=>{
   const [x,y,width,height]=el.dataset.wallFrame.split(",").map(Number);
   const [left,top,right,floor]=el.ownerSVGElement.dataset.doorWall.split(",").map(Number);
   return [{x,y,width,height},{left,top,right,floor}];
 });
 const shot=async id=>{
   if(!desktop||!out)return;
   await p.mouse.move(15,795);await p.evaluate(()=>document.activeElement?.blur());
   await p.waitForFunction(()=>!Rooms.transitioning()&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.025);
   await p.screenshot({path:out+"/"+id+".png"});
 };
 try {
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await room(p,"porch");
  const [left,right,bridge]=L.taps.flatMap(l=>L.taps.flatMap(r=>[false,true].map(b=>[l,r,b]))).find(v=>L.levels(...v).every((q,i)=>Math.abs(q-L.edition(seed).witness[i])<.0001));
  await p.evaluate(({quality,seed,desktop,left,right,bridge})=>{
    for(const [k,v]of Object.entries({quality,master:0,reducedMotion:!desktop,tiredness:false,fog:false}))Settings.set(k,v);
    State.setFlag("entered");State.get().counts.code=String(seed);
    State.setFlag("fixed-landing",{left,right,bridge,open:true,filed:false});State.setRoom("landingwitness");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{quality,seed,desktop,left,right,bridge});
  a.equal(await h("entry").count(),0);
  await act("fl-record");
  if(standard){
    a.equal(await h("entry").count(),0);
    await p.evaluate(()=>Rooms.goto("blindinterval"));
    a.equal(await p.evaluate(()=>State.get().room),F.home);
    console.log("PASS Standard: no new entry or legal transition");return;
  }
  a.deepEqual(verify(...await frame("entry")),[]);
  await projection("entry",F.main);
  await go("entry",F.main);
  a.deepEqual(verify(...await frame("return")),[]);
  a.deepEqual(verify(...await frame("cross")),[]);
  await projection("return",F.home);
  await projection("cross",F.witness);
  await pressState(0,false);
  const e=F.edition(seed);
  await act("cross");a.match(await p.locator("#room-feedback").textContent(),/shutter still has weight/);
  if(desktop){
    const before=await sceneAttr("data-bi-dial");
    await act("feed");
    await p.waitForFunction(mark=>{const s=document.querySelector("#scene-holder>svg");return s.dataset.biBusy==="true"&&s.querySelector("[data-bi-dial]").getAttribute("transform")!==mark;},before);
    await h("return").press("Enter");await room(p,F.home);await go("entry",F.main);await pressState(0,false);
  }
  for(let i=1;i<=e.gate;i++){await act("feed");await pressState(i,false);}
  a.equal(await sceneAttr("data-bi-shutter"),"translate(0 -357.00)");
  a.notEqual(await sceneAttr("data-bi-deck"),"translate(0 0.00)");
  await shot("01-shutter-up-deck-down");
  const wrong=F.pins.find(v=>v.id!==e.pin).id;
  await act(wrong);await act("brace");a.match(await p.locator("#room-feedback").textContent(),/doesn.t seat/);
  a.equal(await val("held"),"false");
  await act("rewind");await pressState(e.gate-1,false);
  a.notEqual(await sceneAttr("data-bi-shutter"),"translate(0 -357.00)");
  await act("feed");await pressState(e.gate,false);
  await act(e.pin);a.equal(await h(e.pin).getAttribute("aria-pressed"),"true");
  await act("brace");await pressState(e.gate,true);
  await act("cross");a.match(await p.locator("#room-feedback").textContent(),/deck is too low/);
  if(mode==="key") {
    await p.reload();await use(p.locator("#btn-continue"));await room(p,F.main);await pressState(e.gate,true);
  }
  for(let i=e.gate-1;i>=e.deck;i--){
    await act("rewind");await pressState(i,true);
    a.equal(await sceneAttr("data-bi-shutter"),"translate(0 -357.00)");
  }
  a.equal(await sceneAttr("data-bi-deck"),"translate(0 0.00)");
  await shot("02-braced-and-level");
  await go("cross",F.witness);
  a.deepEqual(verify(...await frame("return")),[]);await projection("return",F.main);
  await shot("03-handprints-in-the-shelter");
  await act("sit");a.match(await p.locator("#room-feedback").textContent(),/worn soft/);
  await act("file");a.equal(await val("filed"),"true");
  await p.reload();await use(p.locator("#btn-continue"));await room(p,F.witness);
  a.equal(await val("filed"),"true");
  a.match(await p.evaluate(()=>BlindIntervalRoom.journal()),/didn’t put their names/);
  await go("return",F.main);
  await pressState(e.deck,true);
  await go("return",F.home);await go("fl-back",L.room);
  console.log("PASS",mode,quality,"visible reel, misfit, physical shutter hold, reverse to deck, one-action return, Continue");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [m,q,seed]of [["mouse","high",5218],["key","medium",5217],["touch","low",5215],["standard","low",5212]])await run(b,m,q,seed);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
