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
 function channels(g,q){
   const refined=q!=="low",high=q==="high";
   const {e,s}=g;
   let art="",front="";
   for(let lane=0;lane<3;lane++){
     const Y=N.y[lane],dst=K(lane+s.a,3),exit=K(lane+s.b,3);
     for(const d of [track(N.x[0],Y,N.x[1],N.y[dst]),track(N.x[1],Y,N.x[2],N.y[exit])]){
       if(refined)art+=P(d,"none","#8a775c",27)+P(d,"none","#4b3d32",24);
       art+=P(d,"none","#241d1b",21)+P(d,"none","#363432",13);
     }
   }
   for(let lane=0;lane<3;lane++){
     const Y=N.y[lane],dst=K(lane+s.a,3),exit=K(lane+s.b,3);
     for(const [d,dry] of [[track(N.x[0],Y,N.x[1],N.y[dst]),dst===e.dry],[track(N.x[1],Y,N.x[2],N.y[exit]),lane===e.dry]]){
       art+=P(d,"none",dry?"#a38964":"#4d6970",refined?7:4);
       if(refined){
         art+=P(d,"none",dry?"#c5ab7f":"#719092",1.8);
         if(high)art+=`<path d="${d}" fill="none" stroke="${dry?"#594f40":"#a4aa97"}" opacity=".64" stroke-width=".95" stroke-linecap="round" stroke-dasharray="${dry?"1 5 2 8":"9 13 3 16"}"/>`;
       }
     }
   }
   for(let lane=0;lane<3;lane++){
     const Y=N.y[lane],wet=lane!==e.dry,main=lane===e.spindle,den=lane===e.origin;
     art+='<g role="img" aria-label="'+(den?"Paw prints at the near hole":"No prints at the near hole")+'" data-nursery-hole="'+lane+'">'+R(246,Y-23,47,49,"#292723","#745b4b",3)+P("M249 "+(Y+16)+"h43","none",den?"#a68868":"#48433b",3);
     if(refined)art+=R(251,Y-18,37,30,"url(#sn-hole-depth)")+
       P("M251 "+(Y+16)+"h38","none","#a58a63",.9);
     if(den)for(let i=0;i<5;i++){
       const px=293+i*8,py=Y+(i%2)*8-4;
       art+=E(px,py,2.6,1.8,"#b39b77");
       if(refined)art+=E(px+2,py-1.8,.72,.66,"#bdac8d")+E(px+3.15,py-.25,.63,.64,"#a68d65");
     }
     art+='</g><g role="img" aria-label="'+(wet?"Wet gutter":"Dry gutter")+'" data-nursery-gutter="'+lane+'">'+R(468,Y-26,51,56,wet?"#3b5152":"#675946","#84715b",2.5);
     if(refined)art+=R(472,Y-21,43,44,wet?"url(#sn-sluice-water)":"url(#sn-cup-silt)")+
       P("M473 "+(Y+23)+"h41","none",wet?"#74847d":"#c19d70",.9);
     if(wet)for(let j=0;j<4;j++)art+=P("M"+(476+j*5)+" "+(Y+11-j*5)+"h"+(21+j%2*8),"none",j%2?"#6d9493":"#4f7475",1.8);
     else art+=P("M473 "+(Y+9)+"l18 -15 18 11m-31 6 21-3","none","#aa936c",2);
     art+='</g><g role="img" aria-label="'+(main?"Brass spindle behind this cage":"Empty cage")+'" data-nursery-cage="'+lane+'">'+P("M"+N.x[2]+" "+Y+"h207","none",refined?"#241d1b":"#202423",22)+
       P("M"+N.x[2]+" "+Y+"h203","none",refined?"#836b4f":"#7d6b52",3);
     if(refined){
       art+=P("M"+N.x[2]+" "+(Y-7)+"h157m-157 14h157","none","#79634c",1.15);
       if(high)art+=`<path d="M${N.x[2]} ${Y-5}h151" fill="none" stroke="#59443c" stroke-width=".95" stroke-dasharray="3 11 1 9"/>`;
     }
     art+=R(887,Y-26,86,52,main?"#4c4235":"#393730",main?"#a58b62":"#706653",3);
     if(refined)art+=R(891,Y-22,78,45,"url(#sn-hole-depth)")+
       P("M892 "+(Y+21)+"h76","none","#796449",2);
     for(let j=0;j<6;j++)if(!main||!s.out){
       const post=893+j*14;
       front+=P("M"+post+" "+(Y-25)+"v50","none","#2c2b25",3.2);
       if(refined)front+=P("M"+(post+.5)+" "+(Y-23)+"v46","none","#8a7959",1)+
         E(post,Y-20,1.25,1.1,"#a69671")+E(post,Y+20,1.25,1.1,"#8e7856");
     }
     if(main&&!s.filed){
       art+=svg("v_sn-take",P("M918 "+(Y+11)+"v-16h27v16Z","none","#c6a576",3)+E(931,Y-6,7,4,"#a67e50"));
       if(!s.out)art+=P("M902 "+(Y-20)+"v40m15-40v40m14-40v40m16-40v40m15-40v40","none","#62503c",1.9);
     }
     art+="</g>";
   }
   return {art,front};
 }
 const knob=(x,y,angle,id,q)=>svg("v_sn-"+id,E(x+1,y+6,34,24,"#261f1b")+E(x,y,29,23,"#735b3a")+
   E(x,y,26,20,q==="low"?"#a48a64":"url(#sn-brass)")+
   (q==="low"?"":P("M"+(x-19)+" "+(y-8)+"q13 -13 34 -4","none","#d2ae7d",1.3)+
    E(x-19,y+6,2,1.4,"#4b392c")+E(x+18,y-4,1.8,1.15,"#5f4a33"))+
   '<g transform="rotate('+angle+' '+x+' '+y+')">'+P("M"+(x-17)+" "+y+"h33m-7-6 8 6-8 6","none","#60442e",4)+'</g>');
 function drainRat(q){
   const detail=q!=="low",body="M-25-6c0-9 7-17 16-19 11-4 22 0 27 6l7 3 12 7-2 5-16 2c-7 4-18 3-28-1l-11 1Z";
   const pelt=detail?P("M-22-13q14-13 31-11 6 1 9 5-16-5-29 7-5 3-11 5Z","url(#sn-rat-sheen)")+
    P("M-20-6q14 2 24-4 4 1 8 4-12 8-28 5Z","#443731")+
    P("M-18-19q11-8 22-6m-18 10q8-6 14-5m-17 9q6-5 12-4m2 8q9-4 13-4","none","#8a7465",.54):"";
   const wound=detail?P("M21-4q8 4 14-2m-10 1 5 5 3-3","none","#7d3836",1.8)+
    P("M28-8q3 1 5 0l-1 3-4 .2Z","#a15a52").replace("/>",' data-sn-wet-jaw=""/>')+
    P("M31-8l9-3m-9 4 10-1m-10 3 9 2","none","#97897d",.55):"";
   return `<g data-sn-rat pointer-events="none"><defs>
    <linearGradient id="sn-rat-fur" x1="24%" y1="0%" x2="65%" y2="100%">
      <stop stop-color="#74716b"/><stop offset=".36" stop-color="#655248"/><stop offset=".67" stop-color="#47372f"/><stop offset="1" stop-color="#2b2223"/>
    </linearGradient>
    <linearGradient id="sn-rat-sheen"><stop stop-color="#8a8073" stop-opacity=".16"/><stop offset=".5" stop-color="#aea094" stop-opacity=".57"/><stop offset="1" stop-color="#836d5e" stop-opacity="0"/></linearGradient>
    <clipPath id="sn-rat-furline"><path d="${body}"/></clipPath>
   </defs><ellipse cx="0" cy="3" rx="27" ry="4.4" fill="#1b1e1c" opacity=".69"/>
   ${[0,1,2,3].map(i=>`<ellipse data-sn-shadow="${i}" cy="3" rx="4.5" ry="1.2" fill="#171819"/>`).join("")}
   <path data-sn-tail d="M-20-7q-9 0-18 5t-17 3" stroke="#604447" fill="none" stroke-width="3.1" stroke-linecap="round"/>
   ${detail?'<path data-sn-tail-light d="M-20-7q-9 0-18 5t-17 3" stroke="#a27e78" fill="none" stroke-width=".78" stroke-linecap="round"/>':''}
   ${[0,3].map(i=>`<path data-sn-foot="${i}" stroke="#4e3834" fill="none" stroke-width="2.65" stroke-linecap="round"/>`).join("")}
   <g data-sn-shoulder><path data-sn-body d="${body}" fill="url(#sn-rat-fur)" stroke="#282023" stroke-width="1.5"/>
   <g clip-path="url(#sn-rat-furline)">${pelt}</g>
   <path d="M12-16q-7-5-4-12 3-5 8-2 4 3 3 7l-4 5Z" fill="#805d55" stroke="#382729" stroke-width="1.3"/>
   <path d="M12-19q-4-6-1-7 2-1 4 2l-1 3" fill="none" stroke="#af8277" stroke-width=".82"/>
   <path d="M23-13q3-2 5 1-1 4-5 1Z" fill="#1b1719"/><circle cx="25.2" cy="-12.1" r=".84" fill="#d3a87f"/>
   <path d="M32-8l5-1-2 4Z" fill="#a47a70"/>${wound}
   </g>${[1,2].map(i=>`<path data-sn-foot="${i}" stroke="#9a7c73" fill="none" stroke-width="2.2" stroke-linecap="round"/>`).join("")}</g>`;
 }
 function scene(g,hs,q,passive=false){
   const s=g.s,clothY=N.y[g.e.origin]-39,slot=channels(g,q);
   const defs=`<defs>
   <linearGradient id="sn-plaster" x2="23%" y2="100%"><stop stop-color="#414044"/><stop offset="1" stop-color="#29282d"/></linearGradient>
   <linearGradient id="sn-floor" x2="34%" y2="100%"><stop stop-color="#4c4e49"/><stop offset="1" stop-color="#2a2d2b"/></linearGradient>
   <linearGradient id="sn-ironskin" x1="10%" y1="36%" x2="76%" y2="100%"><stop stop-color="#5a5849"/><stop offset=".38" stop-color="#3b3d34"/><stop offset="1" stop-color="#2a2a28"/></linearGradient>
   <linearGradient id="sn-bevel" x2="0" y2="100%"><stop stop-color="#b6a48c"/><stop offset=".24" stop-color="#665b4b"/><stop offset=".78" stop-color="#3c3631"/><stop offset="1" stop-color="#776454"/></linearGradient>
   <linearGradient id="sn-lip" x2="20%" y2="100%"><stop stop-color="#92724b"/><stop offset=".39" stop-color="#594236"/><stop offset="1" stop-color="#3a2a26"/></linearGradient>
   <linearGradient id="sn-hole-depth" x2="0%" y2="100%"><stop stop-color="#130e12"/><stop offset=".59" stop-color="#282325"/><stop offset="1" stop-color="#42362e"/></linearGradient>
   <linearGradient id="sn-sluice-water" x2="0%" y2="100%"><stop stop-color="#273b44"/><stop offset=".50" stop-color="#4e6868"/><stop offset=".54" stop-color="#344c55"/><stop offset="1" stop-color="#426165"/></linearGradient>
   <linearGradient id="sn-cup-silt" x2="34%" y2="100%"><stop stop-color="#3a302a"/><stop offset=".67" stop-color="#79654b"/><stop offset="1" stop-color="#a1845e"/></linearGradient>
   <linearGradient id="sn-brass" x2="23%" y2="100%"><stop stop-color="#c9a775"/><stop offset=".46" stop-color="#8d704c"/><stop offset=".53" stop-color="#aa8755"/><stop offset="1" stop-color="#685237"/></linearGradient>
   <clipPath id="sn-rat-travel"><rect x="286" y="291" width="683" height="259"/></clipPath>
   <clipPath id="sn-iron-cut"><path d="M256 290h700l41 47v210l-26 28H228v-43Z"/></clipPath>
   <radialGradient id="sn-contact"><stop stop-color="#18201d" stop-opacity=".78"/><stop offset="1" stop-color="#181c1b" stop-opacity="0"/></radialGradient>
   <radialGradient id="sn-pool"><stop stop-color="#d2a476" stop-opacity=".45"/><stop offset=".58" stop-color="#c69765" stop-opacity=".13"/><stop offset="1" stop-color="#c39365" stop-opacity="0"/></radialGradient>
   ${q==="low"?"":`<pattern id="sn-wet" width="263" height="217" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="263" height="217"/></pattern>`}
   </defs>`;
   let walls=R(0,0,1280,720,"#24262c")+P("M0 0l96 65h1088l96-65M96 65h1088v489H96Z","url(#sn-plaster)")+
     P("M96 554h1088l96 166H0Z","url(#sn-floor)","#25252a",3)+
     P("M99 560h1082M64 611h1152M27 675h1226M354 554l-89 166m277-166-30 166m208-166 26 166m177-166 97 166","none","#2a2e29",3)+
     E(646,336,342,258,"url(#sn-pool)");
   if(q!=="low")walls+=R(96,65,1088,489,"url(#sn-wet)").replace("/>",' opacity=".084" style="mix-blend-mode:overlay"/>');
   walls+=door("return",N.home,back,passive)+FixtureLight.hang("sn-enamel-pendant",644,155,{roof:51,wide:.87,enamel:"#4f5752",spill:[644,447,285]});
   const fine=q!=="low";
   const grime=fine?'<g data-sn-iron-weather clip-path="url(#sn-iron-cut)" pointer-events="none">'+
     R(225,280,782,313,"url(#sn-wet)").replace("/>",' opacity=".12" style="mix-blend-mode:overlay"/>')+
     P("M245 536q106-19 151 1t112 7q-74 7-127 0t-131 7Zm529-242q59 2 80 9t82-2l31 17q-83 8-125-2t-68-22Z","#754538").replace("/>",' opacity=".53"/>')+
     [241,575,681,970].map((x,i)=>E(x,548-i%2*244,3.7,2.5,"#211e1b")+E(x-.4,547-i%2*244,2.65,1.5,"#9a7857")).join("")+'</g>':"";
   let apparatus=E(638,615,414,36,"url(#sn-contact)")+
     P("M277 560h44l-12 72h-23Zm641 0h41l-9 73h-23Z","#3e3931","#292724",3)+
     P("M288 580l22 0-7 43h-12Zm639 0h23l-6 45h-12Z","#5e5140","#44372e",1.5)+
     P("M287 622h21m623 2h19M270 535h704","none","#7c6c51",2)+
     P("M255 289h702l41 48v212l-26 29H226v-45Z",fine?"url(#sn-ironskin)":"#393933","#201f1f",6)+grime+
     (fine?P("M256 296h697l36 42v207l-21 25H235v-43Z","none","url(#sn-bevel)",4.3):"")+
     P("M248 536h735l-19 31H238Z",fine?"url(#sn-lip)":"#594c3c","#383030",3)+
     '<g id="sn-gutter-routes">'+slot.art+'</g>'+
     P("M253 302h716m-722 251h725m-657-20 62 4 28-5m393 22 21-4 69 3m81-246 7 94","none","#746b54",1.7)+
     P("M809 518l21-7 13 10-14 4Zm-425-213 26-4 18 3-8 4-32 2Z","#5b4036")+
     knob(467,568,s.a*35,"a",q)+knob(733,568,s.b*35,"b",q)+
     svg("v_sn-lift",R(254,239,81,33,"#41322b","#362d29",3)+
       R(259,242,71,23,fine?"url(#sn-brass)":"#776048")+
       P("M278 240v-18q14-13 29 0v18","none","#302822",7)+
       P("M279 238v-16q13-12 27 0v16","none","#a2815a",3.4)+
       (fine?E(263,253,2,1.5,"#564031")+E(326,253,2,1.5,"#564031"):""))+
     (s.cloth?"":svg("v_sn-cloth",P("M348 183l84-16 18 28-17 19-87 4Z","#777661","#454637",2)+P("M357 194l72-7m-62 15 62-8","none","#9a9572",2)))+
     (!passive?'<g data-sn-rat-track clip-path="url(#sn-rat-travel)">'+drainRat(q)+
      (q!=="low"?'<ellipse data-sn-loose-drop rx="1.7" ry="1.5" fill="#773a33" opacity="0"/>':'')+'</g>':"")+
     '<g id="sn-cage-front" pointer-events="none">'+slot.front+'</g>'+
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
