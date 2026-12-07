"use strict";
const a=require("node:assert/strict"),path=require("node:path"),
 {firstPerson}=require(process.env.HOUSE17_PERSON_DRIVER||"./first-person-driver"),
 {chromium}=require("playwright-core");
(async()=>{
 const arg=new Set(process.argv.slice(2)),native=arg.has("--native"),touch=arg.has("--touch"),kb=arg.has("--keyboard");
 const finish=arg.has("--finish"),quality=process.env.HOUSE17_MASK_TIER||(touch?"low":"medium");
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:native?["--use-angle=swiftshader","--enable-unsafe-swiftshader"]:[]});
 try{
  const p=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const errs=[];p.on("pageerror",e=>{errs.push(e.message);console.error(e.stack);});p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
  const wait=(f,arg)=>p.waitForFunction(f,arg,{timeout:20000}),ready=r=>wait(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const read=()=>p.evaluate(()=>window.__quietMask);
  const shot=async key=>{const out=process.env.HOUSE17_MASK_OUT;if(out)await p.screenshot({path:path.join(out,key+".png"),animations:"disabled"});};
  const hit=async id=>{
   const l=p.locator("#scene-holder>svg>#hotspots [data-hs='"+id+"']");
   if(kb){await l.focus();await p.keyboard.press("Enter");}
   else if(touch)await l.tap({timeout:20000});else await l.click({timeout:20000});
  };
  const use=async id=>{await hit("qm-"+id);await wait(()=>document.querySelector("[data-quiet-mask]")?.dataset.maskBusy==="false");};
  const seed=15;
  await p.goto(process.env.HOUSE17_QA_URL+"/?qa");await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();await ready("porch");
  await p.evaluate(({seed,quality})=>{
   window.__QA__=true;State.get().counts.code=String(seed);State.setFlag("entered");Settings.set("quality",quality);
   Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("master",0);
   const w=ApronCase.edition(seed);w.t.anchored=w.t.cue;w.t.order[w.t.order.indexOf("callroom")]=w.t.order[w.t.cue];
   w.t.order[w.t.cue]="callroom";w.chosen=true;w.t.read=true;
   State.setFlag(ApronPlay.key,ApronCase.save(w));
   State.setFlag("prompter-pit",{kept:true});Dialogue.clear();
   State.setRoom("ghostapron");Rooms.render();Game.refreshHUD();
  },{seed,quality});
  // Setup only the already-finished apron evidence. In this room all
  // subsequent operations use the live UI or 3D reticle.
  await ready("ghostapron");
  await p.evaluate(()=>Rooms.goto("quietmask"));
  await ready("quietmask");
  const started=await read(),right=started.slots.indexOf(started.required),bad=(right+1)%3;
  a.ok(started.angle>0);
  a.equal(await p.locator("#scene-holder [data-mask-echo]").count(),2,"both real reflected scars are visible without a text overlay");
  await shot("quiet-mask");
  if(native){
   await hit("qm-world");
   const panel=p.locator(".bell-walk-popup"),canvas=panel.locator("canvas");
   await canvas.waitFor({state:"visible"});
   await p.evaluate(()=>Object.defineProperty(window,"__maskPose",{configurable:true,get:()=>window.__quietMask?.v}));
   const f=firstPerson(p,panel,"__maskPose",{eye:1.53});
   if(process.env.HOUSE17_MASK_WOOD){
     const table=await p.evaluate(()=>MaskCradle.table);
     await f.look((table.x0+table.x1)/2,(table.z0+table.z1)/2,table.height);
     await shot("quiet-mask-veneer");
   }
   const peg=await p.evaluate(i=>MaskCradle.pegs[i],bad);
   await f.look(peg.foot.x,peg.foot.z);
   await f.hold(x=>window.__maskPose?.z>x,1.295);
   const v=await f.state();a.ok(v.z>1.2);
   await f.interact({x:peg.center.x,z:peg.center.z,y:peg.center.y,label:"Lift the hanging face"});
   await wait(kind=>window.__quietMask?.state?.held===kind,started.slots[bad]);
   // The cast can tuck against your chest beside a solid rack. Step
   // into the aisle before inspecting its front or counting its faces.
   await f.advance("z",-.49);
   await f.look(1.2,-.52,1.36);
   await wait(()=>Number(document.querySelector(".bell-walk-popup canvas")?.dataset.dynamicUploaded)>150);
   const cap=await canvas.evaluate(n=>[Number(n.dataset.dynamicRequested),Number(n.dataset.dynamicUploaded)]);
   a.equal(cap[0],cap[1],"the held cast's skin and copper actually uploaded");
   await shot("quiet-mask-native");
   if(finish){
    const table=await p.evaluate(()=>MaskWalk.table);
    await f.advance("z",-.49);await f.advance("x",1.48);
    await f.look(table.fit.x,table.fit.z,1.39);
    await shot("quiet-mask-cradle-front");
    for(let t=0;t<2;t++){
     await f.interact({...table.angle,label:"Turn the cradle to the right"});
     await wait(t=>window.__quietMask?.state?.yaw===t,t+1);
    }
    await f.look(table.fit.x,table.fit.z,1.39);
    await shot("quiet-mask-cradle-reverse");
    const turned=await canvas.evaluate(n=>[+n.dataset.dynamicRequested,+n.dataset.dynamicUploaded,+n.dataset.dynamicCapacity]);
    a.equal(turned[0],turned[1]);a.equal(turned[2],512);
    a.ok(turned[0]>(quality==="high"?340:225)&&turned[0]<512);
    console.log("FINISH PASS",quality,turned.join("/"),"real held cast, two cradle turns; all moving geometry uploaded");
   }
   await f.advance("x",peg.foot.x);await f.advance("z",1.33);
   await f.interact({x:peg.center.x,z:peg.center.z,y:peg.center.y,label:"Return the face to its hook"});
   await wait(()=>window.__quietMask?.state?.held===null);
   await panel.getByRole("button",{name:"Room view",exact:true}).click();
  }
  await use("peg"+bad);a.equal((await read()).state.held,started.slots[bad]);
  await use("fit");a.equal((await read()).state.fitted,false);
  await use("peg"+bad);a.equal((await read()).state.held,null);
  await hit("qm-apron");await ready("ghostapron");
  await wait(()=>window.__apron?.where==="callroom");
  await hit("ga-mask");await ready("quietmask");
  await use("peg"+right);
  for(let i=0;i<started.angle;i++){
   await use("angle");await wait(n=>window.__quietMask?.state.yaw===n,i+1);
  }
  await use("fit");await wait(()=>window.__quietMask?.state.fitted);
  await shot("quiet-mask-fitted");
  await use("take");await wait(()=>window.__quietMask?.state.collected);
  await hit("qm-wardrobe");await ready("scenerydock");
  a.equal(await p.evaluate(()=>State.flag(MaskWalk.key)?.collected),true);
  a.deepEqual(errs,[]);
  console.log("PASS Quiet Mask",touch?"touch":kb?"keyboard":"mouse",native?"with WebGL": "fixed", "wrong fit, original paper, both ordinary exits");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
