/* Original puppet in thirty-two view/stride poses. Color blocks stay nearest
 * neighbor in the mesh and have no imported source pixels. */
"use strict";
const FlyLoftActorArt=(R=>{
 const cache=new Map(),urls=new Map(),N=4;
 function index(view,actor){
   const a=Math.atan2(view.x-actor.position.x,view.z-actor.position.z)-actor.facing;
   const dir=(Math.round(a/(Math.PI/4))+24)%8;
   const frame=Settings.get("reducedMotion")?0:Math.floor((actor.stride%R.cycle)/R.cycle*N)%N;
   return dir*N+frame;
 }
 function build(i){
  if(cache.has(i))return cache.get(i);
  const c=document.createElement("canvas");c.width=48;c.height=90;
  const ctx=c.getContext("2d"),side=(i>>2)%8,d=i%4,r=R.pose(R.cycle*(d+.44)/N),
    facing=Math.cos(side*Math.PI/4),flank=Math.sin(side*Math.PI/4),x0=24,open=(facing+1)*.5;
  const p=(points,color)=>{
   ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill();
  };
  const shake=Math.round((r.sway+r.drift)*23),dip=Math.round(r.dip*20),
    center=x0+shake,torso=10+open*3,lOff=flank*4;
  function leg(l,far){const x=x0+l.x*34+l.z*flank*17,foot=86-l.lift*33,k=center+l.x*18+flank*1.4;
    p([[k-4,51],[k+3,52],[x+2,foot-4],[x+4+flank,foot],[x-5,foot],[x-3,foot-9]],
      far?"#2d2926":"#423a32");
    p([[x-4,foot-5],[x+2,foot-5],[x+4+flank,foot],[x-5,foot]],"#26201d");}
  const far=flank<0?r.lead:r.drag,near=flank<0?r.drag:r.lead;leg(far,true);
  function arm(s,phase,far){
   const x=center+s*(torso-2),hand=x+s*4+phase*flank*11,y=50+dip+(s>0?7:0)+phase*8;
   p([[x-s*3,25+dip],[x+s*4,28+dip],[hand+s*2,y],[hand,y+6],[hand-s*4,y+2]],far?"#362c2d":"#503b3d");
   p([[hand-s*2,y+2],[hand+s*3,y],[hand+s*2,y+6],[hand-s*1,y+8]],s>0?"#826762":"#9b7d6d");
  }
  arm(flank<0?-1:1,r.rightArm,true);
  p([[center-torso,27+dip],[center-5,22+dip],[center+torso,26+dip],[center+torso-2,57],[center+2,61],[center-torso+2,57]],"#554347");
  p([[center-torso+3,28],[center-2,24],[center+2,48],[center-3,58],[center-torso+2,55]],"#6a5351");
  p([[center-2,27],[center+3,29],[center+1,47],[center-3,50]],"#4b302d");
  ctx.fillStyle="#a97f63";for(let j=0;j<4;j++)ctx.fillRect(Math.round(center+1-flank),35+5*j,1,1);
  leg(near,false);arm(flank<0?1:-1,r.leftArm,false);
  const h=center+lOff+1,hy=10+dip;
  p([[h-7,hy],[h+4,hy-3],[h+7,hy+2],[h+7,hy+14],[h+4,hy+17],[h-4,hy+15],[h-7,hy+10]],"#77615b");
  if(facing>-.45){
   p([[h-5,hy+1],[h+4,hy],[h+6,hy+6],[h+4,hy+13],[h-3,hy+14],[h-5,hy+10]],"#b08871");
   ctx.fillStyle="#352725";ctx.fillRect(Math.round(h-4+flank),Math.round(hy+6),facing>.4?3:2,2);
   if(facing>.4)ctx.fillRect(Math.round(h+2),hy+6,2,2);
   ctx.fillStyle="#5d3029";ctx.fillRect(Math.round(h-2+flank),hy+11,5,3);ctx.fillRect(Math.round(h+1+flank),hy+13,1,4);
  }else p([[h-7,hy+1],[h+4,hy-3],[h+6,hy+2],[h+5,hy+8],[h-6,hy+10]],"#4c4243");
  p([[center-7,hy+18],[center-4,hy+15],[center+4,hy+16],[center+7,hy+21]],"#6d5350");
  cache.set(i,c);return c;
 }
 function url(i){if(!urls.has(i))urls.set(i,build(i).toDataURL());return urls.get(i);}
 return {index,sprite:build,url};
})(FlyLoftDragRig);
