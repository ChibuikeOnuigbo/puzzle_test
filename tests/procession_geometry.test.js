"use strict";
const m=require("../js/procession-geometry"),{test}=require("node:test"),a=require("node:assert/strict");
test("the fallback and WebGL share the surviving bridge, floor dimensions and actual viewpoints",()=>{
 const inactive={shifted:false,tension:1};a.equal(m.over(inactive).filter(p=>p.tag.endsWith("-deck")).length,18);
 for(const side of ["port","starboard"]){
  const other=side==="port"?"starboard":"port",s={...inactive,shifted:true,loadedSide:side};
  const polys=m.over(s),t=m.triangles(s);
  a.equal(polys.filter(p=>p.tag===side+"-deck").length,9);
  a.equal(polys.filter(p=>p.tag===other+"-deck").length,0);
  a.equal(polys.filter(p=>p.tag===side+"-memorial").length,3);
  a.equal(polys.filter(p=>p.tag===other+"-memorial").length,0);
  a.equal(t.points.length,t.colors.length);
  for(const p of polys.flatMap(f=>f.points)){
   const q=m.project(p);a.ok(q.z>0&&q.x>0&&q.x<1280&&q.y>0&&q.y<720);
  }
  a.match(m.scene(s),new RegExp('data-procession-surface="'+side+'-deck"'));
  a.doesNotMatch(m.scene(s),new RegExp('data-procession-surface="'+other+'-deck"'));
 }
});
