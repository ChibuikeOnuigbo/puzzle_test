/* Art coordinates follow the room paths and optical grille. */
"use strict";
const ApertureWardArt=(()=>{
 const TEX="assets/textures/aperture-ward-horsehair.webp";
 const names=["notch","split","ring"];
 const shapes=["M-12 10v-20h24v7H4v13Z","M-14-10h11v20h-11ZM3-10h11v20H3Z","M0-13a13 13 0 1 1 0 26a13 13 0 1 1 0-26ZM0-6a6 6 0 1 0 0 12a6 6 0 1 0 0-12Z"];
 const icon=(i,x=0,y=0,scale=1,ink="#ba9b76")=>'<path fill="'+ink+'" fill-rule="evenodd" d="'+shapes[i]+'" transform="translate('+x+' '+y+') scale('+scale+')"/>';
 const board=(x,y,w,h)=>'<path d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z" fill="url(#ap-panel)" stroke="#544638" stroke-width="6"/>';
 function door(x,y,w,h,light=false){
   return '<g><path d="M'+(x-12)+' '+(y+h)+'h'+(w+24)+'v14h-'+(w+24)+'Z" fill="#181218" opacity=".8"/>'+
    board(x,y,w,h)+'<path d="M'+(x+10)+' '+(y+11)+'h'+(w-20)+'v'+(h-14)+'h-'+(w-20)+'Z" fill="url(#ap-inner)"/>'+
    '<path d="M'+(x+13)+' '+(y+18)+'l22 21v'+(h-68)+'l-22 24Z" fill="#695447" opacity=".61"/>'+
    '<path d="M'+(x+15)+' '+(y+15)+'h'+(w-30)+'m-'+(w-31)+' 0v'+(h-21)+'" fill="none" stroke="#b89063" stroke-width="3" opacity=".58"/>'+
    '<path d="M'+(x+17)+' '+(y+h-9)+'h'+(w-34)+'l6 10H'+(x+13)+'Z" fill="'+(light?"#a0825f":"#69574a")+'"/>'+
    '<path d="M'+(x+23)+' '+(y+h+1)+'h'+(w-46)+'l28 15h-'+(w+10)+'Z" fill="#b89063" opacity="'+(light?".28":".11")+'"/></g>';
 }
 const lens='<path d="M-67 29l49-95 79 75-26 38Z" fill="#4c6961" stroke="#9b9472" stroke-width="7"/><path d="M-49 22l35-67 52 51" stroke="#aecab7" stroke-width="3" opacity=".6" fill="none"/>';
 const shoe='<path d="M-63-33v64H61v-15H-35v-49Z" fill="#988062" stroke="#504137" stroke-width="6"/><path d="M-27 24h68" stroke="#d3ad87" stroke-width="3"/>';
 const grid=(pins,ink)=>pins.map((c,i)=>c?icon(i,39+c[0]*36,39+c[1]*36,1,ink):"").join("");
 const ruleGrid='<path d="M21 21h180v180H21Zm36 0v180m36-180v180m36-180v180m36-180v180M21 57h180m-180 36h180m-180 36h180m-180 36h180" stroke="#817762" fill="none" stroke-width="2"/>';
 const diagram=(d)=>{
    const through=d.facing?'<path d="M215 20v154M46 28l30 18-30 18m55-36L71 46l30 18" fill="none" stroke="#c18b76" stroke-width="5"/>':'<path d="M73 28l30 18-30 18m36-18H38" fill="none" stroke="#c18b76" stroke-width="5"/>';
    const gridSvg='<svg viewBox="0 0 224 224" role="img" aria-label="'+d.worn.map((c,i)=>names[i]+': row '+(c[1]+1)+', column '+(c[0]+1)).join("; ")+'"><rect width="224" height="224" fill="#292422"/>'+ruleGrid+grid(d.worn)+'</svg>';
    return {gridSvg,through};
 };
 const destinations={home:"Back to the returning voice",landing:"Return to the ward entrance",store:"Enter the lens store",inspection:"Check the inspection frame",landingwell:"Follow the cool landing",gantry:"Enter the projection gantry",recess:"Follow the opened recess",record:"Reach the sealed dispatch drawer"};
 const doors={landing:[["home",88],["store",334],["inspection",778],["gantry",1058]],
  store:[["landing",104]],inspection:[["landing",96],["landingwell",1036]],
  landingwell:[["inspection",84],["gantry",1034]],gantry:[["landing",83],["landingwell",307],["recess",1030]],
  recess:[["gantry",93],["record",1038]],record:[["recess",100]]};
 const homeArt=()=>'<g id="v-ap-enter"><path d="M510 527l28-115h193l33 115Z" fill="#594537" stroke="#372b28" stroke-width="9"/><path d="M545 507h185l-116-39Z" fill="#221a20"/><path d="M528 530h211" stroke="#a78364" stroke-width="5"/></g>';
 function scene(r,s,d,hs,o){
   let art="",taps="";
   const tap=(id,x,y,w,h,label,picture)=>{
     art+='<g id="v-ap-'+id+'">'+picture+'</g>';
     if(o.enabled)taps+=hs("ap-"+id,x,y,w,h,label,"v-ap-"+id);
   };
   for(const [to,x] of doors[r]||[]){
     if(o.link(to))tap("to-"+to,x,245,149,275,destinations[to],door(x,250,155,267,to==="recess"));
   }
   const paper=board(480,252,289,192)+'<path d="M510 275l225-13 12 148-211 18Z" fill="#a1987d"/><path d="M543 317l169-18m-165 51 178-22m-175 56 151-15" stroke="#6e5a48" stroke-width="5"/>';
   if(r==="inspection")tap("card",478,241,295,210,"Inspect the worn grille sketch",paper);
   if(r==="store"){
      art+=board(480,357,272,123);
      if(!s.wedge)tap("wedge",520,302,187,126,"Lift the smoked glass wedge",'<g transform="translate(616 374)">'+lens+'</g>');
   }
   if(r==="landingwell"){
      if(!s.shoe)tap("shoe",775,339,164,141,"Keep the brass carrier shoe",'<g transform="translate(861 416)">'+shoe+'</g>');
      tap("carrier",448,240,264,190,"Trace the carrier’s clocking scratch",paper);
      if(s.hot)tap("rest",475,470,299,156,"Dip the warm frame in the fixed stone trough",board(482,502,283,103)+'<path d="M492 525h265l-24 50H518Z" fill="#3d5753"/><path d="M518 539h191m-148 11h122" stroke="#8caba0" stroke-width="3"/>');
   }
   if(r==="gantry"){
      const source=board(495,361,443,161)+'<g transform="translate(602 437)">'+(s.joined?'<g transform="translate(5 12) scale(.7)">'+lens+shoe+'</g>':shoe)+'</g>';
      const slot='<g data-ap-grille transform="translate(704 190) scale(1.28)"><rect width="224" height="224" fill="#281d1c"/>'+ruleGrid+grid(s.opened?d.worn:[null,null,null],"#dcca9a")+'</g>';
      art+='<path d="M606 435l124-157h249L763 462Z" fill="#d3b67e" opacity="'+(s.opened?".16":".035")+'"/>'+slot;
      if(s.joined&&!s.opened)tap("bench",495,356,443,170,"Set the smoked grille on the projector",source);
      else if(!s.joined&&s.wedge&&s.shoe)tap("join",495,356,443,170,"Fit smoked glass into the brass shoe",source);
      else art+=source;
      if(!s.opened||o.reveal){
         art+='<g clip-path="url(#ap-portal-limit)" pointer-events="none"><g data-ap-moving-panel="'+(o.reveal?"opening":"sealed")+'">'+
          board(1030,250,155,267)+'<path d="M1058 272h101v206h-101Z" fill="url(#ap-horsehair)"/>'+
          '<path d="M1065 468h84m-53-142h8v18h-8Z" stroke="#ae8663" stroke-width="4" fill="none"/></g></g>';
      }
   }
   if(r==="recess")art+='<g data-ap-recess><path d="M491 495V297q0-101 90-101h173q73 7 79 101v198Z" fill="url(#ap-panel)" stroke="#372628" stroke-width="9"/>'+
      '<path d="M510 488V302q0-86 80-86h155q67 4 69 86v186Z" fill="url(#ap-inner)" stroke="#916e54" stroke-width="5"/>'+
      '<path d="M521 306q9-68 72-74h157l50 39v28l-52-23H593l-52 48v150h-20Z" fill="#554236" opacity=".71"/>'+
      '<path d="M620 449q-18-42 5-64l27-18-8-25q-9-32 14-63l41-4 25 22 8 33-16 48 45 20 8 57-26 22-33-18-36 13Z" fill="url(#ap-figure)" stroke="#1b161b" stroke-width="5"/>'+
      '<path d="M650 315l13-18 29-9 16 8-14 12-5 18 9 9-23 40-18-21-10-20Z" fill="#9b8163" opacity=".65"/>'+
      '<path d="M650 314l20 2 8 8m19 5 14-16m-32 39 10-18-9 25-13 3m40-37 11 8m-59-42 29-11" stroke="#3c2c29" stroke-width="3" fill="none"/>'+
      '<path d="M630 394l29-18m-32 49 40-29m-38 49 18-9m26 18 26-40m13-40 37 40m-38 20 19-9" fill="none" stroke="#795442" stroke-width="4" opacity=".7"/>'+
      '<path d="M505 455h311l28 31-14 18H493l-11-17Z" fill="url(#ap-horsehair)" stroke="#392c2b" stroke-width="6"/>'+
      '<path d="M492 476h334m-323 14h317m-273-42 38 23m57-19 14 18m78-18-12 15" stroke="#9c7957" stroke-width="3" fill="none" opacity=".66"/>'+
      '<path d="M490 509h344l55 38H433Z" fill="#c5a46b" opacity=".10"/></g>';
   if(r==="record"){if(!s.filed)tap("file",475,250,303,213,"Keep the original shutter record",paper);else art+=paper;}
   return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-ap-room="'+r+'"><defs>'+
    '<pattern id="ap-horsehair" width="384" height="384" patternUnits="userSpaceOnUse"><image href="'+TEX+'" width="384" height="384" style="image-rendering:pixelated"/></pattern>'+
    '<linearGradient id="ap-panel" x2=".13" y2="1"><stop stop-color="#4f3930"/><stop offset=".55" stop-color="#6b4e3d"/><stop offset="1" stop-color="#34282a"/></linearGradient>'+
    '<linearGradient id="ap-inner" x2=".12" y2="1"><stop stop-color="#161116"/><stop offset=".55" stop-color="#251c25"/><stop offset="1" stop-color="#41312e"/></linearGradient>'+
    '<linearGradient id="ap-figure" x2=".55" y2=".66"><stop stop-color="#a08063"/><stop offset=".45" stop-color="#453434"/><stop offset="1" stop-color="#1c171c"/></linearGradient>'+
    '<clipPath id="ap-portal-limit"><rect x="1029" y="244" width="159" height="276"/></clipPath>'+
    '<pattern id="ap-floor" width="384" height="384" patternUnits="userSpaceOnUse" patternTransform="scale(1.5 .42) skewX(-12)"><image href="'+TEX+'" width="384" height="384" style="image-rendering:pixelated"/></pattern>'+
    '<radialGradient id="ap-lamp"><stop stop-color="#e0b578" stop-opacity=".40"/><stop offset=".5" stop-color="#e1ad73" stop-opacity=".22"/><stop offset="1" stop-color="#ca976b" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="ap-shade"><stop stop-color="#d19763" stop-opacity=".15"/><stop offset=".6" stop-color="#291d27" stop-opacity=".12"/><stop offset="1" stop-color="#160e17" stop-opacity=".92"/></radialGradient></defs>'+
    '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#30272b"/><path d="M0 117h1280v385H0Z" fill="url(#ap-horsehair)"/><path d="M0 504h1280v216H0Z" fill="#473b39"/>'+
    '<path d="M0 504h1280v216H0Z" fill="url(#ap-floor)" opacity=".67"/><ellipse cx="645" cy="397" rx="453" ry="257" fill="url(#ap-lamp)"/>'+
    '<path d="M0 505h1280M0 580h1280m-1280 70h1280M173 720l195-216m88 216 64-216m198 216-41-216m355 216L862 504" stroke="#292228" stroke-width="6"/>'+
    '<path d="M0 0h1280v720H0Z" fill="url(#ap-shade)"/></g><g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+taps+'</g></svg>';
 }
 return {icon,grid,ruleGrid,diagram,scene,homeArt,names};
})();
