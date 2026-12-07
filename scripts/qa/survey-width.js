"use strict";
// Open each live workbench wrapper in isolated saves. This QA only asserts
// horizontal layout; dedicated route tests still verify puzzle mechanics.
const {chromium}=require("playwright-core"),fs=require("node:fs"),a=require("node:assert/strict");
const stations= [
 ["route","delivery","porch",[0,1,2]],
 ["scale","inventory","kitchen",[0,1]],
 ["service","inventory","diningroom",[2]],
 ["receiver","reference","basement",[0,1,2]],
 ["folio","west","westbedroom",[0,1,2]],
 ["archive","archive","diningroom",[0,1,2]],
 ["loupe","cut","vault",[0]],
 ["timing","cut","projection",[1,2]],
 ["splicer","splice","memory",[0,1,2]],
];
(async()=>{
const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});const issues=[],good=[];
try{
 for(const [width,height] of [[320,568],[360,740],[844,390],[1280,800]]){
  const touch=width<900,p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  p.on("response",r=>{if(r.status()>=400)issues.push({width,error:r.status()+" "+r.url()});});
  p.on("pageerror",e=>issues.push({error:e.message}));
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await p.locator("#loader").waitFor({state:"hidden"});
  const opener=p.locator("#btn-full-survey");if(touch)await opener.tap();else await opener.click();
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning());
  for(const [station,file,room,indices] of stations)for(const idx of indices){
   const valid=await p.evaluate(({station,file,room,idx,indices})=>{
    const flags={entered:true,basementPower:true,roomDeleted_child:station==="archive",falseKitchen:false,darkroomBypassRequired:false,gateNegativeRequired:false,sluiceEscapeRequired:false,hangingDocketRequired:false};
    for(const [r,id] of SURVEY_FILES.find(e=>e.id===file).sources) flags["survey-source-"+r+"-"+id]=true;
    for(const n of indices)flags["survey-case-"+file+"-"+n]=n<idx;
    State.setFlags(flags);State.get().investigation.encounter="restored";State.setRoom(room);
    return Survey.work(station)!==false;
   },{station,file,room,idx,indices});
   const board=p.locator('[data-workbench="'+station+'"]');
   if(!valid||!(await board.isVisible())){issues.push({width,station,idx,blocked:true});await p.keyboard.press("Escape");continue;}
   const render=await board.evaluate(n=>{
    const root=n.getBoundingClientRect(),overlay=n.closest(".popup-body");
    const start=Math.max(root.left,overlay?.getBoundingClientRect().left??0),end=Math.min(root.right,overlay?.getBoundingClientRect().right??innerWidth);
    const description=el=>el.getAttribute("aria-label")||el.textContent.trim().slice(0,55)||el.dataset.hs||el.name||el.className;
    const controls=[...n.querySelectorAll(".work-controls button,.work-controls select,.work-controls input")];
    const overflow=controls.flatMap(el=>{
      const r=el.getBoundingClientRect();
      return !r.width||!r.height||r.left>=start-2&&r.right<=end+2?[]:[{target:description(el),left:Math.round(r.left),right:Math.round(r.right)}];
    });
    return {viewport:innerWidth,root:[Math.round(start),Math.round(end)],visible:controls.filter(el=>el.getBoundingClientRect().width>0).length,overflow};
   });
   if(!render.visible||render.overflow.length||render.root[1]>width+2)issues.push({width,station,idx,...render});
   else good.push({width,station,idx});
   await p.keyboard.press("Escape");await board.waitFor({state:"hidden"});
  }
  await p.close();
 }
}finally{await b.close();}
const report={checked:good.length+issues.length,good:good.length,issues};
if(process.env.HOUSE17_AUDIT_REPORT)fs.writeFileSync(process.env.HOUSE17_AUDIT_REPORT,JSON.stringify(report,null,2));
a.deepEqual(issues,[]);
a.equal(report.good,84);
console.log("PASS all 21 Full Survey workbench layouts at 320, 360, 844 and 1280 px; live controls fit horizontally.");
})().catch(e=>{console.error(e);process.exitCode=1;});
