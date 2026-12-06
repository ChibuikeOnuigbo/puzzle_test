/* Source proportions from Monster Forge. The live encounter still owns every state change. */
"use strict";
const HoundGait=(()=>{
 const motion=Object.freeze({speed:1.5,strideMul:1.35,bobMul:.75,walkHunch:.85});
 const frames=[
   {x:882,y:450,scale:.62,dir:-1,label:"far"},
   {x:868,y:454,scale:.69,dir:-1,label:"arch"},
   {x:849,y:458,scale:.81,dir:-1,label:"arch"},
   {x:829,y:462,scale:.94,dir:-1,label:"grate"},
 ];
 const passed={x:865,y:454,scale:.64,dir:1,label:"passed"};
 const rigs=[
   {name:"far-back",x:-48,y:-61,step:0,side:1},
   {name:"far-front",x:43,y:-62,step:1,side:1},
   {name:"near-back",x:-54,y:-64,step:1,side:0},
   {name:"near-front",x:47,y:-65,step:0,side:0},
 ];
 const roomPose=s=>s?.stage>=2||s?.filed?null:s?.cover==="passed"?passed:frames[Math.max(0,Math.min(3,Number(s?.alert)||0))]||frames[0];
 function feet(dist=0,moving=false){
   const phase=motion.speed*Number(dist||0)*Math.PI*2/53;
   const bob=moving?Math.abs(Math.sin(phase))*4.6*motion.bobMul:0;
   return {
     bob, tilt:moving?Math.sin(phase)*2.3:0, jaw:moving?Math.sin(phase*.5)*1.4:0,
     feet:rigs.map(p=>{
       const wave=moving?Math.sin(phase+p.step*Math.PI):0;
       const stepX=wave*(p.side===1?13.3:15.5)*motion.strideMul;
       const y=-Math.max(0,wave)*(p.name.endsWith("front")?10.8:12.9);
       return {...p,bob,footX:p.x+(p.side?5:-2)+stepX,footY:y,
        kneeX:p.x+(p.name.endsWith("front")?-.32:.54)*stepX+(p.name.endsWith("front")?5:-16),
        kneeY:p.y*.48-Math.max(0,wave)*5};
     }),
   };
 }
 const clamp=t=>Math.max(0,Math.min(1,t));
 function mix(a,b,t){
   const n=clamp(t),ease=n*n*(3-2*n),lerp=k=>a[k]+(b[k]-a[k])*ease;
   return {x:lerp("x"),y:lerp("y"),scale:lerp("scale"),dir:b.dir,label:b.label};
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*3.5,(a.scale-b.scale)*142);
 return {motion,roomPose,feet,mix,distance};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HoundGait;
