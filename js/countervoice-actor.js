/* Original pixel creature: terracotta breathing mask, wet potting apron,
 * bark gloves and planted boots. The distance-driven short stride and
 * large weight transfer take their rhythm from the Forge golem study. */
"use strict";
const CountervoiceActor=(()=>{
 const size=[106,156],stride=.54,TAU=2*Math.PI,states=12,bank=new Map();
 const mod=(x,n)=>((x%n)+n)%n;
 const frame=(yaw,travel,reduce=false)=>mod(Math.round(yaw/TAU*8),8)+8*(reduce||travel<=.01?0:1+Math.floor(mod(travel/stride,1)*states));
 function gait(index){
  const b=Math.floor(index/8);
  if(!b)return {lift:0,rock:0,feet:[{s:-1,x:-11,z:.8,y:0},{s:1,x:11,z:-.8,y:0}]};
  const u=(b-.5)/states,t=Math.sin(u*TAU),bob=Math.round((1-Math.cos(u*TAU*2))*1.43);
  const feet=[-1,1].map(s=>{
   const phase=mod(u+(s===1?.5:0),1),plant=s===1?.59:.66,k=Math.max(0,(phase-plant)/(1-plant));
   const w=46.8*stride*plant,d=phase<plant?w/2-stride*46.8*phase:w*(-.5+k*k*(3-2*k));
   return{s,x:s*11,z:d,y:phase<plant?0:Math.round((s>0?5:8)*Math.sin(Math.PI*k))};
  });
  return {lift:bob,rock:t*.97,feet};
 }
 function plot(index,q){
  const angle=mod(index,8)*TAU/8,c=Math.cos(angle),s=Math.sin(angle),G=gait(index),L=G.lift;
  const project=([x,y,z])=>[Math.round(53+c*x+s*z),Math.round(154-y),c*z-s*x];
  const rows=[];
  function face(fill,points,edge="#211c1b",at=0){
   const a=points.map(project),depth=a.reduce((s,p)=>s+p[2],0)/a.length+at;
   rows.push({a,depth,fill,edge,sw:1});
  }
  function line(edge,points,sw=.8,at=0){
   const a=points.map(project),depth=a.reduce((s,p)=>s+p[2],0)/a.length+at;
   rows.push({a,depth,edge,sw});
  }
  const grade=(high,low)=>q==="low"?low:high;
  const back=c<-.14,side=Math.abs(s)>.44,glaze="#82604b",seizing="#5d4539";
  for(const f of G.feet){
   const {s:n,x,y,z}=f;
   for(const d of [-1,1]){
    const Z=d*6;
    face(d>0?"#433931":"#352d29",[[x-7,72+L,Z],[x+7,71+L,Z],[x+8,29+y,z*.58+Z],[x+6,16+y,z+Z],[x-6,17+y,z+Z],[x-8,30+y,z*.58+Z]]);
    face(d>0?"#67513d":"#3c3028",[[x-7,29+y,z+Z],[x+6,29+y,z+Z],[x+8,9+y,z+Z],[x+9,2+y,z+Z+6],[x-8,2+y,z+Z+8],[x-8,10+y,z+Z]]);
    face("#302622",[[x-8,5+y,z+Z],[x+8,5+y,z+Z],[x+9,1+y,z+Z+8],[x-9,1+y,z+Z+8]]);
   }
   for(const d of [-1,1]){
    const X=x+d*6;
    face(d>0?"#4b3a2c":"#685344",[[X,29+y,z-7],[X,28+y,z+6],[X,11+y,z+8],[X,4+y,z+16],[X,1+y,z+16],[X,1+y,z-7]]);
   }
   if(c>.17)for(let j=0;j<(q==="high"?5:3);j++){
    line(j%2?"#79685a":"#aa8f6b",[[x-3,22+y-j*3,z+7],[x+2,20+y-j*3,z+7]],.8,.2);
   }
   const zHand=-z*.72;
   for(const d of [-1,1]){
    const Z=d*9;
    face(d>0?"#756951":"#514b3e",[[n*19,119+L,Z],[n*29,110+L,Z],[n*33,93+L,Z],[n*31,77+L,zHand+Z],[n*35,68+L,zHand+Z],[n*26,62+L,zHand+Z],[n*22,68+L,zHand+Z],[n*23,103+L,Z]]);
    face(d>0?"#554231":"#392d21",[[n*30,70+L,zHand+Z],[n*35,63+L,zHand+Z],[n*33,49+L,zHand+Z],[n*27,49+L,zHand+Z],[n*24,57+L,zHand+Z],[n*26,67+L,zHand+Z]]);
    if(q!=="low"){
     line("#ad9574",[[n*28,100+L,Z+.2],[n*27,87+L,Z+.2],[n*28,80+L,Z+.5]],1.5,.31);
     line("#433127",[[n*33,60+L,zHand+Z+.4],[n*31,53+L,zHand+Z+.4],[n*33,49+L,zHand+Z+.4]],1.2,.21);
    }
   }
   face("#887353",[[n*31,70+L,zHand-8],[n*31,71+L,zHand+10],[n*30,64+L,zHand+11],[n*28,63+L,zHand-9]]);
   // Pure side angles need an actual side to project. A stack of frontal
   // cutouts collapses to a strip at 90 degrees even if it looks good head-on.
   face(n<0?"#675c48":"#5f5644",[[n*22,117+L,-10],[n*22,120+L,10],[n*28,105+L,13],
    [n*32,93+L,11],[n*31,72+L,zHand+8],[n*30,69+L,zHand-8],[n*31,89+L,-11],[n*27,104+L,-12]]);
   face("#806d50",[[n*29,104+L,7],[n*32,93+L,6],[n*31,78+L,zHand+4],[n*29,87+L,zHand-1],[n*28,95+L,-1]]);
   face("#4f3e30",[[n*32,64+L,zHand-8],[n*32,66+L,zHand+8],[n*32,55+L,zHand+10],
    [n*30,48+L,zHand+6],[n*30,48+L,zHand-4],[n*32,56+L,zHand-8]]);
  }
  for(const n of [-1,1]){
   face(n<0?"#545036":"#494732",[[n*19,116+L,-11],[n*19,116+L,11],[n*23,97+L,13],
    [n*19,81+L,11],[n*21,59+L,12],[n*23,36+L,14],[n*20,39+L,-13],[n*19,59+L,-12],[n*18,81+L,-11],[n*23,100+L,-13]]);
   face("#675d40",[[n*20,82+L,12],[n*20,78+L,-10],[n*22,74+L,-7],[n*22,76+L,13]]);
   if(q!=="low")for(let j=0;j<(q==="high"?14:6);j++){
    const y=40+j*23%39+L,z=-10+(j*39%23);
    line(j%3?"#686044":"#38352a",[[n*23,y,z],[n*23,y+3+j%4,z+(j%3-1)*2]],.8);
   }
  }
  for(const f of [1,-1]){
   const z=f*11,rock=G.rock;
   face(f>0?"#615643":"#493f35",[[-23,117+L,z],[-15,124+L,z],[10,125+L,z],[24,119+L,z],[25,104+L,z],[20,93+L,z],[18,79+L,z],[-20,79+L,z],[-27,102+L,z]]);
   face(f>0?"#514c30":"#3e402b",[[-18,112+L,z+f],[16,109+L,z+f],[21,92+L,z+f],[16,79+L,z+f],[22+rock,35+L,z+f],[16,39+L,z+f],[8,31+L,z+f],[0,34+L,z+f],[-6,30+L,z+f],[-16,39+L,z+f],[-21-rock,35+L,z+f],[-23,51+L,z+f],[-18,78+L,z+f],[-24,93+L,z+f]]);
   face(f>0?"#655d3c":"#4d4c35",[[-20,88+L,z+f*2],[-9,86+L,z+f*2],[-7,76+L,z+f*2],[-14,45+L,z+f*2],[-19-rock,38+L,z+f*2],[-20,59+L,z+f*2]]);
   face(f>0?"#746543":"#5b573b",[[11,102+L,z+f*2],[18,96+L,z+f*2],[15,84+L,z+f*2],[12,73+L,z+f*2],[13,60+L,z+f*2],[16+rock,53+L,z+f*2],[7,52+L,z+f*2],[4,65+L,z+f*2],[9,88+L,z+f*2]]);
   for(const n of [-1,1]){
    face("#574431",[[n*10,121+L,z+f*2],[n*15,119+L,z+f*2],[n*15,94+L,z+f*2],[n*9,92+L,z+f*2]]);
    line("#aa8b55",[[n*10,109+L,z+f*3],[n*14,110+L,z+f*3],[n*14,103+L,z+f*3],[n*11,103+L,z+f*3]],1.3);
   }
   line("#785c40",[[-20,80+L,z+f*3],[-14,76+L,z+f*3],[-3,78+L,z+f*3],[8,77+L,z+f*3],[20,79+L,z+f*3]],3);
   line("#ac895a",[[-18,79+L,z+f*4],[-14,78+L,z+f*4],[-6,79+L,z+f*4],[7,77+L,z+f*4],[20,80+L,z+f*4]],.9);
   if(q!=="low")for(let i=0;i<(q==="high"?34:13);i++){
    const x=(i*25)%32-16,Y=38+i*51%65+L;
    line(i%6===0?"#8e7750":i%3===0?"#302e23":"#685c3c",[[x,Y,z+f*3],[x+i%3-1,Y+3+i%5,z+f*3]],i%8===0?1.7:.7);
   }
  }
  for(const n of [-1,1]){
   const x=n*12;
   face(n<0?"#584334":"#44382d",[[x,146+L,-8],[x,143+L,9],[x,132+L,13],[x,122+L,10],[x,117+L,-6],[x,124+L,-13],[x,139+L,-13]]);
   if(side)face("#75604d",[[x,141+L,-1],[x,138+L,10],[x,133+L,15],[x,125+L,14],[x,121+L,9],[x,127+L,2]]);
  }
  if(!back){
   face(glaze,[[-10,145+L,8],[-4,151+L,8],[6,150+L,9],[12,144+L,9],[15,133+L,11],[11,122+L,13],[5,114+L,14],[-6,116+L,13],[-12,124+L,11],[-14,134+L,10]],"#4b342e");
   face("#ac7a59",[[-10,144+L,10],[-4,149+L,10],[1,147+L,12],[-3,140+L,12],[-8,139+L,13],[-10,132+L,11]]);
   face(seizing,[[6,145+L,12],[11,140+L,12],[12,132+L,13],[9,124+L,15],[4,118+L,15],[2,124+L,15],[4,134+L,14]]);
   for(const n of [-1,1]){
    face("#23211e",[[n*3,138+L,14],[n*7,139+L,14],[n*10,135+L,14],[n*8,131+L,15],[n*4,132+L,15]],"#594236",.2);
   }
   line("#c49457",[[8,136+L,15],[12,136+L,15],[13,133+L,16],[11,130+L,16],[8,131+L,16],[8,136+L,15]],1.5,.5);
   line("#55382c",[[-4,151+L,11],[-2,145+L,13],[2,143+L,14],[0,139+L,15],[4,135+L,16]],1.0,1);
   for(let i=0;i<6;i++){
    const x=(i%3-1)*3.6,y=127+L-Math.floor(i/3)*5;
    line("#28221d",[[x-1,y,16],[x+1,y-.7,16]],2.5,1);
   }
   const drop=grade(5+Math.round(Math.abs(G.rock)*5),3);
   line("#5d2928",[[2,120+L,17],[2,115+L,17],[3+G.rock,114+L-drop,17]],2.1,2);
   line("#b55c49",[[3+G.rock,114+L-drop,18],[3+G.rock,113+L-drop,18]],1.2,2);
  }else{
   face("#4b3e31",[[-10,147+L,-10],[4,152+L,-10],[11,145+L,-10],[13,130+L,-12],[9,120+L,-12],[-7,119+L,-12],[-14,128+L,-12]]);
   for(let i=0;i<7;i++)line(i%2?"#74704d":"#332a24",[[-10+i*3,146+L,-12],[-8+i*3,137+L,-13],[-11+i*3,127+L,-14]],1);
  }
  return rows.sort((a,b)=>a.depth-b.depth);
 }
 // Map the pose's anatomical coordinates to the world dimensions of the billboard.
 function emitter(a){
  if(!a?.position)return null;
  const L=gait(frame(0,a.phase)).lift;
  return {position:{x:a.position.x,y:0,z:a.position.z},room:a.room,facing:a.yaw,phase:a.phase,
    mouthY:(120+L)*1.96/size[1],mouthOffset:17*1.362/size[0]};
 }
 const vector=(i,q)=>plot(i,q).map(p=>{
  const d=p.a.map((v,k)=>(k?"L":"M")+v[0]+" "+v[1]).join("")+(p.fill?"Z":"");
  return `<path d="${d}" fill="${p.fill||"none"}" stroke="${p.edge}" stroke-width="${p.sw}" stroke-linejoin="round"/>`;
 }).join("");
 function bitmap(i,q){
  const k=i+"-"+q;if(bank.has(k))return bank.get(k);
  const canvas=document.createElement("canvas");[canvas.width,canvas.height]=size;
  const n=canvas.getContext("2d");
  for(const p of plot(i,q)){
   n.beginPath();p.a.forEach((v,j)=>j?n.lineTo(v[0],v[1]):n.moveTo(v[0],v[1]));
   if(p.fill){n.closePath();n.fillStyle=p.fill;n.fill();}
   n.strokeStyle=p.edge;n.lineWidth=p.sw;n.lineJoin="round";n.stroke();
  }
  if(bank.size>60)bank.delete(bank.keys().next().value);
  bank.set(k,canvas);return canvas;
 }
 return Object.freeze({size,frame,gait,vector,bitmap,emitter});
})();
if(typeof module==="object"&&module.exports)module.exports=CountervoiceActor;
