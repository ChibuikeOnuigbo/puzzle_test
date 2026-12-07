"use strict";
const {chromium}=require(process.env.PW||"playwright-core"),a=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},reducedMotion:"reduce"});
  await p.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await p.locator("#btn-full-survey").click();
  const rows=await p.evaluate(()=>{
    for(const key of ["act2","service-wing-started","service-wing-rubbing","service-wing-mask","service-wing-joined"])State.setFlag(key);
    State.get().counts.code="0004";
    Settings.set("reducedMotion",true);Settings.set("fog",false);
    const standard=(retreat=false,closed=false,cover=false,failed="")=>({timer:{correct:0,remaining:66,retreat,closed},inspect:[3,3,3],cover,failed,pardon:24});
    const scenarios={chimefoyer:null,chimehall:standard(),chimelanding:standard(true,true),
      chimepress:standard(true,true,true),chimetether:standard(false,false,false,"copy")};
    return Object.entries(scenarios).map(([room,save])=>{
      State.setFlag("service-chime-physical-v1",save);State.setRoom(room);
      return {room,styles:["high","medium","low"].map(quality=>{
        Settings.set("quality",quality);Rooms.render();
        const svg=document.querySelector('[data-chime-room="'+room+'"]');
        const controls=[...svg.querySelectorAll("#hotspots .hotspot")].map(e=>[e.dataset.hs,...["x","y","width","height"].map(k=>e.getAttribute(k))]);
        const doors=[...svg.querySelectorAll("[data-door-width]")].map(e=>({id:e.id,ratio:+e.dataset.doorWidth/+e.dataset.doorHeight}));
        return {quality,controls,doors,count:svg.querySelectorAll("path,line,polygon,rect,circle,ellipse,image").length};
      })};
    });
  });
  for(const row of rows){
    const [h,m,l]=row.styles;
    a.ok(h.count>m.count&&m.count>l.count);
    a.deepEqual(h.controls,m.controls);a.deepEqual(m.controls,l.controls);
    a.deepEqual(h.doors,m.doors);a.deepEqual(l.doors,m.doors);
    for(const d of h.doors)a.ok(d.ratio>=.36,d.id+" "+d.ratio);
  }
  console.log(JSON.stringify({scope:"Illustrated SVG primitives and clear apertures, not FPS or memory.",identicalHitGeometry:true,
    totals:Object.fromEntries(["high","medium","low"].map((q,i)=>[q,rows.reduce((n,row)=>n+row.styles[i].count,0)])),
    rooms:rows.map(r=>({room:r.room,minAperture:r.styles[0].doors.length?Math.min(...r.styles[0].doors.map(d=>d.ratio)):null,styles:r.styles.map(({controls,doors,...v})=>v)}))
  },null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
