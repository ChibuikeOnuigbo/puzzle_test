/* Original cast-copper and bone crawler. The frame index respects eight
 * directional camera views and quantized travel, never a paused timer. */
"use strict";
const PitMoutherArt=(R=>{
 const frames=6,cache=new Map(),urls=new Map(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function index(camera,actor,quality=Settings.get("quality"),reduce=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches){
  const yaw=Math.atan2(camera.x-actor.position.x,camera.z-actor.position.z)-actor.facing;
  const dir=((Math.round(yaw/(Math.PI/4))%8)+8)%8;
  const phase=reduce?0:Math.min(frames-1,Math.floor((actor.cycle||0)/(Math.PI*2)*frames));
  return 48*(quality==="low"?0:quality==="medium"?1:2)+dir*frames+phase;
 }
 function sprite(id){
  if(cache.has(id))return cache.get(id);
  const valid=Number.isInteger(id)&&id>=0&&id<144?id:96,
   tier=Math.floor(valid/48),dir=(valid%48)/frames|0,phase=valid%frames,
   edge=[68,84,104][tier],ySize=[37,46,56][tier],ratio=edge/104,
   c=document.createElement("canvas");c.width=edge;c.height=ySize;
  const ctx=c.getContext("2d"),theta=dir*Math.PI/4,az=Math.sin(theta),ax=Math.cos(theta),
   at=p=>[Math.round(edge*.5+(p.x*ax-p.z*az)*104*ratio),
      Math.round(ySize-6*ratio-p.y*165*ratio+(p.x*az+p.z*ax)*17*ratio),
      p.x*az+p.z*ax];
  const t={cycle:phase/frames*Math.PI*2},rig=R.worldPose(t,{x:0,z:0},0),plans=[];
  const ellipse=(x,y,a,b,col)=>{
   ctx.beginPath();ctx.fillStyle=col;ctx.ellipse(Math.round(x),Math.round(y),Math.max(.6,a),Math.max(.6,b),0,0,2*Math.PI);ctx.fill();
  };
  const stroke=(a,b,col,width)=>{
   ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,Math.round(width*ratio));
   ctx.lineCap="square";ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  };
  for(const [i,f] of rig.limbs.entries()){
   const a=at(f.hinge),b=at(f.knuckle),t=at(f.toe),color=i%2?"#79624e":"#584c42";
   plans.push([(a[2]+b[2]+t[2])/3,()=>{
    stroke(a,b,"#241d1d",6);stroke(b,t,"#211a1c",4);
    stroke(a,b,color,3);stroke(b,t,i%2?"#62574c":"#574945",2);
    ellipse(b[0],b[1],2.4*ratio,2.0*ratio,"#885335");
    if(tier>0)ellipse(b[0]-1,b[1]-1,1*ratio,.8*ratio,"#c69d6e");
    if(f.planted)stroke([t[0]-2,t[1]],[t[0]+2,t[1]],"#342623",2);
   }]);
  }
  for(const [i,v] of rig.ribs.entries()){
   const p=at(v.p),r=v.r*110*ratio,
       color=["#796756","#685853","#725b4a","#735846"][i%4];
   plans.push([p[2],()=>{
    ellipse(p[0],p[1],r+2*ratio,r*.68+1.4*ratio,"#231a20");
    ellipse(p[0],p[1],r,r*.65,color);
    ellipse(p[0]-1.1*ratio,p[1]-r*.14,r*.83,r*.41,i%2?"#9a8a6f":"#947c62");
    ellipse(p[0]+r*.49,p[1]+r*.25,r*.33,r*.26,"#65433e");
    if(i%2===0)stroke([p[0]+r*.58,p[1]+r*.36],[p[0]+r*.72,p[1]+r*.48],"#894634",2);
    for(let j=0;j<(tier===2?7:tier===1?3:0);j++){
     const u=clamp(p[0]+((i*29+j*73)%41/41-.5)*r*1.51,1,edge-2);
     const v=p[1]+((i*17+j*11)%23/23-.50)*r*.72;
     ctx.fillStyle=(i+j)%4?"#756455":"#c4a285";ctx.fillRect(Math.round(u),Math.round(v),1,1);
    }
   }]);
  }
  const h=at(rig.mouth),bead=at(rig.bead),w=(10+4*Math.abs(ax))*ratio,
     jaw=(6+rig.jaw*32)*ratio;
  plans.push([h[2]+.015,()=>{
   ellipse(h[0],h[1],w+2*ratio,jaw+2*ratio,"#3a2424");
   ellipse(h[0],h[1],w,jaw,"#a4815a");
   ellipse(h[0]+az*3*ratio,h[1]+1.6*ratio,w*.78,jaw*.67,"#4e2829");
   if(ax>-.29){
    ellipse(h[0]+az*3*ratio,h[1]+1.4*ratio,w*.64,jaw*.52,"#25171c");
    stroke([h[0]-w*.31,h[1]-jaw*.20],[h[0]+w*.39,h[1]-jaw*.29],"#b7a181",2);
    for(let j=0;j<(ax>.42?5:3);j++){
     const x=Math.round(h[0]+az*3*ratio-w*.46+j*w*.22);
     ctx.fillStyle=j%2?"#a89577":"#d3bea0";ctx.fillRect(x,Math.round(h[1]-1*ratio),Math.max(1,Math.round(1.5*ratio)),Math.round((3+j%2)*ratio));
    }
   }
   ellipse(h[0]-w*.66,h[1]-jaw*.30,2.8*ratio,1.6*ratio,"#352423");
   ellipse(h[0]-w*.64,h[1]-jaw*.37,1.0*ratio,.9*ratio,"#d5b281");
   ellipse(bead[0],bead[1],1.6*ratio,2.2*ratio,"#803b32");
  }]);
  plans.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
  cache.set(valid,c);return c;
 }
 function url(i){if(!urls.has(i))urls.set(i,sprite(i).toDataURL());return urls.get(i);}
 return Object.freeze({index,sprite,url});
})(PitMouther);
