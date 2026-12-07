/* Original 8-view pixel rig, with the mask, joints and stains attached to gait. */
"use strict";
const QuietKeeperSprite=(()=>{
 const tau=Math.PI*2,keys=new Map(),normalize=n=>((n%8)+8)%8;
 function index(v,a){
   const p=a.position,bearing=Math.atan2(v.x-p.x,v.z-p.z)-a.yaw;
   const dir=normalize(Math.round(bearing/(tau/8))),reduced=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
   const frame=reduced?0:((Math.floor(a.phase*1.73)%6)+6)%6;
   return dir*6+frame;
 }
 function draw(i){
   const q=Settings.get("quality"),ticket=q+":"+i;
   if(keys.has(ticket))return keys.get(ticket);
   const canvas=document.createElement("canvas"),p=canvas.getContext("2d");canvas.width=q==="low"?59:100;canvas.height=q==="low"?101:172;
   p.scale(canvas.width/100,canvas.height/172);p.imageSmoothingEnabled=false;
   const turn=Math.floor(i/6)%8,f=i%6,t=turn*tau/8,front=Math.cos(t),side=Math.sin(t),slant=side*12;
   const gait=Math.sin(f*tau/6),bob=Math.abs(gait)*2.7,body=51+slant*.42;
   const poly=(fill,...pts)=>{
     p.fillStyle=fill;p.beginPath();p.moveTo(...pts[0]);for(const v of pts.slice(1))p.lineTo(...v);p.closePath();p.fill();
   };
   const line=(color,w,...pts)=>{
     p.strokeStyle=color;p.lineWidth=w;p.beginPath();p.moveTo(...pts[0]);for(const v of pts.slice(1))p.lineTo(...v);p.stroke();
   };
   const dot=(color,x,y,r,s=r)=>{p.fillStyle=color;p.beginPath();p.ellipse(x,y,r,s,0,0,tau);p.fill();};
   const faded=(a,b,y,z)=>{const g=p.createLinearGradient(21,y,78,z);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
   function leg(which,back){
     const x=body+which*(10-Math.abs(side)*4),through=(which*gait)*(Math.abs(side)*12+3),rise=Math.max(0,-which*gait)*5,skin=back?"#524733":"#736246";
     const k=x+through*.45,boot=x+through,ank=153-rise;
     poly("#25231f",[x-8,97],[x+8,98],[k+7,129],[boot+6,ank],[boot-7,ank+3],[k-9,133]);
     poly(skin,[k-4,126],[k+4,127],[boot+4,ank],[boot-4,ank+2]);
     dot("#a38c64",k,126,3.4);dot("#4d4130",k,126,1.45);
     poly("#3b352b",[boot-6,ank-2],[boot+5,ank-4],[boot+8,ank+7],[boot+14+side*3,ank+12],[boot+12,166-rise],[boot-7,167-rise]);
     line("#625343",1.3,[boot-5,ank+7],[boot+6,ank+8],[boot+9,ank+11]);
     line("#6a5846",1.1,[boot-6,165-rise],[boot+13,164-rise]);
   }
   function arm(which,back){
     const x=body+which*(16-Math.abs(side)*3),motion=which*gait*8,el=x+which*(9+side*2)+motion*.38,wrist=x+which*(7+side*3)+motion;
     const y=89+which*gait*6+bob;
     poly(back?"#33362f":"#525646",[x-5,39+bob],[x+7,37+bob],[el+6,62+bob],[wrist+5,y],[wrist-4,y+5],[el-6,71+bob]);
     line(back?"#6a664e":"#847c60",1.4,[x,42+bob],[el,62+bob],[wrist+3,y-5]);
     dot("#726248",el,67+bob,3.4);
     poly("#786a4d",[wrist-3,y],[wrist+4,y],[wrist+5,y+9],[wrist+2,y+15],[wrist-4,y+13],[wrist-5,y+6]);
     line("#3b3327",1,[wrist+2,y+3],[wrist+1,y+14]);
   }
   const far=side<0?1:-1,near=-far;
   leg(far,true);leg(near,false);arm(far,true);
   const shoulder=15+Math.abs(front)*4,hem=15+Math.abs(front)*6;
   poly(faded("#545647","#353b32",45,108),[body-shoulder,43+bob],[body-8,32+bob],[body+10,32+bob],
    [body+shoulder,41+bob],[body+16,88+bob],[body+hem+2,131+bob+gait*3],[body+4,128+bob],
    [body-2,111+bob],[body-8,132+bob],[body-hem-4,131+bob-gait*3],[body-14,80+bob]);
   line("#716b54",1.3,[body-shoulder+2,44+bob],[body-14,81+bob],[body-hem-2,128+bob]);
   line("#79745e",1.2,[body+shoulder-3,43+bob],[body+13,75+bob],[body+hem,120+bob+gait*2]);
   if(front>-.41){
     poly(faded("#aa926d","#653e2d",71,123),[body-8,66+bob],[body+8,65+bob],[body+14,121+bob+gait*2],[body-12,125+bob],[body-12,86+bob]);
     line("#473729",4.8,[body+12,39+bob],[body+4,61+bob],[body-14,85+bob]);
     line("#aa8e61",.75,[body+10,40+bob],[body+3,61+bob],[body-14,83+bob]);
     poly("#6f3a2b",[body+4,83+bob],[body+9,91+bob],[body+4,123+bob],[body+2,106+bob],[body-1,95+bob]);
     for(const [x,y]of [[4,68],[-5,73],[3,98],[-7,117]])dot("#89714f",body+x,y+bob,1.2);
   }else{
     line("#242a24",7,[body-12,37+bob],[body+7,72+bob],[body+12,101+bob]);
     line("#817759",1.2,[body-13,39+bob],[body+8,71+bob],[body+12,101+bob]);
     poly("#60614f",[body-14,67+bob],[body+14,69+bob],[body+7,109+bob],[body-10,114+bob]);
   }
   arm(near,false);
   const head=body+slant*.41+4,hy=26+bob+gait*1.1;
   poly("#4a4335",[head-8,hy+6],[head+11,hy+8],[head+8,hy+17],[head-6,hy+16]);
   poly("#4c4032",[head-16,hy-11],[head-12,hy-18],[head-1,hy-22],[head+11,hy-20],
     [head+15,hy-14],[head+16,hy-8],[head+5,hy-4],[head-12,hy-6]);
   line("#a58e67",1.3,[head-12,hy-10],[head+13,hy-12]);
   dot("#b39b6a",head+side*6,hy-12,1.75);
   if(front>-.34){
     const depth=7+Math.max(0,front)*4,face=head+side*6;
     poly(faded("#cfb68c","#8c7459",hy-8,hy+14),[face-depth,hy-6],[face-5,hy-10],[face+depth,hy-8],
       [face+depth-1,hy+3],[face+6,hy+12],[face-1,hy+14],[face-8,hy+9]);
     dot("#201e1a",face+side*2+(side>0?2:-2),hy-1,3.3,1.95);
     if(front>.46)dot("#201e1a",face+5,hy-2,2.5,1.55);
     line("#6c4c38",1.1,[face+3,hy+5],[face+2,hy+7],[face+6,hy+7]);
     line("#6f4534",.96,[face-8,hy-2],[face-5,hy+1],[face-8,hy+5]);
     line("#3f2420",1.25,[face+3,hy+10],[face+3+gait,hy+16],[face+4+gait,hy+22+f%3]);
     dot("#9b5e42",face+4+gait,hy+22+f%3,1.0,1.65);
     dot("#e6c99a",face+1,hy-7,1.2,.69);
   }else{
     poly("#4c4a3a",[head-10,hy-6],[head+12,hy-7],[head+9,hy+9],[head+2,hy+13],[head-8,hy+6]);
     line("#75664c",1.7,[head-7,hy-4],[head-5,hy+8],[head+3,hy+11]);
   }
   if(q!=="low"){
     p.globalCompositeOperation="source-atop";
     for(let n=0;n<(q==="high"?284:102);n++){
       const x=20+n*47%61,y=12+n*71%152;
       p.fillStyle=n%5?"#26251d25":"#e0bb823b";
       p.fillRect(x,y,.85+n%3*.36,1+n%2);
     }
     p.globalCompositeOperation="source-over";
   }
   keys.set(ticket,canvas);return canvas;
 }
 return {index,draw};
})();
