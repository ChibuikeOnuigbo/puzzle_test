/* The fixed water surface and backdrop do not participate in pathfinding.
 * All wake geometry is depth-tested just above the existing water plane. */
"use strict";
const OrchardEnvironment=(()=>{
 const bounds=Object.freeze({x0:-1.9,x1:9,z0:-4.8,z1:4.8,level:-.04});
 const qnorm=q=>q==="high"?"high":q==="medium"?"medium":"low";
 const f=(x,m)=>((x%m)+m)%m;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const wind=[.91,.32],shadow=[.144,.23,.208],tau=2*Math.PI;
 const phase=(age,period)=>f(Number.isFinite(age)?Math.max(0,age):0,period);
 const tone=(a,b,w)=>a.map((c,i)=>c+(b[i]-c)*w);
 const waterPoint=(x,z,raise=.004)=>[clamp(x,bounds.x0+.002,bounds.x1-.002),bounds.level+raise,clamp(z,bounds.z0+.002,bounds.z1-.002)];
 function flume(age,grade,calm,actor,quad){
  const q=qnorm(grade),count=q==="high"?24:q==="medium"?14:8;
  const now=calm||!Number.isFinite(age)?0:Math.max(0,age);
  for(let i=0;i<count;i++){
   const t=phase(now*(.43+(i%4)*.07)+i*.61,5)/5;
   const x=-1.54+(i*137)%1020/100+wind[0]*Math.sin(t*tau)*.123,z=-4.18+(i*83)%830/100+wind[1]*Math.sin(t*tau)*.115;
   const length=.13+i%6*.109+(i%3===0?.19:0),width=.007+(i%4)*.004;
   const gleam=i%5===0;
   const color=tone(shadow,gleam?[.47,.59,.57]:[.294,.382,.353],.48+.32*Math.sin(t*Math.PI));
   // Every fifth segment is a colder specular streak rather than a
   // bright sheet over the whole flooded floor.
   const ax=x+wind[0]*length,bz=z+wind[1]*length;
   quad(color,waterPoint(x,z),waterPoint(ax,bz),waterPoint(ax+width*.30,bz+width),waterPoint(x,z+width*.44));
  }
  if(!actor||![actor.x,actor.z].every(Number.isFinite)||q==="low")return;
  const rings=q==="high"?2:1,N=q==="high"?10:7;
  for(let j=0;j<rings;j++){
   const a=phase(now*(.69-.17*j)+j*.27,1),r=.09+j*.075+a*.31;
   const color=tone(shadow,[.36,.42,.35],(.25+.14*j)*(1-a));
   for(let i=0;i<N;i++){
    if(i%5===4)continue;
    const b=i*tau/N+.13,c=(i+1)*tau/N+.13;
    const at=(f0,b0)=>waterPoint(actor.x+Math.cos(b0)*f0,actor.z+Math.sin(b0)*f0*.72,.006+j*.0006);
    quad(color,at(r,b),at(r,c),at(r+.008,c),at(r+.008,b));
   }
  }
 }
 function forest(grade,face){
  const q=qnorm(grade),n=q==="high"?30:q==="medium"?18:10,sideCount=q==="high"?5:4;
  function stem(x,z,h,lean,base,colors){
   const centers=[[x,-.043,z],[x+lean*.32,h*.34,z-.02],[x+lean*.67,h*.72,z-.045],[x+lean,h,z-.06]];
   const radii=[base,base*.79,base*.57,base*.25];
   for(let k=0;k<centers.length-1;k++)for(let j=0;j<sideCount;j++){
    const point=(a,b)=>[centers[a][0]+Math.cos(b)*radii[a],centers[a][1],centers[a][2]+Math.sin(b)*radii[a]];
    const b=j*tau/sideCount,c=(j+1)*tau/sideCount;
    face(colors[(j+k)%colors.length],point(k,b),point(k,c),point(k+1,c),point(k+1,b));
   }
   for(const s of [-1,1]){
    const y=h*(s<0?.54:.72),x0=x+lean*.54,dx=s*(.44+Math.abs(lean)*.8),m=s*base*.51;
    face(colors[s<0?1:0],[x0,y,z],[x0+m,y-.05,z-.055],[x0+dx,y+.44,z+.052],[x0+dx*.37,y+.25,z+.041]);
    if(q!=="low")face(colors[1],[x0+dx*.35,y+.22,z+.04],[x0+dx*.42,y+.26,z+.062],[x0+dx*.38,y+.55,z+.105],[x0+dx*.28,y+.49,z+.075]);
   }
  }
  for(let i=0;i<n;i++){
   const side=i%2?1:-1;
   const x=-1.66+(i*173)%1078/100,z=side*(3.34+(Math.floor(i/2)%6)*.218);
   const h=1.73+(i*61)%165/100,lean=((i*41)%19-8)/47,r=.076+i%5*.015;
   const bark=i%4===0?[[.232,.244,.211],[.164,.18,.153],[.216,.22,.189]]:[[.185,.214,.188],[.139,.179,.162],[.208,.229,.183]];
   stem(x,z,h,lean,r,bark);
   const b=lean*.7,w=.28+(i*17)%38/99;
   const leaves=i%3===0?[.228,.293,.224]:i%3===1?[.170,.232,.185]:[.153,.211,.183];
   face(leaves,[x+b-w,h*.68,z-.10],[x+b+w*.6,h*.72,z+.18],[x+b+w,h*1.014,z+.04],[x+b-w*.6,h*1.05,z-.16]);
   face(tone(leaves,[.305,.342,.257],.23),[x+b-w*.61,h*.72,z+.17],[x+b+w*.83,h*.63,z-.13],[x+b+w*.8,h*.90,z-.29],[x+b-w*.66,h*.941,z+.15]);
   if(q==="high"){
    const drift=(i%3-1)*.082;
    face(tone(leaves,[.308,.373,.287],.21),[x+b-.33,h*.71,z],[x+b+.17,h*.66,z+.16],[x+b+.33,h*.873,z+.32],[x+b-.49,h*.84,z+.04]);
    face(tone(leaves,[.323,.369,.26],.15),[x+b-.48,h*.912,z-.04],[x+b+.015,h*.81,z-.16],[x+b+.19,h*1.06,z-.09],[x+b-.26,h*1.13,z+drift]);
    face(tone(leaves,[.122,.154,.141],.27),[x+b-.18,h*.65,z+.17],[x+b+.43,h*.66,z+.11],[x+b+.52,h*.82,z-.11],[x+b+.02,h*.89,z+.04]);
   }
  }
 }
 return Object.freeze({bounds,flume,forest,phase});
})();
if(typeof module==="object"&&module.exports)module.exports=OrchardEnvironment;
