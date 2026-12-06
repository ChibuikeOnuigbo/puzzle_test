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
 function drainRat(q){
   const detail=q!=="low",body="M-24-4q-1-12 9-20 11-8 21-3l12 10q9 2 16 10l-5 4-13-1Q9-2 2-4l-21 2Z";
   const hairs=detail?Array.from({length:q==="high"?38:15},(_,i)=>{
     const x=-19+i*17%32,y=-23+i*11%19;
     return P(`M${x} ${y}l${2+i%5} ${2-i%3}`,"none",i%3?"#392b28":"#a19a8e",i%2?.5:.78);
   }).join(""):"";
   return `<g data-sn-rat pointer-events="none"><defs>
    <linearGradient id="sn-rat-fur" x1="36%" y1="3%" x2="60%" y2="100%"><stop stop-color="#59534e"/><stop offset=".52" stop-color="#49382f"/><stop offset="1" stop-color="#2e2929"/></linearGradient>
    <clipPath id="sn-rat-furline"><path d="${body}"/></clipPath>
   </defs><ellipse cx="0" cy="2.5" rx="25" ry="5" fill="#1e211f" opacity=".62"/>
   ${[0,1,2,3].map(i=>`<ellipse data-sn-shadow="${i}" cy="3" rx="4" ry="1.2" fill="#171819"/>`).join("")}
   <path data-sn-tail d="M-19-7q-10 0-18 5t-16 4" stroke="#90736c" fill="none" stroke-width="2.3" stroke-linecap="round"/>
   ${[0,3].map(i=>`<path data-sn-foot="${i}" stroke="#533e38" fill="none" stroke-width="2.4" stroke-linecap="round"/>`).join("")}
   <g data-sn-shoulder><path data-sn-body d="${body}" fill="url(#sn-rat-fur)" stroke="#282023" stroke-width="1.8"/>
   <g clip-path="url(#sn-rat-furline)">${hairs}</g>
   <path d="M12-16q-6-4-3-10 3-5 8 0l-1 3 3-1 1 6Z" fill="#7e5d54" stroke="#36292a" stroke-width="1.4"/>
   <path d="M23-12q3-2 5 1-1 4-5 1Z" fill="#191719"/><circle cx="25" cy="-11.2" r=".7" fill="#d0ae87"/>
   <path d="M31-7l3-1-1 3Z" fill="#ac7b6e"/>
   ${detail?'<path d="M20-5l6 3 3-.6" stroke="#773735" stroke-width="2" fill="none"/><path d="M24-3q3 4 .7 5-2 .3-.7-5Z" fill="#8c423c" data-sn-wet-jaw/><circle cx="24.5" cy="-4" r=".85" fill="#8f4038" data-sn-drip opacity="0"/><path d="M29-6l11-2m-11 3 11 1" stroke="#8f8278" stroke-width=".55"/>':''}
   </g>${[1,2].map(i=>`<path data-sn-foot="${i}" stroke="#92796e" fill="none" stroke-width="2" stroke-linecap="round"/>`).join("")}</g>`;
 }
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
     (!passive?drainRat(q):"")+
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
