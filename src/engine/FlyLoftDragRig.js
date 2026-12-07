/* Original distance-driven limper, informed by the owner’s asymmetric
 * short-step Zombie archetype. No source silhouettes or drawing code. */
"use strict";
const FlyLoftDragRig=(()=>{
const cycle=.69,mod=x=>((x%1)+1)%1;
const at=(u)=>u*u*u*(10+u*(-15+6*u));
const add=(a,b,t)=>a+(b-a)*t;
function one(n,d){
 const limp=n===1,stance=limp?.71:.64,phase=mod(d/cycle+(limp?.49:0));
 const max=cycle*stance*.52, min=max-cycle*stance,planted=phase<stance;
 let z,lift;
 if(planted){z=max-cycle*phase;lift=0;}
 else{
   const t=(phase-stance)/(1-stance),travel=add(min,max,at(t));
   // Velocity at ground contact matches the long planted interval;
   // the straight-forward advance remains continuous at the wrap.
   z=travel-cycle*(1-stance)*t*(1-t)*(1-2*t);
   lift=(limp?.026:.096)*Math.sin(Math.PI*t)**2;
 }
 return {id:limp?"drag":"lead",x:n*(limp?.129:.114),z,lift,planted,phase,
   toe:limp?-.10-.08*Math.sin(phase*Math.PI*2):-.018*Math.cos(phase*Math.PI*2)};
}
function pose(distance){
 const d=Number.isFinite(distance)?Math.max(0,distance):0,f=mod(d/cycle),angle=f*2*Math.PI;
 const lead=one(-1,d),drag=one(1,d),
  sway=Math.sin(angle-.72)*.039,drift=(Math.sin(3*angle+.72)+.6*Math.sin(7*angle))*.0038;
 return {lead,drag,shoulder:Math.sin(angle+.91)*.085,drift,sway,
   dip:.053*(.5+.5*Math.cos(2*angle-.36)),hinge:.235+.07*Math.sin(angle+.45),
   leftArm:-lead.z*.87,rightArm:-drag.z*.55,jaw:.18+.076*Math.max(0,Math.sin(angle*.998+.62))};
}
return Object.freeze({cycle,pose});
})();
if(typeof module==="object"&&module.exports)module.exports=FlyLoftDragRig;
