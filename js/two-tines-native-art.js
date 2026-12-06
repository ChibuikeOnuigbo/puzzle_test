/* Solid furniture and clear contact points for the original resonance puzzle.
 * High adds mesh detail; Low leaves every usable tool and clue in place. */
"use strict";
const TwoTinesNativeArt=((S,M)=>{
 const iron=[.23,.238,.216],brass=[.594,.423,.236],patina=[.351,.389,.27],ivory=[.665,.579,.441],
  wood=[.408,.261,.159],plaster=[.376,.362,.314],brick=[.293,.287,.276],
  floor=[.236,.243,.218],dark=[.135,.130,.124],ink=[.167,.109,.087];
 const metals=[[.402,.420,.429],[.582,.395,.216],[.374,.288,.244]];
 const lights=Object.freeze([
  DreamPracticalLight.config({x:-.04,y:2.60,z:-.17,zone:[-2.22,2.22,-2.80,3.25],level:.92,phase:.82,tint:[1,.79,.57]}),
  DreamPracticalLight.config({x:-.48,y:2.57,z:5.64,zone:[-2.22,2.22,3.61,6.82],level:.72,phase:1.15,tint:[.91,.78,.62]}),
  DreamPracticalLight.config({x:1.33,y:1.92,z:6.98,zone:[-2.22,2.22,3.61,6.82],level:.80,phase:0,axis:[-.21,-.29,-.91],tint:[.47,.67,.93],steady:true})
 ]);
 const dim=(c,m)=>c.map(v=>v*m),left=-2.22,right=2.22,ceiling=2.79;
 function rods(s,t,quad){
  const tremor=t>0&&t<.65?Math.sin(t*113)*.004*Math.exp(-4*t):0;
  for(const [i,y] of [1.303,1.239].entries()){
   const c=i===0?dim(iron,1.39):s.material===null?dim(iron,.93):metals[s.material];
   const x=-.855,X=.382,z=.565,Z=.628,n=y+(i===0?-tremor:tremor),h=n+.027;
   quad(c,[x,h,z],[X,h,z],[X,h,Z],[x,h,Z]);
   for(const [a,b,d,f] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])
    quad(dim(c,a===d?.70:.76),[a,n,b],[d,n,f],[d,h,f],[a,h,b]);
   quad(dim(c,1.26),[x+.022,h+.003,z+.007],[X-.005,h+.003,z+.007],[X-.005,h+.003,z+.026],[x+.022,h+.003,z+.026]);
  }
 }
 function build(e,s,q,cloth=false,staticForks=true){
  const pos=[],color=[],hi=q==="high",mid=q!=="low";
  const tri=(c,a,b,d)=>{for(const p of [a,b,d]){pos.push(...p);color.push(...c);}};
  const quad=(c,a,b,d,f)=>{tri(c,a,b,d);tri(c,a,d,f);};
  function box(c,x,y,z,X,Y,Z){
   quad(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
   for(const [a,b,d,f] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])
    quad(dim(c,a===d?.70:.84),[a,y,b],[d,y,f],[d,Y,f],[a,Y,b]);
  }
  function bar(c,x,y,z,X,Y,Z,w=.008){
   const angle=Math.atan2(Y-y,X-x),a=-w*Math.sin(angle),b=w*Math.cos(angle);
   quad(c,[x+a,y+b,z],[X+a,Y+b,Z],[X-a,Y-b,Z],[x-a,y-b,z]);
  }
  function disc(x,y,z,r,body,edge,n=16,h=.038){
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,pt=(v,w,d)=>[x+w*Math.cos(v),y+w*Math.sin(v),z+d];
    quad(dim(edge,.70+i%5*.098),pt(a,r,0),pt(b,r,0),pt(b,r,-h),pt(a,r,-h));
    quad(edge,pt(a,r,-h),pt(b,r,-h),pt(b,r*.81,-h-.002),pt(a,r*.81,-h-.002));
    tri(body,pt(a,r*.813,-h-.001),pt(b,r*.813,-h-.001),[x,y,z-h-.001]);
   }
  }
  function surface(c,x,z,w,d,y){
   quad(c,[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]);
  }
  for(const [id,b] of Object.entries(S.rooms)){
   const {x0,x1,z0,z1}=b;
   box(floor,x0,-.028,z0,x1,0,z1);box(dim(plaster,.64),x0,ceiling,z0,x1,ceiling+.033,z1);
   box(plaster,x0-.034,0,z0,x0,ceiling,z1);box(dim(plaster,.92),x1,0,z0,x1+.029,ceiling,z1);
   for(let j=0;j<Math.ceil((z1-z0)/.50);j++){
    const z=z0+.02+j*.50,Z=Math.min(z+.474,z1-.03);
    if(z>=Z)continue;
    for(let i=0;i<8;i++){
     const x=x0+.01+i*.55,X=Math.min(x+.528,x1-.01);
     box(dim(floor,.75+((j*5+i*19)%11)*.038),x,.0008,z,X,.005,Z);
    }
   }
   for(const yy of [.102,.785,2.56]){
    box(dim(wood,yy>.78?.70:.56),x0+.004,yy,z0+.021,x0+.064,yy+.065,z1-.024);
    box(dim(wood,yy>.78?.69:.49),x1-.052,yy,z0+.02,x1-.003,yy+.055,z1-.023);
   }
   if(mid)for(let i=0;i<(hi?91:35);i++){
    const z=z0+.075+(i*53%197)/198*(z1-z0-.155),y=.16+(i*29%179)/189*2.55,side=i%4!==0;
    const x=side?x0+.005:x1-.012;
    box(dim(plaster,.70+i%7*.063),x,y,z,x+.005,y+.008+(i%4)*.007,Math.min(z+.04+i%3*.039,z1));
   }
  }
  box(plaster,left,0,-2.83,right,ceiling,-2.80);
  const d=S.door,w=S.shutter;
  box(floor,d.x0,-.02,d.z0,d.x1,0,d.z1);
  for(const [a,b] of [[left,d.x0],[d.x1,right]])box(plaster,a,0,d.z0,b,ceiling,d.z1);
  box(plaster,d.x0,2.32,d.z0,d.x1,ceiling,d.z1);
  for(const x of [d.x0,d.x1])box(dim(wood,.67),x-.054,0,d.z0-.037,x+.056,2.335,d.z1+.038);
  box(wood,d.x0-.065,2.32,d.z0-.038,d.x1+.061,2.421,d.z1+.043);
  box(dim(brass,.71),d.x0,.007,d.z0-.031,d.x1,.017,d.z1+.012);
  // The skyline is beyond the window opening. No light-painted wall rectangle.
  for(const [a,b] of [[left,w.x0],[w.x1,right]])box(brick,a,0,w.z,b,ceiling,w.z+.046);
  box(brick,w.x0,0,w.z,w.x1,w.lo,w.z+.046);box(brick,w.x0,w.hi,w.z,w.x1,ceiling,w.z+.046);
  box([.104,.171,.230],w.x0-.15,.64,w.z+.535,w.x1+.25,2.77,w.z+.559);
  disc(1.55,2.17,w.z+.525,.144,[.729,.750,.691],[.518,.595,.611],mid?20:10,.006);
  for(const v of [w.lo-.035,1.718,w.hi-.036])box(dim(wood,.72),w.x0-.061,v,w.z-.092,w.x1+.076,v+.078,w.z+.063);
  for(const x of [w.x0-.026,1.314,w.x1-.028])box(dim(wood,.69),x,w.lo,w.z-.085,x+.062,w.hi,w.z+.060);
  if(mid)for(let i=0;i<(hi?25:12);i++){
   const x=w.x0+.09+i*93%116*.011,y=w.lo+.085+i*71%106*.0105,z=w.z+.015;
   if(Math.abs(x-1.314)<.064||Math.abs(y-1.76)<.061)continue;
   bar([.213,.315,.385],x,y,z,x+.006,y-.068-(i%4)*.013,z,.0037);
  }
  for(const l of lights.slice(0,2)){
   box(iron,l.x-.014,l.y,l.z-.016,l.x+.016,ceiling,l.z+.016);
   const n=mid?16:8;
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,at=(v,r,h)=>[l.x+r*Math.cos(v),l.y+h,l.z+r*Math.sin(v)];
    quad(dim(patina,.68+(i%5)*.095),at(a,.061,.112),at(b,.061,.112),at(b,.188,0),at(a,.188,0));
    tri([.887,.676,.371],at(a,.123,-.010),at(b,.123,-.010),[l.x,l.y-.018,l.z]);
   }
  }
  // Bench: end grain, true aprons and four independent foot contacts.
  const b=S.table;
  surface(dim(floor,.57),-.17,.765,1.01,.58,.0065);
  box(wood,b.x0,.894,b.z0,b.x1,1.006,b.z1);
  for(let i=0;i<5;i++){
   const z=b.z0+.017+i*.192;box(dim(wood,.79+i*.074),b.x0+.018,1.006,z,b.x1-.019,1.014,z+.179);
  }
  for(const x of [b.x0+.097,b.x1-.234])for(const z of [b.z0+.115,b.z1-.214]){
   box(dim(wood,.67),x,0,z,x+.12,.914,z+.108);
   box(dim(iron,.66),x-.025,.008,z-.023,x+.145,.066,z+.127);
  }
  box(dim(wood,.75),b.x0+.067,.745,b.z0+.09,b.x1-.069,.918,b.z0+.174);
  box(dim(wood,.69),b.x0+.098,.323,b.z0+.155,b.x1-.103,.395,b.z0+.253);
  if(mid) for(let i=0;i<(hi?48:20);i++){
   const x=b.x0+.031+i*37%117*.012,z=b.z0+.026+i*79%83*.0111;
   box(dim(wood,.49+i%6*.11),x,1.015,z,Math.min(x+.18+i%7*.033,b.x1),1.017,z+.0038);
  }
  box(dim(wood,.65),-.989,1.017,.429,.79,1.121,.843);
  box(dim(brass,.65),-.842,1.119,.465,.411,1.151,.568);
  for(const x of S.rail)box(dim(iron,.68),x-.007,1.148,.469,x+.006,1.153,.512);
  const cx=S.rail[s.slot];
  box(brass,cx-.057,1.143,.494,cx+.054,1.384,.711);
  box(dim(brass,.77),cx-.076,1.372,.545,cx+.077,1.417,.632);
  const wave=s.checked&&s.material!==null?M.measure(e,s):null;
  if(staticForks)rods(s,0,quad);
  const strike=S.strike;box(iron,strike.x-.083,1.092,.525,strike.x+.065,1.368,.723);
  disc(strike.x,1.338,.528,.061,dim(brass,.88),brass,mid?16:9);
  // Three actual stock tongues. Space beneath a heel draws the matching shape.
  for(const [i,u] of S.material.entries()){
   box(dim(wood,.64),u.x-.127,1.017,.266,u.x+.125,1.041,.447);
   box(metals[i],u.x-.089,1.042,.281,u.x+.087,1.061,.389);
   const a=[[-.073,.074],[-.074,-.024,.021,.075],[-.080,-.063,.065,.081]][i];
   for(let j=0;j<a.length;j+=2)box(metals[i],u.x+a[j],1.043,.267,u.x+a[j+1],1.065,.283);
  }
  const {x:rx,y:ry,z:rz}=S.take;
  box(dim(wood,.65),rx-.105,1.13,rz,rx+.108,1.435,rz+.101);
  box(ivory,rx-.086,1.166,rz-.008,rx+.082,1.403,rz+.001);
  for(const y of [1.161,1.401])box(iron,rx-.116,y,rz-.027,rx+.112,y+.032,rz+.069);
  if(mid)for(let i=0;i<8;i++)bar(dim(ivory,.69),rx-.069,1.19+i*.026,rz-.010,rx+.073,1.19+i*.026,rz-.010,.0016);
  if(wave){
   const amp=wave.picture===0?0:wave.picture===1?.010:Math.min(.043,wave.picture*.0059);
   for(let i=1;i<40;i++){
    const v=j=>ry+Math.sin(j*.107*wave.picture)*amp;
    bar(ink,rx-.067+(i-1)*.0034,v(i-1),rz-.014,rx-.067+i*.0034,v(i),rz-.014,.0029);
   }
  }
  const phase=[0,Math.PI*.5,Math.PI,Math.PI*1.5];
  function wheel(p,r,angle){
   disc(p.x,p.y,p.z,r,dim(iron,.79),brass,mid?22:12);
   for(const a of phase)bar(ivory,p.x+Math.sin(a)*r*.83,p.y+Math.cos(a)*r*.83,p.z-.042,p.x+Math.sin(a)*r*.94,p.y+Math.cos(a)*r*.94,p.z-.042,.0028);
   const a=phase[angle];bar(ivory,p.x,p.y,p.z-.046,p.x+Math.sin(a)*r*.72,p.y+Math.cos(a)*r*.72,p.z-.046,r*.068);
  }
  const h=S.dial;
  box(dim(wood,.69),h.x-.087,1.015,h.z-.010,h.x+.082,h.y+.091,h.z+.047);
  wheel(h,.128,e.phase);wheel(S.turn,.098,s.phase);
  // Bench end cover: the old potting cloth lifts along an attached edge.
  const c=S.planter;
  box(patina,c.x0,.612,c.z0,c.x1,1.076,c.z1);
  box([.211,.19,.122],c.x0+.046,1.077,c.z0+.047,c.x1-.046,1.092,c.z1-.047);
  for(const x of [c.x0+.025,c.x1-.091])for(const z of [c.z0+.065,c.z1-.118])box(dim(wood,.55),x,0,z,x+.053,.702,z+.059);
  const stain=[.215,.061,.052];
  if(mid){
   for(let i=0;i<31;i++){
    const v=i*2.399,p=.10+i*.009, x=c.x1+.087+Math.cos(v)*p,z=c.z0-.58+Math.sin(v)*p*.86;
    surface(dim(stain,.61+i%6*.083),x,z,.006+i%5*.009,.009+i%4*.013,.010);
   }
   for(let i=0;i<(hi?17:7);i++){
    const x=c.x0+.073+i*41%42*.0107,z=c.z0+.123+i*19%52*.012;
    tri(dim(patina,.72+i%7*.095),[x,1.065,z],[x+.042,1.092,z+.021],[x-.018+i%4*.023,1.25+i%5*.028,z+.068]);
   }
  }
  const r=S.rest;
  if(cloth){quad(ivory,[r.x-.124,1.078,r.z-.131],[r.x+.119,1.078,r.z-.131],[r.x+.139,1.328,r.z+.092],[r.x-.139,1.328,r.z+.092]);}
  else{quad(dim(ivory,.53),[r.x-.137,1.085,r.z+.073],[r.x+.138,1.085,r.z+.073],[r.x+.126,.901,r.z-.039],[r.x-.134,.929,r.z-.063]);}
  for(let j=0;j<6;j++)bar(stain,r.x-.07+j*.025,1.079,r.z-.124,r.x-.062+j*.026,1.082,r.z-.065+j%3*.012,.005);
  const cb=S.cabinet;box(dim(wood,.65),cb.x0,0,cb.z0,cb.x1,1.84,cb.z1);
  box(dim(wood,.79),cb.x1-.038,1.776,cb.z0-.037,cb.x1+.025,1.848,cb.z1+.035);
  for(const y of [.42,.83,1.24])box(dim(brass,.75),cb.x1-.022,y,cb.z0+.31,cb.x1+.028,y+.039,cb.z0+.51);
  // Shelf: imprinted heel and clamp stop are both at their working height.
  const L=S.ledge;
  box(wood,L.x0,.879,L.z0,L.x1,1.035,L.z1);
  for(const x of [L.x0+.08,L.x1-.18])for(const z of [L.z0+.065,L.z1-.13])
   box(dim(wood,.59),x,0,z,x+.085,.927,z+.071);
  const l=S.ledgerClue;
  box(wood,-1.747,1.159,6.458,.013,1.634,6.613);
  box(dim(patina,.69),-1.713,1.212,6.429,-.016,1.592,6.473);
  const x=-1.445,y=1.427,z=6.418;
  box(dim(ivory,.53),x-.147,y-.097,z,x+.147,y+.085,z+.008);
  box(dark,x-.11,y-.029,z-.005,x+.11,y+.046,z-.001);
  const f=[[-.111,.112],[-.11,-.028,.033,.112],[-.11,-.087,.082,.111]][e.material];
  for(let j=0;j<f.length;j+=2)box(dark,x+f[j],y-.067,z-.007,x+f[j+1],y-.025,z);
  box(iron,-1.204,1.277,z,-.13,1.333,z+.008);
  for(let i=0;i<8;i++){
   const x=-1.136+i*.134;
   const c=i===e.slot?ivory:dim(patina,.76);
   box(c,x-.011,1.284,z-.006,x+.011,1.326,z);
  }
  box(dim(ivory,.71),l.x-.154,1.415,z,l.x+.122,1.522,z+.008);
  for(let i=0;i<21;i++){
   const Y=j=>1.466+Math.sin(j*.44)*.025;
   bar(ink,l.x-.137+i*.011,Y(i),z-.007,l.x-.137+(i+1)*.011,Y(i+1),z-.007,.0021);
  }
  return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 return Object.freeze({build,lights,rods});
})(TwoTinesSpace,TwoTines);
