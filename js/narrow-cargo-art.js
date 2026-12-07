/* Isometric floor view, with the trolley shape tied to swept collision. */
"use strict";
const NarrowCargoArt=(C=>{
 const R=(x,y,w,h,f,s="none",k=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const P=(d,f,s="none",k=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const E=(x,y,r,b,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+b+'" fill="'+f+'"/>';
 const G=(id,t)=>'<g id="v_'+id+'">'+t+'</g>',rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
 const p=(x,z,y=0)=>[640+x*83+z*7,426+z*43-y*104];
 const poly=(list,c,s,k)=>P("M"+list.map(v=>p(...v).map(n=>+n.toFixed(2)).join(" ")).join("L")+"Z",c,s,k);
 const a=[131,184,160,301],b=[989,184,160,301];
 function portal(id,to,box,preview){
  const [x,y,w,h]=box,c="nc-hole-"+id,inner={x:x+9,y:y+9,width:w-18,height:h-9};
  return G(id,'<g data-wall-frame="'+box+'"><defs><clipPath id="'+c+'">'+R(inner.x,inner.y,inner.width,inner.height,"white")+'</clipPath></defs>'+
    R(x,y,w,h,"url(#nc-desk)","#332d28",5)+R(inner.x,inner.y,inner.width,inner.height,"#252827","#a28763",1.8)+
    (preview?"":DoorwayView.slot(to,inner,{cut:c}))+P("M"+(x+5)+" "+(y+h-1)+"h"+(w-10),"none","#a18967",1.9)+'</g>');
 }
 function walls(e,q){
  const w=e.walls;
  return w.flatMap(([x0,x1,z0,z1],i)=>{
   const n=i<2?1:Math.ceil((z1-z0)/.35);
   return Array.from({length:n},(_,j)=>({x0,x1,z0:z0+(z1-z0)*j/n,z1:z0+(z1-z0)*(j+1)/n,i}));
  }).map(({x0,x1,z0,z1,i})=>{
   const h=i%2===0?.53:.6,c=i%2===0?"#464a41":"#505046";
   const top=poly([[x0,z0,h],[x1,z0,h],[x1,z1,h],[x0,z1,h]],"#817460","#353431",1.4);
   const face=i>1?poly([[x0,z0,0],[x0,z1,0],[x0,z1,h],[x0,z0,h]],c,"#2e302a",2):
    poly([[x0,z1,0],[x1,z1,0],[x1,z1,h],[x0,z1,h]],c,"#2d302a",2);
   const end=i>1?poly([[x0,z1,0],[x1,z1,0],[x1,z1,h],[x0,z1,h]],"#403a33"):
    poly([[x1,z0,0],[x1,z1,0],[x1,z1,h],[x1,z0,h]],"#625640");
   return {z:(z0+z1)*.5,markup:top+face+end};
  });
 }
 function scar(o,i){
  const [x,z]=p(o.x,o.z);
  if(i===1||i===2)return P("M"+(x-40)+" "+(z+2)+"q22 14 61 5q9-4 7-14","none","#8e7d62",3)+
    P("M"+(x-36)+" "+(z+6)+"q19 9 57 2","none","#6f6859",1.45)+E(x,z,5,2.5,"#c1a781");
  return E(x,z,26,9,i===3?"#4f5b57":"#605a4e")+P("M"+(x-16)+" "+z+"h32","none","#8c806a",2);
 }
 function trolley(t,q){
  const {L,W}=C.extent(t),hp=C.halfLength,hz=C.halfWidth,at=(u,v,h=0)=>[t.x+u*L[0]+v*W[0],t.z+u*L[1]+v*W[1],h];
  const plate=(h,c,s,k)=>poly([at(-hp,-hz,h),at(hp,-hz,h),at(hp,hz,h),at(-hp,hz,h)],c,s,k);
  const [x,z]=p(t.x,t.z);
  return G("nc-turn",E(x+3,z+5,56,13,"#2c2b28")+plate(.07,"#393b33","#312b26",1.8)+
    poly([at(-hp,hz,.08),at(hp,hz,.08),at(hp,hz,.33),at(-hp,hz,.33)],"#583d31","#332924",3)+
    poly([at(hp,-hz,.08),at(hp,hz,.08),at(hp,hz,.33),at(hp,-hz,.33)],"#674e3c","#332924",3)+
    plate(.34,"url(#nc-desk)","#342b26",2)+
    [-.34,.33].map(u=>poly([at(u-.036,-hz,.345),at(u+.036,-hz,.345),at(u+.036,hz,.345),at(u-.036,hz,.345)],"#bc936a","#5a4c3b",.8)).join("")+
    (q==="low"?"":poly([at(-.49,-.115,.35),at(.46,-.115,.35),at(.44,-.099,.35),at(-.47,-.099,.35)],"#a38565")));
 }
 function load(e,t,q){
  const ordered=[...walls(e,q),{z:t.z,markup:trolley(t,q)}].sort((a,b)=>a.z-b.z);
  return '<g id="nc-yard-pieces">'+ordered.map(r=>r.markup).join("")+'</g>';
 }
 function shell(q){
  return '<defs><linearGradient id="nc-wall" x2="5%" y2="100%"><stop stop-color="#625a4e"/><stop offset="1" stop-color="#313a35"/></linearGradient>'+
    '<linearGradient id="nc-floor" x2="12%" y2="100%"><stop stop-color="#625d4c"/><stop offset="1" stop-color="#403c32"/></linearGradient>'+
    '<linearGradient id="nc-desk" x2="16%" y2="100%"><stop stop-color="#98734b"/><stop offset=".41" stop-color="#6b4d37"/><stop offset="1" stop-color="#3a3029"/></linearGradient>'+
    '<radialGradient id="nc-glow"><stop stop-color="#d09450" stop-opacity=".35"/><stop offset="1" stop-color="#e2ae66" stop-opacity="0"/></radialGradient>'+
    '<clipPath id="nc-wall-cut">'+R(98,55,1080,430,"white")+'</clipPath></defs>'+
    R(0,0,1280,720,"#2c312d")+R(98,55,1080,430,"url(#nc-wall)")+
    (q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="98" y="55" width="800" height="740" opacity=".20" clip-path="url(#nc-wall-cut)" preserveAspectRatio="none"/>')+
    P("M0 0l98 55v430L0 720Z M1280 0l-102 55v430l102 235Z","#282d2b")+
    P("M98 485h1080l102 235H0Z","url(#nc-floor)","#37332d",2)+
    E(604,326,292,196,"url(#nc-glow)");
 }
 function floor(e,q){
  const {x0,x1,z0,z1}=C.bounds;
  return poly([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],"url(#nc-floor)","#746752",3)+
    rep(15,i=>{const z=z0+i*(z1-z0)/15;return poly([[x0,z],[x1,z],[x1,z+.025],[x0,z+.025]],"#38362d");})+
    rep(10,i=>{const x=x0+i*(x1-x0)/10;return poly([[x,z0],[x+.025,z0],[x+.025,z1],[x,z1]],"#3f3a30");})+
    (q==="low"?"":rep(21,i=>{const x=-3+i*61%530/100,z=-3+i*91%600/100;return poly([[x,z],[x+.09,z+.01],[x+.15,z+.027],[x+.023,z+.037]],"#80725c");}));
 }
 function render(id,s,e,q,hs,preview=false){
  const main=id===C.room,h=(id,x,y,w,h,d)=>hs("nc-"+id,x,y,w,h,d,"v_nc-"+id);
  let art,hot="";
  if(main){
   const [x,z]=p(s.t.x,s.t.z);
   art=portal("nc-back",C.parent,a,preview)+portal("nc-bay",C.bay,b,preview)+floor(e,q)+e.marks.map(scar).join("")+load(e,s.t,q)+
     G("nc-reset",R(359,174,55,40,"url(#nc-desk)","#332c28",3)+P("M374 193q11-10 22-1m-22 1v-8m0 8h8","none","#d6b384",2.5));
   if(!preview){
    hot=h("back",...a,"Return to the north recorder")+h("bay",...b,"Walk to the receiving bench");
    if(!s.opened)hot+=e.marks.map((t,i)=>{const [X,Z]=p(t.x,t.z);return h("move-"+i,X-29,Z-12,58,39,i===3?"Pull the trolley onto the receiving plate":"Pull the trolley to this marked bay");}).join("")+
      h("turn",x-37,z-45,74,35,"Turn the trolley a quarter-turn")+h("reset",350,170,72,51,"Reset the trolley at the loading mark");
   }
  }else{
   art=portal("nc-return",C.room,a,preview)+(SpeakingTubeRoom.ready()?portal("st-entry",SpeakingTube.room,b,preview):"")+P("M466 422h429l60 48H407Z","url(#nc-desk)","#342a22",3)+P("M408 470h546v27H408Zm28 27h22v83h-22Zm475 0h22v83h-22Z","url(#nc-desk)","#312921",3)+
     (!C.delivered(s.t,e)?"":G("nc-open",'<g data-cargo-trunk="'+(s.opened?"open":"closed")+'">'+
       (s.opened?P("M560 407l-10-91q102-30 199-6l19 83Z","url(#nc-desk)","#33251b",4)+P("M566 389l-7-65q88-22 182-6l16 68Z","#302821","#7d6448",2)+P("M570 382l-4-51q83-15 161-9","none","#554237",2):"")+
       P("M565 400l190-3 24 29-217 10Z",s.opened?"#302821":"#6c5946","#3c3328",3)+R(561,423,219,40,"url(#nc-desk)","#31291f",4)+R(644,431,44,17,"#5e4e3c","#aa916b",2)+
       P("M583 422l9 39m158-42-2 42","none","#9f805e",3)+(s.opened&&!s.filed?G("nc-paper",
        '<g transform="translate(614 405) skewX(-12) scale(1 .52)">'+R(0,0,100,65,"#cbb28f","#574637",2)+'<image href="art/north-clock/trunk-contact.webp" x="7" y="6" width="86" height="51" preserveAspectRatio="xMidYMid slice" /></g>'):"")+'</g>'));
   if(!preview)hot=h("return",...a,"Return to the trolley")+(SpeakingTubeRoom.ready()?hs("st-entry",...b,"Walk to the old speaking tubes","v_st-entry"):"");
   if(!preview&&!s.opened&&C.delivered(s.t,e))hot+=h("open",551,379,236,87,"Lift the traveling trunk lid");
   if(!preview&&s.opened&&!s.filed)hot+=h("paper",579,393,126,63,"Take the photograph from the trunk");
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-narrow-cargo="'+id+'" data-door-wall="98,55,1178,485">'+
   '<g id="layer-back">'+shell(q)+'</g><g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return Object.freeze({render,load});
})(NarrowCargo);
