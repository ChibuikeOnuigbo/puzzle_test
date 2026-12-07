/* Derived from the actual Sluice footprints. Paint returns world-space
 * quads with enough metadata to test seams, floor, water and hardware. */
"use strict";
const SluiceNativeStage=(()=>{
const D=(typeof module!=="undefined"&&module.exports?require("./SluiceFooting"):SluiceFooting);
const P=(x,y,z)=>({x,y,z}),mul=(k,n)=>k.map(x=>Math.max(0,Math.min(1,x*n)));
const stone=[.217,.265,.255],wear=[.331,.318,.263],iron=[.199,.238,.226],oak=[.31,.242,.172],
 rust=[.429,.273,.176],copper=[.527,.409,.274],wet=[.154,.239,.248],blood=[.335,.112,.083],dark=[.074,.105,.107];
const zface=(q,c,x,X,y,Y,z,k)=>q(c,[P(x,y,z),P(X,y,z),P(X,Y,z),P(x,Y,z)],k);
const xface=(q,c,z,Z,y,Y,x,k)=>q(c,[P(x,y,z),P(x,y,Z),P(x,Y,Z),P(x,Y,z)],k);
const deck=(q,c,x,X,z,Z,y,k)=>q(c,[P(x,y,z),P(X,y,z),P(X,y,Z),P(x,y,Z)],k);
function box(q,c,x,X,z,Z,y,Y,k){
 zface(q,c,x,X,y,Y,z,k);zface(q,mul(c,.77),x,X,y,Y,Z,k);
 xface(q,mul(c,.83),z,Z,y,Y,x,k);xface(q,mul(c,.95),z,Z,y,Y,X,k);
 deck(q,mul(c,1.22),x,X,z,Z,Y,k);
}
function cells(rects){
 const x=[...new Set(rects.flatMap(r=>[r.x0,r.x1]))].sort((a,b)=>a-b),
 z=[...new Set(rects.flatMap(r=>[r.z0,r.z1]))].sort((a,b)=>a-b), out=new Map();
 for(let i=0;i+1<x.length;i++)for(let j=0;j+1<z.length;j++){
  const b=[x[i],x[i+1],z[j],z[j+1]],p={x:(b[0]+b[1])*.5,z:(b[2]+b[3])*.5};
  if(rects.some(r=>D.inside(r,p)))out.set(i+":"+j,{bounds:b,i,j});
 }
 return out;
}
const base=cells([...D.floors,D.water]),below=cells(D.floors.filter(p=>p.room!=="deck"));
const count=(q,a,b,c)=>q==="high"?a:q==="medium"?b:c;
const castBox=(x0,x1,z0,z1,y0,y1,room)=>Object.freeze({x0,x1,z0,z1,y0,y1,h:y1,room});
const highProps=Object.freeze(D.fixtures.filter(b=>b.room==="shoe bench"||b.room==="coil slide").map(b=>
 castBox(b.x0,b.x1,b.z0,b.z1,0,1.05,b.room)));
const stoneHead=castBox(-2.65,-.44,4.462,4.772,0,2.17,"culvert heads");
const occluders=Object.freeze([...highProps,stoneHead]);
const shadowCrossbar=s=>{
 const phase=Math.min(1,Math.max(0,Number.isFinite(s?.latchPose)?s.latchPose:s?.closed?1:0));
 const y=2.25-1.214*phase,z=D.gate.z;
 return castBox(-.56,.56,z-.05,z+.047,y,y+.064,"moving crossbar");
};
function slabs(map,depth){
 const covered=new Set(),out=[];
 for(const {i,j,bounds:[x,,z,]} of map.values()){
  if(covered.has(i+":"+j))continue;
  const level=depth(map.get(i+":"+j)),okay=(a,b)=>map.has(a+":"+b)&&!covered.has(a+":"+b)&&depth(map.get(a+":"+b))===level;
  let w=i,h=j;
  while(okay(w+1,j))w++;
  outer:for(;;){for(let u=i;u<=w;u++)if(!okay(u,h+1))break outer;h++;}
  for(let u=i;u<=w;u++)for(let v=j;v<=h;v++)covered.add(u+":"+v);
  out.push({x,X:map.get(w+":"+h).bounds[1],z,Z:map.get(w+":"+h).bounds[3],level});
 }
 return out;
}
const roofDepth=({bounds:[x,,z]})=>x<-3.02?1.34:z>6.21?3.12:2.61;
const ceilingSlabs=slabs(base,roofDepth),walkSlabs=slabs(below,()=>0);
function wallSpans(){
 const scan=new Map(),out=[];
 for(const c of base.values()){
  const {bounds:[x,X,z,Z],i,j}=c,H=roofDepth(c);
  const parts=[];
  if(!base.has(i+":"+(j-1)))parts.push([zface,x,X,z,1]);
  if(!base.has(i+":"+(j+1)))parts.push([zface,x,X,Z,-1]);
  if(!base.has((i-1)+":"+j))parts.push([xface,z,Z,x,1]);
  if(!base.has((i+1)+":"+j))parts.push([xface,z,Z,X,-1]);
  for(const [face,a,b,p,n] of parts){
    const id=[face.name,p,n,H].join(":");
    if(!scan.has(id))scan.set(id,{face,p,n,H,spans:[]});
    scan.get(id).spans.push([a,b]);
  }
 }
 for(const {spans,...props} of scan.values()){
  spans.sort((a,b)=>a[0]-b[0]);
  const result=[];
  for(const cur of spans){const v=result.at(-1);if(v&&Math.abs(v[1]-cur[0])<1e-6)v[1]=cur[1];else result.push(cur.slice());}
  for(const [a,b] of result)out.push({...props,a,b});
 }
 return out;
}
const walls=wallSpans();
function grid(q,quality){
 for(const {x,X,z,Z,level} of ceilingSlabs)
  deck(q,mul(dark,.84),x,X,z,Z,level,"ceiling");
 for(const [idx,{face,a,b,p,n,H}] of walls.entries()){
   const tint=1+(idx*31%11)*.018;
   face(q,mul(stone,.73*tint),a,b,-.65,H,p,"chamber wall");
   if(b-a<.031)continue;
   const N=count(quality,8,5,3);
   for(let h=0;h<N;h++){
    const y=-.35+(H+.20)*h/N;
    face(q,mul(dark,.82+(h%3)*.08),a,b,y,y+.014,p+n*.003,"mortar course");
    const stride=.48+((h*3+idx)%4)*.08;
    for(let split=a+stride*.51;split<b-.025;split+=stride){
     face(q,mul(dark,.74),split-.005,split+.006,y,y+(H+.20)/N,p+n*.004,"vertical mortar");
    }
    if(quality==="high"&&b-a>.34){
     const g=a+.038+(b-a)*((idx*17+h*51)%67)*.013;
     face(q,mul(stone,.56),g,Math.min(b-.016,g+.018),y+.043,y+.09+(h*31%7)*.037,p+n*.005,"damp vertical grain");
    }
   }
 }
 for(const [j,{x,X,z,Z}] of walkSlabs.entries()){
  const tint=.7+(j*17)%13*.025;
  deck(q,mul(wear,.93*tint),x,X,z,Z,0,"dry footing");
  if(quality!=="low"&&X-x>.11&&Z-z>.11)for(let k=0;k<count(quality,6,3,0);k++){
   const X0=x+(X-x)*(.11+(k*7%13)*.053),Z0=z+(Z-z)*(.09+(k*3%11)*.063);
   deck(q,mul(wear,tint*(.56+(k%5)*.15)),X0,Math.min(X-.004,X0+.054),Z0,Math.min(Z-.004,Z0+.019),.0021,"dry floor wear");
  }
 }
}
const arch=(x,y,z)=>P(x,y,z);
function bevelArch(q,z,r=.60,span=.132,H=1.56){
 for(const side of [-1,1]){
  const a=side>0?r:r*-1-span,b=a+span;
  box(q,mul(stone,1.21),a,b,z-.10,z+.12,0,H,"arch pier");
  for(let i=1;i<=5;i++){
   const y=(H/6)*i;
   zface(q,mul(dark,.87),a+.001,b-.001,y,y+.012,z-.103,"pier seam");
  }
 }
 for(let j=0;j<12;j++){
  const a=Math.PI*j/12,b=Math.PI*(j+1)/12,n=(u,r,z)=>arch(r*Math.cos(u),H+r*Math.sin(u),z);
  const x=mul(stone,1+((j*13)%7)*.057);
  q(x,[n(a,r,z-.102),n(b,r,z-.102),n(b,r+span,z-.102),n(a,r+span,z-.102)],"arch brick");
  q(mul(x,.68),[n(a,r,z-.102),n(b,r,z-.102),n(b,r,z+.14),n(a,r,z+.14)],"arch depth");
  q(mul(dark,.63),[n(a,r,z-.104),n(a+.026,r,z-.104),n(a+.026,r+span,z-.104),n(a,r+span,z-.104)],"arch joint");
 }
}
function bridge(q,quality){
 const deckY=.002,rows=count(quality,18,13,10);
 for(let i=0;i<rows;i++){
  const z=2.34+1.49*i/rows,Z=z+1.49/rows-.012;
  deck(q,mul(iron,1.16+(i*53%9)*.041),-.63,.63,z,Z,deckY,"bridge tread");
  zface(q,mul(iron,1.08),-.63,.63,-.043,.005,z,"bridge lip");
  for(const x of [-.605,.605])if(quality!=="low"){
   deck(q,copper,x-.012,x+.012,z+.014,z+.031,deckY+.003,"bridge rivet");
  }
 }
 for(const liner of D.fixtures.filter(v=>v.room.includes("rail"))){
  const x=(liner.x0+liner.x1)*.5;
  for(let j=0;j<4;j++){
   const z=liner.z0+j*(liner.z1-liner.z0)/3;
   box(q,mul(iron,.88),liner.x0,liner.x1,z-.035,z+.035,0,.852,"rail foot");
   box(q,mul(copper,.73),liner.x0-.008,liner.x1+.008,z-.043,z+.043,.012,.077,"rail bolt");
  }
  box(q,mul(copper,.83),x-.034,x+.034,liner.z0,liner.z1,.838,.90,"rail top");
  box(q,iron,x-.024,x+.024,liner.z0,liner.z1,.43,.468,"rail brace");
 }
}
function toolProps(q,quality,s){
 for(const f of D.fixtures.filter(o=>!o.room.includes("rail")&&o.room!=="culvert masonry"&&o.room!=="line stand")){
  const {x0:x,x1:X,z0:z,z1:Z,room}=f,H=highProps.find(b=>b.room===room)?.y1??.46;
  box(q,oak,x,X,z,Z,0,H,"fitted prop "+room);
  for(let i=0;i<count(quality,7,4,2);i++){
   const a=x+(X-x)*(i+.12)/count(quality,7,4,2);
   zface(q,mul(oak,.52),a,a+.014,.06,H-.05,Z+.002,"wood splits");
  }
  deck(q,mul(iron,1.16),x+.05,X-.05,z+.016,Z-.044,H+.014,"fitted metal rim");
 }
 box(q,mul(stone,.96),stoneHead.x0,stoneHead.x1,stoneHead.z0,stoneHead.z1,stoneHead.y0,stoneHead.y1,stoneHead.room);
 for(const a of [-2.65,-.44])box(q,mul(wear,.91),a-.015,a+.021,4.416,4.775,0,2.25,"head jamb");
 for(const [i,p] of D.slots.entries()){
  const r=.18,z=p.z,y=p.y,salt=i===s.route;
  const F=(u,b,k)=>P(p.x+b*Math.cos(u),y+b*Math.sin(u),z+k);
  for(let h=0;h<12;h++){
   const a=h*Math.PI/6,b=(h+1)*Math.PI/6;
   q(mul(iron,.79+(h*53%13)*.027),[F(a,r,-.023),F(b,r,-.023),F(b,r-.041,-.013),F(a,r-.041,-.013)],"pipe bezel");
   q(mul(salt?wet:dark,.78),[F(a,0,-.014),F(a,r-.042,-.014),F(b,r-.042,-.014),F(b,0,-.014)],"pipe throat");
  }
  for(const [j,t] of [[0,[0]],[1,[-.045,.045]],[2,[-.068,0,.068]]][i][1].entries()){
   zface(q,mul(wear,1.16),p.x+t-.008,p.x+t+.009,y+.214,y+.263,z-.026,"culvert index");
  }
  if(salt){
   const points=[
     [p.x-.14,.013,z-.12],[p.x-.055,.013,z-.16],[p.x+.028,.013,z-.22],[p.x+.105,.013,z-.36]
   ];for(let i=0;i<points.length;i++){
    const [x,y,z]=points[i];deck(q,mul(wet,1.61),x,x+.028,z,z+.039,y,"wet track");
   }
  }
 }
 const {x,z,y}=D.ring;
 box(q,kOr(iron,1.07),x-.07,x+.07,z-.053,z+.053,0,y,"line stand");
 box(q,kOr(rust,1.04),x-.21,x+.21,z-.142,z+.14,y-.018,y+.036,"line top");
 for(const [i,x] of [-1.31,-1.04].entries()){
  const worn=i===(s.edition?.face==="right"?1:0);
  box(q,worn?mul(copper,1.20):iron,x-.025,x+.026,-2.215,-1.972,1.06,1.12,"shoe test rail");
  if(worn)deck(q,mul(wear,1.38),x-.012,x+.012,-2.19,-1.99,1.122,"polished rail tell");
 }
 for(const [i,u] of [.65,.83,1.01].entries()){
  box(q,mul(iron,.83+i*.11),u-.042,u+.047,1.906,1.959,1.247,1.282,"port socket");
  for(let j=0;j<=i;j++)deck(q,copper,u-.025+j*.018,u-.014+j*.018,1.909,1.945,1.284,"port visible mark");
 }
 for(const x of [-.28,.28])box(q,mul(iron,.95),x-.024,x+.024,8.14,8.236,0,2.69,"ladder stiles");
 for(let i=0;i<9;i++)box(q,mul(copper,.94),-.28,.28,8.135,8.205,.19+i*.27,.229+i*.27,"ladder rung");
 function kOr(c,v){return mul(c,v);}
}
function water(q,quality,t,reduced,ripplesOnly=false,paintRipples=true){
 const {x0,x1,z0,z1}=D.water,y=-.54;
 if(!ripplesOnly){
  deck(q,wet,x0,x1,z0,z1,y,"canal water");
  // Tie the canal banks to their own masonry down to the water plane.
  // These are below the walkable footing, not extra collision walls.
  for(const [z,n] of [[z0,1],[z1,-1]])for(let i=0;i<9;i++){
   const a=x0+(i/9)*(x1-x0),b=x0+((i+1)/9)*(x1-x0);
   zface(q,mul(stone,.74+(i%4)*.06),a+.003,b-.003,y-.022,-.007,z,"canal retaining wall");
   zface(q,mul(wet,1.33),a,b,y+.028,y+.084,z+n*.003,"waterline stain");
   zface(q,mul(dark,.81),a,b,-.204,-.192,z+n*.003,"canal mortar");
  }
 }
 const N=paintRipples?count(quality,32,12,5):0,speed=reduced?0:(t||0)*.64;
 for(let i=0;i<N;i++){
  const center=x0+.29+(i*137%545)*.009,phase=i*.917;
  const z=z0+.097+(i*97%94)*.011;
  const k=.5+.5*Math.sin(speed+phase),len=.12+(i*13%21)*.019;
  const color=mul(wet,.92+k*.52);
  deck(q,color,Math.max(x0,center-.08*k),Math.min(x1-.01,center+len),z,Math.min(z1-.006,z+.014+k*.012),y+.003,"surface ripple");
 }
 for(let i=0;i<(ripplesOnly?0:count(quality,9,5,2));i++){
  const x=-2.85+(i*39%108)*.052,z=3.62+(i*43%25)*.009;
  deck(q,mul(blood,.54),x,x+.047,z,z+.026,.003,"old wet trace");
 }
}
function movingCoil(q,s,qMode){
 if(!s.assembled||s.escaped)return;
 const time=s.lured?Math.min(1,s.progress):0,side=s.edition?.face==="right"?-.067:.067;
 const x=s.lured?.88-(s.edition.port+1)*.30*time:1.53+side,z=s.lured?1.95+time*2.20:-1.701,y=s.lured?1.24-.36*time:1.125;
 const rings=count(qMode,17,12,8),r=s.lured?.112:.119;
 // A slide travels along the long axis: the brass contact stays with the
 // spool and the slot does not move, including if the player looks around.
 for(let i=0;i<rings;i++){
  const a=i*Math.PI*2/rings,b=(i+1)*Math.PI*2/rings,
   v=(t,n,k)=>P(x+Math.cos(t)*r*n,y+Math.sin(t)*r*n,z+k);
  q(mul(copper,.79+.20*Math.sin(a)),[v(a,1,-.021),v(b,1,-.023),v(b,.71,-.026),v(a,.71,-.025)],"spool lip");
  if(qMode==="high")q(mul(rust,.87+.11*Math.cos(a)),[v(a,1,-.021),v(b,1,-.023),v(b,1,.039),v(a,1,.039)],"coil turn");
 }
}
function grille(q,s){
 const z=D.gate.z;
 for(const x of [-.57,.52])box(q,mul(iron,1.07),x,x+.05,z-.08,z+.15,0,2.19,"grille jamb");
 for(let j=0;j<8;j++){
  const a=-.53+j*.147,dy=1.77*(1-(s.latchPose??(s.closed?1:0)));
  box(q,mul(iron,1.03+(j%4)*.013),a,a+.031,z-.026,z+.025,dy+.008,Math.min(dy+2.0,2.608),"moving grille picket");
 }
 const beam=shadowCrossbar(s),y=beam.y0;
 box(q,mul(iron,.74),beam.x0,beam.x1,beam.z0,beam.z1,y,beam.y1,beam.room);
 // Lock and handle are on the moving grille, never fixed in its open reveal.
 box(q,copper,.26,.42,z+.035,z+.065,y-.067,y-.016,"moving latch block");
 box(q,rust,.299,.392,z+.052,z+.093,y-.047,y-.028,"moving latch grip");
}
function build(s,q,quality,dynamic=false,animateWater=dynamic){
 grid(q,quality);
 // The maintenance pocket has a lower ceiling. Close the actual
 // height transition above the mouth, without filling the crawl space.
 xface(q,mul(stone,.83),1.333,2.447,1.34,2.61,-3.018,"low pocket lintel");
 bridge(q,quality);bevelArch(q,.48,.55,.12,1.51);
 bevelArch(q,4.71,.57,.10,1.54);
 toolProps(q,quality,s);
 for(const [x,z,y] of [[-.32,-2.3,2.28],[-.54,1.26,2.21],[.13,6.59,2.48]]){
  box(q,mul(iron,.72),x-.026,x+.026,z-.022,z+.027,y+.11,z>6.3?3.1:2.61,"lamp neck");
  for(let i=0;i<count(quality,16,12,8);i++){
   const n=count(quality,16,12,8),a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
   const at=(s,r,y)=>P(x+r*Math.cos(s),y,z+r*.84*Math.sin(s));
   q(mul(iron,.86+.19*Math.sin(a)),[at(a,.198,y),at(b,.198,y),at(b,.054,y+.16),at(a,.054,y+.16)],"lamp hood");
   q(mul(copper,1.22),[at(a,0,y-.01),at(a,.175,y-.009),at(b,.175,y-.009),at(b,0,y-.01)],"lamp source");
  }
 }
 water(q,quality,0,true,false,!animateWater);
 if(!dynamic)grille(q,s);
}
return {build,water,grille,movingCoil,base,below,occluders,shadowCrossbar};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SluiceNativeStage;
