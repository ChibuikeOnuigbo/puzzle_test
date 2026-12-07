/* SVG projected input: angle on the rim, linear leverage near the spindle. */
"use strict";
const DresserDialInput=(()=>{
 const turn=Math.PI/3,limit=5.49;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const theta=(p,c)=>Math.atan2(p.y-c.y,p.x-c.x);
 const distance=(p,c)=>Math.hypot(p.x-c.x,p.y-c.y);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function begin(p,center,reverse){
   return {center,start:p,previous:theta(p,center),rim:distance(p,center)>27,
      reverse:reverse?-1:1,angle:0,slipped:false,moved:false,delta:0};
 }
 function follow(g,p){
   g.moved||=distance(p,g.start)>8;
   if(g.rim){
     const a=theta(p,g.center);
     // Passing through the axis does not carry an angular measurement.
     if(distance(p,g.center)<19)g.slipped=true;
     else{
       if(!g.slipped)g.angle=clamp(g.angle+wrap(a-g.previous),-turn*limit,turn*limit);
       g.previous=a;g.slipped=false;
     }
   }else g.angle=clamp((p.x-g.start.x)*turn/42,-turn*limit,turn*limit);
   g.delta=g.angle/turn*g.reverse;
   return g.delta;
 }
 const settle=g=>(Math.sign(g.delta)*Math.round(Math.abs(g.delta)))||0;
 return Object.freeze({begin,follow,settle,turn});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DresserDialInput;
