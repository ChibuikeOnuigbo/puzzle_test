/* Forward projection of a physical scenery panel and its cutout. */
"use strict";
const FlatShadow=(()=>{
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
function cast(light,point,wall){
 if(!finite(light)||!finite(point)||!Number.isFinite(wall))return null;
 const dz=point.z-light.z,depth=wall-light.z;
 if(dz<=1e-6||depth/dz<1)return null;
 const n=depth/dz;
 return {x:light.x+(point.x-light.x)*n,y:light.y+(point.y-light.y)*n,z:wall};
}
function flatShadow(light,x,model,wall){
 if(!Number.isFinite(x)||!model||!Number.isFinite(model.z)||!Number.isFinite(model.width)||model.width<=0||
    !Number.isFinite(model.height)||model.height<=0)return null;
 const w=model.width/2;
 const y0=Number.isFinite(model.bottom)?model.bottom:0;
 const polygon=[[-w,y0],[w,y0],[w,y0+model.height],[-w,y0+model.height]]
    .map(([u,y])=>cast(light,{x:x+u,y,z:model.z},wall));
 return polygon.every(Boolean)?polygon:null;
}
function shadowCovers(poly,dot){
 if(!poly||!finite(dot)||Math.abs(poly[0].z-dot.z)>.005)return false;
 const signs=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],c=(b.x-a.x)*(dot.y-a.y)-(b.y-a.y)*(dot.x-a.x);
  if(Math.abs(c)>1e-8)signs.push(Math.sign(c));
 }
 return signs.length>0&&signs.every(s=>s===signs[0]);
}
return Object.freeze({cast,flatShadow,shadowCovers});
})();
if(typeof module==="object"&&module.exports)module.exports=FlatShadow;
