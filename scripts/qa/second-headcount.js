"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const F=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_HEADCOUNT_PROOF;
async function play(b,mode,seed){
 const touch=mode==="touch",key=mode==="key",standard=mode==="Standard",quality=touch?"low":key?"medium":"high";
 const p=await b.newPage({viewport:touch?{width:800,height:360}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const use=el=>touch?el.tap():key?el.press("Enter"):el.click();
 const hs=id=>p.locator('#scene-holder > svg #hotspots [data-hs="'+id+'"]');
 const at=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const root=()=>p.locator("#scene-holder > [data-second-headcount]");
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const shot=async n=>{if(out){await p.waitForFunction(()=>+getComputedStyle(document.querySelector("#fader")).opacity<.035);if(!touch)await p.mouse.move(1,1);await p.screenshot({path:out+"/"+mode+"-"+n+".png"});}};
 const read=()=>p.evaluate(()=>State.flag("second-headcount"));
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({quality,seed,standard})=>{
   for(const [k,v] of Object.entries({quality,master:0,reducedMotion:true,fog:false}))Settings.set(k,v);
   State.setFlag("entered",true);State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
   const {start,back,rest}=UnplayedNote.edition(seed);State.setFlag("unplayed-note",{start,back,rest,open:true,filed:true});
   State.setRoom(standard?"copywash":"dutygear");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{quality,seed,standard});
  if(standard){
   await at("copywash");a.equal(await hs("sc-entry").count(),0);a.deepEqual(errors,[]);return console.log("PASS Standard stays independent");
  }
  await at("dutygear");await use(p.locator("#nav-right"));await at("countercopy");await use(hs("cp-bay"));await at("copywash");
  a.equal(await p.evaluate(()=>!!State.flag("countercopy")?.read),false,"earlier working press is not a door key");
  await use(hs("sc-entry"));await at("norththreshold");
  const [left,top,right,floor]=(await root().getAttribute("data-door-wall")).split(",").map(Number);
  for(const el of await root().locator(":scope > #layer-mid > g > [data-wall-frame]").all()){
   const [x,y,width,height]=(await el.getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(F.verify({x,y,width,height},{left,top,right,floor}),[]);
  }
  const tracks=await root().locator(":scope > #layer-mid > [data-sc-trail]").evaluateAll(a=>a.map(x=>x.getAttribute("aria-label")));
  a.equal(tracks.length,4);
  const arrivals=tracks.filter(n=>n.startsWith("Glossy fresh inward")).map(n=>n.split(", ")[1].slice(0,-1));
  a.equal(arrivals.length,2);
  a.ok(tracks.some(n=>n.startsWith("Glossy fresh outward"))&&tracks.some(n=>n.startsWith("Dry old inward")));
  a.equal(await root().locator(':scope > #layer-back image[href*="art/north-clock/"]').count(),touch?0:2);
  await shot("trails");
  await use(hs("sc-clock"));await at("northclock");
  const cards=await p.locator('#hotspots [data-hs^="sc-card-"]').evaluateAll(a=>a.map(x=>[x.dataset.hs,x.dataset.label.split(", ")[1]]));
  const rightCards=cards.filter(([,heel])=>arrivals.includes(heel)),badCards=cards.filter(([,heel])=>!arrivals.includes(heel));
  a.equal(rightCards.length,2);a.equal(badCards.length,2);
  await use(hs("sc-stamp"));a.match(await p.locator("#room-feedback").textContent(),/Two fresh trails/);
  for(const [id] of badCards)await use(hs(id));
  await use(hs("sc-stamp"));a.match(await p.locator("#room-feedback").textContent(),/don.t match/);a.equal((await read()).stamped,false);
  for(const [id] of [...badCards,...rightCards])await use(hs(id));
  await use(hs("sc-stamp"));await hs("sc-paper").waitFor();await shot("receipt");await use(hs("sc-paper"));
  await p.getByText("Write them back in.",{exact:false}).waitFor();await p.keyboard.press("Escape");await at("northclock");
  a.equal((await read()).filed,true);
  await use(hs("sc-back"));await at("norththreshold");await use(hs("sc-out"));await at("copywash");
  await p.evaluate(()=>{State.logTime();State.save();});
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("copywash");
  await use(hs("sc-entry"));await at("norththreshold");await use(hs("sc-clock"));await at("northclock");
  a.equal((await read()).filed,true);a.equal(await hs("sc-stamp").count(),0);
  a.ok(await p.evaluate(()=>State.get().chapterMs["The Second Headcount"]>0));a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,"visual directions and heel patterns, harmless wrong guess, saved receipt and ordinary return");
 }finally{await p.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,seed] of [["mouse",1297],["touch",9140],["key",3460],["Standard",17]])if(!process.argv[2]||process.argv[2]===mode)await play(b,mode,seed);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
