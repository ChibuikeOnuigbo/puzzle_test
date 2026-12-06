/* Reel and relay room use the same authored fixture meshes in two views. */
"use strict";
const StilledReelArt=(()=>{
 const {choices,names,slots}=StilledReel;
 const p=["#c5ad76","#a3af87","#b9a1a9"];
 const s=["#8d6b48","#8d7860","#8f6a58"];
 const box=(x,y,w,h,fill,stroke="#242123")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+fill+'" stroke="'+stroke+'" stroke-width="3"/>';
 function mark(i,x,y,scale,color){
   const outline=['M0-9a9 9 0 1 0 .1 0Z','M-9 7 0-9 9 7Z','M-10-7v7h10v11m10-18v7H0'][i];
   return '<path d="'+outline+'" transform="translate('+x+' '+y+') scale('+scale+')" stroke="'+color+'" stroke-width="2.5" fill="none"/>';
 }
 const screw=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#242225" stroke="#a09068"/><path d="M'+(x-2)+' '+(y+1)+'l4-2" stroke="#a5946e"/>';
 const bolts=(x,y,w,h)=>[[x+9,y+9],[x+w-9,y+9],[x+9,y+h-9],[x+w-9,y+h-9]].map(q=>screw(...q)).join("");
 function opening(x,y,w,h,into="booth"){
   const shape="M0 "+h+"V23Q22 0 43 0H"+(w-38)+"q25 0 38 23v"+(h-23)+"Z";
   const id="reel-reveal-"+x+"-"+y, pivot=w*(into==="bay"?.65:.40),base=h*.71;
   const seen=into==="bay"?'<path d="M'+(pivot-24)+' '+(base-55)+'h61v41h-61Z" fill="#5d4f42"/><path d="M'+(pivot-24)+' '+(base-15)+'h63l9 7h-80Z" fill="#887359"/>':
     into==="sill"?'<path d="M'+(pivot-23)+' '+(base-59)+'h53v59h-53Z" fill="#5e4e46" stroke="#776451" stroke-width="4"/><path d="M'+(pivot-15)+' '+(base-43)+'h38m-38 9h31" stroke="#b0986e" stroke-width="2" opacity=".6"/>':
     '<path d="M'+(pivot-29)+' '+(base-60)+'h69v47h-69Z" fill="#39352f" stroke="#716653" stroke-width="3"/><path d="M'+(pivot-23)+' '+(base-53)+'h56v34h-56Z" fill="#55685b"/><path d="M'+(pivot-21)+' '+(base-30)+'h52" stroke="#87917a" opacity=".45" stroke-width="3"/><path d="M'+(pivot-38)+' '+(base-13)+'h86v11h-86Z" fill="#746353"/>';
   return '<g transform="translate('+x+' '+y+')"><defs><clipPath id="'+id+'"><path d="'+shape+'"/></clipPath></defs>'+
     '<g clip-path="url(#'+id+')"><path d="M0 0h'+w+'v'+h+'H0Z" fill="#303335"/>'+
     '<path d="M0 0L'+pivot+' '+(base-81)+'L'+w+' 0Z" fill="#34302e"/><path d="M0 0L'+pivot+' '+(base-81)+'v81L0 '+h+'Z" fill="#322e2d"/>'+
     '<path d="M0 '+h+'L'+pivot+' '+base+' '+w+' '+h+'Z" fill="#5a5146"/>'+
     '<path d="M0 '+(h-2)+'L'+pivot+' '+base+' '+w+' '+(h-2)+'M15 '+(h-14)+'h'+(w-27)+'M45 '+(h-30)+'h'+(w-75)+'" fill="none" stroke="#6d5a49" stroke-width="3"/>'+
     seen+'</g><path d="'+shape+'" fill="none" stroke="#4b4035" stroke-width="14"/>'+
     '<path d="'+shape+'" fill="none" stroke="#8d7457" stroke-width="5"/><path d="M8 '+h+'h'+(w-16)+'" stroke="#373538" stroke-width="8"/></g>';
 }
 const weights=[
   {name:"arched",grip:"M-13-16v-9a13 13 0 1 1 26 0v9h-5v-9a8 8 0 1 0-16 0v9Z",
    iron:"M-22 5v-15q1-9 9-11h26q8 2 9 11V5l-5 4h-34Z", crown:"M-19-10q9-13 33-8", highlight:"#bc9160", base:"#564338"},
   {name:"triangular",grip:"M-16-37h32l-11 21H-5Zm6 4 8 13h4l8-13Z",
    iron:"M-24-9l10-10h28l10 10V5l-4 4h-40l-4-4Z", crown:"M-21-8l9-9h21", highlight:"#819a78", base:"#465249"},
   {name:"square",grip:"M-16-36h32l3 4v15h-6v-14h-26v14h-6v-15Z",
    iron:"M-18-19h36l6 10v8l3 4v5h-54V3l3-4v-8Z", crown:"M-20-7h39m-42 9h46", highlight:"#a38b9a", base:"#50414a"},
 ];
 function castWeight(i,slot,mono,quality){
   const w=weights[i],x=72+78*slot,polish=quality!=="low";
   const rim=mono?"#9da690":w.highlight, iron=mono?"#4a544a":w.base;
   return `<g data-reel-position="${slot}" data-reel-weight="${w.name}" transform="translate(${x} 134)">
     <ellipse cy="9" rx="28" ry="6" fill="#151a16" opacity=".81"/>
     <path d="${w.grip}" fill="${iron}" fill-rule="evenodd" stroke="#202421" stroke-width="2.2"/>
     ${polish?`<path d="${w.grip}" fill="url(#reel-cast-iron)" fill-rule="evenodd" opacity=".55" style="mix-blend-mode:soft-light"/>`:""}
     <path d="${w.iron}" fill="${iron}" stroke="#262722" stroke-width="2.2"/>
     <path d="${w.iron}" fill="url(#reel-heavy-depth)" opacity=".71"/>
     ${polish?`<path d="${w.iron}" fill="url(#reel-cast-iron)" opacity=".76" style="mix-blend-mode:soft-light"/>`:""}
     <path d="${w.crown}" fill="none" stroke="${rim}" stroke-width="1.2" opacity=".81"/>
     <path d="M-17 5h34" stroke="#201f20" stroke-width="2.4" opacity=".77"/>
     ${i===2?'<path d="M-12-17v3m25-3v3" stroke="#c1aa91" stroke-width="2.4"/>':""}
     ${mark(i,0,-5,.68,mono?"#d0ccb1":rim)}
   </g>`;
 }
 function rack(i,slot,mono,quality){
   const X=72+78*slot,face=mono?"#39453e":"#5b4c3f",hu=mono?"#bbc4a8":p[i],holder=mono?"#7a816c":s[i];
   return box(22,25,260,156,face,mono?"#63776b":"#34282a")+
     '<path d="M30 155h245l-13 15H43Z" fill="'+holder+'"/>'+
     '<path d="M30 163h245v13H30Z" fill="#252926"/>'+
     '<path d="M42 42h221m-220 91h221" stroke="#baac84" opacity=".26" fill="none" stroke-width="2"/>'+
     mark(i,151,58,1.4,hu)+choices.map(q=>{
       const x=72+78*q;
       return '<ellipse cx="'+x+'" cy="144" rx="25" ry="8" fill="#292e2b"/>'+
         '<path d="M'+(x-17)+' 143h34m-28 3h22" stroke="#b5a47c" opacity=".67" stroke-width="2"/>';
     }).join("")+
     castWeight(i,slot,mono,quality);
 }
 const name=(i,slot)=>names[i]+" rack, weight at the "+slots[slot];
 const base=(room,quality)=>'<defs><radialGradient id="reel-wash"><stop stop-color="#53493f"/><stop offset="1" stop-color="#25282a"/></radialGradient>'+
   '<linearGradient id="reel-floor" x2="0" y2="1"><stop stop-color="#423b37"/><stop offset="1" stop-color="#242122"/></linearGradient>'+
   (quality==="low"?"":'<pattern id="reel-plaster" width="288" height="288" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="288" height="288"/></pattern>')+
   '<linearGradient id="reel-heavy-depth" x2="14%" y2="100%"><stop stop-color="#b58c69" stop-opacity=".36"/><stop offset=".38" stop-color="#312c2b" stop-opacity=".09"/><stop offset="1" stop-color="#171a19" stop-opacity=".85"/></linearGradient>'+
   (quality==="low"?"":'<pattern id="reel-cast-iron" width="52" height="52" patternUnits="userSpaceOnUse"><image href="art/reel-cabinet/cast-iron-'+quality+'.webp" width="52" height="52"/></pattern>')+
   '<radialGradient id="reel-glass"><stop stop-color="#4b6256"/><stop offset=".7" stop-color="#354b42"/><stop offset="1" stop-color="#1b2825"/></radialGradient>'+
   '<linearGradient id="reel-enamel" x2=".16" y2="1"><stop stop-color="#706452"/><stop offset=".29" stop-color="#50493f"/><stop offset="1" stop-color="#2b2627"/></linearGradient>'+
   (quality==="low"?"":'<pattern id="reel-metal" width="136" height="115" patternUnits="userSpaceOnUse"><image href="art/reel-cabinet/enamel-'+quality+'.webp" width="136" height="115"/></pattern>')+
   '<pattern id="reel-lines" width="7" height="5" patternUnits="userSpaceOnUse"><path d="M0 4h7" stroke="#17201d" opacity=".41"/></pattern>'+
   '<radialGradient id="reel-practical" cx=".5" cy=".3" r=".65"><stop stop-color="#be9161" stop-opacity=".25"/><stop offset="1" stop-color="#d69252" stop-opacity="0"/></radialGradient></defs>'+
   '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#26262a"/><path d="M132 85h1016v410H132Z" fill="url(#reel-wash)"/>'+
   (quality==="low"?"":'<path d="M132 85h1016v410H132Z" fill="url(#reel-plaster)" opacity=".48" style="mix-blend-mode:soft-light"/>')+
   '<path d="M132 496h1016l132 224H0Z" fill="url(#reel-floor)"/>'+
   '<path d="M132 497h1016m-1043 45h1069m-1117 79h1167M402 497 321 720m232-223-22 223m194-223 22 223m131-223 81 223" fill="none" stroke="#2c292b" stroke-width="5"/>'+
   '<path d="M135 475h1010v22H135Z" fill="#353230" stroke="#635449" stroke-width="3"/><path d="M155 177h971M151 181v270m979-273v274" stroke="#483b31" stroke-width="9" fill="none"/>'+
   '<path d="M'+(room==="reelbooth"? "442":"606")+' 84v41h76" stroke="#554839" stroke-width="6" fill="none"/></g>';
 const tube="M383 207Q551 195 729 208Q749 211 750 228L747 362Q743 383 728 383Q557 397 384 386Q371 382 369 368L368 227Q368 212 383 207Z";
 function cameraCabinet(s,e,q){
   const polish=q!=="low",high=q==="high";
   return `<g data-reel-cabinet>
     <defs>
       <linearGradient id="reel-vacuum-metal" x2="0%" y2="100%"><stop stop-color="#746b58"/><stop offset=".22" stop-color="#534b40"/><stop offset=".71" stop-color="#373635"/><stop offset="1" stop-color="#202321"/></linearGradient>
       <radialGradient id="reel-phosphor" cx=".44" cy=".44" r=".76"><stop stop-color="#c3d3b6" stop-opacity=".09"/><stop offset=".65" stop-color="#131b17" stop-opacity=".05"/><stop offset="1" stop-color="#070d0b" stop-opacity=".67"/></radialGradient>
       <linearGradient id="reel-glint" x1="0%" y1="0%" x2="100%" y2="80%"><stop stop-color="#d6d8b3" stop-opacity=".37"/><stop offset=".42" stop-color="#a7b692" stop-opacity=".10"/><stop offset="1" stop-color="#67785e" stop-opacity="0"/></linearGradient>
       <clipPath id="reel-vacuum-clip"><path d="${tube}"/></clipPath>
       <clipPath id="reel-shell-clip"><path d="M348 189Q352 183 363 183H782Q798 185 803 197v231l-11 14H346V199Z"/></clipPath>
     </defs>
     <!-- Deep vacuum-tube case. The rear tapers and sits on its own risers. -->
     <path data-reel-vacuum-shell d="M348 192l24-21 319-6 104 31 29 21v168l-22 43H346Z" fill="url(#reel-vacuum-metal)" stroke="#242522" stroke-width="5"/>
     <path d="M795 199l27 18v166l-25 43Z" fill="#343932" stroke="#252923" stroke-width="3"/>
     <path d="M803 219l13 7m-13 5 13 7m-13 5 13 7m-13 5 13 7m-13 5 13 7m-13 5 13 7m-13 5 13 7m-13 5 13 7m-13 5 13 7" stroke="#141b18" fill="none" stroke-width="2.6" data-reel-vents/>
     <path d="M348 189Q352 183 363 183H782Q798 185 803 197v231l-11 14H346V199Z" fill="url(#reel-enamel)" stroke="#2b2a26" stroke-width="4"/>
     ${polish?'<path d="M347 185h453v259H347Z" fill="url(#reel-metal)" clip-path="url(#reel-shell-clip)" opacity=".55" style="mix-blend-mode:soft-light"/>':""}
     <path d="M354 193q54-5 126-4h279q20 0 29 5m-436 12v216m5 14h432" stroke="#aea087" fill="none" opacity=".59" stroke-width="1.3"/>
     <path d="M382 396q-24-2-26-29V222q0-23 20-24 177-12 358 0 26 1 27 23l-2 144q-5 28-27 29Z" fill="#18221d" stroke="#323830" stroke-width="5"/>
     <path d="${tube}" fill="url(#reel-glass)" stroke="#738172" stroke-width="2.1" data-reel-glass-gasket/>
     <g clip-path="url(#reel-vacuum-clip)" data-reel-optical-layer>
       <g data-reel-screen-contents transform="translate(393 207) scale(1.15 .96)">${rack(s.feed,StilledReel.visible(s,e),true,q)}</g>
       <path d="${tube}" fill="url(#reel-phosphor)" data-reel-phosphor-plane pointer-events="none"/>
       ${polish?'<path d="M368 206h382v185H369Z" fill="url(#reel-lines)" opacity=".66" pointer-events="none"/><path data-reel-specular d="M373 228Q529 189 711 212L582 220Q466 218 377 240Z" fill="url(#reel-glint)" pointer-events="none"/>':""}
       ${high?'<path d="M376 248q3-13 14-17m-10 58 5-14M731 369l5-13m-344 23h6" fill="none" stroke="#a4ac91" opacity=".37" stroke-width="1.4" pointer-events="none"/>':""}
     </g>
     ${polish?'<g data-reel-casing-wear pointer-events="none"><path d="M358 204l11-8 32-3 44 1m-85 2 6 1m383-8 36 7 13 12m-12 205 7-1 3-8M360 428l20 1 4 4 65 1" fill="none" stroke="#bbaa8f" stroke-width=".85" opacity=".62"/><path d="M372 193l5 3 6-1 5 2m402 206 4 3-1 9m-56 23 12-3 5 2" fill="none" stroke="#463226" stroke-width="1.65" opacity=".77"/></g>':""}
     ${bolts(347,186,452,258)}
     <path d="M791 220v132m-12-99h7m-7 16h7m-7 18h7m-7 17h7m-7 18h7m-7 18h7" stroke="#948169" fill="none" opacity=".64"/>
     <circle cx="779" cy="397" r="7.2" fill="#21271f" stroke="#79735b" stroke-width="1.3"/><circle cx="779" cy="397" r="3.3" fill="#a8bb88"/>
   </g>`;
 }
 function scene(room,s,e,hs,quality){
   let art="",buttons="";
   function add(id,x,y,w,h,label,markup){
     art+='<g id="v_reel-'+id+'">'+markup+'</g>';
     buttons+=hs("reel-"+id,x,y,w,h,label,"v_reel-"+id);
   }
   const door=(id,x,y,w,h,label)=>add(id,x-6,y-6,w+12,h+12,label,
     '<g data-wall-frame="'+[x-7,y-7,w+14,h+7].join(",")+'">'+opening(x,y,w,h,id==="home"?"sill":id)+'</g>');
   const lamp=room==="reelbooth"?589:718;
   art+=FixtureLight.hang("reel-lamp",lamp,170,{wide:.81,roof:84,enamel:"#6e5240",spill:[lamp,421,229]});
   if(room==="reelbooth"){
     art+=`<g data-reel-table-spill pointer-events="none">
       <path d="M364 603q59-15 117-9l98 21 33-2 26 7-42 11-71-4-47 8-54-4-37 6-38-11Z" fill="#252026" opacity=".73"/>
       <path d="M390 618l38-15 20 4 24-4 49 14 26 4-24 6-59-6-30 6-33 1Z" fill="#50292a" opacity=".76"/>
       <path d="M467 616l22-1 28 8m-109-3 23-8 13 1" stroke="#93564b" stroke-width="1.05" fill="none" opacity=".78"/>
       <path d="M712 603l25-20 35-2 11-7 38 11-6 15-41 11-20-5-16 5Z" fill="#1f1e20" opacity=".67"/>
       <path d="M708 598l22-15 32-3 16-8 38 10-10 14-34 11-21-9-15 10Z" fill="#675c4d" stroke="#34302c" stroke-width="1.8"/>
       ${quality==="low"?"":'<path d="M724 594q29-13 46-12l13-6 23 8m-46 14 14 3 20-9m-61 6 9-3" fill="none" stroke="#a29478" opacity=".72"/><path d="M729 596l11 3-8 3m49-17 4 5 7-5" fill="none" stroke="#765047" stroke-width="1.4"/>'}
     </g>`;

     door("home",168,214,143,283,"Return to the true sill");
     door("bay",966,202,150,295,"Step into the filmed relay bay");
     art+='<defs><clipPath id="reel-oak-clip"><path d="M342 478h573l26 52H327Z"/></clipPath></defs><ellipse cx="626" cy="615" rx="340" ry="28" fill="#211e20" opacity=".68"/>'+
      '<path d="M342 478h573l26 52H327Z" fill="#594b3c" stroke="#383134" stroke-width="7"/>'+
      (quality==="low"?"":'<image data-reel-oak href="art/reel-cabinet/oak-'+quality+'.webp" x="329" y="474" width="616" height="61" clip-path="url(#reel-oak-clip)" preserveAspectRatio="none" opacity=".59" style="mix-blend-mode:soft-light" pointer-events="none"/>')+
      '<path d="M329 528h613v22H329Z" fill="#382e2c"/><path d="M345 545h26l-4 65h-24Zm535 0h27l8 65h-24Z" fill="#504239" stroke="#2d2727" stroke-width="6"/>'+
      '<path d="M337 497h583m-596 17h610M353 558v40m541-39 5 40" stroke="#877054" stroke-width="3" opacity=".52"/>'+
      '<ellipse cx="577" cy="499" rx="211" ry="13" fill="#262425" opacity=".48"/><ellipse cx="870" cy="508" rx="59" ry="9" fill="#262425" opacity=".53"/>';
     // A screw-mounted lead feeds the chassis, not the glass.
     art+='<path d="M761 284h124v-96q0-11 13-11h56m-200 225q89 61 98 78" fill="none" stroke="#2a2829" stroke-width="9"/>'+
      '<path d="M761 282h124v-94q0-10 13-10h56" stroke="#51463b" stroke-width="3" fill="none"/>'+
      cameraCabinet(s,e,quality)+
      '<path d="M394 447h317l31 42H370Z" fill="#443832" stroke="#2b2525" stroke-width="6"/><path d="M381 485h349l8 10H369Z" fill="#302726" stroke="#5c4a3b" stroke-width="3"/>'+
      '<path d="M395 479h49m237 0h42" stroke="#a18d65" opacity=".45" stroke-width="3"/>';
     for(const i of choices){
       const x=397+i*114;
       add("feed-"+i,x-19,405,86,41,"Show "+names[i]+" camera"+(s.feed===i?", selected":""),
        box(x-13,406,66,34,s.feed===i?"#75664d":"#48433a")+
        '<path d="M'+(x-9)+' 409h58m-60 31h60" stroke="#9f8f72" stroke-width="1.3" opacity=".55"/>'+
        '<circle cx="'+(x+20)+'" cy="423" r="12.6" fill="'+(s.feed===i?'#4d4e3b':'#2f342e')+'" stroke="#8f8061" stroke-width="1.2"/>'+
        mark(i,x+20,423,.77,s.feed===i?"#f5d896":"#b29e7c"));
     }
     add("switch",749,228,51,151,s.late?"Show the earlier frame":"Show the later frame",
       box(770,244,17,113,"#282829","#716550")+'<path d="M778 261v78" stroke="#b0a078" stroke-width="3"/>'+
       '<path data-reel-lever d="M764 '+(s.late?325:258)+'h29v20h-29Z" fill="#9c7f56" stroke="#41382e" stroke-width="4"/>'+
       '<path d="M769 '+(s.late?353:284)+'h18" stroke="#daa86d" stroke-width="2"/>');
     art+='<rect x="382" y="207" width="356" height="186" fill="none" role="img" aria-label="'+(s.late?"Later":"Earlier")+' frame: '+name(s.feed,StilledReel.visible(s,e))+'" data-reel-frame="'+(s.late?"late":"early")+'" data-reel-feed="'+s.feed+'"/>';
     add("print",802,380,138,136,s.filed?"The print is filed":"Run the witness print",
       box(813,393,117,118,"#5e4b39")+bolts(813,393,117,118)+
       '<path d="M824 442h94v27h-94Z" fill="#232523" stroke="#9e8058" stroke-width="4"/>'+
       '<path d="M842 491h56m-53-5h47" stroke="#c29268" stroke-width="3"/>'+
       (s.filed?'<path d="M833 456h74v38h-74Z" fill="#bda47a" stroke="#544234" stroke-width="3"/><path d="M843 478h46m-46 7h32" stroke="#7d5640" stroke-width="2"/>':
        s.sample?mark(s.sample.feed,870,430,.98,p[s.sample.feed]):'<path d="M853 427h34" stroke="#6c6054" stroke-width="4"/>'));
   }else{
     door("booth",168,215,143,282,"Return to the reel booth");
     const alibi=BacklitAlibiRoom.fromBay(hs);art+=alibi.art;buttons+=alibi.hot;
     art+='<path d="M342 240h813v270H342Z" fill="url(#reel-practical)"/><path d="M309 527h861l22 32H291Z" fill="#6b5846" stroke="#3c2f2a" stroke-width="7"/>'+
       '<path d="M304 563h874v20H304Zm41 11h23v47h-23Zm775 0h22v47h-22Z" fill="#4b3c34"/>';
     for(const i of choices){
       const x=286+i*292;
       art+='<ellipse cx="'+(x+140)+'" cy="539" rx="126" ry="13" fill="#2a2525" opacity=".51"/><g data-reel-rack="'+i+'" role="img" aria-label="'+name(i,e.actual[i])+'" transform="translate('+x+' 319) scale(.92 1.17)">'+rack(i,e.actual[i],false,quality)+'</g>'+
         '<path d="M'+(x+31)+' 516h10l-4 18h-10Zm204 0h10l5 18h-10Z" fill="#433631" stroke="#2b2929" stroke-width="3"/>';
       const z=x+39+e.actual[i]*71.8;
       const strip='<path d="M'+z+' 525h50l18 15h-56Z" fill="'+(s.sample?.feed===i?"#625547":"#b5a07d")+'" stroke="#4e382f" stroke-width="3"/>'+
         mark(i,z+27,533,.45,p[i]);
       if(s.filed)art+=strip;
       else add("sample-"+i,x+38,521,211,50,"Take the pressure strip from the "+name(i,e.actual[i]),strip);
     }
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-stilled-reel="'+room+'" data-door-wall="132,85,1148,497">'+base(room,quality)+
     '<g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+buttons+'</g></svg>';
 }
 return {scene,opening};
})();
