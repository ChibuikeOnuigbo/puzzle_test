"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {verify}=require("../../src/engine/DoorwayFit");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:"reduce"});
  const errors=[];let rendered="boot";
  const prefix="[showroom sweep]";
  page.on("pageerror",e=>errors.push({rendered,kind:"page",detail:e.message}));
  page.on("console",m=>{
    const line=m.text();
    if(m.type()==="debug"&&line.startsWith(prefix+" ")){rendered=line.slice(prefix.length+1);return;}
    if(m.type()==="error")errors.push({rendered,kind:"console",detail:line});
  });
  await page.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await page.locator("#btn-full-survey").click();
  const scan=await page.evaluate(prefix=>{
   const rooms=Object.keys(ROOM_CONFIG);
   const levels=["high","medium","low"],counts=Object.fromEntries(levels.map(q=>[q,0]));
   const anomalies=[],notableSkews=[],fascia=[],tables=new Set(),roomShapes=new Set();
   const grain=Object.fromEntries(levels.map(q=>[q,0]));
   Settings.set("reducedMotion",true);Settings.set("fog",false);
   for(const id of rooms){
    const baseline=new Map();
    for(const q of levels){
     console.debug(prefix+" "+id+" · "+q);
     Settings.set("quality",q);State.setRoom(id);Dialogue.clear();Rooms.render();
     const scene=document.querySelector("#scene-holder > svg");
     if(!scene){anomalies.push(id+": missing SVG");continue;}
     counts[q]++;grain[q]+=scene.querySelectorAll("[data-threshold-grain]").length;
     for(const tag of scene.querySelectorAll("[data-furniture-top][points]")){
      const key=tag.parentElement.id || "fixed-"+tables.size;
      let idx=[...scene.querySelectorAll("[data-furniture-top]")].indexOf(tag);
      const identity=id+"/"+(tag.parentElement.id||"fixed")+"/"+idx;
      tables.add(identity);
      const raw=tag.getAttribute("points"),quad=raw.split(" ").map(pair=>pair.split(",").map(Number));
      if(quad.length!==4||quad.some(p=>p.length!==2||!p.every(Number.isFinite))){
       anomalies.push(id+": invalid points "+key+" "+raw);continue;
      }
      const far=quad[1][0]-quad[0][0],near=quad[2][0]-quad[3][0];
      if(far<=0||near<far||near/far>1.281||quad[0][1]>=quad[2][1])
       anomalies.push(id+": tabletop projection "+key+" "+raw);
      if(q==="high")baseline.set(idx,raw);
      else if(baseline.get(idx)!==raw)anomalies.push(id+": quality moved the top "+key);
     }
     if(q==="high"){
      roomShapes.add(id);
      const authorWall=scene.getAttribute("data-door-wall");
      if(authorWall){
        const [left,top,right,floor]=authorWall.split(",").map(Number);
        for(const node of scene.querySelectorAll("[data-wall-frame]")){
          if(node.ownerSVGElement!==scene||node.parentElement?.closest("[data-receiving-room]"))continue;
          const [x,y,width,height]=node.dataset.wallFrame.split(",").map(Number);
          fascia.push({room:id,frame:{x,y,width,height},wall:{left,top,right,floor}});
        }
      }
      for(const node of scene.querySelectorAll("[transform]")){
       const value=node.getAttribute("transform");
       const angle=[...value.matchAll(/skew[XY]\(\s*(-?[\d.]+)/g)].map(m=>Number(m[1]));
       for(const deg of angle.filter(v=>Math.abs(v)>12)){
        const owner=node.closest("[data-door-leaf], [data-furniture], [id]");
        notableSkews.push({room:id,owner:owner?.id||owner?.getAttribute("data-furniture")||owner?.closest("[data-fitted-threshold]")?.id||"authored",degrees:deg});
       }
      }
     }
    }
   }
   return {rooms:roomShapes.size,counts,grain,tables:tables.size,anomalies,notableSkews,fascia};
  },prefix);
  assert.equal(scan.rooms,scan.counts.high);
  assert.equal(scan.rooms,scan.counts.medium);
  assert.equal(scan.rooms,scan.counts.low);
  assert.ok(scan.rooms>=150&&scan.tables>=10);
  assert.deepEqual(scan.anomalies,[]);
  assert.equal(scan.grain.low,0);
  assert.ok(scan.grain.high>scan.grain.medium&&scan.grain.medium>0);
  assert.deepEqual(scan.notableSkews.filter(s=>s.room.startsWith("mo")),[],"Margin hinged leaves must not have an extreme tilt");
  assert.deepEqual(scan.notableSkews.filter(s=>s.room==="buttonhooks"),[], "Coat-check floor objects should not be sheared");
  scan.authoredFrontalFrames=scan.fascia.length;
  assert.ok(scan.authoredFrontalFrames>=100);
  scan.fittedFrameIssues=scan.fascia.flatMap(row=>verify(row.frame,row.wall).map(issue=>({...row,issue})));
  delete scan.fascia;
  assert.deepEqual(scan.fittedFrameIssues,[],"tagged full-height doors keep their clear side pier, floor landing, and usable proportion");
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(scan,null,2));
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
