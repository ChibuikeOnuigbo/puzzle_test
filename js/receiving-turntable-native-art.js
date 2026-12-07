/* Load-bearing forms for the receiving pit. All walkable surfaces use the
 * physical model's bearing, footprint, clearances and exact floor height.
 * Banding and weather paint never create separate collision. */
"use strict";
const ReceivingTurntableNativeArt=((T,S)=>{
 const steel=[.266,.257,.241],wood=[.381,.281,.180],stone=[.315,.301,.269],brick=[.310,.226,.186],
   mortar=[.189,.174,.158],tarnish=[.515,.426,.292],oxid=[.301,.129,.092],shade=(c,s)=>c.map(x=>x*s);
 const cast=(a,x,y,z)=>{const [u,v]=S.rotate(a,x,z);return [u,y,v];};
 function rim(e,i){const {angle}=e.sockets[i];return cast(angle,0,0,S.lim+.075);}
 const lightClass=(c,k)=>c.map(x=>x*k);
 function moving(angle,docked,quality,quad){
   const p=(x,y,z)=>cast(angle,x,y,z);
   function slab(ink,x,y,z,X,Y,Z){
     quad(ink,p(x,Y,z),p(X,Y,z),p(X,Y,Z),p(x,Y,Z));
     for(const [u,v,w,k] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])
       quad(lightClass(ink,u===w?.75:.84),p(u,y,v),p(w,y,k),p(w,Y,k),p(u,Y,v));
   }
   slab(steel,-S.halfDeck,-.131,S.hub-.185,S.halfDeck,-.028,S.lim);
   for(let j=0;j<9;j++){
     const start=S.hub-.182+j*(S.lim-S.hub+.182)/9;
     slab(shade(wood,.82+j%4*.08),-S.halfDeck+.003,-.028,start,S.halfDeck-.003,0,start+(S.lim-S.hub+.182)/9-.006);
   }
   for(const x of [-.438,.409])slab(steel,x,-.015,S.hub-.16,x+.029,.019,S.lim-.007);
   slab(docked?tarnish:shade(steel,.61),-.054,.001,S.lim-.092,.047,.043,S.lim-.028);
   if(quality==="high")for(let i=0;i<12;i++){
    const x=-.34+i%2*.67,z=.72+i*11%22*.045;
    slab(shade(steel,.89),x,.001,z,x+.014,.004,z+.016);
   }
 }
 function build(e,s,q,{baked=true}={}){
   const positions=[],colors=[],hi=q==="high",mid=q!=="low";
   const tri=(ink,v1,v2,v3)=>{for(const v of [v1,v2,v3]){positions.push(...v);colors.push(...ink);}};
   const quad=(ink,a,b,c,d)=>{tri(ink,a,b,c);tri(ink,a,c,d);};
   function box(a,c,x,y,z,X,Y,Z){
     const p=(x,y,z)=>cast(a,x,y,z);
     quad(c,p(x,Y,z),p(X,Y,z),p(X,Y,Z),p(x,Y,Z));
     for(const [u,v,w,k] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])
       quad(shade(c,u===w?.76:.84),p(u,y,v),p(w,y,k),p(w,Y,k),p(u,Y,v));
   }
   function circle(a,b,y,r){return [r*Math.cos(a),y,r*Math.sin(a),r*Math.cos(b),y,r*Math.sin(b)];}
   function ring(r,outer,y,Y,width,ink){
     const n=hi?56:mid?36:22;
     for(let i=0;i<n;i++){
       const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n,x=circle(a,b,y,r),X=circle(a,b,Y,r),U=circle(a,b,Y,outer);
       quad(shade(ink,.73+i%9*.048),x.slice(0,3),x.slice(3),X.slice(3),X.slice(0,3));
       quad(shade(ink,.79+i%7*.061),X.slice(0,3),X.slice(3),U.slice(3),U.slice(0,3));
       if(width>0&&mid)box(a,shade(ink,.70),r+.008,Y,.006,r+width*.9,Y+.012,.031);
     }
   }
   const g=S.gallery;
   box(0,stone,g.x0,-.22,g.z0,g.x1,0,g.z1);
   for(let j=0;j<6;j++)for(let i=0;i<8;i++){
     const x=g.x0+.013+i*(g.x1-g.x0)/8,z=g.z0+.018+j*.37;
     box(0,shade(stone,.80+(j*19+i*17)%10*.042),x,-.007,z,x+.391,.0007,z+.346);
   }
   for(const side of [-1,1]){
     const x=side<0?g.x0:g.x1-.155;
     box(0,brick,x-.06,-.12,g.z0-.053,x+.174,2.79,g.z1-.04);
     for(let j=0;j<4;j++)box(0,steel,x-.037,0,g.z1-.42-j*.49,x+.012,1.13,g.z1-.37-j*.49);
     box(0,steel,x-.044,.99,g.z0+.19,x+.024,1.06,g.z1-.22);
   }
   for(const [x,X] of [[g.x0,S.throat.x0],[S.throat.x1,g.x1]]){
     box(0,mortar,x,-.15,g.z1-.109,X,.145,g.z1+.009);
     box(0,steel,x,.961,g.z1-.085,X,1.019,g.z1-.018);
     for(let i=0;i<3;i++){const u=x+.039+i*(X-x-.072)/2;box(0,steel,u,.11,g.z1-.083,u+.031,1.00,g.z1-.029);}
   }
   ring(T.radius+.031,T.radius+.184,-.91,-.172,.102,brick);
   ring(T.radius-.074,T.radius-.001,-.26,-.209,0,steel);
   const H=3.13,L=-3.46,R=3.46,F=-4.63,B=3.73;
   box(0,shade(wood,.67),L,H,F,R,H+.047,B);
   box(0,brick,L-.05,-.98,F,L,H,B);box(0,brick,R,-.98,F,R+.05,H,B);
   box(0,shade(brick,.95),L,-.98,B,R,H,B+.052);
   box(0,brick,L,0,F,R,H,F+.037);
   // Back door is carried by brick rather than dropped on a diagonal
   // corner. The visible handle is the in-world exit to the stock room.
   const x0=-1.55,x1=-.74,z=-4.566,hh=2.36;
   for(const x of [x0,x1])box(0,wood,x-.054,0,z-.042,x+.054,hh,z+.030);
   box(0,wood,x0-.056,hh-.07,z-.049,x1+.055,hh+.047,z+.028);
   box(0,shade(wood,.62),x0+.054,.028,z-.035,x1-.054,hh-.079,z+.019);
   box(0,tarnish,-1.10,1.138,z+.019,-1.036,1.215,z+.088);
   for(const t of [-3.75,-2.2,-.49,1.31,3.02]){
     box(0,shade(wood,.75),L,H-.188,t,R,H-.018,t+.185);
     box(0,shade(steel,.68),L+.046,H-.207,t+.012,L+.111,H-.163,t+.045);
     box(0,shade(steel,.68),R-.111,H-.207,t+.012,R-.046,H-.163,t+.045);
   }
   if(mid)for(let j=0;j<(hi?85:29);j++){
    const u=-3.41+j*29%127*.0521,z=-4.53+j*49%139*.059;
    const y=.25+(j*67%91)*.028;
    const rgb=shade(j%8?brick:mortar,.75+(j*18%33)*.016);
    if(j%2&&z<B-.017)box(0,rgb,L+.001,y,z,L+.010,y+.029+(j%4)*.013,z+.047+j%6*.038);
    else if(u<R-.201)box(0,rgb,u,y,B-.005,u+.035+j%5*.034,y+.029+(j%3)*.025,B-.002);
   }
   for(const [x,z,y] of [[-.50,-3.08,2.65],[.22,.84,2.85]]){
     box(0,steel,x-.012,y,z-.012,x+.012,H,z+.012);
     const k=q==="low"?8:17;
     for(let i=0;i<k;i++){
       const a=i*2*Math.PI/k,b=(i+1)*2*Math.PI/k,at=(v,r,y2)=>[x+Math.cos(v)*r,y+y2,z+Math.sin(v)*r];
       quad(shade(steel,.76+i%5*.098),at(a,.061,.077),at(b,.061,.077),at(b,.24,0),at(a,.24,0));
       tri([.89,.699,.444],at(a,0,-.028),at(b,.205,-.008),at(a,.205,-.008));
     }
   }
   const n=hi?40:mid?28:20;
   for(let i=0;i<n;i++){
     const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;
     const x=circle(a,b,-.945,T.radius+.066),h=circle(a,b,0,S.hub);
     tri(shade(stone,.51+i%5*.043),[0,-.945,0],x.slice(0,3),x.slice(3));
     tri(shade(steel,.92+i%6*.036),[0,0,0],h.slice(0,3),h.slice(3));
   }
   if(baked)moving(T.pose(s),s.docked,q,quad);
   const h=S.throat;
   if(s.docked&&s.chock&&!s.resume)box(0,wood,h.x0,-.105,h.z0,h.x1,0,h.z1);
   else box(0,oxid,h.x0,.74,g.z1-.077,h.x1,.84,g.z1-.004);
   for(const [i,k] of e.sockets.entries()){
     const B=k.angle;
     const color=shade(brick,.88+(i*17)%3*.054);
     box(B,color,-.747,-.153,S.lim-.018,.747,0,i===e.trueStop?S.outer:S.lim+.158);
     box(B,steel,-.76,.008,S.lim+.031,.76,.08,S.lim+.108);
     const spread=k.footprint==="split-wear"?[-.20,.135]:[-.12,.049];
     for(const x of spread)box(B,tarnish,x,.083,S.lim+.042,x+.03,.088,S.lim+.101);
     if(k.rim==="fork"){
       for(const x of [-.065,.037])box(B,tarnish,x,.083,S.lim+.057,x+.024,.124,S.lim+.107);
     }else if(k.rim==="round"){
       for(let j=0;j<7;j++){const u=-.069+j*.020,y=.085+Math.sin(Math.PI*j/6)*.038;box(B,tarnish,u,.083,S.lim+.054,u+.021,y+.003,S.lim+.112);}
     }else box(B,tarnish,-.065,.083,S.lim+.055,.065,.111,S.lim+.106);
     if(i!==e.trueStop)box(B,brick,-.718,.076,S.lim+.190,.718,2.47,S.lim+.279);
   }
   for(const b of S.fixtures.slice(0,4)){
     box(0,shade(wood,.66),b.x0,0,b.z0,b.x1,b.h-.085,b.z1);
     box(0,wood,b.x0-.012,b.h-.085,b.z0-.012,b.x1+.012,b.h,b.z1+.005);
     if(mid)for(let i=0;i<5;i++)box(0,shade(wood,.73+(i%3)*.14),b.x0+.015+i*.047,b.h,b.z0+.017,
       Math.min(b.x1-.007,b.x0+.043+i*.047),b.h+.003,b.z1-.012);
   }
   for(const knob of [S.left,S.right]){
     box(0,steel,knob.x-.111,.945,knob.z-.112,knob.x+.110,1.012,knob.z+.112);
     box(0,tarnish,knob.x-.045,1.009,knob.z-.044,knob.x+.045,1.066,knob.z+.049);
     box(0,knob.n<0?shade(tarnish,.75):tarnish,knob.x-.018,1.053,knob.z-.144,knob.x+.026,1.089,knob.z+.143);
   }
   const c=S.catchAt;
   box(0,shade(steel,.67),c.x-.135,.906,c.z-.129,c.x+.135,.958,c.z+.129);
   box(0,tarnish,c.x-.02,.958,c.z-.123,c.x+.030,s.docked?1.003:1.092,c.z+.122);
   for(const item of S.shoes){
     const {x,z,n}=item,picked=s.spare===T.rims[n];
     box(0,shade(tarnish,picked?.42:.78),x-.119,.917,z-.034,x+.120,.940,z+.033);
     if(picked)continue;
     if(n===0){for(const u of [-.093,.043])box(0,tarnish,x+u,.938,z-.068,x+u+.049,1.003,z+.066);}
     if(n===1)box(0,tarnish,x-.095,.940,z-.057,x+.093,.985,z+.055);
     if(n===2)for(let i=0;i<7;i++){
       const u=x-.091+i*.026;box(0,tarnish,u,.939,z-.057,u+.027,.945+Math.sin(Math.PI*i/6)*.060,z+.062);
     }
   }
   // A physical reference card is fastened to the main post. Two scratches
   // and the jaw profile are visible without a mandatory inspect action.
   const bx=1.26,by=1.53,bz=-2.760;
   const post=S.fixtures[4];box(0,stone,post.x0,0,post.z0,post.x1,post.h,post.z1);
   box(0,wood,bx-.265,by-.197,bz,bx+.266,by+.199,bz+.079);
   box(0,shade(tarnish,1.25),bx-.224,by-.153,bz-.010,bx+.222,by+.152,bz);
   for(const dx of [-.169,-.089])box(0,shade(steel,.64),bx+dx,by-.091,bz-.025,bx+dx+.012,by+.099,bz-.018);
   for(let i=0;i<9;i++){
     const dx=.021+i*.015,r=T.rims.indexOf(e.trueRim);
     const h=r===0?(i<2||i>6?.072:.025):r===1?.051:.012+Math.sin(Math.PI*i/8)*.059;
     box(0,shade(steel,.59),bx+dx,by-.067,bz-.026,bx+dx+.016,by-.067+h,bz-.014);
   }
   const ap=T.stops[e.trueStop];
   box(ap,wood,-.540,.014,S.outer-.179,.541,.877,S.outer-.016);
   box(ap,shade(wood,1.15),-.572,.876,S.outer-.248,.573,.919,S.outer-.011);
   if(!s.proof)box(ap,[.707,.594,.424],-.118,.919,S.outer-.239,.129,.946,S.outer-.066);
   for(const x of [-.77,.72])box(ap,brick,x,-.035,S.lim-.025,x+.11,2.69,S.outer+.044);
   box(ap,brick,-.77,0,S.outer+.014,.832,2.65,S.outer+.135);
   return {pos:new Float32Array(positions),color:new Float32Array(colors)};
 }
 return Object.freeze({build,rim,cast,moving});
})(typeof module==="object"&&module.exports?require("../src/engine/ReceivingTurntable"):ReceivingTurntable,
   typeof module==="object"&&module.exports?require("../src/engine/ReceivingTurntableSpace"):ReceivingTurntableSpace);
if(typeof module==="object"&&module.exports)module.exports=ReceivingTurntableNativeArt;
