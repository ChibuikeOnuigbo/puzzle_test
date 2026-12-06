"use strict";
const ServiceCourtArt=(()=>{
 const C=ServiceCourt;
 const r=(x,y,w,h,f,s="none",v=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}"/>`;
 const el=(x,y,rx,ry,f,s="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const p=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const px=(x,z)=>640+x*(67+8*z),py=z=>409+29*z+3*z*z,xy=(x,z)=>[px(x,z).toFixed(1),py(z).toFixed(1)].join(" ");
 const S=C.screenZ;
 const defs=`<defs>
 <linearGradient id="scSky" x2="0" y2="1"><stop stop-color="#081322"/><stop offset="1" stop-color="#303b47"/></linearGradient>
 <linearGradient id="scBrick" x2=".4" y2="1"><stop stop-color="#302b2b"/><stop offset=".6" stop-color="#59443d"/><stop offset="1" stop-color="#2b302f"/></linearGradient>
 <linearGradient id="scPave" x2=".15" y2="1"><stop stop-color="#464240"/><stop offset="1" stop-color="#212830"/></linearGradient>
 <linearGradient id="scOak" x2=".4" y2=".1"><stop stop-color="#2a2628"/><stop offset=".34" stop-color="#7a5942"/><stop offset=".65" stop-color="#9a7450"/><stop offset="1" stop-color="#392c26"/></linearGradient>
 <linearGradient id="scBrass" x2=".91" y2=".2"><stop stop-color="#4e412e"/><stop offset=".52" stop-color="#b0955d"/><stop offset="1" stop-color="#342c27"/></linearGradient>
 <radialGradient id="scMoon"><stop stop-color="#7eace4" stop-opacity=".37"/><stop offset="1" stop-color="#4e73ab" stop-opacity="0"/></radialGradient>
 <radialGradient id="scLamp"><stop stop-color="#f8c689" stop-opacity=".56"/><stop offset=".55" stop-color="#bf8555" stop-opacity=".25"/><stop offset="1" stop-color="#a87646" stop-opacity="0"/></radialGradient>
 <pattern id="scWattle" width="13" height="10" patternUnits="userSpaceOnUse"><path d="M2 0v10m6-10v10M0 3h13M0 8h13" fill="none" stroke="#b08962" stroke-width=".9" opacity=".53"/></pattern>
 <clipPath id="scRoofClip"><path d="M79 194l64-85 687-28 347 43 50 60Z"/></clipPath>
 <clipPath id="scPaveClip"><path d="M103 406h1074l103 314H0Z"/></clipPath>
 <clipPath id="scBrickClip"><rect x="103" y="140" width="1074" height="272"/></clipPath>
 </defs>`;
 const lens=(x,seen)=>el(x,155,113,109,"url(#scLamp)")+
    p(`M${x-13} 122h26l11 18-4 35h-40l-4-35Z`,"#292526","url(#scBrass)",3)+
    p(`M${x-17} 143h34l-3 23h-28Z`,seen?"#e8bc83":"#d0a271","#4c3b30",2)+
    p(`M${x} 144v21m-12-15h24M${x-8} 177h16`,"none","#4c3d34",2);
 function brick(){
   return Array.from({length:11},(_,i)=>Array.from({length:19},(_,j)=>{
     const x=104+j*61+(i%2?29:0),y=142+i*24,shade=["#62514a","#3f3d38","#4a3a34","#4f423b","#302d2e"][(i*73+j*13)%5];
     return r(x,y,58,21,shade,"#353335",1.3)+p(`M${x+4} ${y+3}h${49-j%7}`,"none","#827061",.64);
   }).join("")).join("");
 }
 function floor(){
   const rows=[0,1.05,2.05,3.1,4.2,5.3,6.2,6.85];
   const pts=[-7,-5.6,-4.2,-2.8,-1.4,0,1.4,2.8,4.2,5.6,7];
   return rows.slice(0,-1).map((z,i)=>pts.slice(0,-1).map((x,j)=>{
      const shift=i%2? .39 : 0,z2=rows[i+1];
      return p("M"+[xy(x+shift,z),xy(pts[j+1]+shift,z),xy(pts[j+1]+shift,z2),xy(x+shift,z2)].join("L")+"Z",
       ["#3d3533","#373837","#403b3a","#353b40","#404141"][(i*13+j*73)%5],"#292b2e",1.7);
    }).join("")).join("");
 }
 function screen(x,y,q){
   const frame=`M${x-55} ${y-100}h110v96h-110Z`;
   const scale=C.half*(67+8*S)/55;
   return `<g transform="translate(${x*(1-scale)} 0) scale(${scale} 1)" data-screen-bounds="">`+p(frame,"url(#scOak)","#312721",4)+p(`M${x-48} ${y-92}h96v79h-96Z`,"#523c30","#b08155",2)+
     p(`M${x-48} ${y-92}h96v79h-96Z`,"url(#scWattle)")+
     p(`M${x-54} ${y-12}l109-77m-109 0 109 77`,"none","#986c4d",2.5)+
     p(`M${x-56} ${y-17}v18m110-18v18`,"none","#a58157",4)+
     el(x-55,y,5,5,"#3b3128")+el(x+54,y,5,5,"#3b3128")+
     (q==="high"?p(`M${x-43} ${y-82}v53m89-47v49`,"none","#dbb489",.75):"")+"</g>";
 }
 function sole(dx,y,alpha){
   return `<g opacity="${alpha}" transform="translate(${dx} ${y}) rotate(-11)">`+
     p("M-5 6l1-7 8-2 3 6-3 5-7 1ZM-5-4l1-6q8-3 9 4l-4 2Z","#251f1d","#aa896c",1.15)+"</g>";
 }
 function paths(e){
   return C.lanes.map((x,i)=>{
      const main=i===e.trail;
      const z=main?[2.85,3.36,3.92,4.6,5.06]:[3.1,3.68,4.4];
      return `<g role="img" aria-label="${C.names[i]} stones: ${main?"wet broken heels continue to the curb":"old scuffs fade before the wall"}">`+
      z.map((d,j)=>main?sole(px(x+ (j%2?.105:-.11),d),py(d),.82):
           p(`M${px(x,d)-8} ${py(d)}l14-3m0 7 10-2`,"none","#76736c",1.2)).join("")+"</g>";
    }).join("");
 }
 function gate(x,w,open){
   const y=220,h=191,cut="scGateBore",inside=`M${x+8} 407V254q0-21 ${w/2-8}-24t${w/2-8} 24v153Z`;
   const leafShape="M0 0h82v152H0Z";
   const leafTransform=open?`matrix(.42 -.16 0 1 ${x+11} 253)`:`translate(${x+11} 253)`;
   return `<g data-wall-frame="${[x,y,w,h].join(",")}" data-court-gate="${open?"open":"shut"}">`+
      '<defs><clipPath id="'+cut+'">'+p(inside,"#fff")+'</clipPath></defs>'+
      p(inside,"#27323a","#4e5051",2)+
      (open?DoorwayView.slot("porch",{x:x+8,y:230,width:w-16,height:177},{cut}):
        p(`M${x+9} 404l${w/2-9}-61 ${w/2-9} 61Z`,"#42474a","#31383b",2))+
      '<g clip-path="url(#'+cut+')"><g data-court-leaf="" transform="'+leafTransform+'">'+
      p(leafShape,"none","#151e27",5)+
      Array.from({length:7},(_,j)=>p(`M${7+j*11.2} 3v146`,"none","#192229",3.2)).join("")+
      p("M0 38h82M0 117h82","none","#4c4b43",4)+
      '<g data-court-mounted="latch">'+el(72,73,6,5,"#a48251","#534034",2)+
      p("M63 73h12","none","#ba9a5c",1.6)+'</g></g></g>'+
      p(`M${x} 410V254q0-30 ${w/2}-34t${w/2} 34v156`,"none","#806656",8)+
      p(`M${x+4} 411h${w-8}`,"none","#756453",5)+'</g>';
 }
 function courtyard(s,e,hs,q,passive=false,shortcut=true){
   let art="",hot="";
   const mount=(id,x,y,w,h,desc,d)=>{
      const node="v_sc_"+id;art+='<g id="'+node+'">'+d+'</g>';
      if(!passive)hot+=hs("sc-"+id,x,y,w,h,desc,node);
   };
   const lampX=px(e.lamp,0);
   const wall='<g id="layer-back">'+r(0,0,1280,720,"url(#scSky)")+
     el(975,82,68,67,"url(#scMoon)")+el(975,82,15,15,"#bacadb")+
     p("M79 194l64-85 687-28 347 43 50 60Z","#232a35","#161a22",4)+
     (q==="low"?"":'<g clip-path="url(#scRoofClip)">'+Array.from({length:10},(_,i)=>Array.from({length:37},(_,j)=>{
       const x=64+j*33+(i%2)*14,y=103+i*9;
       return p(`M${x} ${y}l31 -2 -2 8-31 3Z`,["#2e343e","#252b35","#383f4a","#313743"][(i*31+j*49)%4],"#20252d",.65);
     }).join("")).join("")+"</g>")+
     p("M135 114l695-28 347 38m-1002 7 629-22 377 29","none","#545d70",1.35)+
     r(103,140,1074,272,"url(#scBrick)")+
     '<g clip-path="url(#scBrickClip)">'+brick()+
     (q!=="low"?'<image x="103" y="140" width="1074" height="272" href="art/underpaint/damp-plaster.webp" preserveAspectRatio="none" opacity=".32"/>':"")+'</g>'+
     p("M0 447l103-37L0 720Zm1280-1-103-36 103 310Z","#202733")+
     p("M103 406h1074l103 314H0Z","url(#scPave)")+'<g clip-path="url(#scPaveClip)">'+floor()+'</g>'+
     (q==="low"?"":'<g clip-path="url(#scPaveClip)"><image x="0" y="405" width="1280" height="315" preserveAspectRatio="none" href="art/service-interiors/wet-stone-'+q+'.webp" opacity=".31"/></g>')+
     el(1053,474,240,160,"url(#scMoon)")+
     el(lampX,449,255,169,"url(#scLamp)")+
     p("M920 565q47-14 94-8l46 8 7 16-73 13-56-5Z","#46505d","#333942",2)+
     p("M931 576q52-13 119-7m-100 10 88 1","none","#7f9ab3",1.2)+
     p("M194 631q19-18 49-16l45 16-29 20-61-4Z","#4a4340","#312e35",2)+
     "</g>";
   const railY=py(S);
   const g=gate(1040,104,!passive&&shortcut&&s.gate);
   if(!passive&&shortcut&&s.side>=0)mount("gate",1030,209,123,207,s.gate?"Go through the open yard gate":"Lift the gate latch and go through",g);
   else art+=g;
   art+=lens(lampX,false)+
     el(lampX,243,57,96,"url(#scLamp)")+
     p("M0 226l120 29-10 170-110 44Z","#262827","#201f22",3)+
     p("M0 199l125 43-7 20-118-34Z","url(#scOak)","#201e20",4)+
     p("M103 256v172l14-4 4-164Z","url(#scOak)","#332a27",2)+
     p("M102 319l-45-77 16 6 31 45Z","url(#scOak)","#392d27",2)+
     p("M985 368h29l-4 28h-22Z","#6c4c3a","#312d29",2)+el(999,367,15,4,"#362f2c")+
     p("M1000 366l-2-23-9-5m10 19 17-14m-12 3 6-22","none","#666851",2);
   mount("return",132,152,164,262,"Return to the speaking tubes",
     '<g data-wall-frame="136,154,152,257"><defs><clipPath id="scReturnCut">'+r(144,162,136,249,"white")+
     '</clipPath></defs>'+r(136,154,152,257,"url(#scOak)","#242326",5)+r(144,162,136,249,"#211f23")+
     DoorwayView.slot("lastreply",{x:144,y:162,width:136,height:249},{cut:"scReturnCut"})+
     p("M139 411h144","none","#9c7851",5)+'</g>');
   if(!passive){
     if(s.screen>=0){
       const mid=e.locks[s.screen],left=mid-C.half,right=mid+C.half;
       const cast=(x,z)=>e.lamp+(x-e.lamp)*z/S;
       art+='<g clip-path="url(#scPaveClip)">'+p("M"+[xy(left,S),xy(right,S),xy(cast(right,6.42),6.42),xy(cast(left,6.42),6.42)].join("L")+"Z","#1c2025a3")+"</g>";
     }
     art+=C.lanes.map((x,i)=>{
       const l=px(x,2.66),y=py(2.66);
       return p(`M${l-45} ${y-5}h79l13 6-10 7h-86Z`,"#464241","#2c292a",2)+
         p(`M${l-41} ${y-4}h73m-32 2-3 9`,"none","#aaa193",1);
     }).join("")+paths(e);
     const near=s.side<0;
     if(near){
       C.lanes.forEach((x,i)=>{
         const a=px(e.locks[i],S),gy=py(S);
         mount("screen"+i,a-31,gy-24,62,54,"Slide the screen to the "+C.names[i].toLowerCase()+" stop",
           p(`M${a-22} ${gy}h44m-39 7h33`,"none","#ae8962",3)+el(a,gy+8,4,3,"#b89463","#463934",1.5));
       });
       C.lanes.forEach((x,i)=>{
         const a=px(x,5.11),fy=py(5.11);
         mount("cross"+i,a-56,fy-21,112,79,"Cross the "+C.names[i].toLowerCase()+" stones",
            p(`M${a-48} ${fy+10}l13-11h60l14 11-14 9h-61Z`,"none","#806c58",1.15));
       });
     }
     if(s.filed){
       const a=px(C.lanes[e.trail],2.85);
       art+=`<g role="img" aria-label="Mara’s sash: three short stitches over a hooked latch">`+
          p(`M${a-41} 460l75-8 11 32-78 10Z`,"#9f6d58","#463a37",2)+
          p(`M${a-15} 469l6-1m5 0 6-1m5 0 6-1m-34 19 11-3 5-8 12-1 3 6-5 3`,"none","#49332b",2)+"</g>";
     }
     if(s.side>=0&&!s.filed){
        const v=px(C.lanes[s.side],3.04);
        mount("retreat",93,525,146,121,"Return to the sheltered side",
          p("M116 613l38-10 42 12-41 19Z","#50443b","#74604e",2));
        if(s.side===e.trail)mount("recover",v-36,417,72,89,"Take the torn sash from under the curb",
          p(`M${v-20} 469l42-13 9 19-8 10-13-6-20 9Z`,"#8e594a","#4c3a39",2)+p(`M${v-13} 474l30-9`,"none","#c28065",1.5));
     }
   }
   if(!passive)mount("walk",303,365,131,98,"Walk the court in 3D",
     p("M323 438v-51l86 4v47Z","url(#scOak)","#332928",3)+
     p("M341 429v-24h14v24m-6-23-3-8m24 30v-27h14v27m-6-27-2-7","none","#c1a27a",1.75));
   const panelX=s.screen>=0&&!passive?px(e.locks[s.screen],S):348;
   art+=screen(panelX,railY,q);
   if(!passive){const next=KeeperBoltRoom.enterArt(hs);art+=next.art;hot+=next.hot;}
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-service-court="" data-door-wall="103,140,1177,411">${defs+wall}<g id="layer-mid">${art}</g><g id="layer-front"></g><g id="hotspots">${hot}</g></svg>`;
 }
 function flare(svg,e,id,reduced){
   const g=svg?.querySelector("#layer-front");if(!g||!C.names[id])return;
   const light=px(e.lamp,0),x=C.lanes[id];
   g.querySelector("[data-court-exposure]")?.remove();
   g.insertAdjacentHTML("beforeend",'<g data-court-exposure="" aria-hidden="true" pointer-events="none">'+
     p(`M${light-8} 163L${xy(x-.4,5.9)}L${xy(x+.4,5.9)}Z`,"#cea87527")+
     (reduced?"":'<animate attributeName="opacity" from=".65" to="0" dur=".54s" fill="freeze"/>')+'</g>');
   const mark=g.lastElementChild;
   setTimeout(()=>mark.remove(),600);
 }
 return {courtyard,flare};
})();
