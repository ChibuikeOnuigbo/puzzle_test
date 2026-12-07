/* The ball rolls to solid edges; a tray only catches it when it comes to rest. */
"use strict";
const LevelTable=(()=>{
 const home="shadowbench",vest="levelvest",impression="levelmarks",bench="levelbench";
 const rooms=Object.freeze([vest,impression,bench]),W=7,H=6;
 const profiles=[
 [34,[4,13,19,20,21,31,39],[40,12,26],[24,36]],
 [1,[0,10,20,22,34,38,41],[39,40,37],[9,11]],
 [18,[2,15,27,28,36,38,41],[1,9,16],[4,5]],
 [13,[5,9,14,16,29,34,39,41],[1,37,8],[23,33]],
 [33,[1,5,9,14,16,27,37],[40,26,10],[36,17]],
 [17,[3,6,8,13,26,34,35,39],[19,9,4],[40,15]],
 [10,[4,9,19,26,28,36,41],[11,29,12],[16,33]],
 [40,[3,4,12,13,16,26,28,36,41],[1,10,25],[23,9]],
 [23,[0,2,7,14,15,17,27,29,31],[32,40,26],[8,18]],
 ];
 const vectors=[[0,-1],[1,0],[0,1],[-1,0]],supply=Object.freeze(["forked","notched","ribbed"]),returnRims=Object.freeze(["round lip","square lip"]);
 const integer=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
 function edition(seed){
   const n=Number(seed)>>>0;
   const index=n%profiles.length,flip=Math.floor(n/profiles.length)%4,scenario=Math.floor(n/(profiles.length*4))%6;
   const mirror=p=>(flip&1?W-1-p%W:p%W)+W*(flip&2?H-1-Math.floor(p/W):Math.floor(p/W));
   const [start,blocks,punch,basins]=profiles[index];
   return Object.freeze({index,flip,ink:scenario%3,source:Math.floor(scenario/3),start:mirror(start),
     blocks:Object.freeze(blocks.map(mirror)),punch:Object.freeze(punch.map(mirror)),basins:Object.freeze(basins.map(mirror))});
 }
 function clear(e,p){return integer(p,0,W*H-1)&&!e.blocks.includes(p);}
 function path(e,p,d){
   if(!clear(e,p)||!integer(d,0,3))return [];
   let x=p%W,y=Math.floor(p/W),[dx,dy]=vectors[d];const points=[p];
   while(x+dx>=0&&x+dx<W&&y+dy>=0&&y+dy<H&&clear(e,(y+dy)*W+x+dx)){x+=dx;y+=dy;points.push(y*W+x);}
   return points;
 }
 function read(e,raw){
   const at=clear(e,raw?.at)?raw.at:e.start,seen=integer(raw?.seen,0,3)?raw.seen:0;
   const stamp=integer(raw?.stamp,-1,2)?raw.stamp:-1;
   const caught=raw?.caught===true&&seen===3&&at===e.basins[e.source]&&stamp===e.ink;
   // A moving bead does not persist inside a drain. Only a caught bead may be there.
   return {at:e.basins.includes(at)&&!caught?e.start:at,seen,stamp:e.basins.includes(at)&&!caught?-1:stamp,caught,filed:caught&&raw?.filed===true};
 }
 const linked=(a,b)=>(a===vest&&[home,impression,bench].includes(b))||(b===vest&&[home,impression,bench].includes(a));
 function visit(s,r){
   const mask=r===vest?1:r===impression?2:0,prev=s.seen;s.seen|=mask;return prev!==s.seen;
 }
 function act(e,s,r,verb,d=null){
   if(r!==bench||s.filed)return null;
   if(verb==="keep"&&s.caught){s.filed=true;return {kind:"file"};}
   if(s.caught)return null;
   if(verb==="wash"){s.at=e.start;s.stamp=-1;return {kind:"wash"};}
   if(verb!=="roll")return null;
   const pts=path(e,s.at,d);
   if(pts.length<2)return pts.length?{kind:"halt"}:null;
   const dest=pts.at(-1),from=s.at;
   const mark=e.punch.indexOf(dest);s.at=dest;
   if(mark>=0)s.stamp=mark;
   const bin=e.basins.indexOf(dest);
   if(bin<0)return {kind:mark>=0?"marked":"roll",pts,from};
   if(bin===e.source&&s.stamp===e.ink&&s.seen===3){s.caught=true;return {kind:"caught",pts,from};}
   s.at=e.start;s.stamp=-1;return {kind:"drained",pts,from};
 }
 return {home,vest,impression,bench,rooms,W,H,edition,read,path,act,visit,linked,supply,returnRims};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=LevelTable;
