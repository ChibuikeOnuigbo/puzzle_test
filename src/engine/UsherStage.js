/* Renderer-neutral planes for the original Usher corridor: each hard
 * boundary is extracted from the same real room/passage footprints. */
"use strict";
const UsherStage=(()=>{
const Maze=(typeof module!=="undefined"&&module.exports?require("./UsherMaze"):UsherMaze),Space=(typeof module!=="undefined"&&module.exports?require("./UsherSpace"):UsherSpace),
 P=(x,y,z)=>({x,y,z}),tone=(c,k)=>c.map(x=>Math.max(0,Math.min(1,x*k)));
const c={terracotta:[.354,.232,.166],flag:[.25,.25,.234],wall:[.208,.225,.222],wood:[.292,.218,.166],
 cloth:[.289,.174,.147],dark:[.089,.105,.101],iron:[.259,.257,.227],brass:[.470,.347,.201],lamp:[.648,.513,.300]};
const floor=(q,col,x,X,z,Z,y,tag)=>q(col,[P(x,y,z),P(X,y,z),P(X,y,Z),P(x,y,Z)],tag);
const zface=(q,col,x,X,y,Y,z,tag)=>q(col,[P(x,y,z),P(X,y,z),P(X,Y,z),P(x,Y,z)],tag);
const xface=(q,col,z,Z,y,Y,x,tag)=>q(col,[P(x,y,z),P(x,y,Z),P(x,Y,Z),P(x,Y,z)],tag);
function bx(q,col,x,X,z,Z,y,Y,tag){
 floor(q,tone(col,1.15),x,X,z,Z,Y,tag);
 zface(q,col,x,X,y,Y,z,tag);
 zface(q,tone(col,.76),x,X,y,Y,Z,tag);
 xface(q,tone(col,.79),z,Z,y,Y,x,tag);
 xface(q,tone(col,.89),z,Z,y,Y,X,tag);
}
function dimensions(state){
 const set=Space.boxes(state),xs=new Set(),zs=new Set();
 for(const [x,X,z,Z] of set){xs.add(x);xs.add(X);zs.add(z);zs.add(Z);}
 const xi=[...xs].sort((a,b)=>a-b),zi=[...zs].sort((a,b)=>a-b);
 const cells=new Map();
 for(let x=0;x+1<xi.length;x++)for(let z=0;z+1<zi.length;z++){
  const a=xi[x],b=xi[x+1],p=zi[z],q=zi[z+1],xm=(a+b)/2,zm=(p+q)/2;
  if(set.some(([u,U,v,V])=>xm>u&&xm<U&&zm>v&&zm<V))cells.set(x+":"+z,[a,b,p,q]);
 }
 return {cells,xi,zi};
}
function world(s,q,quality){
 const {cells}=dimensions(s),H=2.72;
 for(const [i,d] of cells){
  const [x,z]=i.split(":").map(Number),[a,b,p,u]=d,lum=.69+(x*17+z*31)%23*.012;
  floor(q,tone(z%3===1?c.terracotta:c.flag,lum),a,b,p,u,0,"floor");
  floor(q,tone(c.dark,.83),a,b,p,u,H,"ceiling");
  // Orthogonal floor/wall joins, split from the exact footprint map.
  const walls=[];
  if(!cells.has(x+":"+(z-1)))walls.push([zface,a,b,p,0]);
  if(!cells.has(x+":"+(z+1)))walls.push([zface,a,b,u,1]);
  if(!cells.has((x-1)+":"+z))walls.push([xface,p,u,a,2]);
  if(!cells.has((x+1)+":"+z))walls.push([xface,p,u,b,3]);
  for(const [cut,l,h,k,f] of walls){
   const n=f===0||f===2?1:-1;
   cut(q,tone(c.wall,.64+f*.09),l,h,0,H,k,"wall");
   for(const y of [.07,.18,2.12])cut(q,tone(c.wood,.78+y*.06),l,h,y,y+.034,k+n*.002,"wall");
   const count=quality==="high"?7:quality==="medium"?4:2;
   if(h-l>.136){
    for(let j=0;j<count;j++){
      const y=.19+(j+.7)*2.37/count, X=(l+h)*.5+.11*Math.sin(x*17+z*11+j*7)*(h-l);
      cut(q,tone(c.dark,.74+j%3*.13),l+.003,h-.004,y,y+.014,k+n*.0027,"wallSeam");
      cut(q,tone(c.dark,.94),X-.008,X+.005,y-.31,y,k+n*.003,"wallSeam");
    }
    if(quality==="high")for(let j=0;j<6;j++){
     const u=.17+j*.143,X=l+(h-l)*u,y=((x*93+z*63+j*71)%193+32)*.01;
     cut(q,tone(c.wall,.58+j%3*.16),X,X+(.025+.011*(j%3)),y,y+.028+j*.012,k+n*.0038,"wallSeam");
    }
   }
  }
 }
 for(const f of Space.fixtures){
  if(s.closed==="wet"&&f[5]==="wet plinth")continue;
  const [x,X,z,Z,h,tag]=f;
  const curtain=tag==="curtain rail"||tag==="east hide";
  bx(q,curtain?c.cloth:c.wood,x,X,z,Z,0,h,curtain?"fabric":"fixture");
  if(curtain){
   const folds=quality==="low"?6:quality==="medium"?10:17;
   const band=j=>{
    const a=x+(X-x)*j/folds,z0=Math.sin(j*.91)*.022,arc=.064*Math.sin(j*.76);
    return [P(a,.036+arc*.45,z+z0-.032),P(a,h*.37,z+z0-.017),P(a,h-.11,z+z0*.18),P(a,h+.015,z+.011)];
   };
   for(let j=0;j<folds;j++){
    const a=band(j),b=band(j+1);
    for(let k=0;k<3;k++)q(tone(c.cloth,.64+.24*Math.cos(j*1.71)+k*.105),[a[k],b[k],b[k+1],a[k+1]],"fabric");
   }
   bx(q,c.iron,x-.05,X+.05,z-.023,z+.042,h+.013,h+.045,"fixture");
   if(quality!=="low")for(let j=0;j<8;j++){
     const a=x+(X-x)*j/8;
     zface(q,tone(c.iron,1.08),a,a+.018,h-.027,h+.017,z-.025,"fixture");
   }
  }
  else if(quality!=="low"){
   for(const y of [.18,h-.10])zface(q,tone(c.wood,1.20),x,X,y,y+.025,z-.004,"fixture");
  }
 }
 for(const id of ["curtain","east","records"]){
  const a=Space.pos(id),{x,z}=a;
  bx(q,tone(c.iron,.78),x-.03,x+.03,z-.031,z+.031,2.38,H,"fixtureLight");
  bx(q,c.iron,x-.176,x+.176,z-.155,z+.155,2.33,2.42,"fixtureLight");
  const n=quality==="low"?8:15;
  for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n,
     r=(a,d,y)=>P(x+Math.cos(a)*d,y,z+Math.sin(a)*d*.77);
    q(tone(c.iron,.70+.31*Math.sin(a)+.12),[r(a,.223,2.323),r(b,.223,2.323),r(b,.073,2.49),r(a,.073,2.49)],"fixtureLight");
    q(tone(c.lamp,.81+.19*Math.abs(Math.sin(a))),[r(a,.218,2.321),r(b,.218,2.321),r(b,0,2.317),r(a,0,2.317)],"fixtureLight");
  }
  bx(q,tone(c.lamp,1.15),x-.038,x+.038,z-.031,z+.031,2.286,2.341,"fixtureLight");
 }
 for(const id of ["east","wet","alcove"]){
  if(id===s.closed)continue;
  const {x,z}=Space.bellPoint(id);
  bx(q,tone(c.wood,.65),x+.069,x+.176,z-.055,z+.077,.012,1.57,"fixture");
  bx(q,tone(c.wood,.80),x+.004,x+.202,z-.15,z+.166,.012,.074,"fixture");
  bx(q,c.iron,x-.06,x+.18,z-.047,z+.050,1.33,1.385,"fixture");
  bx(q,tone(c.brass,.86),x-.018,x+.020,z-.025,z+.025,1.20,1.34,"fixture");
  if(id!==s.liveBell){
   for(let j=0;j<(quality==="low"?7:12);j++){
    const count=quality==="low"?7:12,a=j*2*Math.PI/count,b=(j+1)*2*Math.PI/count;
    const v=(u,r,y)=>P(x+Math.cos(u)*r,y,z+Math.sin(u)*r);
    q(tone(c.cloth,1.05+.48*Math.cos(j*1.67)),[v(a,.164,1.028+(j%3)*.018),v(b,.164,1.033+((j+1)%3)*.018),v(b,.107,1.215),v(a,.107,1.215)],"wrapped clapper");
   }
  }else{
   bx(q,tone(c.brass,.77),x-.008,x+.008,z-.007,z+.007,.81,1.082,"fixture");
   bx(q,tone(c.brass,.83),x-.023,x+.023,z-.018,z+.022,.78,.815,"fixture");
  }
  const n=quality==="low"?8:16,O=P(x,1.07,z);
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;
   const v=(u,r,y)=>P(x+Math.cos(u)*r,y,z+Math.sin(u)*r);
   q(tone(c.brass,.60+.22*Math.sin(a)+.18),[v(a,.15,1.07),v(b,.15,1.07),v(b,.102,1.21),v(a,.102,1.21)],"bell");
   q(tone(c.dark,.91),[v(a,.15,1.071),v(b,.15,1.071),O,O],"bell");
  }
 }
 // The service door plates and handles live on their door slabs.
 for(const e of [
  {back:true,a:-.47,b:.47,depth:-1.08}, {back:false,a:-.45,b:.45,depth:8.075}
 ]){
   const face=(a,b,y,Y,d,ink)=>e.back?zface(q,ink,a,b,y,Y,d,"portal"):xface(q,ink,a,b,y,Y,d,"portal");
   const n=e.back?1:-1;
   face(e.a-.084,e.b+.084,0,2.21,e.depth,c.wood);
   face(e.a,e.b,.018,2.14,e.depth+n*.010,tone(c.wood,.54));
   for(let j=1;j<5;j++){const x=e.a+.01+j*(e.b-e.a)/5;
     face(x,x+.01,.055,2.11,e.depth+n*.015,tone(c.wood,.35));
   }
   face(-.15,.164,1.62,1.739,e.depth+n*.018,c.iron);
   for(let j=0;j<(e.back?2:3);j++)face(-.09+j*.054,-.059+j*.054,1.652,1.706,e.depth+n*.021,c.brass);
   face(.26,.40,.91,.958,e.depth+n*.032,c.brass);
 }
 // Wet trail and scuffed staining laid into the floor, never over a wall.
 for(const key of ["wet","curtain","riser","records"]){
  if(key===s.closed)continue;
  const {x,z}=Space.pos(key),ox=x+(key==="records"?-.63:-.29),oz=z+.56;
  const count=quality==="high"?34:quality==="medium"?16:7;
  const wet=key==="wet";
  for(let i=0;i<count;i++){
    const k=i*.344,tr=.015+(i*37%12)*.004;
    const u=ox+Math.sin(k*4)*(.05+i*.011),v=oz-(i*11%59)*.013;
    floor(q,wet?tone([.20,.075,.057],.74+(i%5)*.11):tone([.186,.083,.072],.71+(i%5)*.08),u,u+tr,v,v+tr*.66,.004,"floor");
  }
 }
 // Copper return-wheel at the side passage. The housing stays fixed when
 // the wall takes the passage; the evidence drawer is power-independent.
 for(const Z of [2.47,2.53])bx(q,c.iron,-.14,-.09,Z,Z+.014,.87,1.15,"crank");
 const wheel=P(-.15,1.12,2.54),wr=.112;
 for(let i=0;i<12;i++){
  const u=i*Math.PI/6,v=(i+1)*Math.PI/6;
  const w=(a,n)=>P(wheel.x, wheel.y+Math.cos(a)*wr*n,wheel.z+Math.sin(a)*wr*n);
  q(s.closed?c.dark:c.brass,[w(u,1),w(v,1),w(v,.74),w(u,.74)],"crank");
 }
 const f=Space.pos("records");
 bx(q,c.wood,f.x-.41,f.x+.40,3.56,3.80,.82,1.08,"fixture");
 for(let i=0;i<3;i++){
  const y=.36+i*.21;
  zface(q,tone(c.wood,.62+i*.062),1.324,2.087,y,y+.113,3.554,"fixture");
  bx(q,c.brass,1.65,1.76,3.529,3.553,y+.039,y+.057,"fixture");
 }
 for(const id of ["wet","curtain","records"]){
  if(id===s.closed)continue;
  const {x,z}=Space.pos(id);
  const n=quality==="low"?3:quality==="medium"?7:12;
  for(let j=0;j<n;j++){
   const a=x-.78+(j*13%11)*.013,b=z+.19+(j*31%59)*.011;
   const ink=j%3===0?[.39,.313,.23]:j%3===1?[.27,.23,.20]:[.213,.19,.145];
   q(ink,[P(a,.008,b),P(a+.088,.011,b-.025),P(a+.121,.010,b+.054),P(a+.01,.024,b+.052)],"litter");
  }
 }
 if(!s.found){
  floor(q,tone(c.brass,1.48),f.x-.09,f.x+.12,3.62,3.73,1.084,"bill");
  for(let i=0;i<3;i++)floor(q,c.wood,f.x-.07,f.x+.095-i*.014,3.638+i*.023,3.643+i*.023,1.085,"bill");
 }
 if(s.closed==="wet")xface(q,tone(c.wood,1.05),2.56,3.44,.018,2.26,-1.088,"folded arch");
}
return {world,dimensions,colors:c};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UsherStage;
