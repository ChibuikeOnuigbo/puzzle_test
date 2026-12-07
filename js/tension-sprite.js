/* Original eight-angle pixel rig for the ceiling keeper. */
"use strict";
const TensionSprite=(()=>{
 const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function pose(angle,step=0,drop=0){
   const yaw=(Math.round(angle)||0)*TAU/8,phase=(Number(step)||0)*TAU/4,cy=Math.cos(yaw),sy=Math.sin(yaw);
   const bob=-.4*Math.abs(Math.sin(phase*.5))*2.1,iso=([x,y,z])=>[48+x*cy+z*sy,52-y+(z*cy-x*sy)*.22,z*cy-x*sy];
   const legs=[];
   for(const side of [-1,1])for(let i=0;i<4;i++){
     const w=Math.sin(phase+i*.86+(side>0?Math.PI:0))*.85,l=18+i*3,z=(i-1.6)*8;
     const points=[[side*9,12+bob,z*.58],[side*l,18-i*.9+bob,z-5+w*1.3],
       [side*(l+7),9+bob,z+w*4.2],[side*(l+10)+w*1.6,Math.max(0,w)*4.5,z+w*8.5]].map(iso);
     legs.push({depth:points[2][2],points});
   }
   const body=iso([0,12+bob,4]),head=iso([0,12+bob,-13]),mouth=iso([0,8+bob,-16]);
   return {body,head,mouth,face:cy>-.19?clamp(.72+.28*cy,.45,1):0,span:Math.abs(sy),
     legs:legs.sort((a,b)=>b.depth-a.depth),drop:drop?iso([0,5+bob-drop*4,-16]):null};
 }
 const caches=new Map();
 function render(code=0,quality="high"){
   if(!caches.has(quality))caches.set(quality,new Map());
   const cache=caches.get(quality);if(cache.has(code))return cache.get(code);
   const poseId=code%8,frame=Math.floor(code/8)%4,drip=Math.floor(code/32)%4;
   const a=pose(poseId,frame,drip),canvas=document.createElement("canvas");
   const size=quality==="low"?56:quality==="medium"?72:96;canvas.width=size;canvas.height=size;
   const g=canvas.getContext("2d");g.imageSmoothingEnabled=false;g.scale(size/96,size/96);
   const line=(points,c,w=2)=>{g.beginPath();g.lineJoin="miter";g.lineCap="butt";g.lineWidth=w;g.strokeStyle=c;
     g.moveTo(Math.round(points[0][0]),Math.round(points[0][1]));for(const [x,y] of points.slice(1))g.lineTo(Math.round(x),Math.round(y));g.stroke();};
   const oval=(p,rx,ry,c)=>{g.beginPath();g.fillStyle=c;g.ellipse(Math.round(p[0]),Math.round(p[1]),rx,ry,0,0,TAU);g.fill();};
   const dot=(p,c,s=1)=>{g.fillStyle=c;g.fillRect(Math.round(p[0]),Math.round(p[1]),s,s);};
   function limb(node){
     const p=node.points,highlight=node.depth<0?"#a36e48":"#76513d";
     line(p,"#271d20",5.6);
     line(p,highlight,2.2);
     for(const k of [1,2]){oval(p[k],2.5,2.75,"#4a3329");dot([p[k][0]-.4,p[k][1]-.8],"#a47650",2);}
     if(quality!=="low")for(let k=0;k<3;k++){
       const x=p[k][0]*.73+p[k+1][0]*.27,y=p[k][1]*.73+p[k+1][1]*.27;
       dot([x,y],k%2?"#72503c":"#ba855a");
     }
   }
   a.legs.filter(n=>n.depth>0).forEach(limb);
   const [x,y]=a.body,w=13+a.span*6;
   oval(a.body,w+2,10.6,"#2d2222");oval([x,y-.5],w,9.3,"#6f4837");
   oval([x-2,y-2.1],w*.84,7.6,"#8b583e");
   if(quality!=="low")for(let i=0;i<34;i++){
     const dx=((i*41)%37-18)*w/20,dy=((i*13)%19-9)*.72;
     if(dx*dx/(w*w)+dy*dy/58<.94)dot([x+dx,y+dy],i%3?"#634131":"#a77455",i%4?1:2);
   }
   for(const j of [-.64,-.26,.18,.53])line([[x+j*w-2,y-8],[x+j*w,y-4],[x+j*w+1.3,y+2],[x+j*w+.3,y+8]],"#4e342d",1.85);
   a.legs.filter(n=>n.depth<=0).forEach(limb);
   const [hx,hy]=a.head,front=a.face;
   oval(a.head,8,7.6,"#342526");
   if(front>0){
     oval([hx,hy-1],6.4*front,6.8,"#c5a07a");
     oval([hx+1,hy+1],4.9*front,5.4,"#aa805d");
     for(const f of [-1,1]){
       oval([hx+f*2.45*front,hy-1.8],1.7*front,1.5,"#332425");
       dot([hx+f*4.5*front,hy-2.4],"#503b31");
     }
     line([[hx-2.2,hy+3.4],[hx-.3,hy+4.2],[hx+2.9,hy+3.4]],"#582b2a",1.9);
     if(quality==="high"){line([[hx+.6,hy-6.2],[hx-1,hy-3.1],[hx+.55,hy-.6]],"#79553c",.8);
       dot([hx-1,hy+2.6],"#622d23");dot([hx+3,hy+4],"#732f24");}
   }else oval([hx,hy],6.6,5.8,"#77503a");
   if(front>0){
     // The residue belongs to the actor's jaw, not a translucent camera overlay.
     // Keep the short trailing thread, even when the actor freezes or motion is reduced.
     const [mx,my]=a.mouth;
     line([[mx-2*front,my-2],[mx-.5,my+1],[mx+1.2,my+4.2]],"#4b2020",2.45);
     line([[mx-1.5*front,my-1],[mx-.5,my+1],[mx+.2,my+2.6]],"#a45342",quality==="low"?1:1.3);
     if(quality==="high"){
       oval([mx+.9,my+4.6],.85,1.75,"#833629");
       dot([mx+.2,my+3.6],"#b66449",1);
     }
     if(a.drop){
       oval(a.drop,drip===1?1.3:1.05,drip===1?2.55:1.7,"#6f2925");
       if(quality!=="low")dot([a.drop[0]-.4,a.drop[1]-1],"#ad5445");
     }
   }
   cache.set(code,canvas);return canvas;
 }
 function index(view,a,reduced=false){
   const spin=Math.atan2(view.x-a.position.x,view.z-a.position.z)-(a.heading||0);
   const side=(Math.round(spin/TAU*8)+8)%8;
   const pace=reduced||!a.moving?0:Math.floor(a.step*.084)%4;
   const drip=reduced||!a.moving?0:Math.floor(a.step*.12)%4;
   return side+pace*8+drip*32;
 }
 return {pose,render,index};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=TensionSprite;
