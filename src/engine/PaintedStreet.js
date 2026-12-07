"use strict";
const PaintedStreet=(()=>{
 const key="painted-street",room="paintedstreet",parent="releasecage",locations=["left","middle","right"],detents=[-1,0,1];
 const scenery=Object.freeze([[2.75,11],[3.15,3.15],[10,10]].map(Object.freeze));
 const bit=p=>p===-1?1:p===1?2:0;
 function edition(seed){
  let h=0x7f4a7c15;
  for(const c of String(seed??""))h=Math.imul(h^c.charCodeAt(0),0x9e3779b1)>>>0;
  h^=h>>>16;
  const index=(h>>>0)%3,flip=(h>>>7)&1,depth=[null,null,null];
  depth[index]=scenery[0];depth[(index+1)%3]=scenery[1+flip];depth[(index+2)%3]=scenery[2-flip];
  return Object.freeze({index,depth:Object.freeze(depth)});
 }
 const linked=(a,b,enabled)=>(a===parent&&b===room&&enabled===true)||(a===room&&b===parent);
 function normalized(raw){
  const stop=detents.includes(raw?.stop)?raw.stop:0;
  const views=(Number.isInteger(raw?.views)&&raw.views>=0&&raw.views<=3?raw.views:0)|bit(stop);
  return {stop,views,kept:views===3&&raw?.kept===true};
 }
 function project(e,i,stop){
  const [bar,entry]=e.depth[i];
  return {bar:-108*stop/bar,entry:-108*stop/entry};
 }
 function alignment(e,i,stop){
  const p=project(e,i,stop),offset=p.bar-p.entry;
  return offset< -1?"left of the arch":offset>1?"right of the arch":"in line with the arch";
 }
 function act(s,e,type,n){
  if(type==="move"&&detents.includes(n)&&s.stop!==n){s.stop=n;s.views|=bit(n);return "moved";}
  if(type!=="test"||!Number.isInteger(n)||n<0||n>=3||s.kept)return "";
  if(s.views!==3)return "check";
  const right=project(e,n,1),left=project(e,n,-1);
  if(Math.abs((right.bar-right.entry)-(left.bar-left.entry))<1)return "flat";
  s.kept=true;return "kept";
 }
 return Object.freeze({key,room,parent,locations,detents,edition,linked,normalized,project,alignment,act});
})();
if(typeof module==="object"&&module.exports)module.exports=PaintedStreet;
