/* One cord through six holes. The same segment cannot be visible
 * on both sides: each pass through a metal eyelet swaps faces. */
"use strict";
const WitnessLining=(()=>{
 const key="witness-lining-v1";
 const holes=Object.freeze([[454,323],[627,273],[809,315],[480,487],[668,458],[792,503]].map(Object.freeze));
 const paths=Object.freeze([[0,4,2,5,1,3],[2,4,0,5,3,1],[3,1,5,2,4,0],[4,2,3,1,0,5],[0,5,4,1,2,3],[5,1,3,0,4,2]].map(Object.freeze));
 const hand=[0,1,1,0,1,0];
 const faceName=Object.freeze(["Face","Lining"]);
 function edition(seed){
  const id=(((Number(seed)||0)%paths.length)+paths.length)%paths.length|0,order=paths[id],first=hand[id];
  return Object.freeze({id,start:order[0],first,trace:segments(order,first)});
 }
 function segments(route,first){
  return route.slice(1).map((to,i)=>Object.freeze({from:route[i],to,face:(first+i)&1}));
 }
 function onFace(trace,f){return trace.filter(x=>x.face===f);}
 const same=(a,b)=>a.face===b.face&&Math.min(a.from,a.to)===Math.min(b.from,b.to)&&Math.max(a.from,a.to)===Math.max(b.from,b.to);
 function valid(e,route){
  const observed=segments(route,e.first);
  return route[0]===e.start&&observed.length===e.trace.length&&e.trace.every(x=>observed.some(y=>same(x,y)));
 }
 function restore(e,v={}){
  const r=[e.start];
  const list=Array.isArray(v?.route)&&v.route[0]===e.start?v.route.slice(1,holes.length):[];
  for(const n of list){if(!Number.isInteger(n)||!holes[n]||r.includes(n))break;r.push(n);}
  return {route:r,face:v?.face===1?1:0,clue:v?.clue===1?1:0,
   pressed:v?.pressed===true&&valid(e,r),filed:v?.filed===true&&v?.pressed===true&&valid(e,r)};
 }
 function act(s,e,verb,v){
  if(verb==="turn-witness"){s.clue^=1;return "turned";}
  if(verb==="turn-hoop"){s.face^=1;return "turned";}
  if(s.filed)return "done";
  const last=s.route.at(-1);
  if(verb==="hole"){
    if(!Number.isInteger(v)||!holes[v])return "no";
    if(v===last&&s.route.length>1){s.route.pop();s.pressed=false;return "undone";}
    if(s.route.length===holes.length||s.route.includes(v))return "used";
    const outside=(e.first+s.route.length-1)&1;
    if(s.face!==outside)return "other-face";
    s.route.push(v);s.pressed=false;return "laced";
  }
  if(verb==="slacken"){
    if(s.route.length<=1)return "no";
    s.route.pop();s.pressed=false;return "undone";
  }
  if(verb==="tension"){
    if(s.route.length<holes.length)return "short";
    s.pressed=valid(e,s.route);
    return s.pressed?"found":"snag";
  }
  if(verb==="take"&&s.pressed){s.filed=true;return "filed";}
  return "no";
 }
 function xy(n,face){const [x,y]=holes[n];return [face?1280-x:x,y];}
 return Object.freeze({key,holes,faceName,edition,restore,segments,onFace,valid,act,xy});
})();
if(typeof module==="object"&&module.exports)module.exports=WitnessLining;
