/* A renderable floor curve which refuses occupied angular sweeps. */
"use strict";
const EchoJointSpatial=R=>{
const radius=.22,halfWidth=.54;
const layout=s=>{
 const end=R.path(s)[1],len=Math.hypot(end.x,end.z),ux=end.x/len,uz=end.z/len;
 return {ux,uz,len,tip:end};
};
function along(point,{ux,uz}){
 return [point.x*ux+point.z*uz,-point.x*uz+point.z*ux];
}
function floor(s,p){
 if(!p||![p.x,p.z].every(Number.isFinite))return null;
 if(p.x>=-2.25+radius&&p.x<=radius*.55&&Math.abs(p.z)<=1.7-radius)return {space:"landing",height:1.21};
 if(!s.secured)return null;
 const l=layout(s),[u,w]=along(p,l);
 if(u>=.01&&u<=l.len+.02&&Math.abs(w)<=halfWidth-radius){
   return {space:"joint",height:1.21+(l.tip.y-1.21)*Math.min(1,u/l.len)};
 }
 if(u>=l.len&&u<=l.len+2.2-radius&&Math.abs(w)<=.88-radius)return {space:"archive",height:l.tip.y};
 return null;
}
function walk(s,p,dx,dz,seconds){
 if(!floor(s,p)||!Number.isFinite(seconds)||seconds<=0)return p;
 const step=2.55*Math.min(seconds,.1)/Math.max(1,Math.hypot(dx,dz))/5;
 const out={...p};
 for(let i=0;i<5;i++){
   if(floor(s,{x:out.x+step*dx,z:out.z}))out.x+=step*dx;
   if(floor(s,{x:out.x,z:out.z+step*dz}))out.z+=step*dz;
 }
 const q=floor(s,out);
 out.y=q.height;out.space=q.space;return out;
}
const inSweep=(p,from,to)=>{
 if(!p||![p.x,p.z].every(Number.isFinite))return false;
 const a=Math.atan2(from.tip.z,from.tip.x),b=Math.atan2(to.tip.z,to.tip.x);
 // Include a margin above the inter-sample arc gap for a player's body.
 for(let i=0;i<=32;i++){
  const t=a+(b-a)*i/32,[u,w]=along(p,{ux:Math.cos(t),uz:Math.sin(t)});
  if(u>=-.04&&u<=Math.max(from.len,to.len)+radius&&Math.abs(w)<=halfWidth+radius+.049)return true;
 }
 return false;
};
function turn(s,id,next,occupants){
 if(s.secured||!s.joined||!["pivot","rise"].includes(id)||![0,1,2].includes(next))return "unready";
 const before=layout(s),candidate={...s,[id]:next},after=layout(candidate);
 if(occupants.some(p=>inSweep(p,before,after)))return "occupied";
 s[id]=next;return "positioned";
}
return {layout,along,floor,walk,turn};
};
if(typeof module!=="undefined"&&module.exports)module.exports=EchoJointSpatial(require("./EchoJoint"));
