/* One layout owns wall faces, swept movement, interaction visibility and deletion. */
"use strict";
const ReturnShuntSpace=(()=>{
 const desk="shuntworks",east="shunteast",west="shuntwest",cover="shuntcover",home="longrecord";
 const tau=Math.PI*2,eye=1.57,lowEye=.57,radius=.169,height=2.83, freeze=ary=>Object.freeze(ary.map(Object.freeze));
 const cells=freeze([
  {room:desk, x0:-2.62,x1:2.62,z0:-2.36,z1:2.16},
  {room:east,id:"east-jamb",x0:2.62,x1:3.24,z0:-.68,z1:.68},
  {room:east,x0:3.24,x1:6.22,z0:-1.45,z1:1.56},
  {room:west,id:"west-jamb",x0:-3.24,x1:-2.62,z0:-.68,z1:.68},
  {room:west,x0:-6.22,x1:-3.24,z0:-1.45,z1:1.56},
  {room:cover,id:"felt-jamb",x0:-.73,x1:.73,z0:2.16,z1:3.02},
  {room:cover,x0:-2.06,x1:2.06,z0:3.02,z1:5.84},
  {room:home,id:"return-steps",x0:-.79,x1:.79,z0:-3.4,z1:-2.36},
 ]);
 const props=freeze([
  {id:"lever-bench",room:desk,x0:-.64,x1:.51,z0:-.19,z1:.61,h:.90},
  {id:"locker",room:desk,x0:-2.58,x1:-2.14,z0:-1.81,z1:-.86,h:1.45},
  {id:"east-scale",room:east,x0:4.81,x1:5.89,z0:.17,z1:1.47,h:.80},
  {id:"west-scale",room:west,x0:-5.89,x1:-4.81,z0:.17,z1:1.47,h:.80},
  {id:"east-lath",room:east,x0:5.72,x1:6.18,z0:-1.39,z1:.10,h:1.11},
  {id:"west-lath",room:west,x0:-6.18,x1:-5.72,z0:-1.39,z1:.10,h:1.11},
  {id:"baffle",room:cover,x0:-1.40,x1:.79,z0:4.29,z1:4.49,h:1.52},
  {id:"speaker",room:cover,x0:-1.97,x1:-1.57,z0:4.91,z1:5.70,h:1.22},
  {id:"file-bench",room:cover,x0:.14,x1:1.87,z0:5.37,z1:5.77,h:.88},
 ]);
 function slot(id){
   const a=id===east?1:-1;return {x:a*5.20,y:1.04,z:-.096};
 }
 const points=freeze([
  {id:"trip",room:desk,x:-.44,y:.99,z:-.211,label:"Lower the inspection blind"},
  {id:"swap",room:desk,x:.27,y:.99,z:-.211,label:"Pull the counterweight"},
  {id:"return",room:desk,x:-.04,y:.65,z:-.220,label:"Restore the bay"},
  {id:"wind",room:cover,x:-1.53,y:1.06,z:5.27,label:"Wind the sheltered clockwork"},
  {id:"cup",room:cover,x:.41,y:.96,z:5.337,label:"Ring the cup striker"},
  {id:"reed",room:cover,x:.97,y:.96,z:5.335,label:"Ring the reed striker"},
  {id:"file",room:cover,x:1.55,y:.96,z:5.335,label:"File the scale impression"},
  {id:"lift",room:east,...slot(east),label:"Take the scale impression"},
  {id:"lift",room:west,...slot(west),label:"Take the scale impression"},
  {id:"mark",room:east,x:5.70,y:1.64,z:-.08,label:"Read the raised scale symbol"},
  {id:"mark",room:west,x:-5.70,y:1.64,z:-.08,label:"Read the raised scale symbol"},
  {id:"verify-west",room:desk,x:-2.285,y:1.21,z:.51,label:"Compare the returned runner’s band"},
  {id:"verify-east",room:desk,x:2.285,y:1.21,z:.51,label:"Compare the returned runner’s band"},
 ]);
 const states=new Map();
 function floor(gone,x,z){return cells.find(c=>c.room!==gone&&x>=c.x0&&x<=c.x1&&z>=c.z0&&z<=c.z1)?.room||null;}
 function geom(gone=null){
   if(gone!==east&&gone!==west)gone=null;
   if(states.has(gone))return states.get(gone);
   const parts=cells.filter(b=>b.room!==gone),boxes=props.filter(b=>b.room!==gone),walls=[];
   const xs=[...new Set(parts.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b);
   const zs=[...new Set(parts.flatMap(b=>[b.z0,b.z1]))].sort((a,b)=>a-b);
   for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
     const x=xs[i],X=xs[i+1],z=zs[j],Z=zs[j+1],mid=(x+X)*.5,at=(z+Z)*.5;
     if(!floor(gone,mid,at))continue;
     if(!floor(gone,x-.01,at))walls.push({x0:x,x1:x,z0:z,z1:Z,h:height});
     if(!floor(gone,X+.01,at))walls.push({x0:X,x1:X,z0:z,z1:Z,h:height});
     if(!floor(gone,mid,z-.01))walls.push({x0:x,x1:X,z0:z,z1:z,h:height});
     if(!floor(gone,mid,Z+.01))walls.push({x0:x,x1:X,z0:Z,z1:Z,h:height});
   }
   const result=Object.freeze({parts:freeze(parts),boxes:freeze(boxes),walls:freeze(walls),
     solid:Object.freeze([...walls,...boxes])});
   states.set(gone,result);return result;
 }
 const pair=(x,z,X=x,Z=z)=>({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z)});
 const dist=(a,b)=>Math.hypot(Math.max(0,b.x0-a.x1,a.x0-b.x1),Math.max(0,b.z0-a.z1,a.z0-b.z1));
 const fits=(gone,x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&!!floor(gone,x,z)&&geom(gone).solid.every(w=>dist(pair(x,z),w)>=radius);
 function area(gone,p){
   // The protected chamber includes the player's collider while straddling the threshold.
   if(Math.abs(p.z)<.68&&p.x>=2.62-radius&&gone!==east)return east;
   if(Math.abs(p.z)<.68&&p.x<=-2.62+radius&&gone!==west)return west;
   const r=floor(gone,p.x,p.z);
   return r===home?desk:r||desk;
 }
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 function start(room){
   if(room===east)return {x:3.55,z:-.05,yaw:Math.PI/2};
   if(room===west)return {x:-3.55,z:-.05,yaw:Math.PI*1.5};
   if(room===cover)return {x:.08,z:3.34,yaw:0};
   return {x:.14,z:-1.73,yaw:0};
 }
 function fresh(room){
   return {...start(room),pitch:-.18,room,eyeY:eye,duck:false,lamp:false};
 }
 function restore(s,p,room){
   if(![p?.x,p?.z,p?.yaw,p?.pitch].every(Number.isFinite)||!fits(s.gone,p.x,p.z)||area(s.gone,p)!==room||p.z< -3.0)return fresh(room);
   return {x:p.x,z:p.z,yaw:(p.yaw%tau+tau)%tau,pitch:clamp(p.pitch,-1,1),room,eyeY:p.duck?lowEye:eye,duck:p.duck===true,lamp:p.lamp===true};
 }
 function move(t,v,u,dt){
   if(!Number.isFinite(dt)||dt<=0)return;
   const n=v=>Number.isFinite(v)?v:0;
   v.yaw=((v.yaw+n(u.turn))%tau+tau)%tau;
   v.pitch=clamp(v.pitch+n(u.pitch),-1,1);
   const f=n(u.forward),side=n(u.strafe),speed=v.duck?1.30:u.sprint&&f>0?2.86:1.97;
   const d=Math.min(dt,.085)*speed/Math.max(1,Math.hypot(f,side)),dx=d*(f*Math.sin(v.yaw)+side*Math.cos(v.yaw)),dz=d*(f*Math.cos(v.yaw)-side*Math.sin(v.yaw));
   const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.033)),gone=t.s.gone,walls=geom(gone).solid;
   for(let i=0;i<steps;i++){
     const x=v.x+dx/steps,z=v.z+dz/steps;
     if(floor(gone,x,v.z)&&walls.every(w=>dist(pair(v.x,v.z,x,v.z),w)>=radius))v.x=x;
     if(floor(gone,v.x,z)&&walls.every(w=>dist(pair(v.x,v.z,v.x,z),w)>=radius))v.z=z;
   }
   v.room=area(gone,v);
 }
 function ray(a,b,w){
   let enter=.002,leave=.998;
   for(const [i,[low,high]] of [[w.x0,w.x1],[0,w.h],[w.z0,w.z1]].entries()){
    const d=b[i]-a[i];
    if(Math.abs(d)<1e-7){
      if(a[i]<low||a[i]>high)return false;
    }else{
      const lo=(low-a[i])/d,hi=(high-a[i])/d;
      enter=Math.max(enter,Math.min(lo,hi));leave=Math.min(leave,Math.max(lo,hi));
      if(enter>leave)return false;
    }
   }
   return true;
 }
 const from=v=>[v.x,v.eyeY,v.z];
 function delta(v,p){
    const d=[p.x-v.x,p.y-v.eyeY,p.z-v.z],s=Math.sin(v.yaw),c=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch);
    return {length:Math.hypot(...d),h:c*d[0]-s*d[2],v:-s*sp*d[0]+cp*d[1]-c*sp*d[2],front:s*cp*d[0]+sp*d[1]+c*cp*d[2]};
 }
 function view(v,p){const k=delta(v,p);return k.front>.0&&Math.abs(k.h)<k.front*((v.aspect||1.5)/1.48)&&Math.abs(k.v)<k.front/1.48;}
 function shutView(s,v){
   return [east,west].every(r=>{
     const side=r===east?1:-1,solids=geom(s.gone).solid;
     let looking=0;
     for(const z of [-.51,0,.51])for(const y of [.42,1.30,2.16]){
       const p={x:side*2.611,y,z};
       if(view(v,p)&&!solids.some(w=>ray(from(v),[p.x,p.y,p.z],w)))looking++;
     }
     // A thin peripheral sliver is not an observed threshold. Seeing one
     // third of its clear aperture counts as keeping that door in view.
     return looking<3;
   });
 }

 const sheltered=v=>v.room===cover&&v.duck&&v.z>=4.69&&v.x> -1.25&&v.x<.73;
 function targetOn(t,p){
   const {s,e}=t;
   if(p.id==="mark")return p.room===e.live;
   if(p.id==="trip")return s.phase==="survey";
   if(p.id==="swap")return s.phase==="missing"||s.phase==="echo-returned";
   if(p.id==="return")return s.phase==="traded";
   if(p.id==="lift")return s.phase==="traded"&&!s.sheet&&p.room===e.lost;
   if(p.id.startsWith("verify-"))return s.phase==="echo-returned"&&!s.checkedReturn&&s.runner.room===e.live&&p.id.endsWith(e.live===east?"east":"west");
   if(p.id==="file")return s.sheet&&!s.done;
   if(p.id==="wind")return !s.winding;
   return !s.done;
 }
 function pick(t,v){
   let chosen=null;
   for(const p of points){
     if(p.room!==v.room||!targetOn(t,p))continue;
     const k=delta(v,p),spread=.152;
     if(k.front<.08||k.length>1.72||Math.hypot(k.h,k.v)>spread||chosen&&k.length>=chosen.d)continue;
     if(geom(t.s.gone).solid.some(w=>ray(from(v),[p.x,p.y,p.z],w)))continue;
     chosen=p.id==="mark"?{name:"mark-"+t.e.tone,label:t.e.tone==="cup"?"A cup shape cut into the scale":"A reed shape cut into the scale",d:k.length}
      :{name:p.id,label:p.label,d:k.length};
   }
   return chosen;
 }
 return Object.freeze({desk,east,west,cover,home,eye,lowEye,radius,height,cells,props,points,geom,fits,area,move,fresh,restore,pick,ray,shutView,sheltered});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ReturnShuntSpace;
