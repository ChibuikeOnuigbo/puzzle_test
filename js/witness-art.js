/* Original ward fixtures. The marks and buttons move with the plate they belong to. */
"use strict";
const WitnessArt=(()=>{
 const order=["comb","shell","reed"];
 const stops=[392,626,861];
 const paths={
   comb:"M-24 13h48v10h-48ZM-20 13v-32h7v32m10 0v-41h7v41m10 0v-31h7v31",
   shell:"M-22 14q-16-20 4-37 25-17 42 6 15 28-10 42-18 9-36-10Zm0-1q13-2 20-14t19 19m-28-27q27 6 19 29",
   reed:"M1 23q-11-23-1-48m1 12Q12-28 27-18 13 1 1 0m-3 8q-23 9-26-15 21-3 27 11"
 };
 const colors={comb:"#b89a74",shell:"#ac7965",reed:"#9a9e82"};
 const hash=(a,b)=>(((a*73856093)^(b*19349663))>>>0);
 const mark=(id,x,y,zoom=1,use="")=>'<g transform="translate('+x+' '+y+') scale('+zoom+')"'+use+'><path d="'+paths[id]+'" fill="none" stroke="'+colors[id]+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>';
 const rivet=(x,y,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#493a38" stroke="#9b8065" stroke-width="1.3"/>';
 function wear(x,y,w,h,count=30){
    return '<g fill="none" stroke-width="1.45" opacity=".32">'+Array.from({length:count},(_,i)=>{
     const v=hash(x+i*37,y+i*91),a=x+v%w,b=y+(v>>>9)%h;
     return '<path d="M'+a+' '+b+'l'+(3+i%12)+' '+(i%7-3)+'" stroke="'+(i%4?"#ba987a":"#2b232a")+'"/>';
    }).join("")+"</g>";
 }
 function portal(x,y,w,h,open=true){
   const bottom=y+h;
   return '<path d="M'+(x-4)+' '+(bottom+3)+'V'+(y+44)+'l28-45h'+(w-50)+'l29 45v'+(h-40)+'Z" fill="#332c2e" stroke="#59473e" stroke-width="10"/>'+
     '<path d="M'+(x+7)+' '+bottom+'V'+(y+47)+'l27-41h'+(w-69)+'l27 41v'+(h-47)+'Z" fill="url(#wq-door)"/>'+
     '<path d="M'+(x+13)+' '+(bottom-4)+'V'+(y+47)+'l23-35h'+(w-73)+'l23 35v'+(h-51)+'" fill="none" stroke="#8f755d" opacity=".63" stroke-width="4"/>'+
     (open?'<path d="M'+(x+20)+' '+(bottom-6)+'h'+(w-37)+'l27 32h-'+(w+7)+'Z" fill="#423633" stroke="#59493e" stroke-width="3"/>'+
         '<path d="M'+(x+19)+' '+(bottom-6)+'h'+(w-37)+'" stroke="#77604f" stroke-width="6"/>':
       '<path d="M'+(x+13)+' '+(y+55)+'h'+(w-27)+'v'+(h-59)+'h-'+(w-27)+'Z" fill="url(#wq-wood)" stroke="#4f423d" stroke-width="7"/>'+
         '<path d="M'+(x+22)+' '+(y+92)+'h'+(w-46)+'m-'+(w-46)+' 84h'+(w-46)+'" stroke="#9a785a" stroke-width="7" opacity=".57"/>')+
     rivet(x+17,y+56)+rivet(x+w-19,y+56);
 }
 const fork='<path d="M-53 23l34-14v-51h10l15 31 15-31h11v61l-14 12-73 12Z" fill="url(#wq-metal)" stroke="#453435" stroke-width="4"/>'+
   '<path d="M-16-40v60l32-10m-65 20 43-11" stroke="#b08e6e" opacity=".72" stroke-width="4" fill="none"/>';
 const wire='<path d="M-53 8q-6-38 31-43t65 40-24 28q-50 16-44-22-6-27 23-24t14 16m22 23 27 19" stroke="#aa846a" stroke-width="9" fill="none"/>'+
   '<path d="M-46-4q8-25 34-23m19 54 20-4" stroke="#ce9e7d" stroke-width="3" fill="none"/>';
 const plate=(x,y,w,h)=>'<path d="M'+x+' '+y+'h'+w+'l7 '+h+'h-'+(w+16)+'Z" fill="url(#wq-metal)" stroke="#54433c" stroke-width="5"/>';
 function scene(room,s,e,hs,ops){
   let front="",hot="",architect="";
   const tap=(id,x,y,w,h,label,g)=>{
     front+='<g id="v-wq-'+id+'">'+g+'</g>';
     if(ops.enabled)hot+=hs("wq-"+id,x,y,w,h,label,"v-wq-"+id);
   };
   const route=(id,x,y,w,h,label)=>{if(ops.link(id))tap("to-"+id,x,y,w,h,label,portal(x,y,w,h));};
   const frame=(x,y,w,h,shadow=true)=>(shadow?'<path d="M'+(x+12)+' '+(y+h)+'h'+(w-16)+'l36 37h-'+(w+20)+'Z" fill="#2a2228" opacity=".69"/>':'')+
       '<path d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z" fill="url(#wq-wood)" stroke="#4a3c36" stroke-width="8"/>'+
       '<path d="M'+(x+12)+' '+(y+11)+'h'+(w-24)+'v'+(h-22)+'h-'+(w-24)+'Z" fill="#3f3633" stroke="#7f6856" stroke-width="3"/>';
   const sceneText=room==="crossing"?"#5a4a42":room==="pantry"?"#554f43":room==="recess"?"#493c42":"#5b4c43";
   if(room==="crossing"){
      route("home",89,246,190,263,"Return to the ward assignment");
      route("tapestry",326,224,165,255,"Enter the cloth hall");
      route("pantry",648,228,171,255,"Follow the pantry wall");
      route("workshop",870,263,151,220,"Go to the fitting bench");
      route("table",1063,202,147,280,"Enter the witness table room");
      architect='<path d="M488 154h217v334H488Z" fill="url(#wq-hall)" stroke="#3c3030" stroke-width="9"/>'+
        '<path d="M535 191h124v229H535Z" fill="#27242a"/><path d="M550 212h95m-95 42h95m-95 43h95m-95 42h95m-95 42h95" stroke="#4f4940" stroke-width="8"/>';
   }else if(room==="tapestry"){
      route("crossing",75,257,174,252,"Return to the crossing");
      route("workshop",272,284,135,215,"Go to the fitting bench");
      route("pantry",1002,259,175,258,"Follow the back wall to the pantry");
      const cloth=frame(477,151,376,357)+
        '<image x="495" y="170" width="340" height="321" preserveAspectRatio="xMidYMid slice" href="art/witness-quarters/linen.webp"/>'+
        '<path d="M498 189q165-16 330-6m-329 300q221 25 331-3" fill="none" stroke="#ad8762" opacity=".54" stroke-width="4"/>'+
        (s.found[0]?'<path d="M534 336q98-59 249-6" fill="none" stroke="#b49071" stroke-width="4" stroke-dasharray="5 7"/>'+
          '<path d="M527 345l15-17 8 26" fill="#9b6650"/>'+
          mark(e.p[0],581,323,.91,' data-wq-tape="before" data-wq-name="'+e.p[0]+'"')+
          mark(e.p[1],757,327,.91,' data-wq-tape="after" data-wq-name="'+e.p[1]+'"'):
          '<path d="M501 419l110 66h218l-65-94Z" fill="url(#wq-soft)" stroke="#65513d" stroke-width="4"/>');
      tap("trace",459,148,410,371,"Lift the tapestry edge and trace from its knot",cloth);
   }else if(room==="pantry"){
      route("crossing",75,255,180,246,"Return to the crossing");
      route("tapestry",273,274,144,231,"Take the cloth hall passage");
      const shelf=frame(461,210,375,239)+plate(478,320,337,103)+wear(481,335,313,64,52)+
        '<path d="M489 278h306m-310 124h320" stroke="#876f57" opacity=".66" stroke-width="6"/>'+
        (s.found[1]?'<path d="M529 365h211m-10-14 15 14-15 14" fill="none" stroke="#b38a68" stroke-width="5"/>'+
          mark(e.q[0],548,353,.82,' data-wq-shelf="before" data-wq-name="'+e.q[0]+'"')+
          mark(e.q[1],744,353,.82,' data-wq-shelf="after" data-wq-name="'+e.q[1]+'"'):
          '<path d="M493 344h294l-26 63-177 3Z" fill="#695c4a" stroke="#4f4239" stroke-width="5"/>');
      tap("line",446,205,408,245,"Slide the damp cover to reveal the travel marks",shelf);
      if(!s.ribbon)tap("ribbon",512,453,219,119,"Take the soft copper ribbon",'<g transform="translate(615 514)">'+wire+'</g>');
   }else if(room==="workshop"||room==="recess"){
      const recess=room==="recess";
      if(recess)route("workshop",87,258,170,246,"Return to the fitting bench");
      else{
        route("crossing",83,250,171,250,"Return to the crossing");
        route("tapestry",283,251,126,212,"Enter the cloth hall");
        route("recess",786,245,139,245,"Visit the reading recess");
      }
      route("table",1022,230,162,266,"Enter the witness table room");
      if(!recess){
        front+=frame(451,365,322,135)+wear(469,381,282,95);
        if(!s.fork)tap("fork",464,258,256,113,"Take the slotted fork",'<g transform="translate(594 319)">'+fork+'</g>');
        if(!s.whole&&s.fork&&s.ribbon)tap("join",459,385,317,143,"Thread the ribbon through the fork",
          '<g transform="translate(546 449)">'+fork+'</g><g transform="translate(668 449)">'+wire+'</g>');
        if(s.whole)front+='<g transform="translate(597 444)">'+fork+'<g transform="translate(21 -6) scale(.66)">'+wire+'</g></g>';
        if(s.strikes>=3)tap("recover",495,546,274,123,"Unload the seized latch at the fitting bench",
           plate(511,549,216,102)+'<path d="M547 616h145l-16-42H578Z" fill="#584b43" stroke="#7d6454" stroke-width="5"/>');
      }else{
        const revealed=s.found[2];
        const readout=frame(431,170,468,339)+wear(454,195,416,290,90)+(revealed?
          '<path d="M466 302l104-81h193l91 81v131H466Z" fill="#393537" stroke="#686059" stroke-width="7"/>'+
          '<path d="M491 393h343m-343-102h342" stroke="#6f594b" opacity=".58" stroke-width="8"/>'+
          order.map((name,i)=>{
             const at=e.flip?2-i:i,x=522+at*141,front=e.rubbing[at]===1;
             return '<g data-wq-face="'+name+'" data-wq-facing="'+Number(front)+'">'+
               '<path d="M'+(x-39)+' 334l14-25h49l15 25v55h-78Z" fill="'+(front?'#816957':'#403a40')+'" stroke="#84705b" stroke-width="3"/>'+
               mark(name,x,352,.66)+(front?'<path d="M'+(x-23)+' 387h46" stroke="#cb9e72" stroke-width="4"/>':'<path d="M'+(x-19)+' 372l38 15" stroke="#68524b" stroke-width="4"/>')+'</g>';
          }).join(""):'<path d="M456 197h418v290H456Z" fill="url(#wq-door)" stroke="#9a7b5f" opacity=".41" stroke-width="7"/>');
        tap("prism",420,167,491,352,"Read the ribbon on the proper face of the witness figures",readout);
      }
   }else if(room==="table"){
      route("crossing",67,273,151,228,"Return to the crossing");
      route("workshop",232,267,132,202,"Take the lever to the fitting bench");
      route("recess",934,269,105,208,"Visit the reading recess");
      if(ops.link("testimony"))route("testimony",1057,230,141,271,"Walk through to the newly aligned witness passage");
      else front+=portal(1057,230,141,271,false);
      front+='<path d="M331 411l89-140h412l101 140 33 173H294Z" fill="url(#wq-wood)" stroke="#4b3b34" stroke-width="10"/>'+
        '<path d="M323 428h621l18 137H300Z" fill="url(#wq-metal)" stroke="#645043" stroke-width="8"/>'+
        '<path d="M332 461h606m-601 88h607" stroke="#957761" opacity=".49" stroke-width="5"/>'+
         wear(339,451,590,103,100);
      for(let i=0;i<3;i++){
        const x=stops[i],sym=s.order[i],out=(s.face&(1<<order.indexOf(sym)))!==0,picked=s.picked===i;
        const tag=plate(x-62,393,128,120)+wear(x-53,412,107,82,29)+
          '<path d="M'+(x-43)+' 419h90l13 53h-114Z" fill="'+(out?'#816b55':'#49434a')+'" stroke="#51403a" stroke-width="4"/>'+
          '<path d="M'+(x-26)+' 492h51" stroke="'+(out?'#c6a476':'#54433c')+'" stroke-width="5"/>'+
          rivet(x-53,405)+rivet(x+46,405)+mark(sym,x,453,.9)+
          (picked?'<path d="M'+(x-42)+' 498h83" stroke="#d0a477" stroke-width="4"/>':'');
        tap("pick-"+i,x-62,391,131,132,sym+" plate, "+(out?"face out":"face in")+", choose or drag",'<g data-wq-slot="'+i+'" data-wq-name="'+sym+'" data-wq-out="'+Number(out)+'">'+tag+'</g>');
        tap("flip-"+i,x-58,533,119,80,"Turn the "+sym+" plate",
          plate(x-58,539,119,69)+'<path d="M'+(x-18)+' 576q-2-22 22-22t21 23m0-15v16h-15" fill="none" stroke="#c4a27c" stroke-width="5"/>');
      }
      if(!s.opened)tap("seal",977,521,174,123,"Seat the ribbon and commit the arrangement",
         plate(987,531,151,95)+'<path d="M1018 579h83l-12 26h-57Z" fill="#b49672" stroke="#614943" stroke-width="4"/>'+
         '<g data-wq-strikes="'+s.strikes+'" stroke="#be7563" stroke-width="5">'+
         Array.from({length:s.strikes},(_,i)=>'<path d="M'+(1008+i*24)+' 617l10-13"/>').join("")+'</g>');
   }else{
      route("table",89,263,171,258,"Return to the reconstruction table");
      front+=EchoJointRoom.homeArt()+HandoffRoom.homeArt();hot+=EchoJointRoom.homeSpot(hs)+HandoffRoom.homeSpot(hs);
      const testimony=frame(442,215,423,237)+
         '<path d="M478 261l324-21 33 139-323 46Z" fill="#bba383"/>'+
         '<path d="M528 293l232-13m-225 43 219-14m-203 47 199-14" fill="none" stroke="#6a5641" stroke-width="5"/>';
      if(!s.record)tap("proof",420,203,474,267,"Keep Nell’s witness deposition",testimony);else front+=testimony;
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-wq-room="'+room+'"><defs>'+
      '<linearGradient id="wq-wall" x2=".14" y2="1"><stop stop-color="#28262d"/><stop offset=".60" stop-color="'+sceneText+'"/><stop offset="1" stop-color="#3c3031"/></linearGradient>'+
      '<linearGradient id="wq-metal" x2=".17" y2="1"><stop stop-color="#8b7464"/><stop offset=".28" stop-color="#665650"/><stop offset="1" stop-color="#3f353a"/></linearGradient>'+
      '<linearGradient id="wq-wood" x2=".1" y2="1"><stop stop-color="#887055"/><stop offset=".4" stop-color="#604d40"/><stop offset="1" stop-color="#392e31"/></linearGradient>'+
      '<linearGradient id="wq-soft" x2=".2" y2="1"><stop stop-color="#9a8663"/><stop offset=".5" stop-color="#765b48"/><stop offset="1" stop-color="#564a3d"/></linearGradient>'+
      '<linearGradient id="wq-hall" x2=".2" y2="1"><stop stop-color="#6d5b4b"/><stop offset="1" stop-color="#2f292e"/></linearGradient>'+
      '<radialGradient id="wq-light"><stop stop-color="#c29559" stop-opacity=".41"/><stop offset="1" stop-color="#e2ac65" stop-opacity="0"/></radialGradient>'+
      '<radialGradient id="wq-door" cy=".86"><stop stop-color="#4b413b"/><stop offset=".46" stop-color="#25252c"/><stop offset="1" stop-color="#181921"/></radialGradient></defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#27242a"/><path d="M122 125h1036v366H122Z" fill="url(#wq-wall)"/>'+
      '<path d="M0 720l123-231h1034l123 231Z" fill="#4e413e"/>'+
      '<path d="M122 211h1036m-1036 77h1036m-1036 66h1036m-1036 83h1036M33 661h1214m-1130-73h1053m-964 130 156-227m586 227-146-227" fill="none" stroke="#372e32" stroke-width="6" opacity=".57"/>'+
      wear(131,139,1013,355,160)+'<ellipse cx="632" cy="354" rx="428" ry="236" fill="url(#wq-light)"/>'+
      '<path d="M624 130v45m-21 3h38l11 29h-60Z" fill="#7e644d" stroke="#36292f" stroke-width="5"/>'+
      '<path d="M607 188v15m13-15v16m12-16v14" stroke="#d5b17b" stroke-width="3"/>'+architect+'</g><g id="layer-mid">'+front+'</g><g id="layer-front"></g><g id="hotspots">'+hot+'</g></svg>';
 }
 const homeArt=()=>'<g id="v-wq-enter">'+portal(997,235,174,260)+'</g>';
 return {scene,homeArt,stops};
})();
