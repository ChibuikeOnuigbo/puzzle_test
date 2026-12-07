/* Clipped contact patch: exact visual support, not a hardcoded
 * y=0 receiver. Clip before triangulating so no decal crosses a stair edge. */
"use strict";
const FlyLoftFootShadow=(F=>{
const patch=(src,intersect,inside)=>{
 const out=[];
 for(let i=0;i<src.length;i++){
   const a=src[(i+src.length-1)%src.length],b=src[i],u=inside(a),v=inside(b);
   if(u!==v){const c=intersect(a,b);if(c)out.push(c);}
   if(v)out.push(b);
 }
 return out;
};
function clip(points,axis,side,k){
 const keep=p=>(p[axis]-k)*side>=-.000001;
 return patch(points,(a,b)=>{
   const d=b[axis]-a[axis];if(Math.abs(d)<1e-8)return null;
   const t=(k-a[axis])/d;return {x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)};
 },keep);
}
function contact(actor,rx=.34,rz=.22){
 if(![actor?.x,actor?.y,actor?.z,rx,rz].every(Number.isFinite)||rx<=0||rz<=0||rx>.62||rz>.62)return [];
 const at=F.land(actor,actor.x,actor.z,{maxStep:0,drop:0});
 if(!at||Math.abs(at.y-actor.y)>.001)return [];
 const tile=at.support===F.floor.id?F.floor:at.support===F.deck.id?F.deck:F.steps.find(s=>s.id===at.support);
 if(!tile)return [];
 let path=Array.from({length:16},(_,i)=>({x:at.x+rx*Math.cos(i*Math.PI/8),z:at.z+rz*Math.sin(i*Math.PI/8)}));
 for(const [axis,side,off] of [["x",1,tile.x0],["x",-1,tile.x1],["z",1,tile.z0],["z",-1,tile.z1]])path=clip(path,axis,side,off);
 // Triangulate the clipped support shape around its centroid.
 const centroid=path.reduce((w,v)=>({x:w.x+v.x/path.length,z:w.z+v.z/path.length}),{x:0,z:0}),out=[];
 const y=tile.y+.012,V=(x,z)=>[x,y,z];
 for(let i=0;i<path.length;i++){
   const a=path[i],b=path[(i+1)%path.length];
   out.push([V(centroid.x,centroid.z),V(a.x,a.z),V(b.x,b.z)]);
 }
 return out;
}
return contact;
})(typeof module==="object"&&module.exports?require("./FlyLoftFloor"):FlyLoftFloor);
if(typeof module==="object"&&module.exports)module.exports=FlyLoftFootShadow;
