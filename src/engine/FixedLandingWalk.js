/* Physical bounds for the native landing; the drawn stone and the body use these same rectangles. */
"use strict";
const FixedLandingWalk=(F=>{
  const eye=1.57,radius=.167,turn=Math.PI*2;
  const layout=Object.freeze([
    {room:"glass",x0:-3.35,x1:3.15,z0:-2.8,z1:2.55},
    {room:"return",x0:1.02,x1:2.10,z0:-3.63,z1:-2.8},
    {room:"sill",x0:.76,x1:2.12,z0:2.55,z1:3.12},
    {room:"tally",x0:-2.35,x1:3.15,z0:3.12,z1:6.72}
  ].map(Object.freeze));
  const blocks=Object.freeze([
    {id:"cabinet",x0:-2.78,x1:-.25,z0:.54,z1:1.03,h:2.24},
    {id:"latch",x0:.23,x1:.54,z0:1.58,z1:1.94,h:1.08},
    {id:"table",x0:-1.73,x1:.21,z0:4.93,z1:5.49,h:1.12}
  ].map(Object.freeze));
  const usable=Object.freeze([
    {id:"left",room:"glass",x:-2.48,y:1.04,z:.36,label:"Turn the left header valve"},
    {id:"bridge",room:"glass",x:-1.55,y:1.04,z:.36,label:"Turn the bypass wheel"},
    {id:"right",room:"glass",x:-.55,y:1.04,z:.36,label:"Turn the right header valve"},
    {id:"release",room:"glass",x:.385,y:1.12,z:1.52,label:"Lift the shutter latch"},
    {id:"record",room:"tally",x:-.74,y:1.145,z:5.06,label:"Lift the night tally"}
  ].map(Object.freeze));
  const floor=(t,x,z)=>layout.find((b,i)=>(i<2||t.s.open)&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)?.room||null;
  function rim(open){
    const xs=[...new Set(layout.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b),
      zs=[...new Set(layout.flatMap(b=>[b.z0,b.z1]))].sort((a,b)=>a-b);
    const edges=[],is=(x,z)=>floor({s:{open}},x,z);
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
      const x=xs[i],X=xs[i+1],z=zs[j],Z=zs[j+1],m=(x+X)/2,n=(z+Z)/2;
      if(!is(m,n))continue;
      if(!is(x-.009,n))edges.push({x0:x,x1:x,z0:z,z1:Z});
      if(!is(X+.009,n))edges.push({x0:X,x1:X,z0:z,z1:Z});
      if(!is(m,z-.009))edges.push({x0:x,x1:X,z0:z,z1:z});
      if(!is(m,Z+.009))edges.push({x0:x,x1:X,z0:Z,z1:Z});
    }
    return Object.freeze(edges.map(Object.freeze));
  }
  const rims=[rim(false),rim(true)];
  const obstacles=t=>t.s.open?blocks:blocks.slice(0,2);
  const colliders=t=>[...rims[Number(t.s.open)],...obstacles(t)];
  const separation=(a,b)=>Math.hypot(Math.max(0,a.x0-b.x1,b.x0-a.x1),Math.max(0,a.z0-b.z1,b.z0-a.z1));
  const span=(x,z,X,Z)=>({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z)});
  function fits(t,x,z){
    return Number.isFinite(x)&&Number.isFinite(z)&&!!floor(t,x,z)&&colliders(t).every(b=>separation(span(x,z,x,z),b)>=radius);
  }
  function move(t,v,input,dt){
    if(!Number.isFinite(dt)||dt<=0)return v;
    const num=x=>Number.isFinite(x)?x:0;
    v.yaw=((v.yaw+num(input.turn))%turn+turn)%turn;
    v.pitch=Math.min(.82,Math.max(-.82,v.pitch+num(input.pitch)));
    const f=num(input.forward),s=num(input.strafe),normalize=(input.sprint&&f>0?2.65:1.78)*Math.min(.085,dt)/Math.max(1,Math.hypot(f,s));
    const dx=(f*Math.sin(v.yaw)+s*Math.cos(v.yaw))*normalize,dz=(f*Math.cos(v.yaw)-s*Math.sin(v.yaw))*normalize;
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.036)),walls=colliders(t);
    for(let i=0;i<n;i++){
      const x=v.x+dx/n,z=v.z+dz/n;
      if(floor(t,x,v.z)&&walls.every(b=>separation(span(v.x,v.z,x,v.z),b)>=radius))v.x=x;
      if(floor(t,v.x,z)&&walls.every(b=>separation(span(v.x,v.z,v.x,z),b)>=radius))v.z=z;
    }
    v.room=floor(t,v.x,v.z)||"glass";return v;
  }
  function ray(a,b,k){
    let lo=.002,hi=.998;
    for(const [i,[lower,upper]] of [[k.x0,k.x1],[0,k.h],[k.z0,k.z1]].entries()){
      const d=b[i]-a[i];
      if(Math.abs(d)<.00001){if(a[i]<lower||a[i]>upper)return false;continue;}
      const l=(lower-a[i])/d,u=(upper-a[i])/d;
      lo=Math.max(lo,Math.min(l,u));hi=Math.min(hi,Math.max(l,u));
      if(lo>hi)return false;
    }
    return true;
  }
  function pick(t,v){
    const from=[v.x,eye,v.z],c=Math.cos(v.pitch),vector=[Math.sin(v.yaw)*c,Math.sin(v.pitch),Math.cos(v.yaw)*c];
    let out=null;
    if(t.flow)return null;
    for(const f of usable){
      if(f.room!==v.room||(f.id==="record"?(!t.s.open||t.s.filed):t.s.open))continue;
      const dif=[f.x-from[0],f.y-from[1],f.z-from[2]],dot=dif.reduce((a,n,i)=>a+n*vector[i],0);
      if(dot<.02||dot>1.54||dif.reduce((a,n)=>a+n*n,0)-dot*dot>.161**2||
        (out&&out.d<=dot)||obstacles(t).some(b=>ray(from,[f.x,f.y,f.z],b)))continue;
      out={name:f.id,d:dot,label:f.label};
    }
    return out;
  }
  const fresh=(type="glass")=>type==="tally"?{x:1.44,z:3.68,yaw:0,pitch:0,room:"tally",lamp:false}:
    {x:1.43,z:-2.03,yaw:0,pitch:0,room:"glass",lamp:false};
  function restore(t,raw,type){
    if(![raw?.x,raw?.z,raw?.yaw,raw?.pitch].every(Number.isFinite)||!fits(t,raw.x,raw.z))return fresh(type);
    const room=floor(t,raw.x,raw.z);
    if((type==="tally")!==(room==="tally"||room==="sill"&&raw.z>=2.83)||room==="return")return fresh(type);
    return {x:raw.x,z:raw.z,yaw:((raw.yaw%turn)+turn)%turn,pitch:Math.min(.82,Math.max(-.82,raw.pitch)),room,lamp:raw.lamp===true};
  }
  return {eye,radius,layout,blocks,usable,floor,move,pick,fits,fresh,restore,colliders,ray};
})(typeof module!=="undefined"&&module.exports?require("./FixedLanding"):FixedLanding);
if(typeof module!=="undefined"&&module.exports)module.exports=FixedLandingWalk;
