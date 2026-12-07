"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_MOVING_POINT_PROOF;
async function run(b,mode,seed,quality){
 const touch=mode==="touch"||mode==="portrait";
 const p=await b.newPage({viewport:mode==="portrait"?{width:360,height:790}:touch?{width:700,height:360}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});
 const use=el=>touch?el.tap():mode==="keyboard"?el.press("Enter"):el.click();
 const root=p.locator("#scene-holder > svg");
 const hs=id=>root.locator(`#hotspots [data-hs="${id}"]`);
 const hit=id=>use(hs(id));
 const at=r=>p.waitForFunction(name=>State.get().room===name&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const move=async(id,r)=>{await hit(id);await at(r);};
 const say=()=>p.locator("#room-feedback").textContent();
 async function snap(name){if(out&&mode==="mouse"){await p.evaluate(()=>document.activeElement?.blur());await p.screenshot({path:out+"/"+name+".png"});}}
 const note=p.getByRole("dialog",{name:"MARA’S SKY NOTE"});
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await at("porch");
  await p.evaluate(({seed,quality})=>{
   Settings.set("quality",quality);Settings.set("master",0);Settings.set("reducedMotion",true);
   State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlags({entered:true,playerFieldNotes:"Only my notes."});
   State.setRoom("attic");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,quality});
  a.equal(await hs("mp-entry").count(),0);
  a.equal(await root.locator("[data-mp-sill]").count(),0);
  await hit("trunk");
  const photo=p.getByRole("dialog",{name:"PHOTOGRAPH: THE KITCHEN TABLE"});await photo.waitFor();
  await p.keyboard.press("Escape");await photo.waitFor({state:"hidden"});
  const hatch=hs("mp-entry"), sill=root.locator("[data-mp-sill]");
  a.equal(await sill.count(),1);
  a.equal(await sill.evaluate(el=>el.parentElement.id),"layer-front");
  const geometry=await hatch.evaluate(el=>{
   const r=el.getBoundingClientRect(), art=document.getElementById(el.dataset.target).getBBox();
   const box=el.getBBox(), gap=document.querySelector('[data-hs="aback"]').getBBox();
   const reachable=[.14,.5,.86].every(f=>document.elementFromPoint(r.x+r.width*.5,r.y+r.height*f)===el);
   return {reachable,touch:[r.width,r.height],floor:art.y,
    clear:box.x+box.width<=gap.x, within:box.y<=art.y&&box.y+box.height>=art.y+art.height};
  });
  a.ok(geometry.reachable&&geometry.clear&&geometry.within,JSON.stringify(geometry));
  a.ok(geometry.floor>=600&&geometry.touch.every(value=>value>=24),JSON.stringify(geometry));
  console.log("hatch",mode,JSON.stringify(geometry));
  if(out&&(mode==="mouse"||mode==="portrait")){
   await p.evaluate(()=>document.activeElement?.blur());
   await p.screenshot({path:out+"/attic-"+mode+"-seam.png"});
  }
  await move("mp-entry","starplates");
  const target=await p.evaluate(()=>{
   const e=MovingPoint.edition(State.get().counts.code);
   for(let rotation=0;rotation<4;rotation++)for(const [dx,dy] of MovingPoint.shifts){
    const s={rotation,dx,dy};if(MovingPoint.registered(e,s))return {...s,body:MovingPoint.moving(e,s)};
   }
   return null;
  });
  a.ok(target.rotation!==0||target.dx!==0||target.dy!==0);
  await move("mp-next","secondsky");a.equal(await hs("mp-aim-0").count(),0);await move("mp-back","starplates");
  await hit("mp-pin");a.match(await say(),/marks still don’t meet/);
  for(let i=0;i<target.rotation;i++)await hit("mp-roll");
  if(target.dx)await hit(target.dx>0?"mp-right":"mp-left");
  if(target.dy)await hit(target.dy>0?"mp-up":"mp-down");
  a.equal(await root.locator('[data-mp-anchor="matching"]').count(),1);
  await snap("registered-roof-plates");
  await hit("mp-pin");
  if(mode==="keyboard")a.equal(await p.evaluate(()=>document.activeElement?.dataset.hs),"mp-next");
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await at("starplates");
  a.equal(await root.locator('[data-mp-glass="pinned"]').count(),1);
  await move("mp-next","secondsky");
  await hit("mp-aim-"+((target.body+1)%4));a.match(await say(),/point stayed/);
  await hit("mp-aim-"+target.body);await snap("roof-sighting");
  await move("mp-out","roofwitness");await hit("mp-proof");await note.waitFor();
  a.deepEqual(await p.evaluate(()=>State.flag("playerBookPassages")||[]),[]);
  await use(p.getByRole("button",{name:"Add passage to notebook"}));
  a.deepEqual(await p.evaluate(()=>[State.flag("playerFieldNotes"),State.flag("playerBookPassages")?.length]),["Only my notes.",1]);
  await p.keyboard.press("Escape");await note.waitFor({state:"hidden"});
  const review=[["mp-back","secondsky"],["mp-back","starplates"],["mp-back","attic"],["aback","landing"]];
  for(const [id,r] of review)await move(id,r);
  a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,quality,"photograph gate, wrong alignment, off point, Continue, note consent, old ladder");
 }finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,"mouse",49,"high");await run(b,"keyboard",178,"medium");await run(b,"touch",307,"low");await run(b,"portrait",511,"medium");console.log("FOCUSED_PASS");}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
