"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const sandbox=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../js/projection-run.js"),"utf8"),sandbox);
const cast=vm.runInContext("ProjectionRun.ray",sandbox);
const a=[1.5,1.5],b=[2.5,2.5],d=Math.SQRT1_2;
const rotate=array=>array[0].map((_,i)=>array.map(row=>row[i]).reverse());
const cells=(sx,sy,last)=>["####",`#.${sx}#`,`#${sy}${last}#`,"####"].map(row=>row.split(""));
const close=(n,x)=>assert.ok(Math.abs(n-x)<1e-10,`expected ${x}, got ${n}`);
test("a solid corner blocks optical rays at the same distance from both sides and every rotation",()=>{
 for(const chart of [cells("#",".","."),cells(".","#","."),cells("#","#",".")]){
  let map=chart,from=a,to=b;
  for(let i=0;i<4;i++){
   const dx=d*Math.sign(to[0]-from[0]),dy=d*Math.sign(to[1]-from[1]);
   for(const [s,x,y] of [[from,dx,dy],[to,-dx,-dy]]){
    const hit=cast(...s,x,y,map,false);
    close(hit.depth,d);assert.equal(hit.tile,"#");
   }
   map=rotate(map);from=[4-from[1],from[0]];to=[4-to[1],to[0]];
  }
 }
});
test("a grazing ray is not rounded into the closed corner",()=>{
 const map=cells("#",".",".");
 const allowed=cast(...a,d,d+1e-6,map,false),blocked=cast(...a,d+1e-6,d,map,false);
 assert.ok(allowed.depth>2);assert.ok(blocked.depth<.71);
});
test("an open diagonal shutter records the opening, but a merely touched one does not",()=>{
 const diagonal=cells(".",".","+");
 const blocked=cast(...a,d,d,diagonal,false);
 assert.equal(blocked.tile,"+");close(blocked.depth,d);
 const open=cast(...a,d,d,diagonal,true);
 assert.ok(open.depth>2);close(open.opening.depth,d);assert.equal(open.tile,"#");
 const side=cells("+",".",".");
 close(cast(...a,d,d,side,false).depth,d);
 assert.equal(cast(...a,d,d,side,true).opening,undefined);
 assert.equal(cast(...a,0,0,side,false).depth,Infinity);
});
