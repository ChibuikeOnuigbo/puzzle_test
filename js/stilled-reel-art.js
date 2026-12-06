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
 function rack(i,slot,mono){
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
     '<g data-reel-position="'+slot+'" transform="translate('+X+' 134)"><ellipse cy="10" rx="23" ry="6" fill="#171e1b" opacity=".77"/>'+
     '<path d="M-20 6v-25q2-20 19-21 19 0 20 19v27Z" fill="'+holder+'" stroke="#202626" stroke-width="4"/>'+
     '<path d="M-15 2v-21q4-16 14-15" fill="none" stroke="'+hu+'" stroke-width="3" opacity=".74"/>'+mark(i,0,-14,.76,hu)+'</g>';
 }
 const name=(i,slot)=>names[i]+" rack, weight at the "+slots[slot];
 const base=(room,quality)=>'<defs><radialGradient id="reel-wash"><stop stop-color="#53493f"/><stop offset="1" stop-color="#25282a"/></radialGradient>'+
   '<linearGradient id="reel-floor" x2="0" y2="1"><stop stop-color="#423b37"/><stop offset="1" stop-color="#242122"/></linearGradient>'+
   '<pattern id="reel-plaster" width="288" height="288" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="288" height="288"/></pattern>'+
   '<radialGradient id="reel-glass"><stop stop-color="#4b6256"/><stop offset=".7" stop-color="#354b42"/><stop offset="1" stop-color="#1b2825"/></radialGradient>'+
   '<linearGradient id="reel-enamel" x2=".16" y2="1"><stop stop-color="#706452"/><stop offset=".29" stop-color="#50493f"/><stop offset="1" stop-color="#2b2627"/></linearGradient>'+
   (quality==="low"?"":'<pattern id="reel-metal" width="136" height="115" patternUnits="userSpaceOnUse"><image href="art/warm-workroom/rust-'+quality+'.webp" width="136" height="115"/></pattern>')+
   '<pattern id="reel-lines" width="7" height="5" patternUnits="userSpaceOnUse"><path d="M0 4h7" stroke="#17201d" opacity=".41"/></pattern>'+
   '<radialGradient id="reel-practical" cx=".5" cy=".3" r=".65"><stop stop-color="#be9161" stop-opacity=".25"/><stop offset="1" stop-color="#d69252" stop-opacity="0"/></radialGradient></defs>'+
   '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#26262a"/><path d="M132 85h1016v410H132Z" fill="url(#reel-wash)"/>'+
   '<path d="M132 85h1016v410H132Z" fill="url(#reel-plaster)" opacity=".48" style="mix-blend-mode:soft-light"/><path d="M132 496h1016l132 224H0Z" fill="url(#reel-floor)"/>'+
   '<path d="M132 497h1016m-1043 45h1069m-1117 79h1167M402 497 321 720m232-223-22 223m194-223 22 223m131-223 81 223" fill="none" stroke="#2c292b" stroke-width="5"/>'+
   '<path d="M135 475h1010v22H135Z" fill="#353230" stroke="#635449" stroke-width="3"/><path d="M155 177h971M151 181v270m979-273v274" stroke="#483b31" stroke-width="9" fill="none"/>'+
   '<path d="M'+(room==="reelbooth"? "442":"606")+' 84v41h76" stroke="#554839" stroke-width="6" fill="none"/></g>';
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
     door("home",168,214,143,283,"Return to the true sill");
     door("bay",966,202,150,295,"Step into the filmed relay bay");
     art+='<ellipse cx="626" cy="615" rx="340" ry="28" fill="#211e20" opacity=".68"/>'+
      '<path d="M342 478h573l26 52H327Z" fill="#5e5344" stroke="#383134" stroke-width="7"/>'+
      '<path d="M329 528h613v22H329Z" fill="#382e2c"/><path d="M345 545h26l-4 65h-24Zm535 0h27l8 65h-24Z" fill="#504239" stroke="#2d2727" stroke-width="6"/>'+
      '<path d="M337 497h583m-596 17h610M353 558v40m541-39 5 40" stroke="#877054" stroke-width="3" opacity=".52"/>'+
      '<ellipse cx="577" cy="499" rx="211" ry="13" fill="#262425" opacity=".48"/><ellipse cx="870" cy="508" rx="59" ry="9" fill="#262425" opacity=".53"/>';
     // A screw-mounted lead feeds the chassis, not the glass.
     art+='<path d="M761 284h124v-96q0-11 13-11h56m-200 225q89 61 98 78" fill="none" stroke="#2a2829" stroke-width="9"/>'+
      '<path d="M761 282h124v-94q0-10 13-10h56" stroke="#51463b" stroke-width="3" fill="none"/>'+
      box(344,190,458,258,"#241f21")+box(347,185,453,259,"url(#reel-enamel)")+
      (quality==="low"?"":'<rect x="352" y="189" width="441" height="249" rx="3" fill="url(#reel-metal)" opacity=".48" style="mix-blend-mode:soft-light"/>')+
      '<path d="M352 192h439m-438 2v244m1 2h442" fill="none" stroke="#b39b74" opacity=".49" stroke-width="1.5"/>'+
      '<path d="M377 393q-14-4-14-15V216q2-15 17-15h359q15 2 16 12v169q-2 16-18 16Z" fill="#202722" stroke="#2e342a" stroke-width="4"/>'+
      '<path d="M382 389q-15-5-15-15V219q2-14 15-14h351q13 2 15 14v151q-3 19-18 19Z" fill="url(#reel-glass)" stroke="#636f5e" stroke-width="2"/>'+
      bolts(347,186,452,258)+
      '<g data-reel-screen-contents transform="translate(383 206) scale(1.17 1.02)">'+rack(s.feed,StilledReel.visible(s,e),true)+'</g>'+
      (quality==="low"?"":'<path d="M377 212h359v174H377Z" fill="url(#reel-lines)" pointer-events="none"/><path d="M380 235q166-50 352-12m-325-8q39-13 112-10" stroke="#b7c3a7" opacity=".20" stroke-width="3" fill="none"/>')+
      '<path d="M394 447h317l31 42H370Z" fill="#443832" stroke="#2b2525" stroke-width="6"/><path d="M381 485h349l8 10H369Z" fill="#302726" stroke="#5c4a3b" stroke-width="3"/>'+
      '<path d="M395 479h49m237 0h42" stroke="#a18d65" opacity=".45" stroke-width="3"/>';
     for(const i of choices){
       const x=397+i*114;
       add("feed-"+i,x-19,405,86,41,"Show "+names[i]+" camera"+(s.feed===i?", selected":""),
        box(x-13,406,66,34,s.feed===i?"#75664d":"#48433a")+mark(i,x+20,423,.91,s.feed===i?"#f5d896":"#b29e7c"));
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
       art+='<ellipse cx="'+(x+140)+'" cy="539" rx="126" ry="13" fill="#2a2525" opacity=".51"/><g data-reel-rack="'+i+'" role="img" aria-label="'+name(i,e.actual[i])+'" transform="translate('+x+' 319) scale(.92 1.17)">'+rack(i,e.actual[i],false)+'</g>'+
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
