/* Drawn alcoves use the same movement and sound connections as the hunt. */
"use strict";
const UsherSpace=(()=>{
const maze=(typeof module!=="undefined"&&module.exports?require("./UsherMaze"):UsherMaze),P=(x,y,z)=>({x,y,z}),d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
 finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),
 pos=k=>{const a=maze.room[k];return a?P(a[0],0,a[1]):null;};
const fixtures=[
 [-.98,-.59,2.15,2.49,1.95,"curtain rail"],
 [4.51,4.94,-.62,-.49,2.04,"east hide"],
 [1.29,2.10,3.56,3.79,1.08,"records table"],
 [-3.73,-3.42,3.23,3.45,1.48,"wet plinth"]
];
const shelters={curtain:{back:P(-.81,0,1.94),side:P(-.34,0,1.94),front:P(-.34,0,2.77)},
 east:{back:P(4.71,0,-.88),side:P(4.23,0,-.88),front:P(4.23,0,-.25)}};
const bells=new Set(["east","alcove","wet"]);
const bellPoint=id=>{const p=pos(id);return bells.has(id)?P(p.x+.55,1.21,p.z+.28):null;};
function obstacles(s){
 const out=fixtures.filter(f=>s.closed!=="wet"||f[5]!=="wet plinth");
 for(const id of bells)if(id!==s.closed){const p=bellPoint(id);out.push([p.x-.095,p.x+.095,p.z-.086,p.z+.086,1.39,id]);}
 return out;
}
function boxes(s){
 const b=[],g=maze.graph(s.closed);
 if(g.curtain)b.push([-1.096,-.20,1.66,2.86]);
 for(const a in g){
  const p=pos(a),r=a==="records"?.84:1.10;
  b.push([p.x-r,p.x+r,p.z-r,p.z+r]);
  for(const [k] of g[a])if(k>a){
   const q=pos(k),wide=.57;
   if(Math.abs(p.x-q.x)<1e-9){
    b.push([p.x-wide,p.x+wide,Math.min(p.z,q.z),Math.max(p.z,q.z)]);
   }else if(Math.abs(p.z-q.z)<1e-9){
    b.push([Math.min(p.x,q.x),Math.max(p.x,q.x),p.z-wide,p.z+wide]);
   }
  }
 }
 return b;
}
function inside(v,r,b){
 return b.some(([x,X,z,Z])=>v.x>x+r&&v.x<X-r&&v.z>z+r&&v.z<Z-r);
}
function hits(a,b,p,r,look=false){
 let u=0,v=1;
 const [x,X,z,Z,y]=p;
 for(const [o,l,m] of [["x",x-r,X+r],["z",z-r,Z+r],...(look?[["y",0,y]]:[])]){
  const d=b[o]-a[o];
  if(Math.abs(d)<1e-9){if(a[o]<l||a[o]>m)return false;continue;}
  const i=(l-a[o])/d,j=(m-a[o])/d;u=Math.max(u,Math.min(i,j));v=Math.min(v,Math.max(i,j));if(u>v)return false;
 }
 return true;
}
function walk(s,a,b,r=.18){
 if(!finite(a)||!finite(b)||r<.1||r>.28)return false;
 if(obstacles(s).some(p=>hits(a,b,p,r)))return false;
 const list=boxes(s),steps=Math.max(2,Math.ceil(d2(a,b)/.033));
 for(let i=0;i<=steps;i++){
   const p=P(a.x+(b.x-a.x)*i/steps,0,a.z+(b.z-a.z)*i/steps);
   // At joins the widened room extends well into the narrower passage.
   if(!inside(p,r,list))return false;
 }
 return true;
}
function sight(s,a,b){
 if(!finite(a)||!finite(b))return false;
 if(obstacles(s).some(p=>hits(a,b,p,.006,true)))return false;
 const list=boxes(s),n=Math.max(2,Math.ceil(d2(a,b)/.06));
 for(let i=0;i<=n;i++)if(!inside(P(a.x+(b.x-a.x)*i/n,0,a.z+(b.z-a.z)*i/n),0,list))return false;
 return true;
}
function interpolate(a,b,t){return P(a.x+(b.x-a.x)*t,0,a.z+(b.z-a.z)*t);}
function positions(s){
 const p=s.go?interpolate(pos(s.go.from),pos(s.go.to),clamp(1-(s.go.left*2.4/d2(pos(s.go.from),pos(s.go.to))),0,1)):pos(s.player);
 const a=s.next?interpolate(pos(s.actor),pos(s.next),clamp(1-(s.phase*1.52/d2(pos(s.actor),pos(s.next))),0,1)):pos(s.actor);
 return {player:p,usher:a};
}
function cover(s,p,id,out=false){
 const k=shelters[id];if(!k)return null;
 const end=out?k.front:k.back;
 const choices=[[end],[k.side,end],[k.front,k.side,end]];
 for(const path of choices){
  let v=p;if(path.every(u=>{const ok=walk(s,v,u);v=u;return ok;}))return path;
 }
 return null;
}
return {boxes,pos,sight,walk,positions,fixtures,bells,bellPoint,cover,shelters};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UsherSpace;
