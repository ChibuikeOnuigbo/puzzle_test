/* Shared first-person controller: press radius is CSS pixels, movement is unitless. */
"use strict";
const WalkInput=(()=>{
 const dead=.16;
 function vector(dx,dy,radius){
  if(![dx,dy,radius].every(Number.isFinite)||radius<=0)return {x:0,y:0,side:0,forward:0};
  const distance=Math.hypot(dx,dy),n=Math.min(1,distance/radius);
  if(!distance)return {x:0,y:0,side:0,forward:0};
  const x=dx/distance,y=dy/distance,strength=n<=dead?0:Math.pow((n-dead)/(1-dead),1.18);
  return {x:n*x,y:n*y,side:strength*x,forward:-strength*y};
 }
 function fraction(seconds,touch){
  return Number.isFinite(seconds)&&seconds>0?1-Math.exp(-Math.min(.085,seconds)/(touch?.032:.024)):0;
 }
 function combine(forward,side){
  const f=Number.isFinite(forward)?forward:0,s=Number.isFinite(side)?side:0,length=Math.max(1,Math.hypot(f,s));
  return {forward:f/length,strafe:s/length};
 }
 // Keep the tap dead zone. Once a drag is unambiguous, consume its
 // pending displacement once, so event sampling cannot eat a slow turn.
 function dragStep(gesture,dx,dy){
  const before=gesture.moved;
  gesture.moved+=Math.abs(dx)+Math.abs(dy);
  if(before>4)return [dx,dy];
  gesture.pendingX+=dx;gesture.pendingY+=dy;
  return gesture.moved>4?[gesture.pendingX,gesture.pendingY]:[0,0];
 }
 return {vector,fraction,combine,dragStep};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WalkInput;
