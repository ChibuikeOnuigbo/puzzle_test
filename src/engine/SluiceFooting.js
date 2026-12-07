/* Shared shapes for the optional, original 3D interpretation of the
 * existing Sluice chapter. Not wired into saves or the game yet. */
"use strict";
const SluiceFooting=(()=>{
const v=(x,z,y=0)=>Object.freeze({x,y,z}),f=(x0,x1,z0,z1,room)=>Object.freeze({x0,x1,z0,z1,room});
const floors=Object.freeze([
 f(-2.15,2.15,-4.12,-.30,"intake"),f(-.55,.56,-.54,.81,"throat"),
 f(-3.02,3.02,.59,2.57,"near-bank"),f(-.63,.63,2.34,3.83,"deck"),
 f(-3.02,3.02,3.61,4.77,"far-bank"),f(-.58,.58,4.52,6.35,"grille"),
 f(-1.29,1.29,6.21,8.4,"ladder"),
 f(-3.76,-2.85,1.33,2.45,"niche"),f(-3.30,-2.56,1.55,2.28,"niche-mouth")
]);
const fixtures=Object.freeze([
 f(-1.83,-.78,-2.40,-1.89,"shoe bench"),
 f(1.23,1.85,-1.87,-1.43,"coil slide"),
 f(-2.97,-2.51,.83,1.16,"splintered crate"),
 f(-2.65,-.44,4.46,4.77,"culvert masonry"),f(.61,1.03,1.738,2.02,"line stand"),
 f(-.68,-.60,2.56,3.61,"west deck rail"),
 f(.60,.68,2.56,3.61,"east deck rail")
]);
const water=f(-3.02,3.02,2.50,3.72,"canal");
const gate={x0:-.58,x1:.58,z:5.79,open:1.58};
const points=Object.freeze({
 basement:v(0,-3.62),intake:v(0,-.83),shoe:v(-1.10,-2.74),coil:v(1.53,-2.18),
 bend:v(0,1.35),post:v(.91,2.03),plans:v(-2.08,1.42),cover:v(-3.27,1.92),
 bridge:v(0,3.29),landed:v(0,4.38),grille:v(0,5.46),onward:v(0,6.36),
 ladder:v(0,7.91)
});
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
const body=.18;
const slots=Object.freeze([v(-2.15,4.45,1.08),v(-1.41,4.45,1.09),v(-.75,4.45,1.12)]);
const air=v(-2.4,4.64,.4),ring=v(.82,1.88,1.24);
const wetActor=Object.freeze({guard:v(.36,3.91,.01),hunts:[v(.36,3.91,.01),v(-.14,4.19,.01),v(-1.22,4.25,.01),v(-2.01,4.27,.01)]});
const inside=(r,p,pad=0)=>p.x>=r.x0+pad&&p.x<=r.x1-pad&&p.z>=r.z0+pad&&p.z<=r.z1-pad;
function hits(a,b,bx,pad){
 let t0=0,t1=1;
 for(const [axis,min,max] of [["x",bx.x0-pad,bx.x1+pad],["z",bx.z0-pad,bx.z1+pad]]){
  const p=a[axis],d=b[axis]-p;
  if(Math.abs(d)<1e-7){if(p<min||p>max)return false;continue;}
  const v=(min-p)/d,w=(max-p)/d;
  t0=Math.max(t0,Math.min(v,w));t1=Math.min(t1,Math.max(v,w));
  if(t0>t1)return false;
 }
 return true;
}
const wingDry=(a,r)=>{
 if(!floors.some(f=>inside(f,a)))return false;
 // Test the capsule against the union, not the individual floor
 // rectangles, so both tapered joints share footing at the seam.
 for(let i=0;i<16;i++){
  const n=i*Math.PI/8,p=v(a.x+Math.cos(n)*r,a.z+Math.sin(n)*r);
  if(!floors.some(f=>inside(f,p)))return false;
 }
 return true;
};
const gbox=f(gate.x0,gate.x1,gate.z-.015,gate.z+.015,"grille");
const bar=f(-.56,.56,.13,.205,"intake bar");
function walk(s,a,b,r=body){
 if(!valid(a)||!valid(b)||!Number.isFinite(r)||r<.085||r>.28)return false;
 if(fixtures.some(k=>hits(a,b,k,r)))return false;
 if(!s.assembled&&hits(a,b,bar,r))return false;
 if(s.closed&&hits(a,b,gbox,r))return false;
 const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.028));
 for(let i=0;i<=n;i++)if(!wingDry(v(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n),r))return false;
 return true;
}
const local=p=>floors.find(x=>inside(x,p))?.room||"canal";
function edge(s,a,b){
 if(!walk(s,a,b))return "blocked";
 if(s.lured||s.escaped)return "clear";
 // Crossing the wet deck trips the same recoverable failure as the old
 // encounter, only after the foot capsule passes the near lip.
 if(a.z<2.73&&b.z>=2.73&&Math.abs(b.x)<.63)return "caught";
 return "clear";
}
function canLatch(p){
 return valid(p)&&p.z>gate.z+.23&&p.z<gate.z+1.09&&Math.abs(p.x)<.47;
}
function safeSpawn(stage){
 if(stage==="caught")return points.cover;
 if(stage==="grille")return points.onward;
 if(stage==="bend")return points.bend;
 return points.basement;
}
function edition(code){
 const k=Math.abs(Math.trunc(Number(code)||0))%4;
 return {port:k%3,face:k%2===0?"left":"right"};
}
function latch(s,p){
 if(s.closed||!canLatch(p))return false;
 s.closed=true;return true;
}
function sourceFalloff(s,stage,x,z){
 const center=stage==="intake"?v(-.32,-2.3):stage==="grille"?v(.12,6.6):v(-.54,1.26);
 const d2=(x-center.x)**2+(z-center.z)**2;
 const bounce=.16+.29*Math.exp(-d2*.34);
 const wick=s.lampDull?.11:.34;
 return [.52*bounce+wick*Math.exp(-d2*.82),.63*bounce,.69*bounce];
}
return {floors,fixtures,water,gate,points,wetActor,slots,air,ring,walk,edge,local,canLatch,latch,safeSpawn,edition,sourceFalloff,inside,body};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SluiceFooting;
