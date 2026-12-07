/* A distance-driven actor, not a sliding picture with a clocked idle animation.
 * The same projected parts draw the SVG fallback and the WebGL billboard. */
"use strict";
const OrchardWatcherArt=(()=>{
 const width=104,height=144,tau=2*Math.PI,steps=10,cycle=.78;
 const mod=(x,k)=>((x%k)+k)%k,canvases=new Map(),vectors=new Map();
 function frame(yaw,distance,reduce=false){
   const dir=mod(Math.round((Number(yaw)||0)/tau*8),8);
   if(reduce||!(distance>.014))return dir;
   return dir+8*(1+Math.floor(mod(distance/cycle,1)*steps));
 }
 function gait(phase){
   const t=mod(phase,1),s=Math.sin(t*tau);
   return {s,bob:Math.round(1.7*Math.abs(s)),feet:[-1,1].map(n=>{
     const phase=mod(t+(n>0?.5:0),1),stance=n<0?.61:.55,planted=phase<stance,k=(phase-stance)/(1-stance);
     const travel=cycle*height/1.95,d=travel*stance/2;
     return {n,planted,d:planted?d-travel*phase:-d+2*d*k*k*(3-2*k),rise:planted?0:Math.round((n<0?5:9)*Math.sin(Math.PI*k))};
   })};
 }
 const normalize=q=>q==="low"?"low":q==="medium"?"medium":"high";
 function model(i,q){
   const quality=normalize(q),angle=mod(i,8)*tau/8,si=Math.sin(angle),co=Math.cos(angle),bin=Math.floor(i/8);
   const G=bin?gait((bin-.5)/steps):{s:0,bob:0,feet:[{n:-1,d:0,rise:0,planted:true},{n:1,d:0,rise:0,planted:true}]};
   const rows=[],details=[],proj=([x,y,z])=>[Math.round(52+x*co+z*si),Math.round(143-y),z*co-x*si];
   function piece(ink,points,outline="#2a2626"){
     const screen=points.map(proj);
     rows.push({pts:screen,ink,outline,layer:screen.reduce((n,x)=>n+x[2],0)/screen.length,line:false});
   }
   function line(ink,pts,sw=1){
     details.push({pts:pts.map(proj),ink,sw,line:true});
   }
   for(const F of G.feet){
     const n=F.n,x=n*10,d=F.d,b=F.rise,arm=-d*.73,k=x+n*14,cuff=55+G.bob;
     for(const z of [-5,5]){
       piece(z>0?"#524b42":"#423d39",[[x-6,57+G.bob,z],[x+5,57+G.bob,z],[x+6,30+b,d*.48+z],[x+4,13+b,d+z],[x-5,13+b,d+z],[x-5,32+b,d*.6+z]]);
       piece(z>0?"#696252":"#4d4a44",[[x-6,20+b,d+z],[x+5,21+b,d+z],[x+6,7+b,d+z],[x+7,1+b,d+z+7],[x-5,1+b,d+z+7],[x-6,7+b,d+z]]);
     }
     for(const side of [-1,1]){
       const edge=x+side*5,elbow=k+side*4;
       piece(side<0?"#534d42":"#49443d",[[edge,56+G.bob,-6],[edge,57+G.bob,7],[edge,31+b,d*.52+7],[edge,12+b,d+5],[edge,12+b,d-5],[edge,30+b,d*.6-5]]);
       piece(side<0?"#615b4f":"#54524a",[[edge,21+b,d-6],[edge+side,21+b,d+5],[edge+side,8+b,d+5],[edge+side,1+b,d+13],[edge+side,1+b,d-5],[edge,6+b,d-7]]);
       piece(side<0?"#716a57":"#565345",[[n*19,96+G.bob,-9],[n*22,93+G.bob,7],[elbow,cuff+6,arm+6],[elbow,cuff-2,arm+4],[elbow,cuff-3,arm-4],[n*20,80+G.bob,-7]]);
       piece(side<0?"#8e7b67":"#716158",[[elbow,cuff-2,arm+4],[elbow,cuff-2,arm-4],[elbow,cuff-11,arm-4],[elbow+side,cuff-14,arm+2],[elbow+side,cuff-8,arm+6]]);
     }
     for(const face of [-1,1]){
       piece(face>0?"#696355":"#504b44",[[n*16,102+G.bob,face*6],[n*24,91+G.bob,face*7],[k+n*4,cuff+7,arm+face*5],[k+n*2,cuff-4,arm+face*5],[k-n*5,cuff-2,arm+face*4],[n*14,86+G.bob,face*5]]);
       piece(face>0?"#8c7b68":"#635952",[[k-n*4,cuff-1,arm+face*4],[k+n*3,cuff-1,arm+face*4],[k+n*6,cuff-12,arm+face*3],[k+n,cuff-14,arm+face*4],[k-n*4,cuff-8,arm+face*3]]);
     }
     if(n===1&&co>.15&&quality!=="low"){
       const f=[k+4,cuff-13,arm+4];
       piece("#814738",[f,[f[0]+1,f[1]-8,f[2]], [f[0]-1,f[1]-10,f[2]]],"#663033");
     }
   }
   const y=G.bob,u=G.s*2;
   for(const face of [-1,1]){
     const z=face*8;
     piece(face>0?"#524d3b":"#393d36",[[-25,96+y,z],[-11,111+y,z],[10,109+y,z],[26,103+y,z],[30,86+y,z],[27,71+y,z],[22,73+y,z+face], [20+u,56+y,z],[12+u,53+y,z], [8+u,40+y,z], [2,45+y,z],[-9,42+y,z],[-14-u,59+y,z],[-28-u,55+y,z],[-25,71+y,z],[-29,75+y,z]]);
     piece(face>0?"#68604a":"#424438",[[-26,94+y,z+face],[-8,107+y,z+face],[-14,83+y,z+face],[-22-u,63+y,z+face]]);
     piece(face>0?"#685c43":"#4a4c3e",[[5,104+y,z+face],[23,101+y,z+face],[26,87+y,z+face],[16+u,60+y,z+face],[8,60+y,z+face]]);
     piece(face>0?"#4c493c":"#3d3a33",[[-9,105+y,z+face],[2,112+y,z+face],[12,106+y,z+face],[5,100+y,z+face],[-4,95+y,z+face]]);
   }
   for(const s of [-1,1]){
     const sx=s*21;
     piece(s<0?"#5e5947":"#4a4d40",[[s*14,108+y,-2],[sx,102+y,-12],[s*25,94+y,-15],[s*30,79+y,-12],[s*26,57+y,-9],[s*21,53+y,-4],[s*18,45+y,0],[s*17,56+y,10],[s*22,68+y,15],[s*26,89+y,13],[sx,104+y,7]]);
     piece(s<0?"#73654b":"#53513e",[[sx,98+y,-8],[s*27,86+y,-7],[s*23,69+y,-2],[s*21,62+y,2],[s*21,90+y,6],[sx,103+y,6]]);
     piece("#49443a",[[s*20,96+y,-8],[s*28,87+y,-4],[s*20,67+y,10],[s*24,91+y,10]]);
     if(Math.abs(si)>.44){
       piece("#514539",[[s*12,135+y,-11],[s*13,132+y,13],[s*14,126+y,18],[s*15,125+y,12],[s*14,126+y,-13]]);
       piece("#887761",[[s*10,129+y,-4],[s*10,131+y,8],[s*11,128+y,13],[s*11,123+y,15],[s*10,117+y,15],[s*9,112+y,12],[s*9,115+y,1],[s*11,121+y,-3]],"#4d4439");
       piece("#ad9d80",[[s*11,127+y,6],[s*11,129+y,11],[s*12,127+y,13],[s*12,121+y,15],[s*10,117+y,14],[s*10,118+y,7]],"#75654e");
     }
     piece("#474034",[[s*9,130+y,-5],[s*14,125+y,1],[s*11,112+y,5],[s*8,111+y,-4]]);
   }
   for(const s of [-1,1]){
     piece(s<0?"#675c4a":"#594f44",[[s*9,118+y,-7],[s*10,118+y,7],[s*11,110+y,9],[s*12,104+y,9],[s*12,105+y,-7],[s*10,111+y,-8]]);
     piece("#5e5344",[[-9,118+y,s*7],[8,117+y,s*7],[12,106+y,s*8],[-12,106+y,s*8]]);
   }
   piece("#443c33",[[-11,135+y,-1],[-8,140+y,-4],[6,140+y,-4],[11,136+y,1],[8,128+y,8],[-8,130+y,8]]);
   piece("#5a503b",[[-17,134+y,-5],[-23,128+y,1],[-16,125+y,13],[6,126+y,16],[19,127+y,9],[16,132+y,-7]]);
   if(co>-.14){
   piece("#b0a48c",[[-10,129+y,10],[-7,133+y,10],[2,132+y,13],[9,130+y,11],[10,123+y,12],[7,116+y,15],[2,112+y,15],[-5,113+y,13],[-10,119+y,11]],"#493b34");
   piece("#887a63",[[-8,129+y,9],[-4,131+y,12],[-2,128+y,13],[-4,118+y,14],[-5,114+y,13],[-10,117+y,10]],"#6b5d51");
   }else piece("#635a4a",[[-11,129+y,-6],[-6,136+y,-5],[7,135+y,-6],[12,126+y,-7],[9,114+y,-6],[-7,115+y,-6]]);
   rows.sort((a,b)=>a.layer-b.layer);
   // Creases and a wet edge stop at the coat outline; no noisy background.
   const z=co>=0?10:-10,n=quality==="high"?17:quality==="medium"?8:4;
   for(let j=0;j<n;j++){
      const x=-20+(j*21)%38,Y=67+(j*13)%31+y;
      line(j%4===0?"#a28760":"#827759",[[x,Y,z],[x+1,Y-5,z],[x+2,Y-8,z]],j%4===0?1.3:.85);
   }
   if(co>.20){
     line("#483c35",[[-5,128+y,12],[-1,128+y,13]],2);
     line("#403631",[[5,127+y,12],[8,126+y,12]],2);
     line("#56453a",[[1,130+y,14],[3,124+y,15],[1,120+y,16],[4,117+y,15],[1,113+y,16]],1.45);
     line("#673832",[[2,120+y,16],[5,118+y,16],[4,114+y,16],[2,111+y,15]],2.5);
     if(quality!=="low"){
       line("#a66e53",[[4,120+y,17],[5,118+y,17]],.85);
       const drip=quality==="high"?5+Math.round(Math.abs(G.s)*5):3;
       line("#783b31",[[3,113+y,16],[3+u*.67,113+y-drip,17]],1.1);
       line("#9d5541",[[3+u*.67,113+y-drip,17],[3+u*.67,112+y-drip,17]],2);
     }
   }else{
     line("#605443",[[-11,135+y,-6],[0,139+y,-5],[8,136+y,-6]],1);
   }
   return [...rows,...details];
 }
 function svg(i,q){
   const key=normalize(q)+":"+i;if(vectors.has(key))return vectors.get(key);
   const value=model(i,q).map(v=>{
     const d=v.pts.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join("");
     return v.line?`<path d="${d}" fill="none" stroke="${v.ink}" stroke-width="${v.sw}" stroke-linecap="round"/>`:
       `<path d="${d}Z" fill="${v.ink}" stroke="${v.outline}" stroke-width=".9" stroke-linejoin="round"/>`;
   }).join("");
   vectors.set(key,value);return value;
 }
 function bitmap(i,q){
   const key=normalize(q)+":"+i;if(canvases.has(key))return canvases.get(key);
   const c=document.createElement("canvas");c.width=width;c.height=height;const g=c.getContext("2d");
   g.lineJoin="round";g.lineCap="round";g.imageSmoothingEnabled=false;
   for(const p of model(i,q)){
     g.beginPath();p.pts.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));
     if(!p.line){g.closePath();g.fillStyle=p.ink;g.fill();}
     g.strokeStyle=p.line?p.ink:p.outline;g.lineWidth=p.line?p.sw:.9;g.stroke();
   }
   canvases.set(key,c);return c;
 }
 return Object.freeze({frame,gait,model,svg,bitmap,stepCount:steps,cycle});
})();
if(typeof module==="object"&&module.exports)module.exports=OrchardWatcherArt;
