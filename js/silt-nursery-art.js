/* All channels and feet sit on the same grating plane, with separate door masks. */
"use strict";
const SiltNurseryArt=(N=>{
 const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const R=(x,y,w,h,f,s="none",sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const svg=(id,s)=>'<g id="'+id+'">'+s+'</g>';
 const K=(v,n)=>(v%n+n)%n;
 const wall=[96,65,1184,554],entry=[1026,250,125,252],back=[122,257,130,297];
 function door(id,to,rect,passive){
   const [x,y,w,h]=rect,cut="sn-cut-"+id;
   return '<g id="sn-'+id+'-door" data-wall-frame="'+rect.join(",")+'"><defs><clipPath id="'+cut+'">'+R(x+9,y+8,w-18,h-8,"#fff")+'</clipPath></defs>'+
     R(x,y,w,h,"#464640","#282020",6)+R(x+8,y+8,w-16,h-8,"#24262a","#6c5b48",2)+
     (passive?"":DoorwayView.slot(to,{x:x+9,y:y+8,width:w-18,height:h-8},{cut}))+
     P("M"+x+" "+(y+h-2)+"h"+w,"none","#8b745c",3)+'</g>';
 }
 const enter=(hs,passive)=>({art:door("entry",N.room,entry,passive),
   hot:passive?"":hs("sn-in",...entry,"Enter the side chamber through its open door","sn-entry-door")});
 const track=(xa,ya,xb,yb)=>"M"+xa+" "+ya+"C"+(xa+(xb-xa)*.36)+" "+ya+" "+(xa+(xb-xa)*.62)+" "+yb+" "+xb+" "+yb;
 function channels(g){
   const {e,s}=g;
   let art="";
   for(let lane=0;lane<3;lane++){
     const wet=lane!==e.dry,Y=N.y[lane],dst=K(lane+s.a,3),exit=K(lane+s.b,3);
     art+=P(track(N.x[0],Y,N.x[1],N.y[dst]),"none","#292825",21)+P(track(N.x[1],Y,N.x[2],N.y[exit]),"none","#262726",21);
   }
   for(let lane=0;lane<3;lane++){
     const Y=N.y[lane],dst=K(lane+s.a,3),exit=K(lane+s.b,3);
     art+=P(track(N.x[0],Y,N.x[1],N.y[dst]),"none",dst===e.dry?"#90775b":"#647773",4)+
       P(track(N.x[1],Y,N.x[2],N.y[exit]),"none",lane===e.dry?"#90775b":"#5b6c69",4);
   }
   for(let lane=0;lane<3;lane++){
     const Y=N.y[lane],wet=lane!==e.dry,main=lane===e.spindle,den=lane===e.origin;
     art+='<g role="img" aria-label="'+(den?"Paw prints at the near hole":"No prints at the near hole")+'" data-nursery-hole="'+lane+'">'+R(246,Y-23,47,49,"#292723","#745b4b",3)+P("M249 "+(Y+16)+"h43","none",den?"#a68868":"#48433b",3);
     if(den)for(let i=0;i<5;i++)art+=E(293+i*8,Y+((i%2)*8)-4,2.6,1.8,"#ad8f70");
     art+='</g><g role="img" aria-label="'+(wet?"Wet gutter":"Dry gutter")+'" data-nursery-gutter="'+lane+'">'+R(468,Y-26,51,56,wet?"#3b5152":"#675946","#84715b",2.5);
     if(wet)for(let j=0;j<4;j++)art+=P("M"+(476+j*5)+" "+(Y+11-j*5)+"h"+(21+j%2*8),"none",j%2?"#6d9493":"#4f7475",1.8);
     else art+=P("M473 "+(Y+9)+"l18 -15 18 11m-31 6 21-3","none","#aa936c",2);
     art+='</g><g role="img" aria-label="'+(main?"Brass spindle behind this cage":"Empty cage")+'" data-nursery-cage="'+lane+'">'+P("M"+N.x[2]+" "+Y+"h207","none","#202423",22)+P("M"+N.x[2]+" "+Y+"h203","none","#7d6b52",3);
     art+=R(887,Y-26,86,52,main?"#4c4235":"#393730",main?"#a58b62":"#706653",3);
     for(let j=0;j<6;j++)if(!main||!s.out)art+=P("M"+(893+j*14)+" "+(Y-25)+"v50","none","#2c2b25",3.2);
     if(main&&!s.filed){
       art+=svg("v_sn-take",P("M918 "+(Y+11)+"v-16h27v16Z","none","#c6a576",3)+E(931,Y-6,7,4,"#a67e50"));
       if(!s.out)art+=P("M902 "+(Y-20)+"v40m15-40v40m14-40v40m16-40v40m15-40v40","none","#62503c",1.9);
     }
     art+="</g>";
   }
   return art;
 }
 const knob=(x,y,angle,id)=>svg("v_sn-"+id,E(x+1,y+5,33,23,"#313031")+E(x,y,28,22,"#a08762")+
   '<g transform="rotate('+angle+' '+x+' '+y+')">'+P("M"+(x-18)+" "+y+"h36m-5-5 6 5-6 5","none","#463228",5)+'</g>');
 function scene(g,hs,q,passive=false){
   const s=g.s,clothY=N.y[g.e.origin]-39;
   const defs=`<defs>
   <linearGradient id="sn-plaster" x2="23%" y2="100%"><stop stop-color="#414044"/><stop offset="1" stop-color="#29282d"/></linearGradient>
   <linearGradient id="sn-floor" x2="34%" y2="100%"><stop stop-color="#4c4e49"/><stop offset="1" stop-color="#2a2d2b"/></linearGradient>
   <radialGradient id="sn-contact"><stop stop-color="#18201d" stop-opacity=".78"/><stop offset="1" stop-color="#181c1b" stop-opacity="0"/></radialGradient>
   <radialGradient id="sn-pool"><stop stop-color="#d2a476" stop-opacity=".45"/><stop offset=".58" stop-color="#c69765" stop-opacity=".13"/><stop offset="1" stop-color="#c39365" stop-opacity="0"/></radialGradient>
   ${q==="low"?"":`<pattern id="sn-wet" width="263" height="217" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="263" height="217"/></pattern>`}
   </defs>`;
   let walls=R(0,0,1280,720,"#24262c")+P("M0 0l96 65h1088l96-65M96 65h1088v489H96Z","url(#sn-plaster)")+
     P("M96 554h1088l96 166H0Z","url(#sn-floor)","#25252a",3)+door("return",N.home,back,passive)+
     P("M99 560h1082M64 611h1152M27 675h1226M354 554l-89 166m277-166-30 166m208-166 26 166m177-166 97 166","none","#2a2e29",3)+
     P("M644 41v91m-30 0h60l17 21-13 11h-68l-13-11Z","#665950","#302b2a",4)+E(644,157,30,4,"#f1bf83")+
     E(646,336,342,258,"url(#sn-pool)");
   if(q!=="low")walls+=R(253,196,744,344,"url(#sn-wet)").replace("/>",' opacity=".30" style="mix-blend-mode:overlay"/>');
   let apparatus=E(638,615,414,36,"url(#sn-contact)")+
     P("M277 560h44l-12 72h-23Zm641 0h41l-9 73h-23Z","#3e3931","#292724",3)+
     P("M287 622h21m623 2h19M270 535h704","none","#7c6c51",2)+
     P("M255 289h702l41 48v212l-26 29H226v-45Z","#393933","#201f1f",6)+
     P("M248 536h735l-19 31H238Z","#594c3c","#383030",3)+
     '<g id="sn-gutter-routes">'+channels(g)+'</g>'+
     P("M253 302h716m-722 251h725m-657-20 62 4 28-5m393 22 21-4 69 3m81-246 7 94","none","#746b54",1.7)+
     P("M809 518l21-7 13 10-14 4Zm-425-213 26-4 18 3-8 4-32 2Z","#5b4036")+
     knob(467,568,s.a*35,"a")+knob(733,568,s.b*35,"b")+
     svg("v_sn-lift",R(254,239,81,33,"#655547","#362d29",3)+P("M278 238v-17q14-13 29 0v17","none","#a2815a",4))+
     (s.cloth?"":svg("v_sn-cloth",P("M348 183l84-16 18 28-17 19-87 4Z","#777661","#454637",2)+P("M357 194l72-7m-62 15 62-8","none","#9a9572",2)))+
     (!passive?`<g data-sn-rat><ellipse cx="0" cy="1" rx="18" ry="4" fill="#24231f"/>
       <path data-sn-tail d="M-9-5q-13-3-20 2t-14 6" fill="none" stroke="#96796a" stroke-width="3"/>
       <path data-sn-body d="M-15-3q2-17 17-15 9 0 14 11l8 1 5 5-8 4-37-1Z" fill="#70584f" stroke="#342a28" stroke-width="2"/>
       <ellipse cx="14" cy="-14" rx="5" ry="6" fill="#887167" stroke="#4d3a36" stroke-width="1.4"/>
       <circle cx="21" cy="-7" r="1.5" fill="#d3a37c"/>
       <path data-sn-legs d="M-9-1v5h4m14-5 2 5h3" fill="none" stroke="#a38a74" stroke-width="2"/>
       <path d="M-7-11l8-4 3 4m-9 4 9-3" fill="none" stroke="#a17663" stroke-width="1.2"/>
       </g>`:"")+
     (s.cloth?svg("v_sn-cloth",'<g transform="translate(0 '+clothY+')">'+
       P("M241 10l50-7 17 16-10 31-38 6-18-11Z","#414a3f","#313b34",2)+
       P("M250 17l39-8m-33 15 38-6m-35 17 42-5","none","#64705c",1.8)+'</g>'):"");
   let hot="";
   if(!passive){
     hot=hs("sn-out",...back,"Return through the ordinary door","sn-return-door");
     const spot=(tag,x,y,w,h,l)=>hs("sn-"+tag,x+48,y,w,h,l,"v_sn-"+tag);
     if(!s.out)hot+=spot("a",429,537,77,59,"Rotate the first gutter plate: "+s.a)+spot("b",695,537,77,59,"Rotate the second gutter plate: "+s.b)+
       spot("lift",254,207,81,68,"Raise the nursery grate");
     if(!s.cloth)hot+=spot("cloth",332,164,128,61,"Hang the felt shade over the near gutter");
     if(s.out&&!s.filed)hot+=spot("take",887,N.y[g.e.spindle]-26,86,52,"Take the spindle lifted by the rat");
   }
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-silt-nursery="${passive?"preview":"room"}" data-door-wall="${wall.join(",")}">`+defs+
     '<g id="layer-back">'+walls+'</g><g id="layer-mid"><g id="sn-work" transform="translate(48 0)">'+apparatus+'</g></g><g id="layer-front"></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {enter,scene};
})(SiltNursery);
