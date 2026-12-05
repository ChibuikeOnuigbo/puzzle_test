/* One passage is watched; a separate masonry return carries sound. */
"use strict";
const DryingPassage=(()=>{
  const home="sillwitness", hall="dryinggallery",service="dryingservice",end="dryingdrop";
  const key="drying-passage";
  const railY=5, halfSpan=1.15, centers=Object.freeze([-2,0,2]);
  const routePoints=Object.freeze([Object.freeze({x:0,y:0}),Object.freeze({x:0,y:4})]);
  const owns=id=>[hall,service,end].includes(id);
  const eye=seed=>({x:(Math.abs(Math.trunc(+seed||0))%2===0?-1:1)*4.55,y:8});
  const project=(x,y)=>[640+x*(104-y*3.2),660-y*28.5];
  function intercept(e,p){
    const t=(railY-p.y)/(e.y-p.y);
    return p.x+(e.x-p.x)*t;
  }
  function shadow(e,stop,y){
    const c=centers[stop], stretch=(e.y-y)/(e.y-railY);
    return [e.x+(c-halfSpan-e.x)*stretch,e.x+(c+halfSpan-e.x)*stretch];
  }
  function safe(seed,stop){
    const c=centers[stop],e=eye(seed);
    return Number.isInteger(stop)&&Number.isFinite(c)&&routePoints.every(p=>Math.abs(intercept(e,p)-c)<=halfSpan);
  }
  const state=raw=>{
    const d=raw&&typeof raw==="object"?raw:{},route=["shade","quiet"].includes(d.route)?d.route:null;
    return {stop:Number.isInteger(d.stop)&&d.stop>=0&&d.stop<centers.length?d.stop:1,
      mat:d.mat===true,route,passed:d.passed===true&&route!==null};
  };
  function step(raw,seed,action){
    const s=state(raw);
    if(action==="mat")return {...s,mat:!s.mat};
    if(Number.isInteger(action)&&centers[action]!==undefined)return {...s,stop:action};
    if(action==="shade"&&safe(seed,s.stop)||action==="quiet"&&s.mat)return {...s,route:action};
    if(action==="send"&&s.route)return {...s,passed:true};
    return s;
  }
  function linked(from,to,allowed,raw){
    const s=state(raw);
    if(from===hall&&to===home||from===service&&to===hall||
      from===end&&to===(s.route==="quiet"?service:hall))return true;
    if(!allowed)return false;
    return from===home&&to===hall||from===hall&&to===service||
      from===hall&&to===end&&s.route==="shade"||from===service&&to===end&&s.route==="quiet";
  }
  return {home,hall,service,end,key,railY,halfSpan,centers,routePoints,owns,eye,project,shadow,safe,state,step,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DryingPassage;
