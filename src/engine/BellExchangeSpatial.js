"use strict";
// Continuous camera adapter for the candidate scene. Its passages use the
// same signed room state as HouseDirector; no faster hidden-key route.
const BellExchangeSpatial=(()=>{
const SIZE=.23, KEEPER=.21, HEIGHT=1.69, PI2=Math.PI*2;
const box=(room,x0,x1,z0,z1)=>({room,x0,x1,z0,z1});
const traversable=[
  box("tower",-1.25,1.25,-1.3,1.25),
  box("stairs",-.68,.68,-3.95,-1.25),
  box("bench",-4.7,-1.2,-.76,.76),
  box("wash-archive",1.2,4.85,-.72,.72),
  box("dry-archive",-.72,.72,1.2,4.95),
  box("bench",-4.72,-2.28,-1.45,1.45),
  box("wash-archive",2.41,4.85,-1.65,1.65),
  box("dry-archive",-1.59,1.59,2.43,4.95),
  {...box("stairs",.64,2.83,-3.92,-2.49),requires:"rainCulvert"},
  {...box("stairs",2.72,3.54,-3.68,-2.75),requires:"rainCulvert"},
];
const panels={
  "spool":{room:"bench",axis:"x",location:-4.51,min:-.39,max:.39},
  "lookout":{room:"tower",axis:"z",location:1.18,min:.82,max:1.17},
  "wash-folio":{room:"wash-archive",axis:"x",location:4.74,min:-.42,max:.42},
  "dry-folio":{room:"dry-archive",axis:"z",location:4.86,min:-.45,max:.45},
  "return":{room:"stairs",axis:"z",location:-3.86,min:-.4,max:.4},
  "rain-culvert":{room:"stairs",axis:"x",location:3.46,min:-3.65,max:-2.78,requires:"rainCulvert",air:true}
};
const wraps=n=>((n%PI2)+PI2)%PI2;
function fresh(){return {x:0,z:0,yaw:0,pitch:0,room:"tower"};}
function present(s,item){return item.room!==s.deleted&&(!item.requires||s[item.requires]===true);}
function floor(s,x,z){
  return traversable.find(r=>present(s,r)&&x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)?.room??null;
}
function safe(s,x,z,r=SIZE){
  if(!floor(s,x,z))return false;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    if(!floor(s,x+r*Math.cos(a),z+r*Math.sin(a)))return false;
  }
  return true;
}
function body(s,actor){
  const p=actor?.position;
  return actor?.room!==s.deleted&&Number.isFinite(p?.x)&&Number.isFinite(p?.z)?p:null;
}
const distance=(p,x,z)=>p?Math.hypot(p.x-x,p.z-z):Infinity;
function clearOf(block,x,z,before,r=SIZE+KEEPER){
  const gap=distance(block,x,z);
  // A legacy save or a popup handoff may start on the same point. Allow
  // separation, not more overlap, rather than locking both actors together.
  return gap>=r||gap>distance(block,before.x,before.z)+1e-6;
}
function move(s,view,input,seconds,actor){
  if(input.paused||input.inspecting||!Number.isFinite(seconds)||seconds<=0)return view;
  const dt=Math.min(.14,seconds), turn=Math.max(-.7,Math.min(.7,Number(input.turn)||0)), look=Math.max(-.5,Math.min(.5,Number(input.pitch)||0));
  view.yaw=wraps(view.yaw+turn);view.pitch=Math.max(-.8,Math.min(.8,view.pitch+look));
  let forward=Number(input.forward)||0, strafe=Number(input.strafe)||0;
  const scale=Math.max(1,Math.hypot(forward,strafe));
  forward=forward/scale*2.24*dt;strafe=strafe/scale*2.24*dt;
  const dx=Math.sin(view.yaw)*forward+Math.cos(view.yaw)*strafe,dz=Math.cos(view.yaw)*forward-Math.sin(view.yaw)*strafe;
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.063));
  const obstacle=body(s,actor),fits=(x,z)=>safe(s,x,z)&&clearOf(obstacle,x,z,view);
  for(let i=0;i<steps;i++){
    if(fits(view.x+dx/steps,view.z))view.x+=dx/steps;
    if(fits(view.x,view.z+dz/steps))view.z+=dz/steps;
  }
  view.room=floor(s,view.x,view.z)||view.room;
  return view;
}
// Predict time to the first wall and never activate an interactive object
// through a blocked room. Tests use the same sampler in either rendering.
function resolveKeeper(s,proposal,before,player){
  const horizontal={...proposal,z:before.z},vertical={...proposal,x:before.x};
  const options=Math.abs(proposal.x-before.x)>Math.abs(proposal.z-before.z)?
    [proposal,horizontal,vertical]:[proposal,vertical,horizontal];
  for(const position of options){
    if(Math.hypot(position.x-before.x,position.z-before.z)<.000001)continue;
    if(safe(s,position.x,position.z,KEEPER)&&clearOf(player,position.x,position.z,before)){
      return {position,room:floor(s,position.x,position.z)};
    }
  }
  return false;
}
// Clip the horizontal gaze segment to every open floor rectangle.
// The visible portions must cover the entire ray without a gap; stepping
// along the ray at fixed distances used to skip thin diagonal corners.
function see(s,from,to){
  if(![from?.x,from?.z,to?.x,to?.z].every(Number.isFinite))return false;
  const dx=to.x-from.x,dz=to.z-from.z,intervals=[];
  for(const room of traversable){
    if(!present(s,room))continue;
    let lo=0,hi=1;
    if(dx===0){if(from.x<room.x0||from.x>room.x1)continue;}
    else{
      const a=(room.x0-from.x)/dx,b=(room.x1-from.x)/dx;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }
    if(dz===0){if(from.z<room.z0||from.z>room.z1)continue;}
    else{
      const a=(room.z0-from.z)/dz,b=(room.z1-from.z)/dz;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }
    if(lo>hi)continue;
    if(lo===0&&hi===1)return true;
    intervals.push([lo,hi]);
  }
  intervals.sort((a,b)=>a[0]-b[0]);
  let end=0;
  for(const [start,stop] of intervals){
    // Permit roundoff at exactly shared joins, not a physical seam.
    if(start>end+1e-12)return false;
    end=Math.max(end,stop);
    if(end===1)return true;
  }
  return false;
}
function pick(s,v,max=2.4,actor){
  const obstacle=body(s,actor),dx=Math.sin(v.yaw),dz=Math.cos(v.yaw);
  const projected=Math.cos(v.pitch);
  if(projected<.7)return null;
  for(let i=1;i<=Math.ceil(max/.025);i++){
    const d=i*.025,x=v.x+d*dx*projected,z=v.z+d*dz*projected;
    const room=floor(s,x,z);
    if(!room)return null;
    const air=(Number.isFinite(v.eyeY)?v.eyeY:1.57)+d*Math.sin(v.pitch);
    if(air>=0&&air<=HEIGHT&&distance(obstacle,x,z)<KEEPER)return null;
    for(const [name,p] of Object.entries(panels)){
      if(p.room!==room||!present(s,p))continue;
      const axis=p.axis==="x"?x:z, cross=p.axis==="x"?z:x;
      if(Math.abs(axis-p.location)<=.021&&cross>=p.min&&cross<=p.max)return {name,distance:d,room};
    }
  }
  return null;
}
const signature=s=>(s.deleted||"")+"/"+Number(s.rainCulvert===true);
return {fresh,floor,safe,see,move,pick,present,signature,resolveKeeper,bodyGap:(s,actor,v)=>distance(body(s,actor),v.x,v.z),clearance:SIZE+KEEPER,spriteSize:Object.freeze([.39,HEIGHT]),contactShadow:true,layout:traversable,panels};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BellExchangeSpatial;
