/* Camera-relative torch housing with a true, footprint-tested pose.
 * Light keepers still use the renderer's original sight cone. The prop
 * shortens near solids and is never drawn on the other side of them. */
"use strict";
const PitTorch=(F=>{
 const P=(x,y,z)=>({x,y,z}),T=2*Math.PI,
   colors=[[.275,.26,.227],[.321,.297,.232],[.57,.437,.265],[.249,.249,.225]],N={low:6,medium:8,high:10};
 function pose(v,reduce=false){
  if(![v?.x,v?.eyeY,v?.z,v?.yaw,v?.pitch].every(Number.isFinite))return null;
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw),p=Math.sin(v.pitch),q=Math.cos(v.pitch),
   breath=reduce?0:Math.sin((Number(v.walkSeconds)||0)*3.132)*.012,
   across=-.231,down=-.241+breath,forward=.406;
  const center=P(v.x,v.eyeY,v.z);
  function choose(scale){
   const at=(u,y,z)=>P(v.x+scale*(c*(u+across)-s*p*(y+down)+s*q*(z+forward)),
     v.eyeY+scale*(q*(y+down)+p*(z+forward)),
     v.z+scale*(-s*(u+across)-c*p*(y+down)+c*q*(z+forward)));
   return at;
  }
  for(const scale of [1,.87,.73,.62,.50,.42]){
   const at=choose(scale),probes=[at(0,0,.175)];
   for(const [z,r] of [[-.18,.044],[-.035,.043],[.072,.046],[.111,.058],[.154,.058]]){
    for(const n of Object.values(N))for(let j=0;j<n;j++){
     const a=j/n*T;probes.push(at(Math.cos(a)*r,Math.sin(a)*r,z));
    }
   }
   if(probes.every(p=>p.y>.018&&F.swept(center,p,.057)&&F.visible(center,p)))return at;
  }
  return null;
 }
 function mesh(v,quality,on,add,reduce=false){
   const at=pose(v,reduce);if(!at)return 0;
   const m=N[quality]||8,ring=[[-.180,.044],[-.035,.043],[.072,.046],[.111,.058],[.152,.058]],pts=ring.map(([z,r])=>
      Array.from({length:m},(_,i)=>at(Math.cos(i/m*T)*r,Math.sin(i/m*T)*r,z)));
   let count=0;
   const to=a=>[a.x,a.y,a.z],face=(c,a,b,d,e)=>{add(c,to(a),to(b),to(d),to(e));count++};
   for(let j=0;j<ring.length-1;j++)for(let i=0;i<m;i++){
    const n=(i+1)%m,c=colors[j].map(x=>x*(.65+.24*Math.sin(i/m*T+.4)+.015*(i%2)));
    face(c,pts[j][i],pts[j][n],pts[j+1][n],pts[j+1][i]);
   }
   const disk=pts.at(-1),origin=at(0,0,.154),lens=on?[.936,.825,.570]:[.259,.288,.273];
   for(let i=0;i<m;i++){
     const n=(i+1)%m;
     face(i%2?lens:lens.map(x=>x*.82),disk[i],disk[n],origin,origin);
   }
   return count;
 }
 return Object.freeze({pose,mesh});
})(typeof module==="object"&&module.exports?require("./PromptFloor"):PromptFloor);
if(typeof module==="object"&&module.exports)module.exports=PitTorch;
