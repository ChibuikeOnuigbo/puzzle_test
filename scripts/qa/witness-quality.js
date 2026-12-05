"use strict";
const {chromium}=require(process.env.PW||"playwright-core"),a=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},reducedMotion:"reduce"});
  await p.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await p.locator("#btn-full-survey").click();
  const rows=await p.evaluate(()=>{
    State.setFlag("witness-quarters",{record:true,opened:true});
    State.get().counts.code="0005";
    Settings.set("reducedMotion",true);Settings.set("fog",false);
    const rooms=["whjunction","whshop","whwest","wheast","whcover"];
    const sample={...WitnessHandoff.fresh(),paper:true,jaw:true,joined:true,calibrated:true,
      read:3,source:0,vane:1,railMask:3,flipped:true,alarm:1};
    State.setFlag("second-crossing-v1",sample);
    return rooms.map(room=>{
      State.setRoom(room);
      return {room,styles:["high","medium","low"].map(quality=>{
        Settings.set("quality",quality);Rooms.render();
        const svg=document.querySelector("[data-handoff-room]");
        const controls=[...svg.querySelectorAll("#hotspots .hotspot")].map(e=>[e.dataset.hs,...["x","y","width","height"].map(x=>e.getAttribute(x))]);
        return {quality,controls,count:svg.querySelectorAll("path,line,polygon,rect,circle,ellipse,image").length};
      })};
    });
  });
  for(const row of rows){
    const [h,m,l]=row.styles;
    a.ok(h.count>m.count&&m.count>l.count);
    a.deepEqual(h.controls,m.controls);a.deepEqual(m.controls,l.controls);
  }
  console.log(JSON.stringify({scope:"Illustrated SVG primitive counts, not FPS or memory. Same hit geometry across tiers.",total:Object.fromEntries(["high","medium","low"].map((q,i)=>[q,rows.reduce((n,r)=>n+r.styles[i].count,0)])),identicalHitGeometry:true,rooms:rows.map(r=>({room:r.room,styles:r.styles.map(({controls,...v})=>v)}))},null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
