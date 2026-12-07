/* Both modes may use the same fictional hunt, but free movement samples
 * a real body at arbitrary coordinates instead of a tile-level catch. */
"use strict";
const UsherMotion=(()=>{
const U=(typeof module!=="undefined"&&module.exports?require("./UsherMaze"):UsherMaze),S=(typeof module!=="undefined"&&module.exports?require("./UsherSpace"):UsherSpace),P=(x,y,z)=>({x,y,z}),hyp=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
  n=x=>Number.isFinite(x)?x:0, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function enter(w,x={}){const p=S.pos(w.player);return {...p,pitch:0,yaw:0,eyeY:1.53,lamp:true,...x};}
const dot=(a,b)=>a.x*b.x+a.z*b.z;
function pointSeg(p,a,b){
 const d=P(b.x-a.x,0,b.z-a.z),t=clamp(dot(P(p.x-a.x,0,p.z-a.z),d)/Math.max(.0001,dot(d,d)),0,1);
 return hyp(p,P(a.x+d.x*t,0,a.z+d.z*t));
}
function classify(s,p){
 const g=U.graph(s.closed),nodes=Object.keys(g),room=nodes.reduce((x,k)=>hyp(S.pos(k),p)<hyp(S.pos(x),p)?k:x,nodes[0]);
 if(hyp(p,S.pos(room))<.81){s.player=room;s.nativeEdge=null;return room;}
 let best=Infinity,pair=null;
 for(const a of nodes)for(const [b] of g[a])if(a<b){
    const d=pointSeg(p,S.pos(a),S.pos(b));
    if(d<best){best=d;pair=[a,b];}
 }
 s.nativeEdge=best<=.62?pair:null;
 return null;
}
function move(s,p,input,dt){
  p.yaw=(n(p.yaw)+n(input.turn)+Math.PI*4)%(Math.PI*2);
  p.pitch=clamp(n(p.pitch)+n(input.pitch),-1.08,1.14);
  if(s.hide||s.cover)return false;
  const f=n(input.forward),d=n(input.strafe),k=2.4*clamp(n(dt),0,.09)/Math.max(1,Math.hypot(f,d)),sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
  const dx=k*(sin*f+cos*d),dz=k*(cos*f-sin*d);
  for(const q of [P(p.x+dx,0,p.z+dz),P(p.x,0,p.z+dz),P(p.x+dx,0,p.z)]){
    if(!S.walk(s,p,q))continue;
    p.x=q.x;p.z=q.z;classify(s,p);return true;
  }
  return false;
}
function target(s,p,id){
 const p0=S.pos(id);return p0&&s.closed!==id&&hyp(p,p0)<.79;
}
function nearFixture(s,p,id){
 const f=S.fixtures.find(q=>q[5]===id);
 if(!f)return false;
 const [x,X,z,Z]=f,m=P((x+X)/2,0,(z+Z)/2);
 return hyp(p,m)<.74;
}
function act(s,p,id){
 if(id==="unhide"||id==="hide"){
   const exiting=id==="unhide",room=s.hide||s.player;
   if(s.cover||s.go||!S.shelters[room]||!exiting&&!nearFixture(s,p,room==="east"?"east hide":"curtain rail"))return null;
   return cover(s,p,room,exiting)?"cover":null;
 }
 if(id==="fold"&&target(s,p,"curtain"))return (s.closed==="wet"?U.unseal(s,"wet"):U.seal(s,"wet"))?"fold":"blocked";
 if(id==="bill"&&target(s,p,"records")&&U.ledger(s))return "bill";
 if(id==="dock-out"&&target(s,p,"dock"))return "dock";
 if(id==="lobby-out"&&target(s,p,"lobby"))return "lobby";
 if(target(s,p,id)&&U.bell(s,id))return s.pulse.kind;
 return null;
}
function cover(s,p,room,exiting){
 const path=S.cover(s,p,room,exiting);if(!path)return false;
 s.cover={path,room,exiting};s.nativeEdge=null;return true;
}
function easeCover(s,p,dt){
 const j=s.cover;if(!j)return null;
 const a=j.path[0],dist=hyp(p,a),w=Math.min(1,dt*2.28/Math.max(.0001,dist));
 p.eyeY=clamp((p.eyeY??1.53)+(j.exiting?1:-1)*dt*1.06,1.10,1.53);
 p.x+=(a.x-p.x)*w;p.z+=(a.z-p.z)*w;
 if(w===1)j.path.shift();
 if(j.path.length)return null;
 s.cover=null;s.hide=j.exiting?null:j.room;s.player=j.room;
 return j.exiting?"unhidden":"hidden";
}
function advance(s,p,dt){
 const q=U.step(s,dt,w=>{
    const a=S.positions(w).usher;if(!a||w.hide||w.actor===w.closed)return false;
    if(hyp(p,S.pos("lobby"))<=.73||hyp(p,S.pos("dock"))<=.73)return false;
    if(hyp(p,a)>.72)return false;
    return S.sight(w,P(a.x,1.47,a.z),P(p.x,p.eyeY||1.53,p.z));
 });
 if(q==="capture"){Object.assign(p,enter(s));s.nativeEdge=null;s.cover=null;}
 return q;
}
return {enter,classify,move,act,advance,cover,easeCover};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UsherMotion;
