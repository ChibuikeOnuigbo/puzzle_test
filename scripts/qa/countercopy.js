"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const F=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_COPY_PROOF;
async function play(browser,mode,seed){
 const phone=mode==="touch",key=mode==="key",standard=mode==="Standard";
 const p=await browser.newPage({viewport:phone?{width:800,height:360}:{width:1280,height:720},hasTouch:phone,isMobile:phone,reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const use=el=>phone?el.tap():key?el.press("Enter"):el.click();
 const hs=id=>p.locator('#scene-holder #hotspots [data-hs="'+id+'"]');
 const scene=()=>p.locator("#scene-holder > [data-countercopy]");
 const at=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const failures=[];p.on("pageerror",e=>failures.push(e.message));p.on("console",m=>{if(m.type()==="error")failures.push(m.text());});p.on("response",r=>{if(r.status()>=400)failures.push(r.status()+" "+r.url());});
 const shot=async name=>{if(out){await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.035);if(!phone)await p.mouse.move(2,2);await p.screenshot({path:out+"/"+mode+"-"+name+".png"});}};
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({mode,seed})=>{
    for(const [k,v] of Object.entries({quality:mode==="touch"?"low":mode==="key"?"medium":"high",master:0,reducedMotion:mode!=="mouse",fog:false}))Settings.set(k,v);
    State.setFlag("entered",true);State.get().counts.code=String(seed).padStart(4,"0");
    State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
    const {start,back,rest}=UnplayedNote.edition(seed);State.setFlag("unplayed-note",{start,back,rest,open:true,filed:true});
    State.setRoom("dutygear");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{mode,seed});
  await at("dutygear");
  if(standard){
   a.equal(await hs("cp-in").count(),0);a.equal(await p.evaluate(()=>CountercopyRoom.listed().length),0);
   a.deepEqual(failures,[]);return console.log("PASS Standard does not gain a dependency");
  }
  await use(p.locator("#nav-right"));await at("countercopy");
  a.equal(await scene().locator("[data-receiving-room='copywash']").count(),1);
  const box=(await scene().getAttribute("data-door-wall")).split(",").map(Number);
  for(const el of await scene().locator(":scope > #layer-mid > [data-wall-frame]").all()){
   const [x,y,width,height]=(await el.getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(F.verify({x,y,width,height},{left:box[0],top:box[1],right:box[2],floor:box[3]}),[]);
  }
  const skin=await scene().locator('image[href*="art/countercopy/"]').evaluateAll(el=>[...new Set(el.map(n=>n.getAttribute("href")))]);
  a.equal(skin.length,phone?0:4,"low uses no raster; other tiers use four bounded crops");
  if(!phone)a.ok(skin.every(x=>x.endsWith(key?"-medium.webp":"-high.webp")));
  await shot("press");
  await use(hs("cp-bay"));await at("copywash");
  const grain=scene().locator("[data-copy-sample-grain]"),name=await grain.getAttribute("aria-label");
  const stock=Number(await grain.getAttribute("data-copy-sample-grain"));
  const levels=["shallow","middle","deep"],wet=levels.findIndex(v=>name.includes("stain meets the "+v)),load=levels.findIndex(v=>name.includes("roller line meets the "+v));
  a.ok(wet>=0&&load>=0);a.ok([0,1,2].includes(stock));
  const witness=scene().locator("[data-copy-transfer=sample]");
  const measure=async loc=>[await loc.getAttribute("data-copy-soak"),await loc.getAttribute("data-copy-roller")];
  const mark=await measure(witness);
  await shot("witness");
  await use(hs("cp-back"));await at("countercopy");
  await use(hs("cp-pull"));a.match(await p.locator("#room-feedback").textContent(),/nothing under/);
  await use(hs("cp-stock-"+((stock+1)%3)));await use(hs("cp-pull"));a.match(await p.locator("#room-feedback").textContent(),/fibers/);
  a.equal(await scene().locator("#v_cp-pull animateTransform").count(),mode==="mouse"?1:0);
  a.equal(await hs("cp-flip").count(),0);a.equal(await scene().locator("[data-copy-transfer=surface]").count(),1);
  for(const [part,n] of [["stock",stock],["wet",wet],["load",load]])await use(hs("cp-"+part+"-"+n));
  await use(hs("cp-pull"));await hs("cp-flip").waitFor();
  a.deepEqual(await measure(scene().locator("[data-copy-transfer=copy]")),mark);
  await shot("transfer");
  await use(hs("cp-flip"));await p.getByText("I stood at the north window",{exact:false}).waitFor();await p.keyboard.press("Escape");await at("countercopy");
  a.equal(await p.evaluate(()=>State.flag("countercopy").read),true);
  a.ok(await p.evaluate(()=>{State.logTime();return State.get().chapterMs["The Countercopy"]>0;}));
  await use(hs("cp-out"));await at("dutygear");a.equal(await hs("dg-crank").count(),1);
  a.equal(await p.evaluate(()=>{State.save();return State.hasSave();}),true);
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("dutygear");
  await use(p.locator("#nav-right"));await at("countercopy");
  a.equal(await hs("cp-pull").count(),0);a.ok(await p.evaluate(()=>State.get().chapterMs["The Countercopy"]>0));a.deepEqual(failures,[]);
  console.log("PASS",mode,seed,"visible witness dimensions, wrong tissue, true receipt, ordinary doors, and Continue");
 }finally{await p.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,seed] of [["mouse",17],["touch",42],["key",123],["Standard",5]])if(!process.argv[2]||process.argv[2]===mode)await play(b,mode,seed);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
