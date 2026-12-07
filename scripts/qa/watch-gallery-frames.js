"use strict";
const a=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core"),Fit=require("../../src/engine/DoorwayFit");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000",out=process.env.HOUSE17_GALLERY_PROOF;
async function run(b,touch){
 const p=await b.newPage({viewport:touch?{width:640,height:360}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const use=el=>touch?el.tap():el.press("Enter");
 const hs=id=>p.locator(`#scene-holder > svg #hotspots [data-hs="${id}"]`);
 const settle=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&+getComputedStyle(document.querySelector("#fader")).opacity<.04,room);
 const disjoint=([x,y,w,h],[i,j,k,l])=>x+w<=i||i+k<=x||y+h<=j||j+l<=y;
 const bbox=el=>el.evaluate(n=>["x","y","width","height"].map(k=>+n.getAttribute(k)));
 const checks=async(id,to)=>{
  const root=p.locator("#scene-holder > svg");
  const [left,top,right,floor]=(await root.getAttribute("data-door-wall")).split(",").map(Number);
  const [x,y,width,height]=(await root.locator(`#v_${id}`).locator("..").getAttribute("data-wall-frame")).split(",").map(Number);
  a.deepEqual(Fit.verify({x,y,width,height},{left,top,right,floor}),[]);
  const aperture=root.locator(`#v_${id} [data-doorway-projection="${to}"]`);
  a.equal(await aperture.count(),1);
  a.equal(await aperture.locator("[data-hs]").count(),0);
 };
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await settle("porch");
  await p.evaluate(touch=>{
   Settings.set("quality",touch?"low":"high");Settings.set("master",0);Settings.set("fog",false);Settings.set("reducedMotion",true);
   State.setFlags({entered:true,basementPower:true,officeGalleryRequired:true,"handoff-filed":true,streetIndexEnabled:true});
   State.setRoom("handoff");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },touch);
  await settle("handoff");
  await checks("office-gallery","officegallery");
  const entry=await bbox(hs("office-gallery"));
  for(const id of ["handoff-tape","handoff-rubbing","handoff-press","index-chime","index-entry","handoff-down"]){
   a.ok(disjoint(entry,await bbox(hs(id))),`Gallery must not cover the ${id} interaction`);
  }
  a.equal(await p.locator('#v_index-entry [data-floor-hatch-surface]').count()>0||await p.locator("#v_index-entry[data-floor-hatch]").count()>0,true);
  if(out&&!touch){await p.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});await p.mouse.move(1141,677);await p.screenshot({path:out+"/transfer-landing.png"});}
  await use(hs("office-gallery"));await settle("officegallery");
  await checks("gallery-back","handoff");
  const supported=await p.locator("#scene-holder > svg [data-gallery-watcher]").evaluate(n=>{
   const [,y]=n.getAttribute("transform").match(/translate\([^ ]+ ([^)]+)\)/);
   const bound=[...n.ownerSVGElement.dataset.doorWall.split(",").map(Number)].at(-1);
   return Number(y)+Number(n.querySelector("ellipse").getAttribute("cy"))>=bound;
  });
  a.ok(supported,"the real watcher’s contact shadow is on the floor; the film stays on the wall");
  a.equal(await p.locator("#scene-holder > svg [data-gallery-lens] [data-gallery-lamp-mount]").count(),1);
  if(out&&!touch){await p.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});await p.mouse.move(1141,677);await p.screenshot({path:out+"/watch-gallery.png"});}
  await use(hs("gallery-back"));await settle("handoff");
  await use(hs("index-entry"));await settle("streetindex");
  a.deepEqual(errs,[]);
  console.log("PASS",touch?"touch":"keyboard","two correctly fitted live apertures, split targets and Street Index hatch");
 }finally{await p.close();}
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,false);await run(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
