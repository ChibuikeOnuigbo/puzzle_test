"use strict";
const UnderpaintArt=(U=>{
 const mid=[347,537,727,917],paint=["#8c7e5a","#71616a","#788577","#a77d65"],
   pale=["#d4ab79","#baa39c","#a7be9c","#cfa47f"];
 const p=(d,f,t="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+t+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,c,s="none",b=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+c+'" stroke="'+s+'" stroke-width="'+b+'"/>';
 const ink=(i,c,b="#3b2b2a")=>[
   p("M-14 17V-7L-7-19H7L14-7V17ZM-7-20Q0-34 7-20",c,b,3)+p("M-11 11L10-9M-9-9L11 11","none",b,2),
   p("M-12-18H8L4-8Q22-5 16 6L13 18H-13l-4-11Q-21-5-7-9Z",c,b,3)+p("M12-2q12-7 14 5-5 10-12 8","none",c,3),
   p("M-15 10L11-18M15 10L-11-18M-15 10a7 7 0 1 0-13 2 7 7 0 0 0 13-2m30 0a7 7 0 1 0 13 2 7 7 0 0 0-13-2","none",c,4),
   p("M-21-14L-3-10 1-13 21-17V13L1 19l-4-3-18 2Z",c,b,3)+p("M1-10v27m-16-22 11 2m11-3 11-4m-11 10 10-3","none",b,1.5)
 ][i];
 const brush=(id,fill,stroke)=>'<g transform="translate(19 151) rotate('+[-6,4,-10,9][id]+')">'+ink(id,fill,stroke)+'</g>';
 const defs='<defs>'+
   '<linearGradient id="underWood" x2="1" y2=".7"><stop stop-color="#302627"/><stop offset=".44" stop-color="#82674d"/><stop offset="1" stop-color="#473038"/></linearGradient>'+
   '<linearGradient id="underGesso" x2=".16" y2="1"><stop stop-color="#473636"/><stop offset=".52" stop-color="#4e4035"/><stop offset="1" stop-color="#242129"/></linearGradient>'+
   '<linearGradient id="underVarnish"><stop stop-color="#c8ae8e" stop-opacity=".12"/><stop offset=".32" stop-color="#e6c694" stop-opacity=".8"/><stop offset="1" stop-color="#fff0c4" stop-opacity=".07"/></linearGradient>'+
   '<radialGradient id="underLight"><stop stop-color="#c29760" stop-opacity=".54"/><stop offset="1" stop-color="#966437" stop-opacity="0"/></radialGradient>'+
   '<pattern id="underGrain" width="90" height="27" patternUnits="userSpaceOnUse"><path d="M1 9h32l17-4 20 5h17M9 23h56m8-2h13M12 4h23" fill="none" stroke="#c2a282" stroke-opacity=".2"/></pattern>'+
   '<pattern id="underCanvas" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M1 0v15m7-15v15M0 3h15M0 11h15" stroke="#e1c39e" stroke-width="1" opacity=".22"/></pattern>'+
   '</defs>';
 function portal(id,x,y,w,h,dest){
   const mask="underArch-"+id;
   const d="M"+(x+8)+" "+(y+h)+"v-"+(h-58)+"q0-57 "+((w-16)/2)+"-57t"+((w-16)/2)+" 57v"+(h-58)+"Z";
   return '<g data-wall-frame="'+[x,y,w,h].join(",")+'"><defs><clipPath id="'+mask+'">'+p(d,"white")+'</clipPath></defs>'+p(d,"#261e25","#785941",11)+
       DoorwayView.slot(dest,{x:x+8,y:y+6,width:w-16,height:h-8},{cut:mask})+
       p("M"+(x+3)+" "+(y+h+2)+"h"+(w-6),"none","#aa7f59",7)+'</g>';
 }
 function portrait(id,x,y,setting,opacity,gloss,detail){
   const d="#403033",lit=pale[id],sh=paint[id],coats=[
     "M-58 213-49 93-22 77H22l32 20 13 117Z","M-66 213q9-91 17-144l26 8 33-1 39 19 14 119Z",
     "M-65 210-40 99-25 82l44-2 30 20 19 110Z","M-54 213-52 101-21 82H21l33 22 14 109Z"
   ];
   const heads=[
     "M-27 71-31 27-13 8 11 8 29 28 24 66 7 82-11 82Z","M-27 70-31 29-19 10 15 8 32 27 24 67 9 82-14 81Z",
     "M-32 62-27 19-8 8 19 12 29 35 20 68 2 82-16 77Z","M-29 65-30 26-15 10 14 9 29 24 25 65 7 81-11 80Z"
   ];
   let f=p(coats[id],sh,d,3)+p("M-58 204-38 109-18 97l-10 91-20 24Z",d)+p("M-24 86L0 115l24-26-19 4-6 47-13-44Z",lit,d,2)+
      p(heads[id],lit,d,3)+p("M-28 39-19 18 9 11l18 15-3-12-26-11-28 17-6 34Z","#493332")+
      p("M-17 44l9-2m15 0 10 3M-5 63h10m-1-17 3 10-5 1m-18-20 8-3m13 3 8 3","none","#53403c",2)+
      p("M-35 124q5 8 14 32l26 7m32-43-10 29-16 9M-18 173l-4 34m51-48 15 33","none","#9e7d64",3)+
      p("M-4 160l10-9 12 4-8 11-8 3-13-3Z",lit,d,2)+brush(id,lit,d);
   if(setting==="front"){
     const tx=64+(id%2)*384,ty=5+Math.floor(id/2)*384;
     // The SVG fallback remains behind the isolated portrait cell. The
     // actual puzzle props, varnish and wipe state are always drawn in code.
     f+=rect(-71,-9,142,224,"#3b2a25","#806044",4)+
       '<svg x="-65" y="-3" width="130" height="216" viewBox="'+[tx,ty,256,372].join(" ")+'" preserveAspectRatio="xMidYMid slice" overflow="hidden">'+
       '<image x="0" y="0" width="768" height="768" href="art/underpaint/household-'+(detail?"high":"low")+'.webp" preserveAspectRatio="none"/></svg>'+
       p("M-65 199q44-29 130-13v31H-65Z","#392922")+
       '<g transform="translate(0 190)">'+ink(id,lit,d)+'</g>';
   }
   if(gloss)f+=p("M-60 37l114-34 8 11-122 39zm0 30 120-35 2 6-122 38zm13 69 49-19-13 11-38 19Z","url(#underVarnish)");
   if(setting==="rear")f=p(coats[id],"#483833","#6f534c",1)+p(heads[id],"#54413a","#826452",2)+brush(id,lit,"#3b3030");
   return '<g transform="translate('+x+' '+y+')" opacity="'+opacity+'">'+f+'</g>';
 }
 function wall(s,rear,detail){
   return '<g id="layer-back">'+rect(0,0,1280,720,"#302729")+
      p("M0 0L92 76v454L0 712ZM1280 0L1188 76v454l92 182Z","#262228","#3e3030",4)+
      rect(92,76,1096,454,"url(#underGesso)")+
      (detail?'<image x="92" y="76" width="1096" height="454" href="art/underpaint/damp-plaster.webp" preserveAspectRatio="none" opacity=".19"/>':rect(92,76,1096,454,"url(#underGrain)"))+
      p("M92 530h1096l92 170v20H0v-20Z","#45342f","#271e21",7)+
      p("M69 620h1143M34 669h1212M181 520l-94 200m330-200-52 200m260-200-10 200m237-200 38 200m186-200 100 200","none","#2a2123",3)+
      p("M92 113h1096m-1096 358h1096","none","#8f6d51",4)+
      '<ellipse cx="'+(rear?775:540)+'" cy="290" rx="'+(s.lamp?580:310)+'" ry="380" opacity="'+(s.lamp?.87:.35)+'" fill="url(#underLight)"/></g>';
 }
 function scene(room,s,e,hs,detail=Settings.get("quality")!=="low",opened=false){
   const rear=room==="underpaintglass";let art="",spots="";
   const mount={sx:.78,sy:.90,x:140,y:18};
   let painting=false;
   function add(name,x,y,w,h,label,element){
     const tag="v_under_"+name;
     art+='<g id="'+tag+'">'+element+'</g>';
     if(painting){
       x=mount.x+x*mount.sx;y=mount.y+y*mount.sy;w*=mount.sx;h*=mount.sy;
     }
     spots+=hs("under-"+name,x,y,w,h,label,tag);
   }
   add("back",128,205,184,327,rear?"Return to the painted wall":"Return to the Washhouse",
      portal("back",134,211,172,318,rear?"underpaintstudio":"stockwash"));
   if(!rear)add("side",970,205,184,327,"Enter the glass room",portal("side",976,211,172,318,"underpaintglass"));
   if(rear&&opened)add("table",970,205,184,327,"Enter the supper room",portal("supper",976,211,172,318,"turnedplace"));
   const paintedAt=art.length;
   painting=true;
   art+=rect(243,173,777,382,"#2a2022","#2b1e23",12)+
        rect(252,181,759,357,"url(#underWood)","#9b7552",6)+rect(271,198,719,323,"url(#underGesso)","#b69670",3);
   art+=rect(275,200,711,315,"url(#underCanvas)");
   if(rear&&!s.glass){
     add("glass",296,224,647,280,"Turn the original glass plate around its hinge",
        p("M303 231h631v253H303Z","#63564d","#bba07f",6)+rect(312,239,613,235,"url(#underGrain)")+
        p("M309 438l41 21 23-20m528-184-14-19-17 17","none","#bb9267",6)+
        p("M612 383v39h-11v22h39v-22h-11v-39Z","#a08362","#473531",4));
   }else if(rear){
     e.back.forEach((id,i)=>{
       const x=mid[i];art+=portrait(id,x,219,"rear",.95,false);
       // The plate is a contact original: an unpressed slot has two clean, empty foot outlines.
       const empty=e.missing.includes(id),stamp=empty?"#a48771":"#513832";
       art+='<g role="img" aria-label="'+U.names[id]+(empty?' has empty footprint outlines':' has pressed footprints')+'">'+
          p("M"+(x-28)+" 461q-7-12 3-23t17 0l3 19q-1 10-23 4ZM"+(x+9)+" 461q-3-16 4-22t18-1l1 18q-2 10-23 5Z",empty?"none":"#795445",stamp,4)+'</g>';
     });
     art+=p("M292 201h35v17h-19v24h-16Z","#8b6f54","#5b4031",3);
   }else{
     // The original underdrawing has its own colored cloth and paper; wiping alters only its overpaint.
     e.pose.forEach((id,i)=>{
       const x=mid[i],correct=id===e.falseId,opacity=correct?(s.filed?0:s.wipes?.47:1):1;
       let artpart=portrait(id,x,235,"front",opacity,s.lamp&&e.shiny.includes(id),detail);
       if(s.lamp&&e.shiny.includes(id)&&!s.filed)
         artpart+='<g role="img" aria-label="'+U.names[id]+' has fresh varnish">'+p("M"+(x-48)+" 453l32-4 32 2-26 5-39 4Z","url(#underVarnish)")+'</g>';
       if(correct&&s.wipes){
         const sig=p("M"+(x-28)+" 389l55-12 12 60-48 13Z",s.filed?"#bba380":"#806b54","#69513e",3)+
          p("M"+(x-20)+" 406l35-9m-32 23 39-11m-34 22 24-8","none","#725342",2);
         artpart=sig+artpart;
       }
       if(!s.filed)add("wash"+id,x-67,231,134,227,"Wipe the "+U.names[id].toLowerCase()+" figure",artpart);
       else art+=artpart;
     });
     art+=p("M969 202h18v37h-18v-22h-19v-15Z","#8b6f54","#5b4031",3);
   }
   const composition=art.slice(paintedAt);
   art=art.slice(0,paintedAt)+'<g transform="translate('+mount.x+' '+mount.y+') scale('+mount.sx+' '+mount.sy+')">'+composition+'</g>';
   painting=false;
   if(!rear)add("lamp",210,547,138,97,s.lamp?"Lower the raking lamp":"Raise the raking lamp",
       p("M221 627h108l-12 13h-88Z","#30262b","#8e6849",4)+p(s.lamp?
        "M276 619l-14-58 18-5 15 56Zm-34-55 19-26 34 5-16 31Z":
        "M274 615l26-33 14 9-26 29Zm14-34 23-21 24 14-19 20Z","#80664c","#493338",4));
   if(rear&&!s.rag)add("rag",898,548,109,90,"Take the damp washcloth",
     p("M902 611l24-44 55-10 20 21-17 37-63 11Z","#8e9b89","#514d44",3)+p("M914 610l28-31 43-7m-60 43 43-11 16-15","none","#c0b296",3));
   if(s.filed&&!rear)art+=rect(406,550,380,71,"#bc9c72","#76523e",3)+p("M431 577l196-5m-181 18 124-2","none","#695049",3);
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-underpaint-room="'+room+'" data-door-wall="92,76,1188,530">'+defs+wall(s,rear,detail)+
    '<g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
 }
 const preview=(room,s,e)=>scene(room,s,e,()=>"");
 return {scene,preview,portal};
})(Underpaint);
