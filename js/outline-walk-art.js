/* Walkable arrangement of the same two lamps, fabric, rails and stones. */
"use strict";
const OutlineWalkArt=((B,W)=>{
 const stageZ=B.zScreen,V=(x,y,z)=>[x,y,z],cl=(n,a,b)=>Math.max(a,Math.min(b,n));
 const ink={wall:[.37,.337,.31],wood:[.40,.284,.19],stone:[.35,.335,.31],metal:[.32,.263,.18],
  dark:[.123,.105,.10],paper:[.68,.59,.46],gold:[.72,.53,.285],rim:[.45,.352,.246],call:[.80,.58,.32]};
 const quad=(push,c,a,b,d,e)=>push(c,a,b,d,e);
 function solid(out,c,x,y,z,X,Y,Z){
  const a=V(x,y,z),b=V(X,y,z),d=V(X,Y,z),e=V(x,Y,z),f=V(x,y,Z),g=V(X,y,Z),h=V(X,Y,Z),i=V(x,Y,Z);
  const panel=(shade,...p)=>out(c.map(k=>k*shade),...p);
  panel(.85,a,b,d,e);panel(.80,g,f,i,h);panel(.67,f,a,e,i);panel(.71,b,g,h,d);panel(1,e,d,h,i);panel(.58,f,g,b,a);
 }
 function wall(q,out,side){
  const x=W.half*side,N=x+side*.017,F=x+side*.68,c1=ink.wall.map(v=>v*(side===1?.91:.98));
  const v=(a,y,z)=>V(a,y,z);
  const facet=(c,ya,yb,za,zb)=>out(c,v(x,ya,za),v(x,ya,zb),v(x,yb,zb),v(x,yb,za));
  facet(c1,0,2.82,W.front,3.16);facet(c1,0,2.82,4.14,stageZ);facet(c1,2.31,2.82,3.16,4.14);
  facet(ink.rim,.01,2.31,3.16,3.23);facet(ink.rim,.01,2.31,4.07,4.14);facet(ink.rim,2.23,2.31,3.23,4.07);
  out(ink.stone,v(x,.014,3.23),v(F,.014,3.23),v(F,.014,4.07),v(x,.014,4.07));
  const c2=[.29,.263,.253],c3=[.21,.195,.198];
  for(const z of [3.23,4.07])out(c2,v(x,.014,z),v(F,.014,z),v(F,2.23,z),v(x,2.23,z));
  out(c3,v(F,0,3.23),v(F,0,4.07),v(F,2.23,4.07),v(F,2.23,3.23));
  if(q!=="low")for(let i=0;i<7;i++){
   const y=.15+i*.37,d=Math.sin(i*2.41+side)*.20;
   out([.23,.208,.197],v(x-side*.001,y,W.front),v(x-side*.001,y+.014,W.front),v(x-side*.001,y+.014,3.05),v(x-side*.001,y,3.05));
   const z=.4+i*.36+d;
   if(i%2===0&&z<3.03)out([.27,.238,.213],v(N-side*.020,y,z),v(N-side*.020,y+.36,z),v(N-side*.020,y+.36,z+.012),v(N-side*.020,y,z+.012));
  }
 }
 const sash=(out,c,l,b,r,t,z)=>out(c,V(l,b,z),V(r,b,z),V(r,t,z),V(l,t,z));
 const flat=(out,c,x,z,X,Z,y=.016)=>out(c,V(x,y,z),V(X,y,z),V(X,y,Z),V(x,y,Z));
 function paint(state,q,emit){
  const {ed,s}=state,D=(c,...a)=>quad(emit,c,...a),box=(c,...a)=>solid(D,c,...a);
  flat(D,ink.stone,-3.52,W.front,3.52,stageZ,0);
  const n=q==="low"?8:q==="medium"?11:14;
  for(let j=0;j<n;j++)for(let k=0;k<5;k++){
   const f=7.04/n,x=j*f-3.52+.031,z=.29+k*.825+.025,c=.298+((j*19+k*7)%9-4)*.007;
   flat(D,[c,c*.86,c*.77],x,z,x+f-.057,Math.min(stageZ-.03,z+.782),.004);
  }
  sash(D,[.31,.29,.269],-3.52,0,3.52,2.82,stageZ+.016);sash(D,[.31,.28,.256],-3.52,0,3.52,2.82,W.front);
  flat(D,[.218,.194,.184],-3.52,W.front,3.52,stageZ,2.82);
  wall(q,D,-1);wall(q,D,1);
  const dark=!s.mask,f=.76+(s.mask===3?.22:s.mask?.12:0),canvas=[.65,.59,.48].map(v=>v*f);
  sash(D,ink.dark,-B.width-.16,.017,B.width+.16,2.76,stageZ-.036);
  sash(D,canvas,-B.width,.075,B.width,2.64,stageZ-.049);
  for(const [x,y,X,Y] of [[-2.83,.04,2.84,.096],[-2.83,2.60,2.84,2.70],[-2.86,.05,-2.75,2.72],[2.75,.05,2.86,2.72]])
   sash(D,ink.wood,x,y,X,Y,stageZ-.075);
  for(const [m,i] of [[ed.head,0],[ed.hand,1]]){
   const x=m.x,y=m.y,k=.054,z=stageZ-.083;
   const c=dark?[.43,.38,.313]:[.76,.653,.489];
   sash(D,c,x-k,y-.006,x-k+.012,y+k,z);sash(D,c,x+k-.012,y-.006,x+k,y+k,z);
   sash(D,c,x-k,y+k-.010,x-k*.27,y+k,z);sash(D,c,x+k*.27,y+k-.010,x+k,y+k,z);
   if(i)sash(D,ink.rim,x-.009,y-.009,x+.009,y+.009,z-.001);
  }
  for(const [j,a] of B.slabs.entries()){
   const {x,z}=a,r=s.slot===j?.302:.279,c=s.slot===j?[.46,.39,.30]:[.407,.332,.265];
   flat(D,[.212,.18,.168],x-r-.033,z-.255,x+r+.033,z+.255,.011);
   flat(D,c,x-r,z-.224,x+r,z+.224,.014);
   for(const [k,U] of [[-1,-.083],[1,.083]]){
    flat(D,[.55,.449,.347],x+U-.041,z-.100,x+U+.041,z+.099,.022);
    if(q!=="low")flat(D,[.374,.304,.259],x+U-.026,z+.028,x+U+.026,z+.089,.024);
   }
  }
  for(const [i,l] of B.lamps.entries()){
   const active=!!(s.mask&(1<<i)),x=l.x,z=l.z,tr=active?ink.call:ink.metal;
   box(ink.wood,x-.17,0,z-.19,x+.17,.11,z+.19);
   box(ink.dark,x-.045,.11,z-.037,x+.055,1.38,z+.045);
   box(ink.metal,x-.14,l.y-.16,z-.198,x+.14,l.y+.14,z-.023);
   box(ink.rim,x-.119,l.y-.132,z-.04,x+.119,l.y+.132,z-.002);
   sash(D,tr,x-.104,l.y-.11,x+.104,l.y+.11,z);
   box(ink.rim,x-.16,.80,z+.112,x+.16,1.012,z+.170);
   sash(D,tr,x-.12,.840,x+.12,.948,z+.171);
  }
  box(ink.wood,-3.05,0,1.23,-2.68,.65,1.61);
  box(ink.rim,-3.08,.65,1.19,-2.60,.77,1.65);
  box(ink.wood,2.53,0,3.73,2.85,.62,4.13);
  box(ink.rim,2.49,.63,3.69,2.89,.71,4.15);
  box(ink.wood,-.33,0,4.06,.38,.77,4.36);
  box(ink.rim,-.37,.77,4.00,.42,.835,4.37);
  if(s.open&&!s.filed)flat(D,ink.paper,-.092,4.035,.318,4.207,.842);
  // Raised stitch handles remain on the real frame, including the impression latch.
  sash(D,ink.rim,2.56,.74,2.72,1.12,stageZ-.092);
  sash(D,ink.gold,2.59,.87,2.77,.91,stageZ-.12);
 }
 function cut(poly,attribute,mult,max){
  const out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],u=max-a[attribute]*mult,v=max-b[attribute]*mult;
   if(u>=0)out.push(a);
   if((u<0)!==(v<0)){const k=u/(u-v);out.push({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});}
  }
  return out;
 }
 function blob(out,c,poly){
  for(const [k,side,lim] of [["x",1,B.width],["x",-1,B.width],["y",1,2.61],["y",-1,-.10]])poly=cut(poly,k,side,lim);
  if(poly.length<3)return;
  // The silhouette is a connected simple polygon. Fan triangles per
  // articulated body segment are kept separate for the wrist and head.
  const at=p=>V(p.x,p.y,stageZ-.062);
  for(let i=1;i<poly.length-1;i++)out(c,at(poly[0]),at(poly[i]),at(poly[i+1]),at(poly[i+1]));
 }
 function oval(c,center,x,y,out){
  const t=Array.from({length:10},(_,i)=>({x:center.x+Math.cos(i*Math.PI/5)*x,y:center.y+Math.sin(i*Math.PI/5)*y}));
  blob(out,c,t);
 }
 function shadows(state,out){
  const {s,v}=state;if(!v)return;
  for(let i=0;i<2;i++){
   if(!(s.mask&(1<<i)))continue;
   const a=B.shadeAt(v,s.low,i);if(!a)continue;
   const c=i?[.185,.17,.175]:[.16,.139,.129],m=a.body,rx=.071*a.head.t,ry=.104*a.head.t;
   blob(out,c,[m[0],m[1],m[2],m[3],m[4],m[5],m[6],m[7],m[8],m[11],m[12]]);
   blob(out,c,[m[8],m[9],m[10],m[11]]);
   blob(out,c,[m[0],m[12],{x:a.head.x+rx*.46,y:a.head.y-ry*.42},{x:a.head.x-rx*.46,y:a.head.y-ry*.42}]);
   oval(c,a.head,rx,ry,out);oval(c,a.hand,.030*a.hand.t,.033*a.hand.t,out);
   const L=B.lamps[i];
   for(const shift of [-.09,.10]){
    const Z=v.z,X=v.x+shift,k=Math.min(L.y/(L.y-(s.low?.57:.79)),(stageZ-L.z)/(Z-L.z));
    const x=L.x+(X-L.x)*k,z=L.z+(Z-L.z)*k;
    out([.175,.143,.137],V(X-.043,.028,Z),V(X+.043,.028,Z),V(x+.061*k,.028,z),V(x-.061*k,.028,z));
   }
  }
 }
 function mesh(q){
  const lights=B.lamps.map((a,i)=>DreamPracticalLight.config({...a,zone:[-3.52,3.52,.39,stageZ],axis:[i===0?.24:-.24,-.08,1],phase:0,
    tint:i?[.55,.67,.74]:[1,.69,.38],level:.94,steady:true}));
  return {practicals:lights,activePracticals:w=>lights.filter((_,i)=>!!(w.s.mask&(1<<i))),noBellFixtures:true,contactShadow:false,
   signature:w=>w.s.mask+":"+w.s.slot+":"+w.s.open+":"+w.s.filed,
   buildMesh(w){
    const pos=[],color=[];
    paint(w,q,(c,...a)=>{for(const j of [0,1,2,0,2,3]){pos.push(...a[j]);color.push(...c);}});
    return {pos:new Float32Array(pos),color:new Float32Array(color)};
   },
   dynamicQuads:96,
   dynamicSignature:w=>[w.s.low,w.s.mask,Math.round(w.v.x*149),Math.round(w.v.z*149)].join(":"),
   dynamic:shadows
  };
 }
 return {mesh};
})(BorrowedOutline,OutlineWalk);
