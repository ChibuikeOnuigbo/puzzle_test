/* A roof-off room view and the native walk are drawn from the same planes. */
"use strict";
const HushedUsherArt=(()=>{
 const A=UsherStage,P=UsherPlay,S=UsherSpace,U=UsherPose;
 const point=(v,plane=1)=>[509+v.x*91+(v.z-1.5)*28*plane,321+v.z*73-v.y*57-v.x*9];
 const shade=c=>"rgb("+c.map(v=>Math.round(255*v)).join(",")+")";
 const radial=(id,c)=>'<radialGradient id="'+id+'"><stop stop-color="'+c+'" stop-opacity=".47"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';
 const atlas={};
 let revision=0;
 function preload(){
  for(const q of ["low","high"])if(!atlas[q]){
   const i=new Image();atlas[q]=i;i.onload=()=>{revision++;};
   i.src="assets/art/usher/usher-limp-"+q+".png";
  }
 }
 const grain=id=>'<pattern id="hu-'+id+'-grain" width="88" height="66" patternUnits="userSpaceOnUse"><image href="assets/art/usher/'+id+'-grain.webp" width="88" height="66"/></pattern>';
 const fixedDefs=["floor","stone","oak","cloth"].map(grain).join("")+radial("hu-lamp","#b4844c")+radial("hu-wash","#355d62")+
  '<pattern id="hu-wear" width="72" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><path d="M0 4h29m2 8h18m2 2h11m3-12h6 M4 16h9" stroke="#bb9681" stroke-opacity=".13" stroke-width=".88"/></pattern>'+
  '<radialGradient id="hu-shade"><stop stop-color="#141319" stop-opacity="0"/><stop offset=".76" stop-color="#121419" stop-opacity=".24"/><stop offset="1" stop-color="#0b0d11" stop-opacity=".84"/></radialGradient>';
 function pulse(s,q){
  const v=P.pulse(s);if(!v)return "";
  const r=v.t/v.life,n=q==="low"?1:v.live?3:1,[x,y]=point(v.at);
  let out='<g data-usher-pulse="'+(v.live?"live":"dull")+'" pointer-events="none">';
  for(let i=0;i<n;i++){
   const k=Math.max(1,3+r*(v.live?27:8)+i*6);
   out+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+k+'" ry="'+k*.42+'" fill="none" stroke="'+(v.live?"#cfb47c":"#827669")+'" opacity="'+(.68*(1-r)/(1+i*.46)).toFixed(3)+'"/>';
  }
  return out+"</g>";
 }
 function decoration(s,q){
  let m='<ellipse cx="184" cy="523" rx="164" ry="151" fill="url(#hu-wash)"/>';
  for(const id of ["east","curtain","records"]){
   const [x,y]=point(S.pos(id));
   m+='<ellipse cx="'+x+'" cy="'+y+'" rx="122" ry="81" fill="url(#hu-lamp)"/>';
  }
  if(q!=="low"){
   for(const id of Object.keys(UsherMaze.graph(s.closed))){
    const [cx,cy]=point(S.pos(id));
    m+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="74" ry="38" fill="url(#hu-wear)" opacity=".55"/>';
   }
  }
  return m;
 }
 const roomCache=new Map();
 function staticRoom(s,q){
  const key=[s.closed,s.found,q].join(":");if(roomCache.has(key))return roomCache.get(key);
  const rows=[],level={floor:0,litter:1,wall:2,wallSeam:2,"folded arch":2,fixture:2,portal:2,crank:2,bell:2,"wrapped clapper":2,bill:2,fabric:2},
    lights=[S.pos("records"),S.pos("east"),S.pos("curtain")];
  A.world(s,(c,pts,tag)=>{
   if(tag==="ceiling"||tag==="fixtureLight")return;
   const g=pts.reduce((r,p)=>[r[0]+p.x/4,r[1]+p.y/4,r[2]+p.z/4],[0,0,0]);
   // A consistent 34 cm cut plane exposes every route and side prop.
   // End doors alone have full-height frames and real wall stubs.
   if(tag==="wall"||tag==="wallSeam")pts=pts.map(v=>({...v,y:v.y*.125}));
   const distance=Math.min(...lights.map(p=>Math.hypot(g[0]-p.x,g[2]-p.z))),
    light=1+Math.max(0,1.19-distance*.61);
   const dr=pts.map(v=>point(v).map(n=>n.toFixed(2)).join(",")).join(" "),
    type={floor:"floor",wall:"stone",fabric:"cloth",fixture:"oak",portal:"oak"}[tag];
   const geo='<polygon points="'+dr+'" fill="'+shade(c.map(n=>Math.min(1,n*light)))+'"'+(tag==="portal"?' data-usher-door=""':'')+'/>';
   const glaze=q==="high"&&type?'<polygon points="'+dr+'" fill="url(#hu-'+type+'-grain)" opacity="'+(tag==="floor"?.43:.34)+'"/>':"";
   rows.push({d:g[2]-.051*g[0]+(["litter","bill","crank","wallSeam"].includes(tag)?.004:0),order:level[tag]??1,a:geo+glaze});
  },q);
  rows.sort((a,b)=>a.order-b.order||a.d-b.d);
  const set=rows.filter(k=>k.order===0).map(k=>k.a).join("")+decoration(s,q)+rows.filter(k=>k.order>0).map(k=>k.a).join("");
  roomCache.set(key,set);return set;
 }
 function fixed(s,q,reduced=false){
  const actor=P.actor(s),v=s.go?S.positions(s).player:s.p,[x,y]=point(v);
  let ghosts='';
  if(actor&&!s.hide&&S.sight(s,{...v,y:1.27},{...actor.position,y:1.18})){
   const [x,y]=point(actor.position),head=U.svg(actor.phase*.735,0,q,true).replace(/^<svg[^>]+>/,"").slice(0,-6);
   ghosts='<g data-usher-visible pointer-events="none"><ellipse cx="'+x+'" cy="'+y+'" rx="22" ry="6" opacity=".48" fill="#211618"/>'+
    '<g transform="translate('+(x-27)+' '+(y-68)+') scale(.75)">'+head+'</g></g>';
  }
  let stains="";
  if(!s.hide&&!reduced){
   const m=P.drops(s,q),eye={...v,y:1.27};
   for(const d of m.ground)if(S.sight(s,eye,d)){
    const [cx,cy]=point(d);
    stains+=`<ellipse data-usher-wet-print cx="${cx}" cy="${cy}" rx="${d.radius*90}" ry="${d.radius*43}" fill="#4d2824" opacity="${d.fade*.82}"/>`;
   }
   for(const d of m.air)if(S.sight(s,eye,d)){
    const [cx,floorY]=point({...d,y:0});
    // This cutaway sprite is drawn 68px above its footing at .75 scale.
    // Use that sprite's mouth (about 49px above the ground) rather than
    // the architecture's taller 57px/metre vertical projection.
    const cy=floorY-(d.y-.018)*40.8;
    stains+=`<ellipse data-usher-drop cx="${cx}" cy="${cy}" rx="${d.radius*86}" ry="${d.height*41}" fill="${shade(d.color)}" opacity=".92"/>`;
   }
  }
  return staticRoom(s,q)+'<g pointer-events="none">'+stains+'</g>'+
   ghosts+'<ellipse cx="'+x+'" cy="'+y+'" rx="7" ry="3.5" fill="'+(s.hide?"#938868":"#d1c18e")+'" data-usher-footing/>'+pulse(s,q);
 }
 function frame(q,i){
  const c=document.createElement("canvas");c.width=72;c.height=96;
  const p=c.getContext("2d"),img=atlas[q==="low"?"low":"high"],j=i%64;
  if(img?.complete&&img.naturalWidth>=576)p.drawImage(img,(j%8)*72,Math.floor(j/8)*96,72,96,0,0,72,96);
  else {
   p.fillStyle="#382d2e";p.fillRect(19,32,34,48);p.fillStyle="#766a58";p.fillRect(25,14,22,24);
  }
  return c;
 }
 function ring(v,o){
  const n=12,age=v.t/v.life,r=(v.live?.07:.035)+age*(v.live?.35:.068),
    lum=v.live?[.63,.55,.35]:[.36,.31,.23],k=Math.max(.23,1-age*.74);
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,x=v.at.x,z=v.at.z,y=v.at.y+.09+age*.29,
    p=(t,m)=>[x+Math.sin(t)*r*m,y,z+Math.cos(t)*r*m];
   o(lum.map(x=>x*k),p(a,1),p(b,1),p(b,.90),p(a,.90));
  }
 }
 function drip(s,q,draw){
  const m=P.drops(s,q);
  for(const d of m.air){
   const {x,y,z,height:h,radius:r,color}=d,t=Math.max(.019,y-h);
   draw(color,[x-r,t,z],[x+r,t,z],[x+r*.48,y,z],[x-r*.48,y,z]);
   draw(color,[x,t,z-r],[x,t,z+r],[x,y,z+r*.48],[x,y,z-r*.48]);
  }
  for(const d of m.ground){
   const {x,y,z,radius:r,color}=d;
   draw(color,[x-r,y,z],[x,y,z-r*.71],[x+r,y,z],[x,y,z+r*.72]);
  }
 }
 function mesh(q,reduced){
  preload();
  const p=[{x:0,y:2.315,z:3,zone:[-1.12,1.31,1.98,4.02],tint:[1,.75,.52],phase:.65,level:.64},
   {x:4,y:2.315,z:0,zone:[2.9,5.10,-1.11,1.10],tint:[.84,.91,1],phase:1.22,level:.53},
   {x:1.7,y:2.315,z:3,zone:[.90,2.52,2.22,3.83],tint:[1,.67,.34],phase:1.83,level:.61}];
  return {contactShadow:true,shadowSize:[.35,.22],spriteSize:[.59,1.64],practicals:p,
   signature:s=>String(s.closed)+":"+s.found,
   buildMesh(s){
    const pos=[],col=[];
    A.world(s,(c,points)=>{for(const i of [0,1,2,0,2,3]){
     const v=points[i];pos.push(v.x,v.y,v.z);col.push(...c);
    }},q);
    return {pos:new Float32Array(pos),color:new Float32Array(col)};
   },
   sprite:i=>frame(q,i),
   angle(v,a){
    const h=Math.atan2(v.x-a.position.x,v.z-a.position.z)-a.facing;
    const dir=((Math.round(h*4/Math.PI)%8)+8)%8;
    return revision*64+dir*8+(reduced?0:Math.min(7,Math.floor(a.phase*8)));
   },
   dynamicQuads:24,
   dynamic(s,o){const v=P.pulse(s);if(v)ring(v,o);if(!reduced)drip(s,q,o);},
   dynamicSignature(s){if(!reduced)return Math.round(s.t*34)+":"+(s.closed||"");const v=P.pulse(s);return v?v.id+":"+Math.round(v.t*25)+":"+v.live:"";}
  };
 }
 return {fixed,fixedDefs,point,preload,mesh};
})();
