/* Stage art projects the bed's actual floor, legs and top. */
"use strict";
const LongWardArt=(()=>{
 const shapes=["M-16 9l16-25 16 25Z","M-12-12h24v24h-24Z","M0-16l16 16-16 16-16-16Z"], names=["triangle","square","diamond"];
 const inks=["#92584c","#847f6b","#b8a36f"];
 const mark=(i,x,y,k=1)=>'<path transform="translate('+x+' '+y+') scale('+k+')" d="'+shapes[i]+'" fill="'+inks[i]+'" stroke="#584839" stroke-width="2"/>';
 const point=(x,y,z)=>[631+x*104+z*39,565-z*71-y*127];
 const path=pts=>"M"+pts.map(p=>p.map(v=>Math.round(v)).join(" ")).join("L")+"Z";
 const poly=(pts,fill,extra="")=>'<path d="'+path(pts)+'" fill="'+fill+'" '+extra+'/>';
 const scratches=(x,y,w,h,n,seed=5)=>'<g opacity=".23" fill="none" stroke-width="1.6">'+Array.from({length:n},(_,i)=>{
   const a=x+(i*(43+seed)+11)%w,b=y+(i*(47+seed)+19)%h;
   return '<path d="M'+a+' '+b+'l'+(3+i%9)+' '+(i%9-4)+'" stroke="'+(i%3?"#c9b090":"#261b28")+'"/>';
 }).join("")+"</g>";
 function door(x,y,w,h){
   return '<path d="M'+x+' '+(y+h)+'V'+(y+42)+'l30-42h'+(w-60)+'l30 42v'+(h-42)+'Z" fill="url(#lw-oak)" stroke="#302628" stroke-width="8"/>'+
     '<path d="M'+(x+16)+' '+(y+h)+'V'+(y+50)+'l21-31h'+(w-75)+'l21 31v'+(h-50)+'Z" fill="#1c1c22"/>'+
     '<path d="M'+(x+12)+' '+(y+h-5)+'h'+(w-24)+'" stroke="#88705c" stroke-width="6"/>';
 }
 function bed(b,occupied=false){
   let out="",m=b.parts.find(p=>p.kind==="mattress");
   const shadow=point(b.x,.003,b.z);
   out+='<ellipse cx="'+shadow[0]+'" cy="'+shadow[1]+'" rx="115" ry="52" transform="rotate(-10 '+shadow.join(" ")+')" fill="#211820" opacity=".56"/>';
   for(const leg of [...b.parts].filter(p=>p.kind==="leg").sort((a,b)=>b.z0-a.z0)){
     const q=(x,y,z)=>point(x,y,z);
     out+=poly([q(leg.x0,0,leg.z0),q(leg.x1,0,leg.z0),q(leg.x1,leg.y1,leg.z0),q(leg.x0,leg.y1,leg.z0)],"url(#lw-oak)");
     out+=poly([q(leg.x1,0,leg.z0),q(leg.x1,0,leg.z1),q(leg.x1,leg.y1,leg.z1),q(leg.x1,leg.y1,leg.z0)],"#4b3a37");
     const foot=point((leg.x0+leg.x1)/2,0,leg.z0);
     out+='<ellipse cx="'+foot[0]+'" cy="'+foot[1]+'" rx="12" ry="4" fill="#2c2225"/>';
   }
   const [p0,p1,p2,p3]=[point(m.x0,m.y1,m.z0),point(m.x1,m.y1,m.z0),point(m.x1,m.y1,m.z1),point(m.x0,m.y1,m.z1)];
   const [f0,f1,f2]=[point(m.x0,m.y0,m.z0),point(m.x1,m.y0,m.z0),point(m.x1,m.y0,m.z1)];
   out+=poly([p0,p1,f1,f0],"url(#lw-linen-down)",'stroke="#53484a" stroke-width="3"');
   out+=poly([p1,p2,f2,f1],"#847d6b",'stroke="#53484a" stroke-width="3"');
   out+=poly([p0,p1,p2,p3],"url(#lw-linen)",'stroke="#72665b" stroke-width="4"');
   out+=poly([p0,p1,p2,p3],"url(#lw-weave)");
   const seam=(z)=>[point(m.x0+.035,m.y1+.006,z),point(m.x1-.035,m.y1+.006,z)];
   out+=('<path d="'+[seam(m.z0+.075),seam(m.z1-.095)].map(([a,b])=>"M"+a.join(" ")+"L"+b.join(" ")).join("")+'" stroke="#d3c7a7" opacity=".74" stroke-width="2.4" fill="none"/>');
   const ps=point(b.x,b.h+.04,b.z+.57);
   out+='<path d="M'+Math.floor(ps[0]-39)+' '+Math.floor(ps[1]+10)+'q26-31 70-27l35 14q-33 28-76 29z" fill="url(#lw-pillow)" stroke="#71675b" stroke-width="3"/>';
   if(occupied)out+='<path d="M'+(shadow[0]-16)+' '+(shadow[1]+24)+'h71" stroke="#836451" opacity=".62" stroke-width="5"/>';
   return '<g data-lw-bed="'+b.x+'">'+out+'</g>';
 }
 function scene(room,s,e,G,hs,opts){
   let art="",spots="",floors="";
   const tap=(id,x,y,w,h,label,body)=>{
     art+='<g id="v-lw-'+id+'">'+body+'</g>';if(opts.enabled)spots+=hs("lw-"+id,x,y,w,h,label,"v-lw-"+id);
   };
   const route=(id,x,y,w,h,label)=>{
      if(opts.link(id))tap("to-"+id,x,y,w,h,label,door(x,y,w,h));
   };
   const hinge='<path d="M-47 18l48-36 61 19-61 39Z" fill="url(#lw-oak)" stroke="#413336" stroke-width="5"/><path d="M-8 14l21-14 23 6-18 18Z" fill="#9e824f"/>';
   const felt='<ellipse cx="0" cy="5" rx="48" ry="19" fill="none" stroke="#9a5c52" stroke-width="11"/><path d="M-42 15q31 35 87 15l16 11" fill="none" stroke="#b88272" stroke-width="6"/>';
   if(room==="entry"){
     route("home",75,266,186,261,"Return to the old room ledger");
     route("east",313,248,194,237,"Visit the bay with the rubbing");
     route("west",759,263,166,229,"Walk into the hinge bay");
     route("linen",1022,278,163,223,"Reach the linen gantry");
   }else if(room==="east"||room==="west"||room==="linen"){
     const east=room==="east",linen=room==="linen";
     route("entry",76,271,157,235,"Return to the long hall");
     if(east)route("west",242,268,126,215,"Cross to the hinge bay");
     else if(linen)route("west",988,251,171,267,"Cross to the hinge bay");
     else{
       route("east",242,268,126,215,"Cross to the rubbing");
       route("linen",820,261,132,231,"Walk to the linen gantry");
     }
     if(!linen)route("press",1012,239,163,267,"Approach the bed cradle");
     if(east){
       const id="look";
       tap(id,490,191,318,199,"Inspect the reversed rubbing of the support mark",
         '<path data-lw-inside="'+e.inside+'" data-lw-turn="'+e.turn+'" d="M493 191l304 24-18 167-272-16Z" fill="#a6977d" stroke="#58473f" stroke-width="7"/>'+
         scratches(515,225,257,132,76)+mark(e.inside,560,284,1.38)+Array.from({length:e.turn},(_,i)=>
          '<path d="M'+(619+i*44)+' 277v45m-14-14 14 14 14-14" stroke="#594a44" stroke-width="6" fill="none"/>').join(""));
       if(!s.slat)tap("slat",540,459,201,89,"Take the hinged support slat",'<g transform="translate(633 492)">'+hinge+'</g>');
     }else if(linen){
       if(!s.felt)tap("felt",491,203,314,233,"Take the felt strap from the worn hook",'<g transform="translate(632 318) scale(1.18)">'+felt+'</g>');
       tap("polite",503,451,272,139,"Straighten the fallen pillow",
         '<path d="M530 513q90-86 212-34l22 40-39 56q-102 19-197-6Z" fill="url(#lw-pillow)" stroke="#7b7165" stroke-width="5"/>');
     }else{
       tap("hinge",448,200,348,221,"Inspect the actual worn hinge and which way it turns",
        '<path data-lw-hand="'+e.strap+'" d="M465 199h314l20 221H430Z" fill="url(#lw-oak)" stroke="#63544d" stroke-width="7"/>'+
        scratches(480,227,273,162,83)+
        '<g transform="translate(606 298) scale('+e.strap+' 1)">'+hinge+'<path d="M-36 8q27-58 92-33m-14-11 14 11-16 11" stroke="#cfb58f" stroke-width="6" fill="none"/></g>');
     }
     if(!linen)tap("cover",470,535,277,105,"Crouch below the fixed bench","<path d='M493 552h232l34 75H451Z' fill='#403632' stroke='#6d5140' stroke-width='8'/>");
   }else if(room==="press"){
     route("east",83,272,164,236,"Return to the rubbing");
     route("west",280,260,164,243,"Return to the hinge bay");
     route("lower",1016,250,165,254,"Walk through the supported low aisle");
     const physical=G.bed(s.bed);
     art+=bed(physical,s.covered);
     if(!s.attached&&s.slat&&s.felt)tap("cradle",456,468,228,136,"Fit the felt strap to the hinged slat",
       '<g transform="translate(514 515)">'+hinge+'</g><g transform="translate(599 518)">'+felt+'</g>');
     if(s.attached){
       for(let i=0;i<3;i++){
         const x=377+i*132;
         tap("slide-"+i,x,532,112,83,"Move the bed cradle to the "+names[i]+" stop",
              '<path d="M'+x+' 536h112l-7 79H'+(x+7)+'Z" fill="url(#lw-oak)" stroke="#493a39" stroke-width="5"/>'+
              mark(i,x+56,573)+(i===s.bed?'<path d="M'+(x+31)+' 601h53" stroke="#bb9c70" stroke-width="4"/>':''));
       }
       if(!s.crossed)tap("seat",791,514,165,105,"Set the bed’s weight on the cradle",
         '<path d="M806 524h139l11 96H796Z" fill="url(#lw-oak)" stroke="#493a39" stroke-width="5"/><path d="M841 561h71l-23 37h-27Z" fill="#aa8662"/>');
     }
     tap("world",1094,582,118,83,"Walk in first person",'<path d="M1120 611l13 12 20-4 10 14-15 14-36-6-7-14Z" fill="#9c8362" stroke="#443834" stroke-width="5"/>');
     tap("cover",611,388,185,131,"Get under the bed",
       '<path d="M647 462h101l-19 26h-76Z" fill="#201c20" opacity=".28"/>');
   }else if(room==="lower"){
     route("press",84,263,185,244,"Retreat to the bed");
     route("record",985,269,195,251,"Reach the original patient record");
     tap("cover",535,470,246,130,"Crouch behind the overlapping bedsteads",'<path d="M527 483h262l20 118H500Z" fill="#52403b" stroke="#72594a" stroke-width="8"/>');
     floors='<g data-lw-shadow visibility="hidden"><path d="M-41 140l17-123 52-36 52 20 52-27 63 23 34 88-39 73-53-43-55 51-44-26-47 43Z" fill="#322531"/>'+
        '<path d="M46 16l33-14 49 20-19 44-39 9-30-17Z" fill="#846b65"/><path d="M68 33h16m11 0h14" stroke="#2f2630" stroke-width="7"/>'+
        '<path d="M113 51l-23 15-8-8m-20-14 11 27" fill="none" stroke="#6b4547" stroke-width="4"/></g>'+
        '<path d="M0 320h1280m-1186-69h1117m-230-218v355m-684-355v355" stroke="#241e25" stroke-width="18"/>';
   }else if(room==="record"){
     route("lower",81,282,178,251,"Return to the low aisle");
     art+=WitnessRoom.homeArt();spots+=WitnessRoom.homeSpot(hs);
     if(!s.proof)tap("proof",430,221,435,236,"Keep the patient’s original ward assignment",
        '<path d="M505 245l288-16 36 196-329 14Z" fill="#ac9d7d"/><path d="M530 295l239-15m-235 51 230-14m-225 54 212-15" stroke="#634e45" opacity=".66" stroke-width="6"/>');
   }
   const low=s.pardon.visible&&s.pardon.value<25;
   return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-lw-room="'+room+'" data-lw-low="'+low+'"><defs>'+
      '<linearGradient id="lw-oak" x2=".21" y2="1"><stop stop-color="#907355"/><stop offset=".26" stop-color="#635247"/><stop offset="1" stop-color="#443538"/></linearGradient>'+
      '<linearGradient id="lw-wall" x2="0" y2="1"><stop stop-color="#292b32"/><stop offset=".64" stop-color="#606157"/><stop offset="1" stop-color="#44403f"/></linearGradient>'+
      '<linearGradient id="lw-linen"><stop stop-color="#807365"/><stop offset=".35" stop-color="#bcb198"/><stop offset="1" stop-color="#a49980"/></linearGradient>'+
      '<linearGradient id="lw-linen-down" x2=".1" y2="1"><stop stop-color="#bcb19b"/><stop offset="1" stop-color="#72685e"/></linearGradient>'+
      '<radialGradient id="lw-pillow"><stop stop-color="#c8bca7"/><stop offset=".72" stop-color="#afa58e"/><stop offset="1" stop-color="#84786b"/></radialGradient>'+
      '<radialGradient id="lw-lamp"><stop stop-color="#d7b47a" stop-opacity=".37"/><stop offset="1" stop-color="#e7be72" stop-opacity="0"/></radialGradient>'+
      '<pattern id="lw-weave" width="7" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(11)"><path d="M0 2h7m-4-2v8" stroke="#675b52" opacity=".24" stroke-width="1"/></pattern>'+
      '<style>@media(prefers-reduced-motion:no-preference){@keyframes lw-breathe{from{opacity:.78}to{opacity:.98}}body:not(.reduced) [data-lw-low=true] .lw-lamp{animation:lw-breathe 2.2s ease-in-out infinite alternate}}</style></defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#29262e"/><path d="M159 108h972v385H159Z" fill="url(#lw-wall)"/>'+
      '<path d="M0 720l159-227h972l149 227Z" fill="#49423e"/><path d="M0 720l159-227h972l149 227Z" fill="url(#lw-weave)" opacity=".55"/>'+
      '<path d="M150 494h984m-1038 78h1088m-1136 73h1194M217 720l134-225m544 225-104-225" stroke="#322c30" stroke-width="6"/>'+
      scratches(174,120,930,372,136,31)+'<ellipse class="lw-lamp" cx="654" cy="369" rx="380" ry="272" opacity="'+(low?".75":"1")+'" fill="url(#lw-lamp)"/>'+floors+'</g>'+
      '<g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
 }
 const homeArt=()=>'<g id="v-lw-enter">'+door(982,270,191,248)+'</g>';
 return {scene,homeArt,names,bed};
})();
