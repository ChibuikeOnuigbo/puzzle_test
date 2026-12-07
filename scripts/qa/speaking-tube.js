"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs"),Fit=require("../../src/engine/DoorwayFit");
const base=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_TUBE_OUT;
async function run(b,mode,seed){
 const portrait=mode==="portrait",touch=mode==="touch"||portrait,key=mode==="key",standard=mode==="standard";
 const p=await b.newPage({viewport:portrait?{width:360,height:790}:touch?{width:800,height:360}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const wait=(cb,x)=>p.waitForFunction(cb,x,{timeout:5500,polling:35});
 const ready=r=>wait(r=>State.get().room===r&&!Rooms.transitioning(),r);
 const root=p.locator("#scene-holder>[data-speaking-tube]");
 const hs=n=>p.locator('#scene-holder>svg>#hotspots [data-hs="st-'+n+'"]');
 const use=(l)=>touch?l.tap():key?l.press("Enter"):l.click();
 const press=n=>use(hs(n));
 const shot=async(name)=>{if(out){await p.mouse.move(6,6);await p.screenshot({path:out+"/"+mode+"-"+name+".png"});}};
 try{
  await p.goto(base);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await ready("porch");
  await p.evaluate(({mode,seed})=>{
   Settings.set("quality",["touch","portrait"].includes(mode)?"low":mode==="key"?"medium":"high");Settings.set("master",0);Settings.set("reducedMotion",true);Settings.set("fog",false);
   State.get().counts.code=String(seed);State.setFlag("entered",true);
   State.setFlag(DryingPassage.key,{route:"quiet",mat:true,passed:true});
   const {start,back,rest}=UnplayedNote.edition(seed);
   State.setFlag("unplayed-note",{start,back,rest,open:true,filed:true});
   State.setRoom("cargoalcove");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{mode,seed});
  await ready("cargoalcove");
  if(standard){a.equal(await hs("entry").count(),0);a.deepEqual(errors,[]);return console.log("PASS Standard does not get the new branch");}
  a.equal(await p.evaluate(()=>!!State.flag("narrow-cargo")?.filed),false,"does not gate an ordinary doorway behind prior evidence");
  await press("entry");await ready("tubeloft");
  for(const el of await root.locator("[data-wall-frame]").all()){
   const [x,y,width,height]=(await el.getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(Fit.verify({x,y,width,height},{left:90,top:50,right:1190,floor:514}),[]);
  }
  await press("send");a.match(await p.locator("#room-feedback").textContent(),/needs the brass cone/);
  a.equal(await hs("order").count(),0);a.equal(await hs("cone").count(),0);
  await press("end");await ready("tubeend");
  if(portrait){await p.locator("#btn-room-zoom").tap();await p.locator("#stage.room-zoomed").waitFor();}
  await press("local");
  await root.evaluate(el=>{
   const hits=el.querySelector("#hotspots");
   const scene=document.getElementById("scene-view"),{scrollTop,scrollLeft}=scene;
   window.liveReedProof=()=>el.isConnected&&hits===el.querySelector("#hotspots")&&scene.contains(el)&&
    scrollTop===scene.scrollTop&&scrollLeft===scene.scrollLeft;
  });
  const trace=async()=>{
   await wait(()=>Array.from(document.querySelectorAll("#scene-holder > svg > #layer-mid > [data-st-manifold] > [data-st-imprint]")).filter(n=>n.dataset.delay).length===2);
   return root.locator(":scope > #layer-mid > [data-st-manifold] > [data-st-imprint]").evaluateAll(ns=>ns.map(n=>({delay:Number(n.dataset.delay),sign:n.dataset.polarity})));
  };
  const witness=await trace();
  a.equal(await p.evaluate(()=>window.liveReedProof()),true,"delayed pulses keep the scene, hitboxes, and viewport mounted");
  await shot("witness-tubes");
  if(portrait)await p.locator("#btn-room-zoom").tap();
  await press("take");await press("back");await ready("tubeloft");
  await press("cone");await press("send");
  const initial=await trace();a.notDeepEqual(initial,witness);a.equal(await hs("order").count(),0);
  await shot("mismatched-reeds");
  const banks=await root.locator(":scope > #layer-mid > [data-st-manifold] > [data-st-branches]").evaluateAll(banks=>banks.map(rail=>[...rail.querySelectorAll("[data-tube-branch]")].map(n=>{
   const box=n.getBBox();
   return {i:+n.dataset.tubeBranch,span:+n.dataset.tubeSpan,end:n.dataset.tubeEnd,width:box.width};
  })));
  a.equal(banks.length,2);
  a.equal(witness.length,2);
  for(const [i,bank] of banks.entries()){
   const shown=bank.find(n=>Math.round(witness[i].delay/96)===n.span&&(witness[i].sign==="up")===(n.end==="capped"));
   a.ok(shown&&shown.width>100,"the reference is resolved by a visible pipe branch");
   const current=await p.evaluate(i=>State.flag("speaking-tube").valves[i],i);
   for(let n=0;n<(shown.i-current+3)%3;n++)await press(i?"second":"first");
  }
  await press("send");const seen=await trace();a.deepEqual(seen,witness);
  await shot("matched-reeds");await press("order");await p.getByText("Move every case up to the third landing",{exact:false}).waitFor();await p.keyboard.press("Escape");
  await press("back");await ready("cargoalcove");await p.evaluate(()=>{State.logTime();State.save();});
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await ready("cargoalcove");
  await press("entry");await ready("tubeloft");
  a.ok(await p.evaluate(()=>State.flag("speaking-tube").kept&&State.get().chapterMs["The Speaking Tube"]>0));
  a.equal(await hs("order").count(),0);a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,"muted witness rhythm and polarity, live reeds do not replace the scene, real cone, decoy routes, physical doors, filed order and Continue");
 }finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,seed] of [["mouse",2136],["touch",7574],["portrait",6192],["key",9061],["standard",2]])if(!process.argv[2]||process.argv[2]===mode)await run(b,mode,seed);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
