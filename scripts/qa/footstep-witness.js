"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_FOOTSTEP_PROOF;
async function run(b,mode,seed,quality){
 const touch=mode==="touch"||mode==="portrait";
 const p=await b.newPage({viewport:mode==="portrait"?{width:360,height:790}:touch?{width:700,height:360}:{width:1280,height:720},hasTouch:touch,isMobile:touch,
  reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const err=[];p.on("pageerror",e=>err.push(e.message));p.on("response",r=>{if(r.status()>=400)err.push(r.status()+" "+r.url())});
 const use=el=>touch?el.tap():mode==="keyboard"?el.press("Enter"):el.click();
 const root=p.locator("#scene-holder > svg");
 const hs=id=>root.locator(`#hotspots [data-hs="${id}"]`);
 const hit=id=>use(hs(id));
 const at=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const move=async(id,r)=>{await hit(id);await at(r);};
 const prompt=()=>p.locator("#room-feedback").textContent();
 const step=bool=>root.getByRole("button",{name:bool?"Step on the board with screws":"Step on the split board"});
 async function snap(name){
  if(out&&mode==="mouse"){
   await p.evaluate(()=>document.activeElement?.blur());
   await p.screenshot({path:out+"/"+name+".png"});
  }
 }
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await at("porch");
  await p.evaluate(({seed,quality,mode})=>{
   Settings.set("quality",quality);Settings.set("master",0);Settings.set("reducedMotion",mode!=="mouse");
   State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlags({entered:true,officeGalleryRequired:true,"handoff-filed":true,playerFieldNotes:"Do not add to this."});
   State.setRoom("officegallery");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,quality,mode});
  for(const key of ["fw-entry","corner-entry","pressure-entry","pressure-letter"])a.equal(await hs(key).count(),0,"preserve the original gallery approach");
  a.equal(await hs("gallery-back").count(),1);
  await p.evaluate(()=>{State.setFlag("office-gallery",{parts:3,tool:true,position:2,bank:0,pulse:false,attention:0,held:false,filed:true});Rooms.render();});
  const metrics=await hs("fw-entry").evaluate(el=>{
    const r=el.getBoundingClientRect(),model=document.getElementById(el.dataset.target).getBBox(),box=el.getBBox();
    const clear=[.15,.5,.85].every(fr=>document.elementFromPoint(r.x+r.width*.5,r.y+r.height*fr)===el);
    return {width:r.width,height:r.height,clear,within:model.x>=box.x&&model.x+model.width<=box.x+box.width&&model.y>=box.y&&model.y+model.height<=box.y+box.height};
  });
  a.ok(metrics.clear&&metrics.within&&metrics.height>=24,JSON.stringify(metrics));
  console.log("hatch",mode,JSON.stringify(metrics));
  if(out&&(mode==="mouse"||mode==="portrait"))await p.screenshot({path:out+"/gallery-layout-"+mode+".png"});
  const layout=await root.evaluate(node=>{
   const keys=["pressure-entry","corner-entry","fw-entry","gallery-back","pressure-letter"];
   const boxes=keys.map(k=>{
    const r=node.querySelector('#hotspots [data-hs="'+k+'"]').getBoundingClientRect();
    return {k,x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height,
     center:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.dataset?.hs};
   });
   const door=node.querySelector("#layer-mid > [data-wall-frame] #v_pressure-entry");
   const back=node.querySelector("#layer-mid > [data-wall-frame] #v_gallery-back");
   return {boxes,ratios:[door,back].map(x=>+x?.dataset?.doorWidth / +x?.dataset?.doorHeight)};
  });
  a.ok(layout.boxes.every(b=>b.k===b.center),JSON.stringify(layout));
  a.ok(layout.ratios.every(r=>r>=.36&&r<=.79),JSON.stringify(layout));
  if(mode==="portrait")a.ok(layout.boxes.filter(b=>b.k!=="gallery-back").every(b=>b.h>=24&&b.w>=24),JSON.stringify(layout));
  console.log("layout",mode,JSON.stringify(layout));
  await hit("pressure-letter");const letter=p.getByRole("dialog",{name:"Returned attendance leaf"});
  await letter.waitFor();await p.keyboard.press("Escape");await letter.waitFor({state:"hidden"});
  await move("corner-entry","cornerstudio");await move("corner-to-officegallery","officegallery");
  await move("pressure-entry","impressionarchive");await move("pressure-exit","officegallery");
  await move("fw-entry","footstepfloor");
  await move("fw-window","footstepwindow");
  await hit("fw-release");a.match(await prompt(),/chain drops slack/);
  a.equal(await hs("fw-cross").count(),0);
  await move("fw-back","footstepfloor");
  const start=await root.locator("#layer-mid [data-footstep-actor]").getAttribute("transform");
  await use(step(true));
  a.notEqual(await root.locator("#layer-mid [data-footstep-actor]").getAttribute("transform"),start);
  await use(step(false));a.match(await prompt(),/backed away/);
  a.equal(await root.locator("#layer-mid [data-footstep-actor]").getAttribute("transform"),start);
  await use(step(true));await use(step(true));
  if(mode==="keyboard")a.equal(await p.evaluate(()=>document.activeElement?.dataset.hs),"fw-hold");
  await hit("fw-hold");
  a.equal(await root.locator('[data-footstep-plate="loaded"]').count(),1);
  await snap("freight-floor");
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("footstepfloor");
  a.equal(await root.locator('[data-footstep-plate="loaded"]').count(),1);
  await move("fw-window","footstepwindow");
  a.equal(await root.locator('[data-footstep-glass="witness"]').count(),1);
  await hit("fw-release");await snap("freight-release");
  await move("fw-cross","footstepstore");await snap("unentered-store");
  await hit("fw-file");
  const note=p.getByRole("dialog",{name:"NELL’S SECOND PAIR"});await note.waitFor();
  a.deepEqual(await p.evaluate(()=>State.flag("playerBookPassages")||[]),[]);
  await use(p.getByRole("button",{name:"Add passage to notebook"}));
  a.equal(await p.evaluate(()=>State.flag("playerFieldNotes")),"Do not add to this.");
  a.equal(await p.evaluate(()=>State.flag("playerBookPassages").length),1);
  await p.keyboard.press("Escape");await note.waitFor({state:"hidden"});
  await move("fw-back","footstepwindow");await move("fw-back","footstepfloor");await move("fw-back","officegallery");
  await move("gallery-back","handoff");
  a.deepEqual(err,[]);
  console.log("PASS",mode,seed,quality,"entry gate, wrong treads, premature release, reload, explicit notebook and original exit");
 }finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,"mouse",42,"high");await run(b,"keyboard",43,"medium");await run(b,"touch",42,"low");await run(b,"portrait",43,"medium");console.log("FOCUSED_PASS");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
