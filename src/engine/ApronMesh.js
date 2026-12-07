/* Original materials for the Ghost Apron. Art geometry adopts
 * the measured collision model. */
"use strict";
const ApronMesh=((R,T,F)=>{
const P=(x,y,z)=>[x,y,z],at=p=>[p.x,p.y,p.z],clip=(x,a,b)=>Math.max(a,Math.min(b,x)),
 c=(a,f)=>a.map(v=>clip(v*f,0,1)),PI=Math.PI;
const tone={oak:[.305,.230,.154],edge:[.463,.351,.231],pine:[.265,.193,.145],brass:[.66,.507,.302],
 iron:[.255,.256,.216],wall:[.249,.239,.225],stain:[.215,.096,.091],wet:[.093,.104,.104],
 face:[.226,.259,.224],patch:[.347,.337,.257],stone:[.278,.302,.276],sky:[.295,.422,.499]};
function box(q,color,b,tag){
 const [x,X,z,Z,y,Y]=b,a=P(x,y,z),b0=P(X,y,z),d=P(X,y,Z),e=P(x,y,Z),
   A=P(x,Y,z),B=P(X,Y,z),D=P(X,Y,Z),E=P(x,Y,Z);
 for(const [v,k] of [[[A,B,D,E],1.17],[[a,b0,B,A],.97],[[b0,d,D,B],.83],[[a,e,E,A],.92],[[d,e,E,D],.78]])
  q(c(color,k),v,tag);
}
const floor=(q,c,x,X,z,Z,y=.005)=>q(c,[P(x,y,z),P(X,y,z),P(X,y,Z),P(x,y,Z)],"floor");
function trimFace(q,r,color,u,U,y,Y,n,tag){
  q(color,[at(r.toWorld(u,y,n)),at(r.toWorld(U,y,n)),at(r.toWorld(U,Y,n)),at(r.toWorld(u,Y,n))],tag);
}
function hardware(q,slot,r,quality,profile=null){
 const n=-.052,casing=.052,slab=tone.oak;
 function plate(col,u,U,y,Y,d=n,tag="leaf"){trimFace(q,r,col,u,U,y,Y,d,tag);}
 plate(c(slab,.64),0,R.width,0,2.20,n+.104,"leaf-back");
 plate(slab,0,R.width,0,2.20);
 q(c(slab,.66),[at(r.toWorld(R.width,0,n)),at(r.toWorld(R.width,0,-n)),
   at(r.toWorld(R.width,2.20,-n)),at(r.toWorld(R.width,2.20,n))],"leaf-edge");
 q(c(tone.edge,.58),[at(r.toWorld(0,2.20,n)),at(r.toWorld(R.width,2.20,n)),
   at(r.toWorld(R.width,2.20,-n)),at(r.toWorld(0,2.20,-n))],"leaf-edge");
 const mark=profile?profile.lugs.map(k=>[k*4-.012,k*4+.011]):[[-.071,-.043],[-.021,.026],[.044,.073]];
 for(let k=0;k<4;k++){
  const u=.036+k*.247,U=u+.229,col=c(slab,.74+((k*37+slot*21)%31)/45);
  plate(col,u,U,.031,2.169,n-.004);
  const size=quality==="high"?24:quality==="medium"?8:0;
  for(let j=0;j<size;j++){
   const x=u+.029+((j*23+k*11)%191)*.001,y=.048+((j*29+slot*43)%171)*.011,span=.044+((j*17)%25)*.004;
   if(y+span>2.144||x>U-.004)continue;
   plate(c(tone.edge,.46+(j%4)*.21),x,x+.003,y,y+span,n-.008);
  }
 }
 for(const p of [[.15,.28,1.005],[.15,1.115,1.658]]){
  const [x,y,Y]=p;plate(tone.pine,x,.81,y,Y,n-.012);
  plate(c(tone.edge,.73),x+.013,.793,y+.02,y+.036,n-.014);
  plate(c(tone.pine,.83),x+.059,.731,y+.061,Y-.054,n-.016);
 }
 const a=R.parts.lettering,p=R.parts.latch;
 plate(c(tone.edge,.89),a.u-.193,a.u+.192,a.y-.064,a.y+.065,a.n,"plaque");
 plate(tone.wet,a.u-.18,a.u+.179,a.y-.052,a.y+.052,a.n-.003,"plaque");
 for(const [j,v] of mark.entries()){
  const rise=j%2===0?.024:.021;
  plate(tone.brass,a.u+v[0],a.u+v[1],a.y-rise,a.y+rise,a.n-.005,"plaque-cut");
 }
 plate(c(tone.brass,.69),p.u-.034,p.u+.048,p.y-.091,p.y+.086,p.n,"handle");
 plate(c(tone.brass,1.10),p.u-.080,p.u+.025,p.y-.013,p.y+.016,p.n-.009,"handle");
 plate(tone.wet,p.u+.004,p.u+.018,p.y-.045,p.y-.017,p.n-.012,"handle");
 for(const y of [.38,1.78]){
  plate(tone.iron,.0,.106,y-.046,y+.049,n-.018,"hinge strap");
  plate(c(tone.brass,.87),.050,.069,y-.019,y+.004,n-.022,"hinge-pin");
 }
}
function jamb(q,slot){
 const b=T.threshold["apron"+slot],angle=b.yaw||0,r=R.rig(b,0),w=R.width;
 const edge=tone.edge;
 for(const [u,U] of [[-.101,.011],[w-.006,w+.098]]){
  trimFace(q,r,c(edge,.93),u,U,-.012,2.307,-.100,"fixed jamb");
  trimFace(q,r,c(edge,.61),u+.006,U-.008,-.012,2.307,-.093,"fixed jamb");
 }
 trimFace(q,r,edge,-.111,w+.112,2.200,2.301,-.102,"fixed lintel");
 const tray=[r.toWorld(-.105,.018,-.14),r.toWorld(w+.112,.018,-.14),r.toWorld(w+.112,.018,.10),r.toWorld(-.105,.018,.10)];
 q(c(tone.stone,.88),tray.map(at),"fixed sill");
}
function stage(t,quality,q){
 const {x0,x1,z0,z1}=F.bounds;
 q(tone.wet,[P(x0,0,z0),P(x1,0,z0),P(x1,0,z1),P(x0,0,z1)],"ground base");
 for(let row=0;row<31;row++){
  const z=z0+(z1-z0)*row/31,cols=[x0,-1.45+(row%5)*.12,.881+(row%3)*.22,x1];
  for(let i=0;i<3;i++){
   const x=cols[i]+.009,X=cols[i+1]-.008,t=c(tone.pine,.69+((row*13+i*41)%29)/49);
   floor(q,t,x,X,z+.008,z+.224);
   for(let j=0;j<(quality==="high"?4:quality==="medium"?2:0);j++){
    const u=x+.04+(row*19+j*37)%60*.019,edge=Math.min(X-.034,u+.12+(row%6)*.034);
    if(edge>u)floor(q,c(t,i%2?1.14:.67),u,edge,z+.024+j*.046,z+.031+j*.046,.008);
   }
  }
 }
 for(const [j,s] of F.solids.entries()){
  if(j>=9)continue; // fixture carpentry is drawn around these colliders
  const y=F.solidHeight(j), tag=j<3?"north":j<5?"south":"registered obstacle";
  box(q,j%2?tone.wall:tone.face,[s[0],s[1],s[2],s[3],0,y],tag);
  if(quality!=="low")for(let i=0;i<8;i++){
   const b=.092+i*.232;
   q(c(tone.edge,.39+(i%5)*.055),[P(s[0],b,s[2]-.008),P(s[1],b,s[2]-.008),
        P(s[1],b+.011,s[2]-.008),P(s[0],b+.011,s[2]-.008)],tag);
  }
 }
 for(const [j,b] of F.exits.entries()){
  const x=b.x,z=b.z,dir=j?1:-1;
  const a=[x-.018*dir,x+.018*dir].sort((x,y)=>x-y);
  box(q,tone.stone,[a[0]-.026,a[1]+.026,z-.57,z+.52,.009,.042],"normal landing");
 }
 for(let j=0;j<3;j++)jamb((c,v)=>q(c,v,j===2?"south":"north"),j);
}
function moving(t,q,quality,profiles=[]){
 for(const a of t.pegs){
  const k=T.threshold["apron"+a.i],r=R.rig(k,a.phase);hardware(q,a.i,r,quality,profiles[a.i]);
  if(t.anchored===a.i){
   trimFace(q,r,tone.brass,.705,.869,.581,.666,-.089,"anchored stop");
   trimFace(q,r,tone.pine,.713,.856,.582,.637,-.102,"anchored stop face");
  }
 }
}
return Object.freeze({stage,moving,hardware,jamb,tone,box,floor,trimFace});
})(...(typeof module==="object"&&module.exports?[require("./ApronPortal"),require("./ApronTravel"),require("./ApronCollider")]:[ApronPortal,ApronTravel,ApronCollider]));
if(typeof module==="object"&&module.exports)module.exports=ApronMesh;
