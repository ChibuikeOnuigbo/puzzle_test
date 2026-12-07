/* Renderer-neutral world: no DOM, hidden collision, or speculative sprite. */
"use strict";
const SeatRopeArt=(()=>{
const D=(typeof module!=="undefined"&&module.exports?require("./SeatRope"):SeatRope),P=(x,y,z)=>({x,y,z}),
 oak=[.281,.198,.143],pine=[.321,.234,.157],wall=[.233,.241,.21],floor=[.224,.200,.168],mould=[.29,.294,.24],
 bronze=[.505,.396,.219],shade=[.324,.255,.174],leaf=[.144,.164,.153], cloth=[.383,.265,.205],
 dark=[.112,.115,.11],glass=[.511,.442,.267],grease=[.268,.121,.104],
 lerp=(a,b,t)=>a+(b-a)*t,sat=x=>Math.min(1,Math.max(0,x)),k=(c,l)=>c.map(n=>sat(n*l));
function deck(q,c,a,b,x,z,Z,tag){q(c,[P(a,x,z),P(b,x,z),P(b,x,Z),P(a,x,Z)],tag);}
function depth(q,c,a,b,h,H,z,tag){q(c,[P(a,h,z),P(b,h,z),P(b,H,z),P(a,H,z)],tag);}
function flank(q,c,z,Z,h,H,x,tag){q(c,[P(x,h,z),P(x,h,Z),P(x,H,Z),P(x,H,z)],tag);}
function box(q,c,x,X,y,Y,z,Z,tag){
 depth(q,c,x,X,y,Y,z,tag);
 depth(q,k(c,.77),x,X,y,Y,Z,tag);
 flank(q,k(c,.85),z,Z,y,Y,x,tag);
 flank(q,k(c,.96),z,Z,y,Y,X,tag);
 deck(q,k(c,1.24),x,X,Y,z,Z,tag);
}
function post(q,ink,v,tag){
 const left=v.x-.045,right=v.x+.045;
 box(q,k(ink,.92),left,right,0,v.y+.014,v.z-.045,v.z+.045,tag);
 box(q,k(ink,.83),left-.045,right+.045,.012,.068,v.z-.072,v.z+.080,tag);
 const cut=tag==="double eyelet"?2:1;
 for(let i=0;i<cut;i++)depth(q,k(ink,.46),v.x-.028,v.x+.028,v.y-.054-i*.035,v.y-.042-i*.035,v.z+.047,tag);
 const r=.043;
 for(let j=0;j<12;j++){
  const u=j*Math.PI/6,t=(j+1)*Math.PI/6,at=(a,m)=>P(v.x+r*m*Math.cos(a),v.y+r*m*Math.sin(a),v.z);
  q(k(ink,.91+.19*Math.abs(Math.cos(u))),[at(u,1),at(t,1),at(t,.62),at(u,.62)],tag);
 }
}
function chair(q,v,tier){
 const [a,A,z,Z,h]=v.chair,x=v.center.x;
 for(const X of [a+.025,A-.085])for(const T of [z+.02,Z-.090])
  box(q,k(oak,.74),X,X+.06,0,.49,T,T+.067,"chair legs");
 box(q,k(oak,1.14),a+.014,A-.014,.45,.53,z+.05,Z-.065,"chair seat");
 box(q,k(leaf,.93+(v.id%3)*.09),a+.049,A-.048,.526,.563,z+.075,Z-.08,"chair cushion");
 const rounding=[P(a+.081,.561,z+.086),P(a+.041,.561,z+.130),P(a+.089,.574,z+.133),P(a+.139,.574,z+.095)];
 q(k(leaf,1.24),rounding,"chair cushion");
 q(k(leaf,1.19),rounding.map(u=>P(x+x-u.x,u.y,u.z)),"chair cushion");
 depth(q,k(leaf,1.29),a+.083,A-.083,.541,.550,z+.074,"chair welt");
 for(const f of [.07,.143,.242])depth(q,k(oak,.54),a+.054,A-.05,h-f-.021,h-f,Z-.031,"chair back patina");
 for(const X of [a+.026,A-.049]){
  depth(q,shade,X,X+.021,.479,.507,Z-.028,"screw");
  depth(q,shade,X,X+.023,h-.059,h-.036,Z-.027,"screw");
 }
 for(const X of [a+.025,A-.085])box(q,oak,X,X+.06,.47,h,Z-.09,Z-.034,"chair back");
 box(q,oak,a+.022,A-.015,h-.07,h,Z-.097,Z-.026,"chair back");
 for(let i=0;i<4;i++){
  const b=a+.09+i*.108+(v.id%2)*.006;
  box(q,k(pine,.81+i*.079),b,b+.039,.52,h-.052,Z-.082,Z-.032,"chair ribs");
 }
 if(tier!=="low")for(let i=0;i<8;i++){
  const a0=x-.215+i*.06,z0=z+.101+i*.012;
  deck(q,k(leaf,.71+i*.035),a0,a0+.023,.564,z0,z0+.037,"wear");
 }
}
function shell(s,q,tier){
 const {x0,x1,z0,z1,ceiling:H}=D.space,high=tier==="high",low=tier==="low";
 const plankCount=low?10:17;
 const materials=[[.262,.223,.164],[.225,.189,.137],[.255,.205,.154],[.214,.196,.141]];
 for(let j=0;j<plankCount;j++)for(let lane=0;lane<4;lane++){
  const y=z0+j*(z1-z0)/plankCount,Y=z0+(j+1)*(z1-z0)/plankCount-.013;
  const a=x0+lane*(x1-x0)/4+(j%2===0&&lane?-.23:0),b=lane===3?x1:a+(x1-x0)/4+(lane===0&&j%2===0?-.23:0)-.008;
  const c=k(materials[(j*341+lane*59)%4],.70+(j*83+lane*17)%27*.013);
  deck(q,c,a,b,0,y,Y,"floor");
  if(!low)for(let i=0;i<(high?5:2);i++){
   const a0=a+.04+(i*33+j*41+lane*71)%135*.009,dy=y+(i+1)*(Y-y)/7;
   deck(q,k(c,.63+(i%3)*.15),a0,Math.min(b-.01,a0+.17+i*.033),.0015,dy,dy+.0034,"floor mark");
  }
 }
 deck(q,dark,x0,x1,H,z0,z1,"ceiling");
 for(const [draw,a,b,t,c] of [[depth,x0,x1,z1,1],[depth,x0,x1,z0,.73],[flank,z0,z1,x0,.93],[flank,z0,z1,x1,.59]]){
  const n=t===x0||t===z0?1:-1,r=(y,Y,ink,tag)=>draw(q,ink,a,b,y,Y,t+n*.004,tag);
  r(0,H,k(wall,c),"wall");
  r(.012,.195,k(oak,c*.74),"wall rail");
  r(.187,.218,k(pine,c*.94),"wall rail");
  r(1.07,1.118,k(mould,c),"wall rail");
  for(let i=0;i<(low?4:high?14:8);i++){
   const z=lerp(a,b,(i+.12)/(low?4:high?14:8)),v=(i*15%28)*.017+.38;
   draw(q,k(wall,c*.69),z,Math.min(b,z+.021),v,v+.55,t+n*.008,"wall stain");
  }
 }
 for(const [j,door] of [D.home,D.out].entries()){
  const x=door.x,dir=j===0?1:-1,Z=j===0?x0+.016:x1-.017,z=door.z;
  flank(q,k(oak,.84),z-.49,z+.49,.013,2.24,Z,"door frame");
  flank(q,k(oak,.59),z-.41,z+.41,.039,2.14,Z+dir*.017,"door face");
  flank(q,k(leaf,1.04),z-.31,z+.30,.27,1.95,Z+dir*.026,"door panel");
  flank(q,bronze,z+.19,z+.34,.90,.952,Z+dir*.052,"door lever");
  flank(q,shade,z-.14,z+.14,1.62,1.74,Z+dir*.037,"door plate");
  for(let i=0;i<j+2;i++)flank(q,bronze,z-.08+i*.055,z-.047+i*.055,1.648,1.708,Z+dir*.045,"door plate");
 }
 for(const stool of D.frame){
  chair(q,stool,tier);
  for(const [j,v] of stool.eyelets.entries())post(q,j===0?bronze:k(bronze,.84),v,j===0?"single eyelet":"double eyelet");
 }
 box(q,k(pine,.74),-2.93,-2.25,0,1.18,1.94,2.05,"reel");
 box(q,k(bronze,.94),-2.90,-2.26,1.15,1.20,2.03,2.055,"reel");
 const cab=D.cabinet,shiftX=x=>x+cab.offset;
 box(q,k(oak,.81),cab.x0,cab.x1,0,1.19,cab.z0,cab.z1,"receipt cabinet");
 box(q,k(leaf,.79),shiftX(2.68),shiftX(3.16),.74,1.075,2.016,2.034,"receipt drawer");
 for(const y of [.38,.43,.719,1.09,1.105])depth(q,k(shade,.67),shiftX(2.652),shiftX(3.174),y,y+.011,2.036,"cabinet edge");
 for(const x of [2.688,3.150])depth(q,k(shade,1.04),shiftX(x),shiftX(x)+.011,.742,1.075,2.037,"cabinet edge");
 box(q,bronze,shiftX(2.84),shiftX(3.02),.895,.946,2.037,2.093,"drawer pull");
 const L=D.lamp,Z=D.blind.z;box(q,k(leaf,.84),L.x-.03,L.x+.03,L.y+.16,H,L.z-.027,L.z+.027,"lamp");
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8,b=(j+1)*Math.PI/8,v=(a,r,y)=>P(L.x+r*Math.sin(a),y,L.z+r*.85*Math.cos(a));
  q(k(shade,.68+(j%5)*.107),[v(a,.192,L.y),v(b,.192,L.y),v(b,.074,L.y+.205),v(a,.074,L.y+.205)],"lamp");
  q(s.lit?glass:shade,[v(a,0,L.y-.003),v(a,.178,L.y-.004),v(b,.178,L.y-.004),v(b,0,L.y-.003)],"source");
 }
 const cuts=s.lit?D.frame.flatMap(c=>{
  const t=D.gobo(s,c.id);return t.kind==="painted"?[]:t.parts.map(v=>[Math.min(v.a.x,v.b.x)-.003,Math.max(v.a.x,v.b.x)+.003]);
 }):[];
 let end=-1.16;
 for(const [a,b] of cuts){
  depth(q,shade,end,a,1.59,2.015,Z+.003,"shutter blade");
  end=b;
 }
 depth(q,shade,end,1.18,1.59,2.015,Z+.003,"shutter blade");
 box(q,k(oak,.69),-1.10,1.12,1.48,1.586,Z+.028,Z+.092,"shutter bottom");
 box(q,k(leaf,.68),.326,.574,.006,1.266,-1.424,-1.38,"switch post");
 box(q,bronze,.397,.513,1.208,1.304,-1.393,-1.351,"switch plate");
 box(q,s.lit?bronze:k(bronze,.65),.43,.468,s.lit?1.241:1.194,s.lit?1.292:1.243,-1.35,-1.32,"switch arm");
 box(q,k(oak,.83),-1.10,1.12,2.015,2.09,Z+.028,Z+.092,"shutter top");
 for(const X of [-1.13,1.12])box(q,k(oak,.72),X,X+.078,1.48,H,Z+.028,Z+.092,"shutter side");
 if(s.lit)for(const c of D.frame){
   const g=D.gobo(s,c.id);if(g.kind==="painted")continue;
   for(const cut of g.parts){
    const [a,b]=cut.where;
    deck(q,[.86,.73,.47],Math.min(a.x,b.x),Math.max(a.x,b.x),.012,Math.min(a.z,b.z),Math.max(a.z,b.z),"real projection");
    if(high){
     const r=.025;
     deck(q,k(glass,.57),a.x-r,b.x+r,.010,a.z-r,b.z+r,"projected spill");
    }
   }
 }
 for(let i=0;i<(high?17:low?4:9);i++){
  const x=-2.53+i*.031+.018*Math.sin(i*7),z=1.75-.035*i+.08*Math.cos(i*3);
  deck(q,k(grease,.68+(i%3)*.24),x,x+.031+(i*41%11)*.002,.006,z,z+.026,"old stain");
 }
}
function rig(s,q){
 for(const segment of D.cord(s)){
  for(let j=1;j<segment.length;j++){
   const a=segment[j-1],b=segment[j],r=.014,ink=s.jammed?k(cloth,.56):cloth;
   q(ink,[P(a.x,a.y-r,a.z),P(b.x,b.y-r,b.z),P(b.x,b.y+r,b.z),P(a.x,a.y+r,a.z)],"cord");
   q(k(ink,.85),[P(a.x,a.y,a.z-r),P(b.x,b.y,b.z-r),P(b.x,b.y,b.z+r),P(a.x,a.y,a.z+r)],"cord");
  }
 }
 if(s.attached&&!s.jammed&&!s.kept)
   deck(q,glass,2.80+D.cabinet.offset,2.99+D.cabinet.offset,1.195,2.031,2.161,"released bill");
}
return {shell,rig,chair,post};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SeatRopeArt;
