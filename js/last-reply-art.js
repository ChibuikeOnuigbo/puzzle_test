"use strict";
const LastReplyArt=(()=>{
 const L=LastReply,X=[477,662,847],heads=["#a78557","#9e774f","#9c8e62"];
 const r=(x,y,w,h,f,s="none",t=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${t}" rx="2"/>`;
 const p=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const el=(x,y,rx,ry,f,s="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const mark=(i)=>['M-15-8l30 16m-30-8 30-8m-30 16 30-8','M-11-12l5 18q0 13 14 3l2-5','M-10 11l21-22m-12 16-1-11m4 9 9-1m-5-2 1-11'][i];
 const describe=beats=>beats.length?beats.map(x=>x===1?"short":"long").join(", "):"silence";
 function strip(x,y,beats,tinted){
   const d=`M${x} ${y}h122l-3 28H${x+3}Z`;
   return `<g role="img" aria-label="${tinted?"With felt":"Without felt"}: ${describe(beats)}">`+
     p(d,tinted?"#9c8c70":"#c0a783","#68513c",1.7)+p(`M${x+10} ${y+16}h102`,"none","#78624d",.8)+
     beats.map((k,i)=>{const u=x+12+i*33,v=y+17;return p(`M${u} ${v}v-${k===1?8:10}q${k===1?5:12} -4 ${k===1?10:23} 0v${k===1?8:10}`,"#624137");}).join("")+"</g>";
 }
 const defs=`<defs>
 <linearGradient id="lrWall" x2=".12" y2="1"><stop stop-color="#44473e"/><stop offset="1" stop-color="#2b2e2a"/></linearGradient>
 <linearGradient id="lrMetal" x2=".91" y2=".33"><stop stop-color="#302a25"/><stop offset=".25" stop-color="#8d6847"/><stop offset=".5" stop-color="#bc955f"/><stop offset=".63" stop-color="#674a37"/><stop offset="1" stop-color="#3a3028"/></linearGradient>
 <linearGradient id="lrElm" x2=".05" y2="1"><stop stop-color="#826043"/><stop offset=".35" stop-color="#4d382e"/><stop offset="1" stop-color="#2e2726"/></linearGradient>
 <radialGradient id="lrHalation"><stop stop-color="#c89657" stop-opacity=".36"/><stop offset="1" stop-color="#b97f46" stop-opacity="0"/></radialGradient>
 <pattern id="lrGrain" width="77" height="15" patternUnits="userSpaceOnUse"><path d="M1 4h21l15-2 18 3h20M12 10h31l13 3h17" stroke="#a48162" stroke-opacity=".33" fill="none" stroke-width=".72"/></pattern>
 </defs>`;
 function doorway(name,x,y,w,h,dest){
   const cut="lr-door-"+name;
   return `<g data-wall-frame="${[x,y,w,h].join(',')}">`+
     `<defs><clipPath id="${cut}">`+r(x+8,y+8,w-16,h-8,"white")+"</clipPath></defs>"+
     r(x,y,w,h,"url(#lrMetal)","#2c2625",4)+r(x+8,y+8,w-16,h-8,"#221e20")+
     DoorwayView.slot(dest,{x:x+8,y:y+8,width:w-16,height:h-8},{cut})+
     p(`M${x+6} ${y+h}h${w-12}`,"none","#a28058",5)+"</g>";
 }
 function scene(s,e,hs,q,passive=false){
   let art="",spots="";
   const mount=(id,x,y,w,h,label,thing)=>{
     const node="v_lr_"+id;
     art+='<g id="'+node+'">'+thing+'</g>';
     if(!passive)spots+=hs("lr-"+id,x,y,w,h,label,node);
   };
   const wall='<g id="layer-back">'+r(0,0,1280,720,"#272627")+
      p("M0 0l87 68v454L0 714Zm1280 0-87 68v454l87 192Z","#222421","#3c3831",4)+r(87,68,1106,454,"url(#lrWall)")+
      (q!=="low"?'<image x="87" y="68" width="1106" height="454" href="art/underpaint/damp-plaster.webp" preserveAspectRatio="none" opacity=".24"/>':"")+
      p("M87 522h1106l87 185v13H0v-13Z","#3d3330","#272224",4)+
      p("M56 598h1169m-1200 69h1230M215 522l-91 198m277-198-31 198m261-198-7 198m216-198 34 198m177-198 70 198","none","#292625",3)+
      p("M87 115h1106m-1106 371h1106","none","#66584a",4)+
      el(706,292,526,420,"url(#lrHalation)")+"</g>";
   mount("back",120,180,176,344,"Return to the supper room",doorway("back",128,186,160,336,"turnedplace"));
   art+=p("M923 64v42m-16 3h32l18 20-8 9h-52l-8-9z","url(#lrMetal)","#2b2222",4)+el(923,135,23,4,"#e5bd81");
   art+=r(356,169,617,236,"#3d322d","#855f45",4)+r(362,175,605,219,"url(#lrGrain)")+
     p("M354 374h620l28 32H331ZM346 406h643v21H346ZM359 427h21l-8 101h-21Zm589 0h20l7 101h-21Z","url(#lrElm)","#2b2322",4)+
     p("M343 411h647m-619 14h588","none","#af8a60",1.7);
   art+=p("M1013 164l144 6 2 98-142-4Z","#c6ad89","#6c503a",3)+
     '<text x="1085" y="206" text-anchor="middle" fill="#473426" font-size="15">Felt stops the mouth.</text>'+
     '<text x="1085" y="229" text-anchor="middle" fill="#473426" font-size="15">Not the copy.</text>';
   X.forEach((x,i)=>{
     const selected=!passive&&s.line===i,capped=selected&&s.capped,chosen=selected?"#d1a875":heads[i];
     const col=`M${x} 209V171q0-14 15-16V70`;
     const thing=p(col,"none","#262522",23)+p(col,"none","url(#lrMetal)",17)+
        r(x-1,109,32,8,"#6d5843","#3d3229",1.8)+el(x+1,113,2,2,"#ad8968")+el(x+28,113,2,2,"#ad8968")+
        (q==="high"?p(`M${x+13} 80v16m1 29v20m-12 24v18`,"none","#cfad76",1):"")+
        p(`M${x} 251q7-19 38-18v-36q-26 0-38 16l-14 2v35Z`,"url(#lrMetal)","#2a241e",3)+
        el(x+40,215,14,21,chosen,"#362a24",3)+el(x+42,215,8,15,capped?"#595047":"#281f21","#806349",1.6)+
        (capped?p(`M${x+26} 202l27-3 3 30-33 1Z`,"#827063","#433731",2):"")+
        r(x-38,277,79,38,"#604837","#352825",3)+
        `<g transform="translate(${x} 296)">`+p(mark(i),"none",chosen,2.5)+"</g>";
     if(!s.press&&!s.filed)mount("line"+i,x-61,193,128,126,L.names[i]+" mouthpiece",thing);
     else art+=thing;
     if(passive)return;
     if(L.sampled(s,i,false))art+=strip(x-58,332,L.trace(e,i,false),false);
     else art+=r(x-58,332,122,24,"#74614e","#4d3c32",1.2);
     if(L.sampled(s,i,true))art+=strip(x-58,363,L.trace(e,i,true),true);
     else art+=r(x-58,363,122,24,"#675745","#4d3c32",1.2);
   });
   art+=p("M368 453l25-20h540l34 20v70H368Z","url(#lrElm)","#302421",4)+p("M373 451h587M377 517h581","none","#976e51",1.6);
   const hardware=(x,y)=>r(x,y,117,65,"url(#lrElm)","#281e20",3)+p(`M${x+6} ${y+55}h104`,"none","#ac8862",1.3)+
     [12,105].map(u=>el(x+u,y+52,2.4,2.1,"#b79362","#634c39",.9)).join("");
   const felt=hardware(391,454)+
      p(s.capped?"M432 492l12-22 31 6-9 17Z":"M434 489l3-25 17-3 11 20-4 10Z","url(#lrMetal)","#372a25",2)+
      p(s.capped?"M458 474l14-3 7 7-6 10-19-3Z":"M437 466l4-9 15 2 4 10-10 7-14-3Z","#aa9580","#4b3a31",2);
   const plunger=hardware(605,454)+r(651,469,19,31,"#30231e","#a5835b",2)+
      p("M661 494v-22m-16 3q17-12 32 0","none","#ba9366",4)+el(661,474,20,6,"url(#lrMetal)","#442f25",2);
   const wax=hardware(805,454)+el(863,482,22,19,"#382923","#b19067",2)+
      el(863,482,11,9,"url(#lrMetal)","#4c3328",2)+p("M863 481l20-14 14 11","none","#b59366",4)+
      p("M897 478l5 6","none","#c6a17a",6);
   if(!passive&&!s.press){
     mount("pad",379,442,140,89,s.capped?"Lift the felt cuff":"Close the felt cuff",felt);
     mount("hear",574,442,177,89,"Pull the listening handle",plunger);
     mount("press",792,442,154,89,"Take a wax impression",wax);
   }else if(!passive&&s.press&&!s.filed)mount("take",764,432,194,95,"Take the wax witness",wax+p("M794 447l133-9 14 52-137 18Z","#b08a61","#513c30",4)+p("M810 461l108-10m-104 25 78-7m-75 21 101-12","none","#715143",2));
   else art+=wax;
   if(!passive&&s.filed)art+=r(575,456,201,42,"#bc9d76","#544033",2)+
     '<text x="676" y="474" text-anchor="middle" fill="#392721" font-size="14">Mara? Go by the yard.</text><text x="676" y="490" text-anchor="middle" fill="#53372b" font-size="12">I can hear the copier.</text>';
   if(!passive&&s.filed)mount("yard",1140,289,109,229,"Follow the passage to the yard",
      p("M1168 319v167m9-150v150","none","#8b7760",3)+p("M1162 489h30","none","#554534",3));
   art+=p("M372 534q106-8 190 7l296-2 142 21-178 8-405-4Z","#271f20");
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-last-reply="" data-door-wall="87,68,1193,522">${defs+wall}<g id="layer-mid">${art}</g><g id="layer-front"></g><g id="hotspots">${spots}</g></svg>`;
 }
 return {scene,doorway};
})();
