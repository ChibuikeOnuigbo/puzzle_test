"use strict";
/* A fitting bed, three torn strips, two uniquely shaped holes on each strip. */
const StitchedPlan=(()=>{
 const key="stitched-plan",parent="casefreight",office="plancloset",room="stitchtable",W=7,H=5;
 const piece=(id,cells,marks)=>({id,cells,marks}),p=[
  piece("attic",[[0,0],[1,0],[2,0],[0,1],[1,1]],[[0,0],[2,0]]),
  piece("study",[[0,0],[0,1],[0,2],[1,1]],[[0,0],[1,1]]),
  piece("foundry",[[0,0],[1,0],[1,1],[2,0],[2,1]],[[0,0],[2,1]])
 ];
 const inside=([x,y])=>x>=0&&y>=0&&x<W&&y<H;
 const pointKey=([x,y])=>y*W+x;
 const eq=([x,y],[X,Y])=>x===X&&y===Y;
 const turn=([x,y],n)=>[[x,y],[-y,x],[-x,-y],[y,-x]][n%4];
 const shapes=p.map(piece=>Object.freeze(Array.from({length:4},(_,r)=>{
  const raw=piece.cells.map(q=>turn(q,r)),x=Math.min(...raw.map(v=>v[0])),y=Math.min(...raw.map(v=>v[1]));
  const adjust=([a,b])=>[a-x,b-y];
  return Object.freeze({cells:raw.map(adjust),marks:piece.marks.map(v=>adjust(turn(v,r)))});
 })));
 function stamp(i,t){
  const src=shapes[i][t.r],shift=([x,y])=>[x+t.x,y+t.y];
  return {cells:src.cells.map(shift),marks:src.marks.map(shift)};
 }
 const poses=[[[0,0,0],[3,0,1],[2,3,0]],[[0,0,1],[3,1,0],[4,3,0]],[[1,0,2],[5,1,2],[0,3,0]],
   [[3,0,3],[0,2,2],[3,3,0]]];
 function edition(seed){
   const n=Math.abs(Math.trunc(Number(seed)||0)),base=poses[n%poses.length].map(([x,y,r])=>({x,y,r}));
   const target=n%8>=4?base.map((t,i)=>{
     const cells=stamp(i,t).cells.map(([x,y])=>[W-1-x,H-1-y]);
     return {x:Math.min(...cells.map(c=>c[0])),y:Math.min(...cells.map(c=>c[1])),r:(t.r+2)%4};
   }):base;
   const pegs=target.map((t,i)=>stamp(i,t).marks);
   return {target,pegs,initial:p.map((_,i)=>(target[i].r+1+Math.floor(n/8)%3)%4)};
 }
 function safe(s,i,t){
  const all=stamp(i,t).cells;
  if(!all.every(inside))return false;
  const taken=new Set(s.poses.flatMap((v,j)=>!v||i===j?[]:stamp(j,v).cells.map(pointKey)));
  return !all.some(c=>taken.has(pointKey(c)));
 }
 const placed=(s,e)=>s.poses.every((t,i)=>t&&stamp(i,t).marks.every((m,j)=>eq(m,e.pegs[i][j])));
 function state(raw,e){
  const s={poses:[null,null,null],rot:e.initial.map((v,i)=>Number.isInteger(raw?.rot?.[i])&&raw.rot[i]>=0&&raw.rot[i]<4?raw.rot[i]:v),ink:false,kept:false};
  for(let i=0;i<3;i++){
   const t=raw?.poses?.[i];
   if(t&&[t.x,t.y,t.r].every(Number.isInteger)&&t.r===s.rot[i]&&safe(s,i,t))s.poses[i]={x:t.x,y:t.y,r:t.r};
  }
  s.ink=placed(s,e)&&raw?.ink===true;s.kept=s.ink&&raw?.kept===true;return s;
 }
 function adjust(s,e,id,i,x,y){
  if(id==="take"&&s.ink&&!s.kept){s.kept=true;return "kept";}
  if(s.ink)return "";
  if(id==="press"){
   if(s.poses.some(x=>!x))return "loose";
   if(!placed(s,e))return "miss";
   s.ink=true;return "ink";
  }
  if(!Number.isInteger(i)||i<0||i>2)return "";
  if(id==="lift"){if(!s.poses[i])return "";s.poses[i]=null;return "lift";}
  if(id==="turn"){
   const r=(s.rot[i]+1)%4,t=s.poses[i];
   if(t&&!safe(s,i,{...t,r}))return "blocked";
   s.rot[i]=r;if(t)s.poses[i]={...t,r};return "turned";
  }
  if(id==="put"){
   if(![x,y].every(Number.isInteger))return "";
   const t={x,y,r:s.rot[i]};if(!safe(s,i,t))return "blocked";
   s.poses[i]=t;return "placed";
  }
  return "";
 }
 const owns=id=>id===office||id===room;
 const links=(a,b,on)=>a===parent&&b===office?on===true:a===office&&(b===parent||b===room)||a===room&&b===office;
 return Object.freeze({key,parent,office,room,W,H,p,shapes,stamp,edition,safe,placed,state,adjust,owns,links});
})();
if(typeof module==="object"&&module.exports)module.exports=StitchedPlan;
