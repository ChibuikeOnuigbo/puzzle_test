/* Original ground-mounted rehearsal doll. Its material and gait live on the actor. */
"use strict";
const VaultDollArt=(()=>{
 const size=q=>q==="low"?40:q==="medium"?56:72;
 const TAU=2*Math.PI,clamp=(n,f=0,t=1)=>Math.min(t,Math.max(f,n));
 const first=()=>({x:null,z:null,distance:0,yaw:0,frame:0});
 function pose(p,v,{moving=false,reduced=false}={}){
   if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.z))return p;
   if(!Number.isFinite(p.x)||Math.hypot(v.x-p.x,v.z-p.z)>.33){
     p.x=v.x;p.z=v.z;p.distance=0;p.frame=0;p.yaw=0;return p;
   }
   const dx=v.x-p.x,dz=v.z-p.z,n=Math.hypot(dx,dz);
   p.x=v.x;p.z=v.z;
   if(!moving||n<.00008)return p;
   p.distance+=n;
   p.yaw=Math.atan2(dx,dz);
   p.frame=reduced?0:(Math.floor(p.distance/.052)%6+6)%6;
   return p;
 }
 const heading=(v,d,p)=>((Math.round((Math.atan2(v.x-d.x,v.z-d.z)-p.yaw)/(Math.PI/4)))%8+8)%8;
 const foot=(phase,sign)=>{
    // Close to Monster Forge's slow, drag-foot biped: one side lifts less,
    // pace is driven by actual travel and the shoulders sway rather than bob as one.
    const f=phase+(sign<0?Math.PI:0),held=sign>0?.57:1;
    return {forward:Math.sin(f)*6*held,lift:Math.max(0,-Math.sin(f))*6*held};
 };
 function render(dir,index,q="high"){
   const n=size(q),canvas=document.createElement("canvas");
   canvas.width=canvas.height=n;
   const c=canvas.getContext("2d",{willReadFrequently:true});c.scale(n/80,n/118);
   const theta=dir*TAU/8,phase=index*TAU/6,front=Math.cos(theta),side=Math.sin(theta),solid=front>-.31;
   const project=([x,y,z])=>[40+x*front+z*side,y,z*front-x*side];
   const sway=Math.sin(phase)*1.7,bob=index?Math.abs(Math.sin(phase))*.95:0,headBase=26+bob;
   const glaze=["#e0d5b2","#b5a48a","#746658"],cloth=["#505a58","#3e494b","#293334"],hide="#2a2727";
   const poly=(fill,pts)=>{c.fillStyle=fill;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const v of pts.slice(1))c.lineTo(v[0],v[1]);c.closePath();c.fill();};
   const line=(fill,width,pts)=>{c.strokeStyle=fill;c.lineWidth=width;c.lineCap="round";c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const v of pts.slice(1))c.lineTo(v[0],v[1]);c.stroke();};
   const dot=(fill,x,y,rx,ry)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();};
   const [tx]=project([sway,55,2]),farside=side<=0?1:-1,far=foot(phase,farside),near=foot(phase,-farside);
   function leg(dir,f,color){
      const j=project([dir*7+sway*.3,76,1]),k=project([dir*9,94-f.lift*.2,f.forward*.45]),p=project([dir*9,111-f.lift,f.forward]);
      poly(hide,[[j[0]-6,j[1]],[j[0]+6,j[1]],[k[0]+4,k[1]],[p[0]+3,p[1]],[p[0]-4,p[1]],[k[0]-4,k[1]]]);
      line(color,2.6,[[k[0],k[1]-1],[p[0],p[1]-1]]);
      const lead=front*4+side*4;
      poly("#30302b",[[p[0]-4,p[1]-1],[p[0]+4,p[1]-1],[p[0]+5+lead,p[1]+3],[p[0]+4+lead,p[1]+5],[p[0]-5,p[1]+5]]);
      if(q!=="low")line("#756350",1,[[p[0]-4,p[1]+4],[p[0]+4+lead,p[1]+4]]);
   }
   function arm(dir,f,color){
      const j=project([dir*12+sway,47+bob,-1]),k=project([dir*16,67+bob,-f.forward*.48]);
      const p=project([dir*14,84+bob+dir*Math.sin(phase)*1.2,-f.forward*.79]);
      line("#262a28",6.8,[j,k,p]);line(color,4.5,[j,k,p]);line("#736956",1,[[k[0]-1,k[1]],[p[0]+.7,p[1]-1]]);
      const x=p[0],y=p[1];
      poly("#a99978",[[x-3,y-2],[x+2,y-2],[x+3,y+5],[x+1,y+9],[x-3,y+7],[x-4,y+1]]);
      if(q!=="low")line("#54473d",.9,[[x-1,y+2],[x-1,y+7]]);
   }
   leg(farside,far,"#443c32");leg(-farside,near,"#615344");arm(farside,far,"#495451");
   const span=10+Math.abs(front)*6,hs=span+3;
   poly(hide,[[tx-hs,48+bob],[tx-7,40+bob],[tx+9,40+bob],[tx+hs,48+bob],[tx+12,76+bob],[tx+hs+2,90+bob],[tx-4,88+bob],[tx-hs,91+bob],[tx-12,69+bob]]);
   poly(cloth[1],[[tx-span,50+bob],[tx-7,43+bob],[tx+8,43+bob],[tx+span,51+bob],[tx+10,73+bob],[tx+span+2,86+bob],[tx-3,85+bob],[tx-span,88+bob],[tx-10,67+bob]]);
   poly(cloth[0],[[tx-span+1,52+bob],[tx-7,45+bob],[tx-1,56+bob],[tx-4,79+bob],[tx-span+3,84+bob],[tx-9,68+bob]]);
   if(solid){
      poly("#b4a689",[[tx-7,43+bob],[tx+8,43+bob],[tx+6,52+bob],[tx-2,58+bob],[tx-5,53+bob]]);
      line("#292f2d",1.9,[[tx-2,57+bob],[tx+2,74+bob],[tx-1,84+bob]]);
      dot("#ad8d54",tx+1,66+bob,1.25,1.1);dot("#84734e",tx+1,76+bob,1.05,1.05);
   }else line("#333a35",1.5,[[tx,48+bob],[tx-1,75+bob],[tx-5,85+bob]]);
   if(q==="high")for(let i=0;i<70;i++){
     const x=tx-10+(i*37%19),y=54+(i*11%29)+bob;
     c.fillStyle=i%4?"#19221e35":"#e0c68f35";c.fillRect(x,y,1.05,.5+i%3*.23);
   }
   arm(-farside,near,"#606760");
   const [hx]=project([sway*.7+2,headBase,5]),hy=headBase,sz=7+4*Math.abs(front),jaw=side*2.2;
   poly("#4a4539",[[hx-4,hy+10],[hx+5,hy+10],[hx+6,hy+19],[hx-6,hy+17]]);
   poly("#211f20",[[hx-sz-2,hy-6],[hx-8,hy-13],[hx+2,hy-16],[hx+sz,hy-12],[hx+sz+2,hy-4],[hx+sz-1,hy+8],[hx+2,hy+14],[hx-6,hy+10],[hx-sz-1,hy+3]]);
   if(solid){
      poly(glaze[1],[[hx-sz,hy-6],[hx-6,hy-11],[hx+7,hy-11],[hx+sz,hy-6],[hx+sz-1,hy+4],[hx+jaw+4,hy+11],[hx+jaw-4,hy+12],[hx-sz+1,hy+4]]);
      poly(glaze[0],[[hx-sz+2,hy-6],[hx-4,hy-10],[hx+1,hy-9],[hx-1,hy-3],[hx-4,hy+4],[hx-7,hy+3]]);
      const nose=hx+1.2+side*3.9;
      dot("#262626",nose+3.3,hy-2,1.9,1.42);
      if(front>.38)dot("#262626",nose-5,hy-2,1.8,1.37);
      poly(glaze[2],[[nose,hy-2],[nose+1.9,hy+3],[nose-2.1,hy+4],[nose-2.5,hy+3]]);
      line("#60342e",1.2,[[nose-3.4,hy+6],[nose,hy+6.7],[nose+3,hy+6]]);
      poly("#5c443d",[[hx+sz-1,hy-2],[hx+sz-3.6,hy+1.2],[hx+sz-2,hy+4.1],[hx+sz-6,hy+9],[hx+sz-7,hy+5]]);
      line("#d0b597",.86,[[hx+sz-1,hy-2],[hx+sz-4,hy+2],[hx+sz-3,hy+5]]);
      const drop=nose+2.95,tail=index?Math.max(0,Math.sin(phase))*2.4:0;
      line("#4e2828",1.7,[[drop,hy+6],[drop-.6,hy+11],[drop-.9,hy+14+tail]]);
      if(q!=="low")dot("#9a4f40",drop-.9,hy+14+tail,.75,1.6);
      if(q==="high")line("#755e52",.67,[[hx-5,hy-5],[hx-7,hy-1],[hx-5,hy+2],[hx-7,hy+5]]);
   }else{
      poly("#453b33",[[hx-sz,hy-5],[hx-8,hy-11],[hx+7,hy-11],[hx+sz,hy-7],[hx+7,hy+8],[hx+1,hy+11],[hx-7,hy+7]]);
      if(q!=="low")line("#74624c",1,[[hx-5,hy-9],[hx-3,hy+2],[hx,hy+7]]);
   }
   return canvas;
 }
 return Object.freeze({size,first,pose,heading,foot,render});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=VaultDollArt;
