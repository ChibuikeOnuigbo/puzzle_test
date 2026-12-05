/* Own illustration: signs on masonry, joinery and furniture kept on the scene floor. */
"use strict";
const ChimeArt=(()=>{
 const opts={arch:false,stone:"#77624c",wood:"#604735"};
 const floor="chimehall",foyer="chimefoyer",landing="chimelanding",press="chimepress",tether="chimetether";
 const small={x:619,y:316,width:88,height:166};
 const doors=[{x:277,y:202,width:160,height:298},{x:554,y:202,width:160,height:298},{x:831,y:202,width:160,height:298}];
 const timeRead=c=>c?'<g transform="translate(605 83)" data-chime-seconds="" data-remaining="'+c.remaining.toFixed(3)+'" role="timer" aria-label="Service chime: '+Math.ceil(c.remaining)+' seconds left">'+
   '<path d="M0 0h72v67H0Z" fill="#63523d" stroke="#a38861" stroke-width="4"/><circle cx="36" cy="33" r="24" fill="#342f2f" stroke="#c4a578" stroke-width="3"/>'+
   '<text x="36" y="41" fill="#f3d9a7" text-anchor="middle" font-size="22" font-family="monospace">'+Math.ceil(c.remaining)+'</text></g>':"";
 const cue=(x,y,msg)=>'<g data-chime-cue="'+msg+'" transform="translate('+x+' '+y+')">'+
   '<path d="M0 0h159v50H0Z" fill="#2e2a2b" stroke="#705d4c" stroke-width="4"/>'+
   '<circle cx="9" cy="9" r="2" fill="#a68b61"/><circle cx="149" cy="9" r="2" fill="#a68b61"/>'+
   '<text x="79" y="31" fill="#d8be92" font-family="serif" font-size="19" text-anchor="middle">'+msg+'</text></g>';
 const rhythm=(p,x,y,spacing=21)=>{
  const beats=p==="single then pair"?[0,2,3]:[0,1,3];
  return beats.map(n=>'<circle cx="'+(x+n*spacing)+'" cy="'+y+'" r="5.5" fill="#c8ab79" stroke="#544535" stroke-width="2"/>').join("");
 };
 function card(wear,knock){
   const left=wear==="left";
   return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Wear at the '+wear+' side. Return tap: '+knock+'." viewBox="0 0 310 119" data-chime-card="">'+
    '<path d="M3 5h304v110H3Z" fill="#534738" stroke="#a8956e" stroke-width="4"/><path d="M25 36h260v25H25Z" fill="#a39879" stroke="#383028" stroke-width="4"/>'+
    '<path d="M'+(left?34:231)+' 52h46" stroke="#e1c38a" stroke-width="6"/><path d="M'+(left?34:231)+' 56h46" stroke="#514536" stroke-width="2"/>'+
    rhythm(knock,110,88,24)+'</svg><p>'+wear[0].toUpperCase()+wear.slice(1)+'-side wear. '+knock[0].toUpperCase()+knock.slice(1)+'.</p>';
 }
 function observation(kind,route){
   const wear=route.wear,knock=route.knock;
   if(kind==="sill")return '<p data-chime-observation="sill" data-wear="'+wear+'">The '+wear+' edge is worn. '+(route.live?'The sill casts a shadow.':'No threshold shadow.')+'</p>'+
     '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 82" aria-hidden="true"><path d="M15 29h251l15 32H4Z" fill="#826b51" stroke="#493a31" stroke-width="4"/>'+
     '<path d="M'+(wear==="left"?29:214)+' 52h42" stroke="#ccb27d" stroke-width="5"/>'+
     (route.live?'<path d="M14 62h267l-81 15H33Z" fill="#251f24"/>':"")+'</svg>';
   return '<p data-chime-observation="tap" data-knock="'+knock+'">The return tap is '+knock+'. '+(route.live?'The cord pulls.':'The cord stays slack.')+'</p>'+
     '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 91" aria-hidden="true"><path d="M11 6h39v78H11Z" fill="#7d634b" stroke="#392e2d" stroke-width="4"/>'+
     '<path d="M42 14'+(route.live?'q20 16 21 49':'v49')+'" fill="none" stroke="#cbad79" stroke-width="3"/>'+rhythm(knock,116,54,28)+'</svg>';
 }
 function pressArt(hidden,q){
  return '<g data-chime-press=""><ellipse cx="733" cy="557" rx="246" ry="21" fill="#231d21" opacity=".58"/><ellipse cx="571" cy="561" rx="25" ry="6" fill="#211b1f" opacity=".9"/><ellipse cx="934" cy="560" rx="26" ry="6" fill="#211b1f" opacity=".9"/>'+
   '<path d="M520 381l67-41h298l72 42-4 28H525Z" fill="#6b5545" stroke="#352c2a" stroke-width="7"/>'+
   '<path d="M541 407l17 153h30l14-153m309 0 10 152h34l-3-152" fill="#5b4840" stroke="#352b2d" stroke-width="7"/>'+
   '<path d="M589 374v-67m285 67v-67M568 305h326" stroke="#80654d" stroke-width="14"/>'+
   '<path d="M581 305h303" stroke="#a08462" stroke-width="5"/>'+
   '<rect x="596" y="315" width="275" height="35" rx="13" fill="#665043" stroke="#332c2d" stroke-width="5"/>'+
   '<path d="M598 324h267" stroke="#9f805c" stroke-width="4"/><path d="M590 442h312M585 529h339" fill="none" stroke="#342929" stroke-width="7"/>'+
   '<path d="M602 429h273l45 87-132-26-81 21-103-25Z" fill="'+(hidden?"#423832":"#827363")+'" stroke="#53463d" stroke-width="5"/>'+
   '<path d="M609 436l7 44m49-46 11 52m41-49 19 53m42-53 26 48m27-48 31 48" fill="none" stroke="#b09675" stroke-opacity=".56" stroke-width="4"/>'+
   (q!=="low"?Array.from({length:q==="high"?15:7},(_,i)=>'<path d="M'+(606+i*17)+' '+(325+i%13)+'l18 '+(i%3-1)+'" stroke="#b29973" stroke-width="1" opacity=".37"/>').join(""):"")+
   '<circle cx="879" cy="331" r="19" fill="#4e4340" stroke="#a28661" stroke-width="5"/><path d="M877 330l44-14 15 13" fill="none" stroke="#8d765c" stroke-width="6" stroke-linecap="round"/></g>';
 }
 function draw(hs,room,state){
   let mid="",spots="";
   const {snap,clock,closed,mat,actual,completed}=state;
   const q=Settings.get("quality"),density=q==="high"?51:q==="medium"?20:0;
   const add=(id,x,y,w,h,label,art)=>{
     mid+='<g id="v_chime-'+id+'">'+art+'</g>';
     spots+=hs("chime-"+id,x,y,w,h,label,"v_chime-"+id);
   };
   const door=(id,b,label,over={})=>{
     mid+=RoomArt.threshold("chime-"+id,b,{...opts,...over});
     if(label)spots+=RoomArt.doorHit(hs,"chime-"+id,b,label);
   };
   if(room===foyer){
     mid+=cue(826,258,snap?"RETURN":"LET’S PLAY");
     door("back",{x:105,y:213,width:141,height:287},"Return to the original service stairs",{leaf:false,receiving:"servicepassage"});
     add("ring",525,272,229,245,snap?(snap.failed?"Return to the fixed tether":"Resume the same chime attempt"):"Ring the service chime",
       '<ellipse cx="633" cy="509" rx="120" ry="15" fill="#2a2326" opacity=".62"/><path d="M596 238h73v23h-73Z" fill="#8d704e" stroke="#3b322d" stroke-width="5"/><path d="M633 260v49" stroke="#b49a68" stroke-width="7"/>'+
       '<path d="M590 362q20-5 21-39 4-24 22-24 27 0 30 25 4 31 25 38Z" fill="#a78a57" stroke="#5b4735" stroke-width="5"/>'+
       '<path d="M604 348h69m-52 27h27m-15 8v61q13 20 1 44" stroke="#c9af7e" stroke-width="7" fill="none"/>');
     add("card",833,334,144,93,"Inspect the joined service sight card",'<path d="M845 348h116v60H845Z" fill="#89836e" stroke="#453a33" stroke-width="5"/><path d="M860 374h25v16h-25Zm44-10h42v23h-42Z" fill="#312b2a"/>');
     if(!snap)add("panel",905,541,230,64,"Use the alternate panel view before arming",'<path d="M907 547h210l17 41H897Z" fill="#6d5948" stroke="#453832" stroke-width="4"/><path d="M946 566h136" stroke="#b7a07c" stroke-width="3"/>');
   }else if(room===floor){
     door("foyer",{x:46,y:280,width:114,height:220},"Step back to the fixed chime foyer",{leaf:false});
     mid+=timeRead(clock)+cue(1036,179,"ESCAPE :)");
     doors.forEach((b,i)=>{
       const seen=snap?.inspect?.[i]||0,r=mat[i],{x,y,width:w}=b, end=x+w;
       const id="cross-"+i;
       door(id,b,null,{open:false});
       spots+=hs("chime-"+id,x+14,y+32,w-38,249,"Lift door "+(i+1)+" and cross","v_chime-"+id);
       const sx=r.wear==="left"?x+20:end-54;
       const sill=(seen&1)?'<path data-chime-wear="'+i+'" d="M'+sx+' 506h33" stroke="#c1a477" stroke-width="5"/>'+
       (r.live?'<path data-chime-sill-shadow="'+i+'" d="M'+(x+11)+' 510h142l-31 20h-115Z" fill="#282029" opacity=".9"/>':""):"";
       add("sill-"+i,x-4,500,w+9,57,"Inspect the stone sill of door "+(i+1),'<path d="M'+(x-5)+' 511h'+(w+10)+'" stroke="#8b7357" stroke-width="4" opacity=".62"/>'+sill);
       const cord=(seen&2)?'<path data-chime-cord="'+(r.live?"pulled":"slack")+'" d="M'+(end+15)+' 257'+(r.live?'q-11 39 10 77':'v77')+'" fill="none" stroke="#b49b77" stroke-width="3"/>'+
        rhythm(r.knock,end+2,380,9):"";
       add("tap-"+i,end+3,243,54,161,"Tap door "+(i+1)+" jamb",'<path d="M'+(end+12)+' 256v85" stroke="#8f7a60" stroke-width="3"/><circle cx="'+(end+16)+'" cy="355" r="7" fill="#94794f"/>'+cord);
     });
     add("card",546,575,174,69,"Check the sight card; pauses the chime",'<path d="M556 632l25-35h104l26 35Z" fill="#282224" opacity=".56"/><path d="M559 625l24-34h103l22 34Z" fill="#827963" stroke="#443832" stroke-width="4"/><path d="M583 600h23v12h-31Zm55 0h35l11 12h-46Z" fill="#302a27"/>');
   }else if(room===landing){
     const box={x:161,y:196,width:168,height:304};
     door("linen-leaf",box,null,{hinge:"right",open:!closed,moving:RoomArt.consume("chime-linen-leaf")});
     if(!closed)spots+=hs("chime-latch",172,236,146,233,"Pull the linen door shut and fasten its latch","v_chime-linen-leaf");
     mid+=timeRead(clock);
     mid+=pressArt(false,q);
     if(closed)door("walk",{x:1047,y:234,width:151,height:266},"Go round the linen press",{leaf:false});
     else mid+='<path d="M1035 416l153 2m-146 13h141" stroke="#594438" stroke-width="5" opacity=".48"/>';
   }else if(room===press){
     mid+=completed?"":timeRead(clock);
     mid+='<path d="M910 259h307v201H910Z" fill="#544a43" stroke="#3f3532" stroke-width="7"/><path d="M925 319h277m-277 78h277m-267 56V271m257 181V270" stroke="#8e7457" stroke-width="5"/><path d="M944 311h92v-22h-92Zm124 79h115v-16h-115Z" fill="#96907a" opacity=".52"/>';
     add(completed?"linen":"hide",316,360,525,280,completed?"Go into the Linen Room":"Hide behind the heavy linen press",
       '<g transform="translate(1402 65) scale(-1.12 1.0)" data-chime-press-view="rear">'+pressArt(true,q)+'</g>');
     if(actual===press&&completed)door("linen-passage",{x:1040,y:236,width:149,height:264},null,{leaf:false});
   }else{
     mid+='<path d="M384 140h481v366H374Z" fill="#1c1920" stroke="#615647" stroke-width="9"/>'+
      '<path d="M808 184h35v322h-35Z" fill="#59473d" stroke="#312928" stroke-width="5"/>'+
      '<path d="M818 332q-111 36-168 101-26 37-143 82l-106 41" fill="none" stroke="#c0a075" stroke-width="5" data-chime-fixed-tether=""/>';
     if(actual===tether)add("retreat",341,442,218,121,"Follow the fixed tether back to the service clock",'<path d="M352 546q93-61 174-56" fill="none" stroke="#9e8664" stroke-width="5"/><circle cx="403" cy="518" r="9" fill="#b4956c"/>');
     else if(state.linked(actual,tether))add("recover",341,442,218,121,"Step onto the fixed tether",'<path d="M355 530h175" stroke="#a98b63" stroke-width="5"/>');
   }
   if(!spots&&state.linked(actual,"servicepassage"))door("back",{x:75,y:253,width:140,height:247},"Return to the service passage",{leaf:false});
   const texture=density?'<pattern id="chime-plaster" width="341" height="341" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="341" height="341"/></pattern>':"";
   const specks=Array.from({length:density},(_,i)=>'<path d="M'+(41+i*149%1190)+' '+(104+i*51%499)+'l'+(4+i%19)+' '+(i%5-1)+'"/>').join("");
   return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-chime-room="'+room+'"><defs>'+texture+
    '<linearGradient id="chime-wall" x2="0" y2="1"><stop stop-color="#302a2b"/><stop offset="1" stop-color="#63574a"/></linearGradient></defs>'+
    '<g id="layer-back"><rect width="1280" height="720" fill="url(#chime-wall)"/><path d="M0 497h1280v223H0Z" fill="#453a36"/>'+
    (texture?'<path d="M0 86h1280v413H0Z" fill="url(#chime-plaster)" style="mix-blend-mode:multiply" opacity=".39"/>':"")+
    '<path d="M0 181h1280M0 493h1280M0 513h1280M0 582h1280M0 651h1280M111 720l347-209m3 209 110-209m256 209-96-209m405 209-281-209" stroke="#3b322f" fill="none" stroke-width="5"/><g stroke="#b19779" opacity=".22">'+specks+'</g>'+
    FixtureLight.hang("service-hall-practical",room===landing?739:473,151,{enamel:"#66604f",wide:.83,roof:73,spill:[room===landing?739:473,481,243]})+
    '</g><g id="layer-mid">'+mid+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
 }
 return {small,opts,card,observation,draw};
})();
