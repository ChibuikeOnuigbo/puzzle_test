/* The cast floor marks in perspective, not a choice menu. */
"use strict";
const UnclaimedRowVisual=(()=>{
 const D=SeatRope,A=SeatRopeArt;
 const V=(n,k)=>Number(n.toFixed(k||2));
 const point=p=>{
  // Camera is slightly high, on the side of the cord aisle. The shutter
  // and chair row have the same handedness as the free-walk mode.
  const z=7.72-p.z,scale=952/z;
  return [V(637+(p.x+(p.z-1.20)*.145)*scale),V(175+(2.72-p.y+(p.z-1.15)*.30)*scale)];
 };
 const rgb=c=>"rgb("+c.map(n=>Math.round(n*255)).join(",")+")";
 function mesh(q){
  return {practicals:[{x:D.lamp.x,y:D.lamp.y,z:D.lamp.z,level:.54,phase:1.0,steady:true,zone:[-2.7,2.7,.45,2.04],tint:[1,.73,.41]}],
   activePracticals:s=>s.lit?null:[],
   signature:s=>String(s.lit),
   buildMesh(s){
    const pos=[],color=[];
    A.shell(s,(c,points)=>{for(const p of [0,1,2,0,2,3].map(i=>points[i])){pos.push(p.x,p.y,p.z);color.push(...c);}},q);
    return {pos:new Float32Array(pos),color:new Float32Array(color)};
   },
   dynamicQuads:96,
   dynamicSignature:s=>s.links.join(",")+":"+s.attached+":"+s.kept+":"+s.jammed,
   dynamic(s,o){A.rig(s,(color,pts)=>o(color,...pts.map(p=>[p.x,p.y,p.z])));},
   contactShadow:false};
 }
 const defs='<radialGradient id="ur-light" cx=".49" cy=".56" r=".63"><stop stop-color="#171310" stop-opacity="0"/><stop offset=".73" stop-color="#161617" stop-opacity=".31"/><stop offset="1" stop-color="#111417" stop-opacity=".92"/></radialGradient>'+
  '<radialGradient id="ur-contact"><stop stop-color="#17120f" stop-opacity=".66"/><stop offset="1" stop-color="#17120f" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="ur-pool"><stop stop-color="#daaf73" stop-opacity=".27"/><stop offset="1" stop-color="#af8b66" stop-opacity="0"/></radialGradient>'+
  '<pattern id="ur-stone" width="168" height="168" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="168" height="168"/></pattern>'+
  '<pattern id="ur-fawn" width="91" height="53" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-high.webp" width="91" height="53"/></pattern>';
 const cache=new Map();
 function tableau(s,q){
  const key=[s.lit,q].join(":");
  if(cache.has(key))return cache.get(key);
  const mats=[];
  A.shell(s,(c,points,type)=>{
   if(type==="ceiling")return;
   const center=points.reduce((k,p)=>[k[0]+p.x/4,k[1]+p.y/4,k[2]+p.z/4],[0,0,0]);
   if(type==="wall"||type==="wall rail"||type==="wall stain"){
    if(Math.abs(center[2]-D.space.z1)<.022)return;
   }
   const x=center[0]-D.lamp.x,y=center[1]-D.lamp.y,z=center[2]-D.lamp.z;
   const luminance=(s.lit?1.19:.84)+(s.lit?.42/(1+(x*x+y*y+z*z)*.3):0);
   const clay=c.map((n,i)=>Math.min(1,n*luminance*(i===0?1.04:i===1?1:.99))),
    coords=points.map(p=>point(p).join(",")).join(" "),
    surface=type==="wall"?"stone":["floor","chair seat","receipt cabinet","door face"].includes(type)?"fawn":"",
    grain=q!=="low"&&surface?'<polygon points="'+coords+'" fill="url(#ur-'+surface+')" opacity="'+(q==="high"?surface==="stone"?.33:.46:.21)+'" style="mix-blend-mode:soft-light"/>':"";
   const layer=type.startsWith("wall")?0:type==="floor"||type==="floor mark"||type==="old stain"?1:type==="real projection"?3:type==="projected spill"?2:4;
   mats.push({layer,d:center[2],typ:type,html:'<polygon points="'+coords+'" fill="'+rgb(clay)+'"'+(type==="real projection"?' data-row-light-mark=""':"")+'/>'+grain});
  },q);
  mats.sort((a,b)=>a.layer-b.layer||a.d-b.d);
  const contact=D.frame.map(x=>{const [a,b]=point(x.center);return '<ellipse cx="'+a+'" cy="'+b+'" rx="63" ry="19" fill="url(#ur-contact)"/>';}).join("");
  const [xx,yy]=point({x:D.lamp.x,y:0,z:D.lamp.z+.27});
  const pool=s.lit?'<ellipse cx="'+xx+'" cy="'+yy+'" rx="230" ry="83" fill="url(#ur-pool)" data-row-practical/>':"";
  const view=mats.filter(m=>m.layer<2).map(r=>r.html).join("")+contact+pool+
   mats.filter(m=>m.layer>=2).map(r=>r.html).join("");
  cache.set(key,view);return view;
 }
 function hardware(s){
  let parts='<g id="ur-physical-rig">';
  A.rig(s,(c,points,tag)=>{
   parts+='<polygon points="'+points.map(p=>point(p).join(",")).join(" ")+'" fill="'+rgb(c)+'" data-row-layer="'+tag+'"/>';
  });
  return parts+'</g>';
 }
 function sole(v){
  const [x,y]=point(v);
  return '<ellipse cx="'+x+'" cy="'+y+'" rx="7" ry="3" fill="#cab690" opacity=".77" pointer-events="none"/>';
 }
 return {mesh,point,tableau,hardware,sole,defs};
})();
