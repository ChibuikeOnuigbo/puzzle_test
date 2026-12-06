/* The wheel, rail and handle models run in the room's depth buffer. */
"use strict";
const ReturnedServingsNativeArt=((S,M)=>{
 const shade=(c,k)=>c.map(x=>x*k),wood=[.46,.31,.205],dark=[.224,.169,.124],wall=[.366,.343,.302],
  floor=[.327,.289,.254],rim=[.59,.541,.411],brass=[.65,.48,.29],iron=[.31,.287,.253],paper=[.62,.536,.404];
 const food=[[.38,.38,.205],[.57,.371,.19],[.41,.19,.134]];
 const lights=[
  DreamPracticalLight.config({x:-.32,y:2.52,z:-4.20,zone:[-1.4,1.4,-5.62,-3.03],level:.76,phase:.28}),
  DreamPracticalLight.config({x:.13,y:2.56,z:1.15,zone:[-1.67,1.67,-2.74,3.8],level:.91,phase:1.2}),
  DreamPracticalLight.config({x:1.58,y:1.87,z:5.21,zone:[-1.4,1.4,4.09,6.68],level:.86,phase:0,axis:[-.96,-.28,.035],tint:[.47,.62,.87],steady:true})
 ];
 function model(s,e,q,visualZ=S.stops[s.station]){
  const points=[],col=[],hi=q==="high",mid=q!=="low";
  function face(c,a,b,d,f){for(const v of [a,b,d,a,d,f]){points.push(...v);col.push(...c);}}
  function box(c,x,y,z,X,Y,Z){
   face(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
   for(const [a,b,d,f] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])
    face(shade(c,.73),[a,y,b],[d,y,f],[d,Y,f],[a,Y,b]);
  }
  function flat(c,set,y){const v=set.map(([x,z])=>[x,y,z]);face(c,...v);}
  function ring(x,z,y,r,inr,outer,inner,n){
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
    const at=(k,R,h)=>[x+Math.cos(k)*R,h,z+Math.sin(k)*R];
    face(shade(outer,.86+(i%5)*.046),at(a,r,y),at(b,r,y),at(b,inr,y-.012),at(a,inr,y-.012));
    face(inner,at(a,inr,y-.012),at(b,inr,y-.012),[x,y-.016,z],[x,y-.016,z]);
   }
  }
  for(const [id,{x0,x1,z0,z1}] of Object.entries(S.rooms)){
   box(floor,x0,-.03,z0,x1,0,z1);box(shade(wall,.68),x0,2.76,z0,x1,2.80,z1);
   box(wall,x0-.024,0,z0,x0,2.76,z1);
   if(id===S.F){
     box(wall,x1,0,z0,x1+.03,2.76,4.71);
     box(wall,x1,0,5.79,x1+.03,2.76,z1);
     box(wall,x1,0,4.71,x1+.03,1.20,5.79);
     box(wall,x1,2.24,4.71,x1+.03,2.76,5.79);
   }else box(wall,x1,0,z0,x1+.027,2.76,z1);
   for(const x of [x0+.015,x1-.08])box(dark,x,.04,z0+.017,x+.058,.17,z1-.022);
   for(let i=1;i<6;i++){
     const y=i*.39;
     box(shade(wall,.69),x0+.002,y,z0+.02,x0+.013,y+.012,z1-.017);
     if(id!==S.F)box(shade(wall,.69),x1-.015,y,z0+.02,x1-.001,y+.012,z1-.017);
   }
   for(let z=z0+.28;z<z1;z+=.46)box(shade(floor,.59),x0+.022,.002,z,x1-.019,.004,z+.013);
   if(hi)for(let i=0;i<22;i++){
    const x=x0+.10+(i*37)%83/100*(x1-x0-.23),z=z0+.11+(i*191)%87/100*(z1-z0-.19);
    box(shade(floor,.70+i%5*.063),x,.006,z,x+.10+i%4*.035,.008,z+.012);
   }
  }
  box(wall,-1.4,0,-5.65,1.4,2.78,-5.62);
  box(wall,-1.4,0,6.68,1.4,2.78,6.71);
  for(const {x0,x1,z0,z1} of S.holes){
   box(floor,x0,-.03,z0,x1,0,z1);
   for(const [a,b] of [[-1.67,x0],[x1,1.67]])box(wall,a,0,z0,b,2.76,z1);
   box(wood,x0,2.23,z0-.035,x1,2.41,z1+.033);
   for(const x of [x0,x1])box(wood,x-.039,0,z0-.028,x+.041,2.25,z1+.025);
  }
  for(const l of lights.slice(0,2)){
   box(iron,l.x-.014,l.y,l.z-.015,l.x+.015,2.76,l.z+.015);
   box(iron,l.x-.128,l.y,l.z-.117,l.x+.132,l.y+.061,l.z+.122);
   box([.86,.68,.42],l.x-.096,l.y-.018,l.z-.091,l.x+.094,l.y+.003,l.z+.094);
  }
  // Pale sky behind the glazing, and cornicing laid over the cutout.
  box([.177,.248,.30],2.29,.52,4.10,2.33,3,6.61);
  box([.61,.64,.66],2.28,1.91,4.90,2.30,2.04,5.03);
  for(const y of [1.17,1.71,2.20])box(wood,1.383,y,4.70,1.55,y+.05,5.80);
  box(wood,1.393,1.22,5.22,1.51,2.22,5.276);
  for(const id of [S.N,S.F]){
   const b=S.shelves[id],z=(b.z0+b.z1)*.5;
   box(wood,b.x0,.87,b.z0,b.x1,.97,b.z1);
   for(const x of [b.x0+.08,b.x1-.14])for(const u of [b.z0+.078,b.z1-.134])box(dark,x,0,u,x+.082,.88,u+.078);
   if(mid)for(let i=0;i<13;i++){
    const x=b.x0+.07+(i*73)%211*.008,u=b.z0+.045+(i*41)%37*.012;
    box(shade(wood,.74+i%4*.078),x,.971,u,x+.19,.974,u+.013);
   }
   const order=id===S.N?[0,2]:[1];
   for(const i of order){
    const t=M.trays[i],x=i===1?0:i===0?-.59:.59;
    flat(shade(brass,.82),M.arms(t,e.fit[i]).map(([p,v])=>[x+p-t.cx,z+v-t.cz]),.986);
    ring(x,z,.989,.181,.161,shade(brass,.78),shade(wood,.81),mid?14:8);
    for(let k=0;k<=i;k++){
     const near=id===S.N?1:-1,xx=x+.029*k-.028,zz=z+near*.221;
     box(rim,xx,.973,zz,xx+.013,.974,zz+.029);
    }
   }
  }
  for(const x of [-.463,.463]){
   box(iron,x-.025,.003,-1.95,x+.026,.024,2.91);
   for(let i=0;i<13;i++){const z=-1.88+i*.345;box(dark,x-.076,.001,z,x+.075,.012,z+.035);}
  }
  for(const [i,z] of S.clampZ.entries())for(const side of [-1,1]){
   const x=side*.657;
   box(shade(wood,.74),x-.14,.002,z-.146,x+.14,.04,z+.16);
   box(wood,x-.072,.04,z-.069,x+.072,.85,z+.073);
   const {angle,half}=M.gates[i],flatX=side*half/Math.cos(angle);
   const v=[-.085,.085].map(t=>[flatX-Math.tan(angle)*t,z+t]);
   flat(iron,[v[0],v[1],[x+side*.185,z+.085],[x+side*.185,z-.085]],.932);
   flat(brass,[...v,[v[1][0]+side*.026,v[1][1]],[v[0][0]+side*.026,v[0][1]]],.936);
  }
  const z=visualZ;
  box(wood,-.58,.88,z-.40,.58,.99,z+.40);
  for(const x of [-.465,.465])for(const d of [-.29,.29]){
   box(dark,x-.049,.132,z+d-.041,x+.047,.90,z+d+.041);
   box(iron,x-.055,.02,z+d-.054,x+.056,.156,z+d+.055);
   box(brass,x-.058,.079,z+d-.016,x+.059,.105,z+d+.018);
   box(shade(iron,.66),x-.081,.026,z+d-.09,x+.08,.032,z+d+.09);
  }
  if(mid)for(let i=0;i<8;i++){
    const x=-.563+i*.137,u=z-.29+(i*17)%41/100;
    box(shade(wood,.73+i%4*.11),x,.991,u,x+.24,.993,u+.013);
  }
  for(const [i,t] of M.trays.entries()){
   const center=t.cz+z;
   flat(brass,M.arms(t,s.angles[i]).map(([p,v])=>[p,z+v]),1.014);
   ring(t.cx,center,1.055,.147,.108,rim,food[i],mid?18:10);
   if(hi)for(let j=0;j<13;j++){
     const a=j*1.85,r=.021+j%8*.008,x=t.cx+Math.cos(a)*r,v=center+Math.sin(a)*r;
     box(shade(food[i],.9+j%4*.145),x,1.04,v,x+.016,1.047,v+.012);
   }
  }
  for(const [n,d] of [[-1,-.27],[1,.26]]){
   const x=n*.585;
   box(iron,x-.029,.85,z+d-.076,x+.029,.991,z+d+.076);
   box(brass,x-.035,.875,z+d-.087,x+.034,.909,z+d+.085);
  }
  box(wood,1.34,.90,3.19,1.65,1.48,3.61);
  box(s.station===2?paper:iron,1.269,1.04,3.22,1.35,1.32,3.59);
  if(hi&&s.station===2)for(let i=0;i<4;i++)box(dark,1.261,1.105+i*.049,3.28,1.267,1.113+i*.049,3.49);
  return {pos:new Float32Array(points),color:new Float32Array(col)};
 }
 return Object.freeze({model,lights});
})(ReturnedServingsSpace,ReturnedServings);
