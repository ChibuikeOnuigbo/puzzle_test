"use strict";
const a=require("node:assert/strict");
const {chromium}=require("playwright-core"),{contactOrder}=require("../walk/study-evidence");
const marks=["sun","star","moon"],out=process.env.HOUSE17_CONTACT_PROOF;
async function play(b,mode,seed){
 const touch=mode==="touch",keys=mode==="keys";
 const p=await b.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:760},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=e=>touch?e.tap():keys?e.press("Enter"):e.click();
 const hs=id=>p.locator('#scene-holder>svg>#hotspots [data-hs="'+id+'"]');
 const hit=id=>use(hs(id)), close=async()=>{
  await use(p.locator(".popup-overlay:not(.closing)").last().getByRole("button",{name:"Close",exact:true}));
  await p.locator(".popup-overlay").last().waitFor({state:"hidden"});
 };
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const notebook=p.getByRole("dialog",{name:"THE RED NOTEBOOK"});
 const attempt=()=>use(notebook.getByRole("button",{name:"Try the clasp"}));
 const legit=()=>p.evaluate(()=>({open:!!State.flag("notebookOpen"),key:State.hasItem("ironKey"),
  seen:["photoA","photoB","photoC","study_contact"].map(id=>!!State.flag("clue_"+id))}));
 try{
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await at("porch");
  // Exercise the study in five distinct saved print editions without doing the tutorial again.
  await p.evaluate(n=>{
    State.get().counts.code=String(n);
    State.setFlags({entered:true,studyUnlocked:true});State.setRoom("study");Rooms.render();
  },seed);await at("study");
  await hs("study-contact").waitFor();a.equal(await p.locator("#scene-holder [data-study-mounting-slip]").count(),0);
  const order=await contactOrder(p);a.ok(order);
  const bounds=await p.evaluate(()=>{
   const s=document.querySelector("#scene-holder>svg"),contact=s.querySelector('#v_study-contact').getBoundingClientRect(),
   under=Array.from(s.querySelectorAll('[data-study-print]')).every(n=>n.getBoundingClientRect().bottom<contact.top),
   notebook=s.querySelector("#v_notebook").getBoundingClientRect();
   const machine=s.querySelector("#v_type").getBoundingClientRect();
   return {under, bottom:contact.bottom, notebook:notebook.top, machine:machine.top};
  });a.ok(bounds.under&&bounds.bottom<bounds.notebook&&bounds.bottom<=bounds.machine,JSON.stringify(bounds));
  if(touch){
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator("#btn-continue"));await at("study");
   a.deepEqual(await contactOrder(p),order);
  }
  if(out&&seed===2110)await p.screenshot({path:out+"/study-wall-desktop.png",animations:"disabled"});
  await hit("notebook");await attempt();
  a.match(await notebook.getByRole("status").innerText(),/Match each frame/);
  a.deepEqual(await legit(),{open:false,key:false,seen:[false,false,false,false]});
  for(let i=0;i<order.length;i++)for(let j=0;j<marks.indexOf(order[i]);j++){
   await use(notebook.locator(`[data-d="${i}"][data-dir="1"]`));
  }
  await attempt();await notebook.getByText(/iron key/).waitFor();
  a.deepEqual(await legit(),{open:true,key:true,seen:[false,false,false,false]});
  await close();
  await hit("study-contact");
  const enlargement=p.getByRole("dialog",{name:"THE CONTACT STRIP"});
  a.match(await enlargement.getByRole("img").getAttribute("aria-label"),/^Contact strip, left to right: The /);
  a.equal(await enlargement.locator("[data-study-strip-frame]").count(),3);
  if(out&&seed===2112)await p.screenshot({path:out+"/study-film-phone.png",animations:"disabled"});
  await close();await hit("photoB");
  const print=p.getByRole("dialog",{name:/PHOTOGRAPH/});
  a.match(await print.locator("figure").getAttribute("aria-label"),/window seat, stamped with a star/i);
  a.equal(await print.locator("details").count(),0);
  a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,"physical Study strip match, no inspect flags or hidden arithmetic");
  return order.join(",");
 }finally{await p.close();}
}
(async()=>{
 if(out)await require("node:fs/promises").mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const outputs=new Set();
  for(const [i,m] of ["mouse","keys","touch","mouse","touch"].entries())outputs.add(await play(b,m,2110+i));
  a.equal(outputs.size,5);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
