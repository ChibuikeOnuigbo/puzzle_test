/* Route actual footfalls around the same table that carries the bracket.
 * Nothing is teleported to satisfy a fixed camera click. */
"use strict";
const MaskFloor=(()=>{
const D=typeof module!=="undefined"&&module.exports?require("./MaskCradle"):MaskCradle,P=(x,y,z)=>({x,y,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const graph=Object.freeze([
 D.home,D.out,D.reach,...D.pegs.map(p=>p.foot),P(.12,0,-.44),P(.12,0,1.24),P(2.82,0,.78),P(2.81,0,-.43),
 P(3.02,0,1.63),P(.30,0,1.7),P(-.72,0,-.42)
]);
function route(start,end,r=.178) {
 if(!D.corridor(start,start,r)||!D.corridor(end,end,r))return null;
 if(D.corridor(start,end,r))return [end];
 const nodes=[start,end,...graph.filter(p=>D.corridor(p,p,r))],
   weight=nodes.map(()=>Infinity),parent=nodes.map(()=>-1),set=new Set(),score=i=>weight[i]+dist(nodes[i],end);
 weight[0]=0;
 while(set.size<nodes.length){
  let k=-1;
  for(let i=0;i<nodes.length;i++)if(!set.has(i)&&(k<0||score(i)<score(k)))k=i;
  if(k===-1||!Number.isFinite(weight[k]))return null;
  if(k===1){
   const path=[];for(let j=1;j>0;j=parent[j])path.unshift(nodes[j]);return path;
  }
  set.add(k);
  for(let j=1;j<nodes.length;j++){
   if(set.has(j)||!D.corridor(nodes[k],nodes[j],r))continue;
   const alt=weight[k]+dist(nodes[k],nodes[j]);
   if(alt<weight[j]){weight[j]=alt;parent[j]=k;}
  }
 }
 return null;
}
function move(state,intent,dt){
 const n=x=>Number.isFinite(x)?x:0,f=n(intent.forward),s=n(intent.strafe),d=Math.max(1,Math.hypot(f,s));
 state.yaw=((n(state.yaw)+n(intent.turn)+Math.PI*2)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
 state.pitch=Math.max(-1.21,Math.min(1.16,n(state.pitch)+n(intent.pitch)));
 const h=Math.max(0,Math.min(.08,n(dt)))*2.15/d,a=Math.sin(state.yaw),b=Math.cos(state.yaw);
 const dx=h*(f*a+s*b),dz=h*(f*b-s*a);
 for(const move of [P(state.x+dx,0,state.z+dz),P(state.x+dx,0,state.z),P(state.x,0,state.z+dz)])
  if(D.corridor(state,move)){state.x=move.x;state.z=move.z;return true;}
 return false;
}
function targets(w){
 const v=[{id:"apron",p:P(-3.47,1.12,-2.31),foot:D.home,to:"ghostapron"},{id:"wardrobe",p:P(3.47,1.12,-2.29),foot:D.out,to:"scenerydock"}];
 for(const [i,peg] of D.pegs.entries())if(w.held===null||w.e.arrangement[i]===w.held&&!w.fitted)
  v.push({id:"peg"+i,p:peg.center,foot:peg.foot});
 if(w.held!==null&&!w.fitted)v.push({id:"angle",p:P(1.47,1.12,.04),foot:D.reach});
 if(w.fitted&&!w.collected)v.push({id:"take",p:P(1.45,1.15,.11),foot:D.reach});
 return v;
}
return {route,move,targets,graph};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MaskFloor;
