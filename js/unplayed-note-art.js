/* A pinned barrel, voiced comb and felt rail; every mark is mounted on its prop. */
"use strict";
const UnplayedNoteArt=(B=>{
 const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const R=(x,y,w,h,f,s="none",a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+a+'"/>';
 const C=(x,y,r,f,s="none",w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const tint=["#b59471","#adc695","#c0a0a1"];
 const note=(n,x,y,a=1)=>'<g transform="translate('+x+' '+y+') scale('+a+')">'+
   (n===0?P("M-13 12 0-13l13 25Z",tint[n],"#44363a",2):
    n===1?C(0,0,12,tint[n],"#44363a",2):
    n===2?P("M0-14l14 14-14 14-14-14Z",tint[n],"#44363a",2):
    P("M-11 0h22m-17 6h12","none","#8e6f63",3))+'</g>';
 const tell=n=>n<0?"silence":["triangle","circle","diamond"][n];
 function door(to,id,x,y,w,h,passive=false){
   const m="un-"+id;
   return '<g id="'+m+'-door" data-wall-frame="'+[x,y,w,h]+'"><defs><clipPath id="'+m+'">'+R(x+10,y+9,w-20,h-9,"white")+'</clipPath></defs>'+
      R(x,y,w,h,id==="forward"?"#674d3a":"url(#un-oak)","#262324",4)+
      R(x+10,y+9,w-20,h-9,"#242427","#8b6a50",1.4)+
      (passive?"":DoorwayView.slot(to,{x:x+10,y:y+9,width:w-20,height:h-9},{cut:m}))+P("M"+(x+1)+" "+(y+h-2)+"h"+(w-2),"none","#a58766",4)+'</g>';
 }
 function mark(e){
   const words=e.score.map(tell).join(", ");
   return '<g id="un-original-strip" role="img" aria-label="Original five beats, left to right: '+words+'">'+
     P("M501 198l256-8 16 73-272 4-13-36Z","#bba588","#614a39",3)+
     P("M512 204l232-6m-219 58 228-5","none","#92805e",1.8)+
     P("M506 229h16m-6-5 6 5-6 5","none","#6b5042",2)+
     e.score.map((p,i)=>note(p,548+i*46,230,.91)).join("")+
     P("M600 253l-5 9m17-10-1 8m115-4-2 6","none","#7f644d",1)+'</g>';
 }
 function entry(hs,e){return {art:door(B.room,"forward",330,154,132,264)+mark(e),
   hot:hs("un-enter",330,154,132,264,"Walk through the open passage into the barrel room","un-forward-door")};}
 const defs=q=>`<defs>
   <linearGradient id="un-walls" x2="13%" y2="100%"><stop stop-color="#51433f"/><stop offset=".52" stop-color="#484249"/><stop offset="1" stop-color="#333338"/></linearGradient>
   <linearGradient id="un-floor" x2="15%" y2="100%"><stop stop-color="#64534c"/><stop offset="1" stop-color="#30262a"/></linearGradient>
   <linearGradient id="un-oak" x2="26%" y2="100%"><stop stop-color="#9d754f"/><stop offset=".42" stop-color="#644733"/><stop offset="1" stop-color="#3c2c2e"/></linearGradient>
   <linearGradient id="un-brass" x2="17%" y2="100%"><stop stop-color="#ae8a5d"/><stop offset=".25" stop-color="#d0b18b"/><stop offset=".63" stop-color="#715b49"/><stop offset="1" stop-color="#534037"/></linearGradient>
   <linearGradient id="un-felt" x2="74%" y2="100%"><stop stop-color="#72614e"/><stop offset="1" stop-color="#4d2e34"/></linearGradient>
   <radialGradient id="un-light"><stop stop-color="#f4ba7b" stop-opacity=".41"/><stop offset=".51" stop-color="#c3915a" stop-opacity=".14"/><stop offset="1" stop-color="#9b603c" stop-opacity="0"/></radialGradient>
   <radialGradient id="un-shadow"><stop stop-color="#241b22" stop-opacity=".82"/><stop offset="1" stop-color="#241b22" stop-opacity="0"/></radialGradient>
   ${q==="low"?"":'<pattern id="un-grain" width="293" height="244" patternUnits="userSpaceOnUse"><image href="art/porch-grounds/siding-medium.webp" width="293" height="244" preserveAspectRatio="none"/></pattern>'}
 </defs>`;
 function room(q,passive){
   let a=R(0,0,1280,720,"#2d272d")+P("M0 0l124 83v411L0 719Zm1280 0-124 83v411l124 225Z","#332c32","#292529",4)+
     R(124,83,1032,411,"url(#un-walls)")+
     P("M124 494h1032l124 226H0Z","url(#un-floor)","#2c2729",4);
   if(q!=="low")a+=R(127,88,1026,406,"url(#un-grain)") .replace("/>",' opacity=".18" style="mix-blend-mode:soft-light"/>');
   for(const [x,v] of [[184,49],[402,329],[640,640],[878,951],[1096,1231]])a+=P("M"+x+" 494 "+v+" 720","none","#332830",4);
   a+=P("M125 462h1031m-1031 32h1031M91 554h1099m-1146 79h1194","none","#32282c",4)+
      P("M124 129h1032m-1032 333h1032","none","#7a6056",3)+
      P("M731 34v98m-31 0h62l13 17-10 11h-68l-10-11Z","url(#un-oak)","#322326",5)+E(731,159,31,6,"#e1b57e")+
      E(740,332,286,280,"url(#un-light)")+
      door(B.home,"return",158,187,146,307,passive);
   return a;
 }
 const pegX=i=>512+i*73;
 function panel(t,q,passive){
   const s=t.state,e=t.e;
   let a=E(684,616,385,45,"url(#un-shadow)")+
     P("M416 479h488l48 66H365Z","url(#un-oak)","#372731",5)+P("M375 535h568v31H375Z","url(#un-oak)","#382832",4)+
     P("M390 566h25l-17 77h-24Zm500 0h25l17 77h-24Z","url(#un-oak)","#332527",4)+
     R(415,236,490,258,"url(#un-oak)","#39272b",5)+R(429,248,461,152,"#30282d","#8a7158",2)+
     P("M445 257h428l15 19v100l-27 17H446Z","url(#un-brass)","#382a2e",4)+
     P("M460 271h401l13 13m-414 93h399","none","#e0b58b",2)+
     E(455,324,16,55,"#715b49")+E(869,324,16,55,"#b79871");
   if(q!=="low")a+=P("M447 281h419m-419 85h424","none","#8c6c53",1.4)+
     P("M428 251h459v143H428Z","url(#un-grain)","none",1).replace("/>",' opacity=".30" style="mix-blend-mode:soft-light"/>');
   a+=P("M420 404h480v85H420Z","#503a35","#8a6955",2)+
     R(443,416,429,38,"#373139","#755b52",2)+P("M453 456h406","none","#aa8066",2);
   for(let i=0;i<B.size;i++){
     const x=pegX(i);
     a+=P("M"+x+" 276v100","none","#765a47",1.2)+C(x,332,14,"#604841","#382b31",2)+
       (passive?"":note(e.roll[i],x,331,.86))+
       C(x,381,4,"#754a45")+"<g data-un-peg='"+i+"'>"+E(x,391,12,6,i===s.start?"#e7b88b":"#5c4643")+'</g>';
     a+=R(x-23,411,46,46,"#574147","#392b32",2)+
       (s.rest===i?'<g data-un-felt-tab>'+P("M"+(x-24)+" 420h48l-3 29h-45Z","url(#un-felt)","#55403a",2)+P("M"+(x-15)+" 433h30","none","#b28b70",2)+note(-1,x,434,.58)+'</g>':P("M"+(x-13)+" 435h26","none","#9d7961",2));
   }
   a+=P("M464 303h20m-10-6 10 6-10 6","none","#f2c698",2);
   a+='<g id="un-direction">'+E(451,466,22,15,"#735746")+
     P(s.back?"M465 466h-29m0 0 10-7m-10 7 10 7":"M438 466h27m0 0-10-7m10 7-10 7","none","#e0ac80",2.7)+'</g>';
   a+='<g id="un-crank" data-un-crank>'+P("M888 328h33l22 41 30 1","none","#342731",8)+
       P("M890 326h32l21 40 29 2","none","#c19872",4)+C(981,368,12,"#8a604d","#382b2b",3)+'</g>';
   a+='<g data-un-strike transform="translate(0 0)" opacity="0">'+P("M-22 247h44v140h-44Z","#dfb782","none",1).replace("/>",' opacity=".22"/>')+
       P("M-10 259h20M0 255v15","none","#f4d09b",2)+'</g>';
   a+=R(539,482,276,57,"#29232c","#805e55",3);
   if(s.open&&!s.filed){
     a+='<g id="un-sheet">'+P("M575 492l194-6-12 34-184 3Z","#c6aa88","#6f523f",2.8)+P("M589 501l155-4m-156 15 91-4","none","#8d6d55",1.7)+'</g>';
   }else if(!s.open)a+=R(542,485,270,50,"url(#un-oak)","#3a2930",2)+E(679,504,22,9,"url(#un-brass)");
   if(!passive)a+=P("M903 257h101v27h15","none","#49383b",9)+P("M903 254h99v27h14","none","#92735b",2)+
      R(1015,274,80,103,"url(#un-oak)","#36282c",5)+R(1024,284,62,79,"#302832","#9c7963",2)+
      E(1055,324,23,22,"#211d24")+
      '<g id="un-last" opacity="0" transform="translate(1055 324)">'+note(-1,0,0,1)+'</g>'+
      C(1021,280,2.4,"#bb9270")+C(1089,280,2.4,"#bb9270");
   return a;
 }
 function scene(t,hs,q,passive=false){
   let hot="";
   const gear=DutyGearRoom.fromNote(hs);
   if(!passive){
     hot=gear.hot+BorrowedOutlineRoom.entry(hs)+hs("un-exit",158,187,146,307,"Return to the Blanket Drop","un-return-door");
     if(!t.state.open){
       hot+=hs("un-end",418,445,67,40,"Reverse the pinned cylinder","un-direction")+
         hs("un-crank",921,312,83,82,"Crank one full five-beat turn","un-crank");
       hot+=hs("un-stop",744,453,134,31,"Stop the cylinder before the last beat","un-stop");
       for(let i=0;i<5;i++){
         const x=pegX(i);hot+=hs("un-start-"+i,x-29,305,58,93,"Set the reading head at pin "+(i+1)+": "+tell(t.e.roll[i]),"un-pins")+
           hs("un-felt-"+i,x-26,407,52,47,"Move the felt catch to beat "+(i+1),"un-pins");
       }
     }else if(!t.state.filed)hot+=hs("un-take",552,480,252,49,"Take the unedited shift record","un-sheet");
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-unplayed-note="'+(passive?"preview":"room")+'" data-door-wall="124,83,1156,494">'+defs(q)+
     '<g id="layer-back">'+room(q,passive)+'</g><g id="layer-mid"><g id="un-pins">'+panel(t,q,passive)+(passive?"":'<g id="un-stop">'+P("M790 461h17v14h-17Z","#63454b","#aa7c64",1.6)+'</g>')+'</g></g>'+
     '<g id="layer-front">'+(passive?"":gear.art)+'</g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {entry,scene,note,pegX};
})(UnplayedNote);
