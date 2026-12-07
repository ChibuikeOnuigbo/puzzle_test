/* The paper is cut around real apertures and folded by the shared model.
 * Only the small sheet mesh moves; walls, table and peg plate stay fixed. */
"use strict";
const CreasedAddressNativeArt=((S,M)=>{
 const clay=[.389,.345,.291],wood=[.398,.279,.193],dark=[.185,.151,.128],tile=[.267,.274,.259],
  iron=[.257,.249,.221],brass=[.651,.491,.292],paper=[.697,.602,.438],pin=[.80,.650,.382],
  facing=[[.646,.539,.395],[.588,.535,.437],[.530,.478,.360]],
  backing=[[.462,.351,.269],[.441,.428,.329],[.376,.342,.252]],shade=(c,k)=>c.map(n=>n*k);
 const lights=Object.freeze([
  DreamPracticalLight.config({x:.04,y:2.62,z:-.51,zone:[-2.43,2.43,-2.91,2.93],level:.97,phase:1.08,tint:[1,.801,.565]}),
  DreamPracticalLight.config({x:-.71,y:2.59,z:5.70,zone:[-2.43,2.43,3.25,6.83],level:.77,phase:.34,tint:[.93,.82,.639]}),
  DreamPracticalLight.config({x:2.59,y:1.98,z:4.78,zone:[-2.43,2.43,3.49,6.83],level:.89,phase:0,axis:[-.93,-.25,.10],tint:[.48,.68,.93],steady:true})
 ]);
 function sheet(s,angles,quad){
  if(s.stock===null||s.filed)return;
  const r=.21,mm=M.stocks[s.stock].holes.map(p=>s.reverse?[p[1],p[0]]:p),X=M.rails[s.x],Y=M.rails[s.y];
  const sorted=(key,hinge)=>[...new Set([0,M.side,hinge,...mm.flatMap(p=>[p[key]-r,p[key]+r])])].sort((a,b)=>a-b);
  const xs=sorted(0,X),ys=sorted(1,Y),base=s.pressed?.001:.059;
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
   const x=xs[i],u=xs[i+1],y=ys[j],v=ys[j+1],c=(x+u)/2,w=(y+v)/2;
   if(mm.some(([a,b])=>Math.abs(c-a)<r&&Math.abs(w-b)<r))continue;
   const side=(s.reverse?1:0)^(c>X&&angles[0]>Math.PI*.5?1:0)^(w>Y&&angles[1]>Math.PI*.5?1:0);
   const color=shade((side?backing:facing)[s.stock],1+((i*7+j*3)%7-3)*.015),lift=base+(c>X?.0023:0)+(w>Y?.0051:0);
   const m=(n,k)=>S.project(M.fold([n,k],s.x,s.y,angles[0],angles[1]),lift);
   quad(color,m(x,y),m(u,y),m(u,v),m(x,v));
  }
 }
 function build(e,s,q,angles,paperInMesh,dress={}){
  const p=[],c=[],hi=q==="high",mid=q!=="low",H=2.80,L=-2.43,R=2.43;
  const tri=(ink,a,b,k)=>{for(const v of [a,b,k]){p.push(...v);c.push(...ink);}};
  const quad=(c,a,b,k,f)=>{tri(c,a,b,k);tri(c,a,k,f);};
  function box(c,x,y,z,X,Y,Z){
   quad(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
   for(const [a,b,d,f] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])quad(shade(c,a===d?.72:.82),[a,y,b],[d,y,f],[d,Y,f],[a,Y,b]);
  }
  function ring(cx,cz,base,r,height,outer,top,n=12){
   for(let j=0;j<n;j++){
    const a=j*Math.PI*2/n,b=(j+1)*Math.PI*2/n,at=(t,d,y)=>[cx+Math.cos(t)*d,y,cz+Math.sin(t)*d];
    quad(shade(outer,.75+j%5*.095),at(a,r,base),at(b,r,base),at(b,r*.86,base+height),at(a,r*.86,base+height));
    tri(top,[cx,base+height,cz],at(a,r*.86,base+height),at(b,r*.86,base+height));
   }
  }
  function bar(c,x,y,z,X,Y,Z,w=.005){
   const l=Math.hypot(X-x,Y-y)||1,r=(-(Y-y)/l)*w,s=(X-x)/l*w;
   quad(c,[x+r,y+s,z],[X+r,Y+s,Z],[X-r,Y-s,Z],[x-r,y-s,z]);
  }
  for(const [name,b] of Object.entries(S.rooms)){
   const {x0,x1,z0,z1}=b,stock=name===S.stock;
   box(tile,x0,-.036,z0,x1,0,z1);box(shade(clay,.70),x0,H,z0,x1,H+.035,z1);
   box(clay,x0-.041,0,z0,x0,H,z1);
   if(!stock)box(shade(clay,.91),x1,0,z0,x1+.041,H,z1);
   else{
    box(clay,x1,0,z0,x1+.041,H,4.13);box(clay,x1,0,5.36,x1+.041,H,z1);
    box(shade(clay,.83),x1,0,4.13,x1+.041,1.16,5.36);box(clay,x1,2.31,4.13,x1+.041,H,5.36);
   }
   for(const x of [L+.012,R-.054]){
    box(shade(wood,.72),x,.045,z0+.03,x+.049,.164,z1-.032);
    box(shade(wood,.65),x,.875,z0+.03,x+.049,.933,z1-.032);
   }
   for(let z=z0+.036,i=0;z<z1-.14;z+=.487,i++){
    for(let j=0;j<8;j++){
     const x=x0+.015+j*.59+(i%2?.033:0),end=Math.min(x+.571,x1-.014);
     box(shade(tile,.78+(j*11+i*9)%11*.037),x,.001,z,end,.007+(i+j)%3*.0016,Math.min(z+.469,z1-.015));
    }
   }
   if(mid)for(let i=0;i<(hi?85:32);i++){
    const z=z0+.05+i*91%221*.00448*(z1-z0-.125),y=.164+(i*83%187)*.0123,side=i%5>0;
    const x=side?x0+.003:x1-.008;
    if(stock&&!side&&z>4.13&&z<5.36&&y>1.16&&y<2.31)continue;
    box(shade(clay,.71+i%9*.052),x,y,z,x+.004,y+.009+i%4*.008,Math.min(z1-.011,z+.028+i%6*.011));
   }
  }
  box(clay,L,0,-2.949,R,H,-2.91);box(clay,L,0,6.83,R,H,6.866);
  const d=S.door;
  box(tile,d.x0,-.032,d.z0,d.x1,0,d.z1);
  for(const [x,X] of [[L,d.x0],[d.x1,R]])box(clay,x,0,d.z0,X,H,d.z1);
  box(clay,d.x0,2.30,d.z0,d.x1,H,d.z1);
  for(const x of [d.x0,d.x1])box(wood,x-.048,0,d.z0-.045,x+.049,2.35,d.z1+.045);
  box(wood,d.x0-.048,2.31,d.z0-.045,d.x1+.049,2.418,d.z1+.045);
  box(shade(dark,.77),d.x0,.008,d.z0-.043,d.x1,.018,d.z1+.041);
  // Moon/glass outside the aperture; the window has its own light and iron.
  box([.111,.188,.275],2.93,.54,3.81,2.96,3.01,5.79);
  box([.595,.647,.685],2.916,2.016,4.93,2.932,2.127,5.039);
  for(const y of [1.144,1.729,2.295])box(dark,2.40,y,4.083,2.60,y+.053,5.398);
  for(const z of [4.126,4.719,5.318])box(shade(wood,.68),2.40,1.15,z,2.57,2.32,z+.043);
  if(mid)for(let i=0;i<(hi?42:18);i++){
   const z=4.17+(i*37%106)*.0102,y=1.21+(i*59%97)*.0103;
   box([.155,.265,.338],2.493,y-.059,z,2.499,y,z+.0031);
  }
  for(const l of lights.slice(0,2)){
   box(iron,l.x-.016,l.y,l.z-.016,l.x+.017,H,l.z+.017);
   const n=mid?16:8;
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,at=(t,r,y)=>[l.x+Math.cos(t)*r,l.y+y,l.z+Math.sin(t)*r];
    quad(shade(iron,.72+i%5*.105),at(a,.059,.095),at(b,.059,.095),at(b,.196,0),at(a,.196,0));
    tri([.867,.643,.368],[l.x,l.y-.018,l.z],at(a,.136,-.010),at(b,.136,-.010));
   }
  }
  for(const [i,b] of [S.bench,S.supply].entries()){
   const y=i===0?1.071:1.026;
   box(wood,b.x0,y-.105,b.z0,b.x1,y,b.z1);
   box(shade(wood,.73),b.x0+.044,y-.265,b.z0+.065,b.x1-.043,y-.097,b.z0+.144);
   for(const x of [b.x0+.081,b.x1-.191])for(const z of [b.z0+.087,b.z1-.155]){
    box(shade(wood,.60),x,0,z,x+.10,y-.058,z+.094);
    box(shade(iron,.65),x-.016,.011,z-.018,x+.111,.056,z+.110);
   }
   box(shade(wood,.67),b.x0+.11,.37,b.z0+.151,b.x1-.12,.452,b.z0+.221);
   if(mid)for(let k=0;k<(hi?43:21);k++){
    const x=b.x0+.026+(k*53%172)/179*(b.x1-b.x0-.068),z=b.z0+.026+(k*73%129)/138*(b.z1-b.z0-.051);
    box(shade(wood,.60+k%6*.119),x,y+.0009,z,Math.min(x+.15+k%4*.028,b.x1-.013),y+.0029,z+.005);
   }
  }
  const rack=S.cabinet;
  box(shade(wood,.58),rack.x0,0,rack.z0,rack.x1,2.019,rack.z1);
  for(const y of [.104,1.21,1.96])box(wood,rack.x1-.038,y,rack.z0-.026,rack.x1+.027,y+.065,rack.z1+.031);
  const pallet=S.pallet,deck=S.palletTop;
  const oak=[.246,.164,.111],mat=[.437,.341,.238],rust=[.322,.137,.099],soak=[.285,.139,.119];
  for(const z of [pallet.z0,pallet.z1-.095])box(shade(oak,.72),pallet.x0,0,z,pallet.x1,.084,z+.095);
  for(let k=0;k<4;k++){
   const z=pallet.z0+k*.245,z1=k===3?pallet.z1:z+.221;
   box(shade(oak,.85+k%3*.12),pallet.x0,.084,z,pallet.x1,deck,z1);
   if(mid)for(let i=0;i<(hi?7:3);i++){
    const v=z+.019+i*(z1-z-.036)/(hi?7:3);
    box(shade(oak,.66+i%4*.19),pallet.x0+.008,deck,v,pallet.x1-.018-(i*17%29)*.008,deck+.0018,v+.005);
   }
   for(const x of [pallet.x0+.056,pallet.x1-.050])box(shade(iron,.59),x-.008,deck,z+.067,x+.008,deck+.003,z+.078);
  }
  // Pigment follows the surface; thin pigment edges use the underlying
  // material color so the dried patches do not read as red warning arrows.
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  function absorbed(x,y,z,rx,rz,salt,pigment,host){
   const n=hi?21:mid?12:7,edge=[],inner=[];
   for(let j=0;j<n;j++){
    const a=2*Math.PI*j/n,w=.71+(j*41+salt*17)%27*.012+Math.sin(a*5+salt)*.11;
    const co=Math.cos(a),si=Math.sin(a);
    edge.push([x+co*rx*w,y,z+si*rz*w]);
    inner.push([x+co*rx*w*.77,y+.0002,z+si*rz*w*.77]);
   }
   for(let j=0;j<n;j++){
    const next=(j+1)%n;
    quad(mix(host,pigment,.29+(j*11+salt)%8*.055),edge[j],edge[next],inner[next],inner[j]);
    tri(mix(host,pigment,.68+(j*7+salt)%6*.044),[x,y+.0002,z],inner[j],inner[next]);
   }
  }
  for(const [i,b] of S.bundles.entries()){
   const {x0,x1,z0,z1,top}=b,x=x0+(x1-x0)*(.43+i*.045);
   box(shade(mat,.68+i*.08),x0,deck,z0,x1,top-.014,z1);
   const count=hi?13:mid?7:3;
   for(let j=0;j<count;j++){
    const y=deck+.008+(top-deck-.028)*(j+1)/count,r=(i*5+j*13)%11*.0018;
    box(shade(mat,.79+j%5*.095),x0+r,y,z0-.008-r,x1-r,y+.005+j%3*.001,z1+.006);
   }
   quad(shade(mat,1.13),[x0,top-.010,z0],[x1+.009,top-.003,z0+.019],[x1-.021,top-.013,z1],[x0+.011,top-.002,z1-.008]);
   absorbed(x0+(x1-x0)*.76,top+.003,z0+.088,.080,.079,i+19,shade(soak,.92),shade(mat,1.13));
   if(mid)absorbed(x0+(x1-x0)*.33,top+.003,z1-.056,.090,.051,i+37,soak,shade(mat,1.13));
   if(mid)for(let k=0;k<(hi?8:4);k++){
    const u=x0+.046+(k*14+i*19)%31*.009,l=.019+(k*17+i*5)%45*.0011;
    quad(mix(mat,soak,.55+(k%4)*.09),
      [u,deck+.018,z0-.016],[u+.017,deck+.020,z0-.016],
      [u+.010,deck+l+.029,z0-.016],[u+.004,deck+l+.021,z0-.016]);
   }
   box(rust,x-.012,deck,z0-.012,x+.013,top+.012,z1+.012);
   box(shade(iron,.75),x-.024,top+.012,z0+.040,x+.026,top+.016,z0+.073);
  }
  absorbed(-1.718,.012,1.774,.182,.124,42,shade(soak,.71),shade(tile,.91));
  absorbed(-1.615,.012,1.932,.090,.066,23,shade(soak,.73),shade(tile,.90));
  for(let i=0;i<(hi?19:mid?8:3);i++){
   const u=-1.63+i*13%31*.012,v=1.602+i*17%34*.016;
   const r=.006+(i%5)*.003;
   quad(shade(soak,.64+i%5*.07),[u-r,.012,v+r*.55],[u+r*.42,.012,v+r],
       [u+r,.012,v-r*.42],[u-.003,.012,v-r*.8]);
  }
  // All three pins are physical columns. The paper sits above them until
  // the clamp puts its coinciding holes onto the plate.
  const [px,py,pz]=S.project([0,0]);const [qx,,qz]=S.project([M.side,M.side]);
  box(iron,px-.029,py-.050,pz-.028,qx+.029,py-.007,qz+.026);
  for(const [u,v] of e.witness){
   const [x,y,z]=S.project([u,v]);
   ring(x,z,y-.008,.0114,.055,brass,pin,mid?9:6);
  }
  for(const r of M.rails){
   const [x,y,z]=S.project([r,0]),[x2,y2,z2]=S.project([0,r]);
   box(shade(brass,.57),x-.009,y-.018,z-.048,x+.008,y-.006,z-.025);
   box(shade(brass,.57),x2-.052,y2-.016,z2-.007,x2-.027,y2-.004,z2+.008);
  }
  const [u,Y,v]=S.project([M.rails[s.x],0]),[U,y,V]=S.project([0,M.rails[s.y]]);
  box(shade(brass,.72),u-.006,Y-.013,pz,u+.009,Y-.001,qz);
  box(shade(brass,.81),px,y-.011,V-.008,qx,y-.002,V+.006);
  const bits=[S.xRail,S.yRail,S.turn,S.foldX,S.foldY];
  for(const [i,p] of bits.entries()){
   const c=i<2?brass:shade(iron,1.25),{x,y,z}=p;
   box(shade(c,.69),x-.052,1.057,z-.031,x+.058,y-.015,z+.065);
   ring(x,z,y-.029,i<2?.049:.048,.048,c,shade(c,1.32),mid?11:8);
   box(shade(iron,.49),x-.003,y+.020,z-.026,x+.005,y+.022,z+.020);
  }
  const a=S.clamp;
  box(shade(brass,.73),.62,1.036,.56,1.029,1.108,.99);
  box(shade(iron,.78),.785,1.088,.688,.919,1.388,.807);
  ring(a.x,a.z,1.213,.052,.076,brass,shade(brass,1.37),mid?16:8);
  const ty=s.pressed?1.196:1.372;
  box(brass,a.x-.14,ty-.023,a.z-.057,a.x+.111,ty+.021,a.z+.043);
  box(wood,a.x+.080,ty-.028,a.z-.060,a.x+.155,ty+.036,a.z+.047);
  if(s.pressed&&!s.filed){const T=S.take;box(paper,T.x-.077,1.115,T.z-.038,T.x+.083,1.156,T.z+.049);}
  if(paperInMesh)sheet(s,angles,quad);
  // The same three asymmetric cutter shapes are visible on the stock forms.
  for(const [i,t] of S.pieces.entries()){
   box(shade(wood,.64),t.x-.24,1.027,t.z-.05,t.x+.22,1.056,t.z+.134);
   const y=1.058,z=t.z-.047,x=t.x;
   box(facing[i],x-.14,y,z,x+.154,y+.014,z+.095);
   const notch=[[-.118,.124],[-.118,-.032,.033,.124],[-.064,.124]][i];
   for(let j=0;j<notch.length;j+=2)box(facing[i],x+notch[j],y+.001,z-.023,x+notch[j+1],y+.015,z);
  }
  const x=S.slit.x,z=S.slit.z;
  box(dark,x-.691,1.175,z,x+.646,1.87,z+.105);
  box(paper,x-.649,1.219,z-.008,x+.598,1.820,z);
  for(const [u,v] of e.witness){
   const p=x-.487+u*.091,y=1.279+v*.063;
   bar(shade(iron,.74),p-.010,y,z-.013,p+.01,y,z-.013,.011);
  }
  const n=x+.399,mark=e.stock;
  box(shade(brass,.58),n-.137,1.304,z-.015,n+.139,1.653,z-.008);
  box(iron,n-.11,1.392,z-.024,n+.115,1.585,z-.017);
  for(let i=0;i<mark+1;i++)box(paper,n-.093,1.409+i*.052,z-.027,n-.044,1.434+i*.052,z-.024);
  for(const [id,b] of Object.entries(S.trays)){
   const dirty=dress[id]==="loose",clean=dress[id]==="clean",x=(b.x0+b.x1)*.5,z=(b.z0+b.z1)*.5;
   for(const u of [b.x0+.035,b.x1-.076])for(const v of [b.z0+.042,b.z1-.079])
    box(shade(wood,.75),u,0,v,u+.039,.421,v+.043);
   box(wood,b.x0,.404,b.z0,b.x1,.435,b.z1);
   box(shade(iron,.74),b.x0+.035,.436,b.z0+.048,b.x1-.029,.452,b.z1-.032);
   const scraps=dirty?(hi?24:mid?12:6):clean?1:mid?7:3;
   for(let j=0;j<scraps;j++){
    const u=dirty?-1*(j*37%51)*.014:(j*41)%22*.009-.093,v=dirty?(j*53%47)*.013-.31:(j*19)%29*.007-.09;
    const Y=dirty?.028:.454,spin=j*2.367,ix=Math.cos(spin)*(.039+j%5*.007),iz=Math.sin(spin)*(.034+j%4*.011);
    tri(shade(paper,.55+j%6*.104),[x+u,Y,z+v],[x+u+ix,Y+.004,z+v+iz],[x+u+ix*.15-.029,Y+.002,z+v+iz*.24+.036]);
   }
  }
  return {pos:new Float32Array(p),color:new Float32Array(c)};
 }
 return Object.freeze({build,sheet,lights});
})(CreasedAddressSpace,CreasedAddress);
