"use strict";
const TurnedPlaceArt=(()=>{
 const P=TurnedPlace,cx=[567,785,1003],woods=["#9e7451","#6d7e72","#774e3c"],plate=["#b7a48a","#c5a78a","#9cafa4"];
 const r=(x,y,w,h,f,s="#2a2222",b=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${f}" stroke="${s}" stroke-width="${b}"/>`;
 const p=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const el=(x,y,w,h,f)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}"/>`;
 const pair=(a)=>a.map(k=>P.feet[k]).join(", ");
 const label=(a)=>"Near left to right: "+pair(a.slice(0,2))+". Far left to right: "+pair(a.slice(2))+".";
 const paper="M697 375l117-12 15 42-119 12Z",paperBack="M704 380l106-10 9 31-106 10Z";
 const positions=[[-51,29],[51,29],[-42,1],[42,1]];
 function stamp(x,y,k,scale,metal){
   const shape=["M-12 0a12 9 0 1 0 24 0 12 9 0 1 0-24 0Z","M-11-8h22v16h-22Z","M-12-8h9v16h-9Zm15 0h9v16h-9Z"][k];
   return `<g transform="translate(${x} ${y}) scale(${scale})">`+p(shape,metal?"#43382d":"#242020",metal?"#d8bb8f":"#c9af8b",2)+p("M-10 15h20","none",metal?"#8b6c51":"#a08b71",1)+"</g>";
 }
 const tops=(x,y,feet,metal=false,scale=1,at=positions)=>`<g role="img" aria-label="${label(feet)}">`+
   [2,3,0,1].map(i=>stamp(x+at[i][0]*scale,y+at[i][1]*scale,feet[i],scale,metal)).join("")+"</g>";
 const defs=`<defs>
 <linearGradient id="tpWall" x2=".04" y2="1"><stop stop-color="#4f4540"/><stop offset=".6" stop-color="#3c3330"/><stop offset="1" stop-color="#2b2527"/></linearGradient>
 <linearGradient id="tpFloor" x2=".06" y2="1"><stop stop-color="#4f3b30"/><stop offset="1" stop-color="#292327"/></linearGradient>
 <linearGradient id="tpWood" x2=".07" y2="1"><stop stop-color="#997453"/><stop offset=".22" stop-color="#6c4c39"/><stop offset="1" stop-color="#302527"/></linearGradient>
 <radialGradient id="tpLight"><stop stop-color="#e2ac6a" stop-opacity=".36"/><stop offset="1" stop-color="#c98f56" stop-opacity="0"/></radialGradient>
 <pattern id="tpThreads" width="22" height="11" patternUnits="userSpaceOnUse"><path d="M0 3h22m-22 4h22m-20-7v11m12-11v11" fill="none" stroke="#ba9874" stroke-opacity=".29" stroke-width=".62"/></pattern>
 <pattern id="tpGrain" width="122" height="18" patternUnits="userSpaceOnUse"><path d="M2 5h57l16-2 26 3h20M9 12c31 0 42 6 73 1h36" fill="none" stroke="#c09a72" stroke-opacity=".42" stroke-width=".65"/></pattern>
 </defs>`;
 const fine=(quality)=>quality!=="low";
 function stool(x,y,id,feet,quality,actual=false){
   const color=woods[id],bond=plate[id];
   const woodTop="M-63-79h126l14 22-19 13H-58l-19-13Z";
   return `<g transform="translate(${x} ${y})">`+el(2,17,81,11,"#211c1b")+
      p("M-52-53l-3 62h10l12-57m81-5 5 62H43L32-48M-59-9l109 1v7l-109-1Z",color,"#2a2223",3)+
      p("M-64-51l-8 75h12l18-74m106-1 8 75H60L46-50M-68 4H64v7H-68Z",color,"#2e2524",3)+
      p(woodTop,color,"#291f1c",4)+(fine(quality)?p(woodTop,"url(#tpGrain)"):"")+
      p("M-67-57h134m-121 8h92","none",bond,1.4)+
      p("M-61-48h122l-3 6H-59Z","#36282a","none")+el(-52,-46,2.2,1.8,bond)+el(52,-46,2.2,1.8,bond)+
      (actual?"":p("M-71-79-63-111H63l8 32-14 6H-57Z","#3c342b",color,4)+tops(0,-102,feet,true,.64))+
      (quality==="high"?p("M-61-48l-8 61m131-62 7 62M-42-75l30 2m25-1h31","none",bond,1):"")+"</g>";
 }
 function rug(e){
   const d="M520 550H934l101 129H452Z";
   return p(d,"#33282b","#302125",8)+p(d,"none","#7d5f51",2)+p(d,"url(#tpThreads)")+
     p("M540 558h375l81 99H491Z","none","#9b7c65",2)+
     p("M524 634l24-3m343 20 29-8m-231 23-22 1m252-93 16 20m-436 71 19-7","none","#98735d",2)+
     p("M612 597l155 0 21 48h-197Z","#4a3b35","#91765e",3)+tops(690,603,e.pad,false,.99,[[-67,29],[67,29],[-49,15],[49,15]]);
 }
 function backdrop(q){
   const blocks=Array.from({length:14},(_,i)=>`<path d="M${87+i*85} 332v175" stroke="#746052" opacity=".32"/>`).join("");
   const jitter=Array.from({length:28},(_,i)=>`<path d="M${96+i*39} ${109+(i*73)%185}l${9+(i*11)%34} ${(i%7)-3}" stroke="#bda48d" opacity=".14"/>`).join("");
   return '<g id="layer-back">'+r(0,0,1280,720,"#2a2326")+
     p("M0 0 88 72H1192l88-72Z","#31282b")+p("M0 0 88 72v440L0 710Zm1280 0-88 72v440l88 198Z","#242128","#3b3134",4)+
     r(88,72,1104,440,"url(#tpWall)")+
     (fine(q)?'<image x="88" y="72" width="1104" height="440" href="art/underpaint/damp-plaster.webp" preserveAspectRatio="none" opacity=".21"/>'+jitter:"")+
     r(88,327,1104,181,"url(#tpWood)")+blocks+
     p("M88 325h1104m-1104 17h1104M88 509h1104","none","#a37d5a",4)+
     p("M88 512H1192l88 196v12H0v-12Z","url(#tpFloor)","#2e2224",4)+
     p("M65 558h1150m-1174 54h1198M9 683h1262M210 515 103 720m300-205-47 205m264-205 5 205m190-205 58 205m145-205 122 205","none","#2b2425",3)+
     el(664,356,560,513,"url(#tpLight)")+"</g>";
 }
 function scene(s,e,hs,q,passive=false){
   let art="",spots="";
   const mount=(id,x,y,w,h,title,shape)=>{
      art+=`<g id="v_tp_${id}">${shape}</g>`;
      if(!passive)spots+=hs("tp-"+id,x,y,w,h,title,"v_tp_"+id);
   };
   mount("back",130,174,173,338,"Return to the Contact Glass",UnderpaintArt.portal("turned-back",136,180,161,331,"underpaintglass"));
   art+=p("M728 0v99m-16 0h32l18 23-9 10h-50l-9-10Z","#6f5440","#2b2122",4)+el(728,127,23,4,"#cfaa76")+
     r(360,138,748,179,"url(#tpWood)","#302424",5)+r(369,147,730,158,"#4f3d34","#95704f",3)+
     r(373,152,722,148,"url(#tpGrain)","none")+
     p("M380 177h707m-705 112h704m-681 27v19h20v-19m610 0v19h20v-19","none","#ac8663",2)+
     p("M424 163l2 122m217-124 2 125m215-121 2 121m217-120 2 118","none","#3b2a27",3)+
     p("M352 373h778l18 23H337Zm-9 28h797v23H343ZM373 424h25l-10 96h-19zm707 0h24l6 96h-19z","url(#tpWood)","#2f2424",4)+
     p("M350 399h789m-752 15h171m366 0h175","none","#ab805a",2);
   art+=r(407,206,201,77,"#393331","#886e58",3)+
     '<text x="507" y="232" text-anchor="middle" fill="#e3c4aa" font-size="14" letter-spacing="2">THE OLD WRITING</text>'+
     '<text x="507" y="255" text-anchor="middle" fill="#e6cbaa" font-size="15">Set the turned place.</text>'+
     '<text x="507" y="275" text-anchor="middle" fill="#dfc4a9" font-size="14">Let all four feet sit.</text>'+
     p("M674 218l71-11 36 35-7 38-83 9-23-28Z","#756249","#a98965",3)+
     p("M684 236l70-13m-64 32 76-15m-62 34 44-10","none","#b3a385",1.8)+
     p("M802 227q66-42 126-20m-79 49q43-21 91-20","none","#594034",3);
   art+=p("M890 491q44-13 64-31-2 23-34 38l-18 13-43 2Zm47 8q20-9 40-12l18 6-21 9Z","#573531");
   if(passive){
     cx.forEach((x,i)=>{art+=stool(x,484,i,e.plates[i],q,true);});
     art+=p("M520 550h414l101 129H452Z","#58423c","#3b2b2b",4);
   }else{
     cx.forEach((x,i)=>{
       if(s.held===i)return;
       const f=e.plates[i];
       mount("take"+i,x-87,344,174,172,P.items[i],stool(x,484,i,f,q));
     });
     const pad=rug(e)+(s.placed?stool(690,609,s.held,e.pad,q,true):"");
     if(!s.placed&&s.held>=0)mount("fit",478,548,461,129,"Set the stool here",pad);
     else art+=pad;
     if(s.held>=0&&!s.placed){
       const f=P.seated(e.plates[s.held],s.turn);
       mount("turn",953,531,207,151,"Turn the stool",
        stool(1055,642,s.held,f,q)+
        p("M1010 673q45-15 89-1l-13 4m13-4-8-6","none","#987b68",2));
     }
     if(s.placed&&!s.filed)mount("record",348,346,130,108,"Take the carbon slip from the released spring tray",
       '<g transform="translate(-229 -10) scale(.87 1)">'+p("M679 381l137-16 36 47-151 16Z","#514137","#b18b67",3)+p(paper,"#bba184","#654935",2)+p(paperBack,"#c8ad8e")+
       p("M715 386l86-10m-80 19 74-8m-68 16 55-7","none","#6b4b3c",1.6)+"</g>");
     if(s.filed){
       const x=1163,y=259;
       mount("tubes",1146,209,109,208,"Follow the speaking pipes",
         p(`M${x} ${y+134}v-109q0-22 23-22h64m-73 139v-111q0-17 14-17h57`,"none","#886b4d",5)+
         p(`M${x-4} ${y+62}h20M${x-4} ${y+102}h20`,"none","#4b4037",8));
     }
     if(s.filed)art+='<g transform="translate(-229 -10) scale(.87 1)">'+p("M679 381l137-16 36 47-151 16Z","#514137","#83654f",3)+"</g>";
   }
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-turned-place="" data-door-wall="88,72,1192,512">`+
     defs+backdrop(q)+'<g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
 }
 function describe(holder,e,s){
   function describeSpot(name,feet){
     const spot=holder.querySelector('#hotspots [data-hs="tp-'+name+'"]');
     if(spot)spot.setAttribute("aria-label",spot.dataset.label+". "+label(feet));
   }
   e.plates.forEach((feet,i)=>describeSpot("take"+i,feet));
   if(s.held>=0&&!s.placed)describeSpot("turn",P.seated(e.plates[s.held],s.turn));
   describeSpot("fit",e.pad);
 }
 return {scene,describe};
})();
