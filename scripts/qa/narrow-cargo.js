"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs"),F=require("../../src/engine/DoorwayFit");
const base=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_CARGO_PROOF;
async function play(b,mode,seed){
 const touch=mode==="touch",key=mode==="key",standard=mode==="Standard";
 const p=await b.newPage({viewport:touch?{width:800,height:360}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const use=el=>touch?el.tap():key?el.press("Enter"):el.click();
 const hs=id=>p.locator('#scene-holder > svg #hotspots [data-hs="'+id+'"]');
 const at=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const faults=[];p.on("pageerror",e=>faults.push(e.message));p.on("console",m=>{if(m.type()==="error")faults.push(m.text());});p.on("response",r=>{if(r.status()>=400)faults.push(r.status()+" "+r.url());});
 const data=()=>p.evaluate(()=>State.flag("narrow-cargo"));
 const click=async id=>use(hs("nc-"+id));
 const photo=async name=>{if(out){await p.waitForFunction(()=>+getComputedStyle(document.querySelector("#fader")).opacity<.04);if(!touch)await p.mouse.move(8,8);await p.screenshot({path:out+"/"+mode+"-"+name+".png"});}};
 try{
  await p.goto(base);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await at("porch");
  await p.evaluate(({touch,key,seed})=>{
    for(const [k,v] of Object.entries({quality:touch?"low":key?"medium":"high",master:0,reducedMotion:true,fog:false}))Settings.set(k,v);
    State.setFlag("entered",true);State.get().counts.code=String(seed).padStart(4,"0");
    State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
    const {start,back,rest}=UnplayedNote.edition(seed);State.setFlag("unplayed-note",{start,back,rest,open:true,filed:true});
    State.setRoom("northclock");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{touch,key,seed});
  await at("northclock");
  if(standard){a.equal(await hs("nc-entry").count(),0);a.deepEqual(faults,[]);return console.log("PASS Standard gets no cargo gate");}
  a.equal(await p.evaluate(()=>!!State.flag("second-headcount")?.filed),false,"filing the previous chapter is not a key");
  await use(p.locator("#nav-right"));await at("cargobay");
  const root=p.locator("#scene-holder > [data-narrow-cargo]");
  const [left,top,right,floor]=(await root.getAttribute("data-door-wall")).split(",").map(Number);
  for(const n of await root.locator(":scope > #layer-mid > g > [data-wall-frame]").all()){
    const [x,y,width,height]=(await n.getAttribute("data-wall-frame")).split(",").map(Number);
    a.deepEqual(F.verify({x,y,width,height},{left,top,right,floor}),[]);
  }
  await click("bay");await at("cargoalcove");
  a.equal(await hs("nc-open").count(),0,"the empty bench has no phantom trunk hotspot");
  a.equal(await root.locator("[data-cargo-trunk]").count(),0);
  a.equal(await hs("nc-paper").count(),0);await click("return");await at("cargobay");
  await click("move-1");const first=(await data()).t;
  await click("move-2");a.deepEqual((await data()).t,first);a.match(await p.locator("#room-feedback").textContent(),/catches on the stone/);
  await photo("first-gap");
  await click("turn");await click("move-2");const second=(await data()).t;
  a.ok(second.z>1);await click("move-3");a.deepEqual((await data()).t,second);
  await photo("second-gap");
  await click("turn");await click("move-3");a.ok((await data()).t.x>2.6);
  await photo("delivered");
  await click("bay");await at("cargoalcove");
  a.equal(await root.locator("[data-cargo-trunk]").getAttribute("data-cargo-trunk"),"closed");
  await click("open");await photo("photo-in-trunk");await click("paper");
  const print=p.locator(".cargo-contact img");
  await print.waitFor();
  a.equal(await print.evaluate(async im=>{await im.decode();return im.naturalWidth;}),416);
  await p.getByText("Two families did.",{exact:false}).waitFor();
  if(out)await p.screenshot({path:out+"/"+mode+"-contact-print.png"});
  await p.keyboard.press("Escape");await at("cargoalcove");
  a.equal(await root.locator("[data-cargo-trunk]").getAttribute("data-cargo-trunk"),"open","collecting the photo cannot close its lid");
  a.equal((await data()).filed,true);
  await click("return");await at("cargobay");await click("back");await at("northclock");
  await p.evaluate(()=>{State.logTime();State.save();});await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("northclock");
  await use(p.locator("#nav-right"));await at("cargobay");
  a.equal((await data()).filed,true);
  a.ok(await p.evaluate(()=>State.get().chapterMs["The Narrow Cargo"]>0));
  a.deepEqual(faults,[]);
  console.log("PASS",mode,seed,"two physical turns, blocked broadside/sideways tries, receipt, ordinary returns and Continue");
 }finally{await p.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,seed] of [["mouse",2385],["touch",6249],["key",7701],["Standard",2]])if(!process.argv[2]||process.argv[2]===mode)await play(b,mode,seed);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
