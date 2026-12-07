/* A borrowed threshold keeps its plate, shadow and moving cord on the jamb. */
"use strict";
const TetherArt=(()=>{
 const glyphs=["M-15 10l15-26 15 26Z","M-12-12h24v24h-24Z","M0-16l16 16-16 16-16-16Z"];
 const tint=["#b98e66","#9ca589","#a9889c"];
 const marks=["triangle","square","diamond"];
 const wear=(x,y,w,h,n=28,seed=9)=>'<g stroke-width="1.8" fill="none" opacity=".3">'+
   Array.from({length:n},(_,i)=>{
     const a=x+(i*(47+seed)+13)%w,b=y+(i*(37+seed)+17)%h;
     return '<path d="M'+a+' '+b+'l'+(3+i%10)+' '+(i%7-3)+'" stroke="'+(i%3?"#988372":"#1b171f")+'"/>';
   }).join("")+"</g>";
 function mark(i,x,y,size=1){return '<path transform="translate('+x+' '+y+') scale('+size+')" d="'+glyphs[i]+'" fill="'+tint[i]+'" stroke="#403335" stroke-width="1.5"/>';}
 const jaw='<path d="M2 57q25-46 75-42l28 21-30 21-26-13-16 20-31 29Z" fill="url(#tc-iron)" stroke="#332a2c" stroke-width="5"/><path d="M49 44l21-9 9 9m1-25 14 13" fill="none" stroke="#cfb294" stroke-width="4"/>';
 const swivel='<path d="M8 40l48-16 23 22-18 28-51 10Z" fill="url(#tc-brass)" stroke="#332a2c" stroke-width="5"/><circle cx="53" cy="47" r="13" fill="#4c453a" stroke="#bd9d75" stroke-width="5"/><path d="M23 55l12 17m-6-20 10 13" stroke="#c8ae89" stroke-width="3"/>';
 function door(x,y,w,h,i=-1,gone=false){
   const bottom=y+h,frame='M'+x+' '+bottom+'V'+(y+48)+'l30-48h'+(w-61)+'l31 48v'+(h-48)+'Z';
   const hole='M'+(x+14)+' '+bottom+'V'+(y+54)+'l23-34h'+(w-74)+'l24 34v'+(h-54)+'Z';
   const glyph=i<0?"":'<ellipse cx="'+(x+w/2)+'" cy="'+(y+62)+'" rx="24" ry="19" fill="#383238" stroke="#7c6154" stroke-width="3"/>'+mark(i,x+w/2,y+62,.66);
   const frameCord=i<0?"":'<path data-tether-slack="'+String(gone)+'" d="M'+(x+w-27)+' '+(y+81)+(gone?' v82':' q-33 29-16 73')+'" stroke="#ad8c6e" stroke-width="4" fill="none"/>';
   const shadow=gone?"":'<path d="M'+x+' '+(bottom-1)+'h'+w+'l49 41h-'+(w+23)+'Z" fill="#15151b" opacity=".53"/>';
   const rails=gone?"":'<path d="M'+(x+23)+' '+(bottom-32)+'h'+(w-47)+'m-'+(w-59)+'-19h'+(w-73)+'m-'+(w-85)+'-17h'+(w-98)+'" stroke="#61564e" stroke-width="4" opacity=".5"/>';
   const anchor='<path d="M'+(x+5)+' '+(bottom-8)+'V'+(y+48)+'l27-45h'+(w-63)+'l25 44v'+(h-54)+'" stroke="#ab9480" opacity=".51" stroke-width="3" fill="none"/>'+
     [x+10,x+w-12].map(xx=>'<circle cx="'+xx+'" cy="'+(bottom-16)+'" r="4" fill="#4a3b38" stroke="#b18b69" stroke-width="1.3"/>').join("");
   return '<g'+(i<0?"":' data-tether-door="'+i+'" data-tether-absent="'+String(gone)+'"')+'>'+shadow+
       '<path d="'+frame+'" fill="url(#tc-iron)" stroke="#393434" stroke-width="8"/><path d="'+hole+'" fill="'+(gone?'#182029':'url(#tc-void)')+'"/>'+rails+anchor+
       (gone?'':'<path d="M'+(x+15)+' '+(bottom-8)+'h'+(w-30)+'" stroke="#9c7d61" stroke-width="7"/>')+glyph+frameCord+'</g>';
 }
 function scene(room,s,l,model,hs,where){
   let art="",spots="",floor="";
   const tap=(id,x,y,w,h,label,body)=>{
     art+='<g id="v-tether-'+id+'">'+body+'</g>';if(where.enabled)spots+=hs("tether-"+id,x,y,w,h,label,"v-tether-"+id);
   };
   const route=(r,x,y,w,h,label,index=-1)=>{
     const gone=s.missing===r;
     if(where.link(r))tap("to-"+r,x,y,w,h,label,door(x,y,w,h,index,false));
     else art+=door(x,y,w,h,index,gone);
   };
   const tray=(x,y,w,h)=>'<path d="M'+x+' '+y+'h'+w+'l22 '+h+'h-'+(w+45)+'Z" fill="url(#tc-iron)" stroke="#59473d" stroke-width="6"/>'+
      '<path d="M'+(x-9)+' '+(y+h)+'h'+(w+17)+'" stroke="#a18b71" opacity=".55" stroke-width="4"/>';
   const ready=where.enabled&&s.tethers&&s.teeth&&s.reverseFace;
   if(room==="cross"){
     route("home",94,272,190,225,"Go back to the real transom sill");
     route("upper",330,187,167,220,"Take the upper catwalk");
     route("lower",794,317,169,211,"Follow the lower track");
     route("stairs",1007,218,174,246,"Follow the protected return stair");
     floor='<path d="M105 609l237-171 144-24 193 3 27-20v31l-230 29-114 14-179 162Z" fill="url(#tc-steel)" stroke="#403633" stroke-width="11"/>'+
       '<path d="M125 575l217-185 136-18 202 3m-486 122v41m76-105v43m72-103v43m69-49v43m70-46v48m100-44v38" fill="none" stroke="#806758" stroke-width="8"/>';
   }else if(room==="upper"||room==="lower"){
     const upper=room==="upper";
     route("cross",78,270,150,267,"Return to the crossing");
     route("fitting",1042,191,154,295,"Enter the fitting room");
     if(upper&&s.next>=2)route("dispatch",1055,502,135,155,"Enter the restored bay with the witness");
     for(let i=0;i<3;i++)route(model.bays[i],278+i*198,209,161,172,"Step down through the "+marks[i]+" doorway",i);
     const x=328,y=437,clr=upper?"#7f674b":"#6b6555";
     const marksBoard='<path d="M313 547l257-25 48 38-307 27Z" fill="#1e1b23" opacity=".67"/><path data-tether-comb="'+l.base+'" data-tether-teeth="'+l.teeth+'" data-tether-turn="'+Number(l.reverse)+'" d="M'+x+' '+y+'h234l21 120H305Z" fill="url(#tc-brass)" stroke="#4e3d36" stroke-width="7"/>'+
         '<path d="M329 465h219m-225 88h238" stroke="#c4a681" opacity=".3" stroke-width="3"/>'+
        wear(330,452,210,95,48,13)+
        [0,1,2].map(i=>'<ellipse cx="'+(x+37+i*81)+'" cy="475" rx="21" ry="16" fill="#353036" stroke="#826952" stroke-width="3"/>'+mark(i,x+37+i*81,475,.67)).join("")+
        (upper?'<circle cx="'+(x+37+l.base*81)+'" cy="473" r="21" fill="none" stroke="#3d3029" stroke-width="4"/>'+
          Array.from({length:l.teeth},(_,i)=>'<path d="M'+(x+75+i*29)+' 529v19h18v-19Z" fill="#b9a074" stroke="#5e4b3d" stroke-width="3"/>').join(""):
          '<path d="'+(l.reverse?'M502 529H385l22-13m-22 13 22 13':'M385 529h117l-22-13m22 13-22 13')+'" fill="none" stroke="#ddc092" stroke-width="6"/>'+
          '<path d="M482 548h37l-7-5m7 5-7 5" fill="none" stroke="#d7ad74" stroke-width="3"/>');
     tap(upper?"teeth":"reverse",295,415,294,149,upper?"Examine the starting notch and teeth":"Examine which way the lower link turns",marksBoard);
     if(upper&&!s.tethers&&s.items.swivel==="upper")tap("swivel",277,572,154,92,"Take the marked swivel",'<g transform="translate(308 562) scale(.83)">'+swivel+'</g>');
     tap("cover",704,562,196,119,"Hide below the rail",'<path d="M720 571h166l12 92H704Z" fill="'+(s.covered?'#25232a':clr)+'" stroke="#3a3034" stroke-width="7"/>'+
         '<path d="M719 593h161m-150 29h139m-150 25h160" stroke="#312b2f" stroke-width="6"/>');
     if(ready){
       for(let i=0;i<3;i++){
         const xx=603+i*129;
         tap("shift-"+i,xx,426,119,108,"Use the tether on the "+marks[i]+" bay",
          '<path d="M'+xx+' 441h112l-6 96H'+(xx+5)+'Z" fill="url(#tc-iron)" stroke="#443539" stroke-width="6"/>'+
          '<path d="M'+(xx+7)+' 458h96m-91 69h78" stroke="#9a8067" opacity=".49" stroke-width="3"/>'+
          '<ellipse cx="'+(xx+54)+'" cy="485" rx="26" ry="22" fill="#36303a" stroke="#826451" stroke-width="4"/>'+
          '<path d="M'+(xx+56)+' 488l18 31" stroke="#695448" stroke-width="8"/>'+
          wear(xx+12,449,81,73,26,9+i)+mark(i,xx+54,483)+(s.missing===model.bays[i]?'<path d="M'+(xx+20)+' 514h72" stroke="#a86859" stroke-width="6"/>':''));
       }
       tap("restore",927,552,102,101,"Return the missing bay",
         '<path d="M942 560h71l4 84h-75Z" fill="url(#tc-brass)" stroke="#453636" stroke-width="6"/>'+
          '<path d="M992 604q-11-23-33-7h16m-16 0v-16" fill="none" stroke="#e0bc89" stroke-width="5"/>');
       if(s.fault)art+='<g data-tether-warning="'+s.fault+'" stroke="#c47760" stroke-width="6">'+
         Array.from({length:s.fault},(_,i)=>'<path d="M'+(621+i*28)+' 553l12-17"/>').join("")+"</g>";
     }
     if(upper)floor='<path d="M235 457l19-95h716l20 95Z" fill="url(#tc-steel)" opacity=".67"/>'+
        '<path d="M236 388h736m-718-24v70m174-70v62m175-62v62m171-62v60m164-60v70" stroke="#776049" stroke-width="9"/>';
     else floor='<path d="M239 588l318-219h112l-253 219m491 1L699 370h112l299 219" fill="none" stroke="#6f594c" stroke-width="12"/>';
   }else if(room==="fitting"){
     route("upper",104,252,176,271,"Return to the upper catwalk");
     route("lower",991,273,171,250,"Return to the lower track");
     art+='<path d="M459 356h367l44 165H422Z" fill="#503b33" stroke="#362e30" stroke-width="10"/>'+tray(449,378,383,92);
     if(!s.tethers&&s.items.jaw==="fitting")tap("jaw",533,254,200,105,"Take the sprung jaw",'<g transform="translate(560 237)">'+jaw+'</g>');
     if(!s.tethers&&s.items.jaw==="inventory"&&s.items.swivel==="inventory")tap("join",492,373,290,135,"Clip the sprung jaw around the swivel",
       '<g transform="translate(531 375)">'+jaw+'</g><g transform="translate(662 381)">'+swivel+'</g>');
     if(s.tethers)art+='<g transform="translate(581 395)">'+jaw+'<g transform="translate(34 17)">'+swivel+'</g></g>';
   }else if(room==="dispatch"){
     route("upper",93,272,174,240,"Return to the upper catwalk");
     art+=LongWardRoom.homeArt();spots+=LongWardRoom.homeSpot(hs);
     const document=tray(462,278,356,185)+'<path d="M490 323l285-28 18 123-274 25Z" fill="#b19a76"/>'+
       '<path d="M528 349l208-19m-196 49 185-17m-173 42 170-16" fill="none" stroke="#70614d" stroke-width="6"/>';
     if(s.items.witness==="dispatch")tap("proof",423,252,437,255,"Keep the room number from the returned witness",document);else art+=document;
   }else if(room==="stairs"){
     route("cross",87,249,175,267,"Return to the crossing");
     route("home",902,229,208,299,"Return to the transom via the stair");
     floor='<path d="M324 562l245-210h127l-178 210Z" fill="url(#tc-steel)" stroke="#4d4037" stroke-width="9"/>';
   }else{
     route("upper",96,264,172,260,"Go up to the fixed catwalk");
     route("lower",1008,264,170,260,"Return to the lower track");
     const ix=model.bays.indexOf(room);
     const display='<path d="M466 253h340l39 220H426Z" fill="url(#tc-iron)" stroke="#624c41" stroke-width="7"/>'+mark(ix,632,332,1.95)+
        '<path d="M489 395h284m-234 31h182" stroke="#918064" opacity=".57" stroke-width="5"/>';
     if(!s.note&&room===l.path[0]&&s.next>=2)tap("note",423,243,425,237,"Keep the caretaker’s strip from the room that returned",display);
     else art+=display;
   }
   art+=ClaimRoom.attached(room);spots+=ClaimRoom.attached(room,hs);
   const masonry=Array.from({length:7},(_,iy)=>{
     const y=184+iy*48;
     return '<path d="M122 '+y+'h1040" stroke="#302b32" opacity=".30" stroke-width="4"/>'+
       Array.from({length:9},(_,ix)=>'<path d="M'+(158+ix*116+(iy%2?33:0))+' '+y+'v44" stroke="#3d3437" opacity=".34" stroke-width="3"/>').join("");
   }).join("");
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-tether-room="'+room+'" data-tether-phase="'+s.next+'"><defs>'+
      '<linearGradient id="tc-wall" x2=".2" y2="1"><stop stop-color="#25252b"/><stop offset=".59" stop-color="#635043"/><stop offset="1" stop-color="#2d282b"/></linearGradient>'+
      '<linearGradient id="tc-iron" x2=".14" y2="1"><stop stop-color="#897363"/><stop offset=".31" stop-color="#554c49"/><stop offset="1" stop-color="#343139"/></linearGradient>'+
      '<linearGradient id="tc-brass" x2=".3" y2="1"><stop stop-color="#ab8e68"/><stop offset=".36" stop-color="#6e604e"/><stop offset="1" stop-color="#3e3837"/></linearGradient>'+
      '<radialGradient id="tc-void" cx=".57" cy=".82" r=".75"><stop stop-color="#383133"/><stop offset=".62" stop-color="#222027"/><stop offset="1" stop-color="#171821"/></radialGradient>'+
      '<radialGradient id="tc-light"><stop stop-color="#bf955c" stop-opacity=".41"/><stop offset="1" stop-color="#e5b678" stop-opacity="0"/></radialGradient>'+
      '<pattern id="tc-steel" width="288" height="288" patternUnits="userSpaceOnUse"><image href="art/tether-court/checker-steel.webp" width="288" height="288"/></pattern></defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#262326"/><path d="M91 149l113-82h860l133 76v391l-77 45H150l-59-61Z" fill="url(#tc-wall)"/>'+
      '<path d="M110 720l67-156h948l70 156Z" fill="#4e4640"/><path d="M110 720l67-156h948l70 156Z" fill="url(#tc-steel)" opacity=".28"/>'+
      masonry+wear(134,178,990,360,130,17)+
      '<path d="M91 149l113-82h860l133 76m-1084 36 101-59h836l133 64M134 665h1020" fill="none" stroke="#383030" stroke-width="13"/>'+
      '<ellipse cx="609" cy="313" rx="347" ry="198" fill="url(#tc-light)"/>'+
      '<path d="M610 116v58" stroke="#2e2929" stroke-width="5"/><path d="M587 175h47l-7 29h-32Z" fill="url(#tc-brass)" stroke="#362829" stroke-width="4"/>'+
      '<path d="M600 179v15m9-15v20m10-20v17" stroke="#c9ae7a" stroke-width="3"/><path d="M597 174l6-25h17l7 25" stroke="#292427" stroke-width="6" fill="none"/>'+floor+'</g>'+
      '<g id="layer-mid">'+art+'</g><g id="layer-front"><g data-tether-watcher visibility="hidden">'+
      '<ellipse rx="33" ry="8" fill="#1d181b"/><path d="M-29 0l3-35 9-24 3-22 19-18 16 13 3 37 17 48H22L8-35-1 0Z" fill="#3a282e"/>'+
      '<path d="M-8-81l16-8 10 15-16 15Z" fill="#9a7866"/><path d="M-2-77h6m4 0h5" stroke="#302831" stroke-width="4"/><path d="M-15-49l19-8 12 14-1 20 10 11-12-5-13-23-8 23m21-66 4 6" fill="#63505a"/><path d="M2-62l11-4-5 8 2 9-6 2-1-9" fill="#743f40"/></g></g><g id="hotspots">'+spots+'</g></svg>';
 }
 const homeArt=()=>'<g id="v-tether-enter">'+door(843,238,137,243)+'</g>';
 return {scene,homeArt,marks};
})();
