/* The moving pathway and position marks are projected from the actual joint. */
"use strict";
const EchoJointArt=(()=>{
 const sig=["triangle","square","diamond"];
 const ink=["#a46e60","#a0a68d","#c2a471"];
 const shape=["M-15 10l15-27 15 27Z","M-12-12h24v24h-24Z","M0-16l16 16-16 16-16-16Z"];
 const dg=(i,x,y,k=1)=>'<path d="'+shape[i]+'" fill="'+ink[i]+'" stroke="#3e3236" stroke-width="2" transform="translate('+x+' '+y+') scale('+k+')"/>';
 const grain='<pattern id="ej-wood" width="320" height="320" patternUnits="userSpaceOnUse"><image href="art/echo-joint/joinery.webp" width="320" height="320"/></pattern>';
 function door(x,y,w,h){
   return RoomArt.threshold("ej-portal-"+x+"-"+y,{x,y,width:w,height:h},{arch:true,leaf:false,wood:"#584c47",stone:"#77645d"});
 }
 const frame=(x,y,w,h)=>'<path d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z" fill="url(#ej-metal)" stroke="#4d413e" stroke-width="6"/>'+
   '<path d="M'+(x+11)+' '+(y+10)+'h'+(w-22)+'m-'+(w-22)+' '+(h-23)+'h'+(w-22)+'" stroke="#a48a70" opacity=".55" stroke-width="4"/>';
 const band='<path d="M-54 22q-23-42 27-51h48l47 22-23 25-77 12Z" fill="url(#ej-blue)" stroke="#413236" stroke-width="6"/>'+
    '<path d="M-42 10q39-23 83-20" stroke="#9f8e7a" stroke-width="6" fill="none"/>';
 const cane='<path d="M-55-7l46-25 62 12 14 30-74 21-59-9Z" fill="url(#ej-wood)" stroke="#4f3a34" stroke-width="6"/>'+
    '<path d="M-31 9l69-21m-21-13 16 28" stroke="#c6a787" stroke-width="3"/>';
 function joint(s,M,e){
   const [,b]=M.path(s),expected=e.chain[1];
   // The same endpoint that is tested for support falls into the fixed dock
   // in this view. In other positions the gap is physically visible.
   const tip=[1031+(b.x-expected.x)*45+(b.z-expected.z)*31,465-(b.y-expected.y)*93+(b.z-expected.z)*9],
     start=[526,492],mid=[(start[0]+tip[0])/2,(start[1]+tip[1])/2];
   return '<g data-ej-joint="1" data-ej-pivot="'+s.pivot+'" data-ej-rise="'+s.rise+'" data-ej-bearing="'+s.secured+'">'+
      '<path d="M'+(start[0]-32)+' '+(start[1]+16)+'L'+(tip[0]+41)+' '+(tip[1]+69)+'l-29 27L'+(start[0]-47)+' '+(start[1]+43)+'Z" fill="#26232a" opacity=".64"/>'+
      '<path d="M'+(start[0]-38)+' '+(start[1]-18)+'L'+(tip[0]-13)+' '+(tip[1]-23)+'l44 42L'+(start[0]+41)+' '+(start[1]+22)+'Z" fill="url(#ej-wood)" stroke="#50413b" stroke-width="8"/>'+
      '<path d="M'+(start[0]-20)+' '+(start[1]-7)+'L'+(tip[0]+4)+' '+(tip[1]-10)+'m-'+Math.round(tip[0]-start[0]-5)+' '+Math.round(start[1]-tip[1]+23)+' '+Math.round(tip[0]-start[0]+7)+' '+Math.round(tip[1]-start[1]-8)+'" fill="none" stroke="#92785a" stroke-width="5"/>'+
      '<circle cx="'+mid[0]+'" cy="'+mid[1]+'" r="24" fill="url(#ej-metal)" stroke="#644b3f" stroke-width="6"/>'+
      '<path d="M'+(mid[0]-12)+' '+(mid[1]+2)+'l26-7" stroke="#d3b48d" stroke-width="5"/>'+
      (s.secured?'<path d="M'+(tip[0]-13)+' '+(tip[1]-23)+'L1060 475h107l-22 35h-105L'+(tip[0]+31)+' '+(tip[1]+19)+'Z" fill="url(#ej-wood)" stroke="#897556" stroke-width="6"/><path d="M1029 483l43 3h76" fill="none" stroke="#c8ad7f" opacity=".7" stroke-width="4"/>':'')+'</g>';
 }
 function scene(room,s,e,M,hs,o){
   let art="",spots="",lower="";
   const tap=(id,x,y,w,h,label,g)=>{
     art+='<g id="v-ej-'+id+'">'+g+'</g>';
     if(o.enabled)spots+=hs("ej-"+id,x,y,w,h,label,"v-ej-"+id);
   };
   const path=(r,x,y,w,h,label)=>{if(o.link(r))tap("to-"+r,x,y,w,h,label,door(x,y,w,h));};
   if(room==="landing"){
      path("home",90,258,161,249,"Return to the separated witness accounts");
      path("rubbing",318,232,165,271,"Enter the rubbed alcove");
      path("bench",745,228,167,261,"Follow the central fitting station");
      path("return",1003,248,170,256,"Follow the fixed lower stair");
      lower='<path d="M483 407l40-137h178l36 146v70H485Z" fill="url(#ej-wood)" stroke="#433735" stroke-width="9"/>';
   }else if(room==="rubbing"||room==="service"||room==="bench"||room==="return"){
      const isBench=room==="bench",isReturn=room==="return",isRubbing=room==="rubbing";
      if(room!=="service")path("landing",87,270,174,241,"Return to the landing");
      if(!isBench&&!isReturn)path("bench",295,265,160,232,"Return to the fitting station");
      if(isBench)path("rubbing",274,258,143,223,"Enter the rubbed alcove");
      if(isBench)path("service",772,250,138,234,"Enter the marked duct");
      if(room==="service")path("return",1069,283,133,225,"Reach the fixed lower stair");
      else if(isReturn)path("service",818,283,151,225,"Return to the marked duct");
      if(isBench||room==="service")path("adjuster",981,253,172,263,"Reach the two-axis joint");
      if(isReturn&&s.proof)path("lookout",1020,224,144,204,"Climb to the safe lookout");
      if(isBench){
         art+=frame(499,315,270,174);
         if(!s.joined&&s.coupler&&s.spacer)tap("join",478,284,293,187,"Fit the cane spacer inside the brass coupler",
           '<g transform="translate(559 386)">'+band+'</g><g transform="translate(694 393)">'+cane+'</g>');
         if(s.joined)art+='<g transform="translate(639 376)">'+band+'<g transform="translate(20 9) scale(.6)">'+cane+'</g></g>';
      }else if(isReturn){
         tap("cover",461,280,329,223,"Crouch by the fixed wall and release the shear latch",frame(474,287,312,194)+
           '<path d="M484 450h289v41H478Z" fill="url(#ej-wood)" stroke="#4a3a37" stroke-width="5"/>');
      }else if(isRubbing){
         const ix=e.negative;
         tap("upper",485,205,307,219,"Inspect the chalk trace from its old hinge side",frame(512,225,264,173)+
           '<path data-ej-negative="'+ix+'" data-ej-turn="'+Number(e.turn)+'" d="'+(e.turn?'M725 324H559l26-17m-26 17 27 15':'M558 324h166l-25-17m25 17-27 15')+'" fill="none" stroke="#b99b79" stroke-width="6"/>'+
           dg(ix,641,268,1.25));
         if(!s.coupler)tap("coupler",482,436,273,130,"Take the loose brass coupler",'<g transform="translate(622 500)">'+band+'</g>');
      }else{
         tap("lower",464,223,317,212,"Read the worn step from the other side",frame(484,244,274,164)+
           '<path data-ej-wear="'+e.wear+'" d="M508 290h203v61H508Z" fill="#504445" stroke="#766352" stroke-width="6"/>'+
           Array.from({length:e.wear},(_,i)=>'<path d="M'+(560+i*49)+' 343v42m-12-28 24 9" stroke="#b6956f" stroke-width="6"/>').join(""));
         if(!s.spacer)tap("spacer",494,454,270,115,"Take the folded cane spacer",'<g transform="translate(627 514)">'+cane+'</g>');
      }
   }else if(room==="adjuster"||room==="joint"){
      if(room==="adjuster"){
        path("bench",82,271,152,243,"Retreat to the fitting station");
        path("service",276,268,152,234,"Return via the marked duct");
        path("joint",1037,225,148,257,"Cross the supported joint");
        if(!s.secured)art+=door(1037,225,148,257);
        art+=joint(s,M,e);
        tap("world",1091,575,116,74,"Walk the joint in first person",
            '<path d="M1129 608l11 10 19-2 13 13-15 14-39-10-3-17Z" fill="#a79177" stroke="#493a35" stroke-width="5"/>');
        if(s.joined){
          for(let i=0;i<3;i++){
            const x=455+i*112;
            tap("pivot-"+i,x,533,96,58,"Turn the joint toward the "+sig[i]+" groove",frame(x,533,96,58)+dg(i,x+48,562,.65));
            tap("rise-"+i,x,596,96,55,"Move the bearing to the "+sig[i]+" level",frame(x,596,96,55)+dg(i,x+48,622,.62));
          }
          if(!s.secured)tap("settle",854,529,144,122,"Set the joint on its bearing",
            frame(854,534,139,112)+'<path d="M884 586h84l-16 24h-53Z" fill="#a48b6e"/>'+
            '<g data-ej-strikes="'+s.strikes+'" stroke="#c17461" stroke-width="5">'+Array.from({length:s.strikes},(_,i)=>'<path d="M'+(883+i*25)+' 634l13-13"/>').join("")+'</g>');
        }
      }else{
        path("adjuster",80,253,176,260,"Cross back over the supported joint");
        path("archive",1008,253,176,260,"Reach the tucked archive");
        art+=joint(s,M,e);
      }
   }else{
      const archive=room==="archive";
      if(archive){path("joint",89,257,186,261,"Return across the supported joint");path("lookout",1002,255,182,263,"Go to the safe lookout");}
      else{path("archive",77,256,182,261,"Return to the tucked archive");path("return",995,268,183,253,"Return to the lower stair");}
      const id=archive?"file":"lookout";
      const proof=frame(476,218,348,224)+'<path d="M506 255l264-16 34 139-275 45Z" fill="#ac9c7e"/><path d="M542 298l210-17m-203 50 217-13m-189 50 180-15" stroke="#685949" stroke-width="6"/>';
      if(archive?!s.proof:!s.looked)tap(id,452,211,391,242,archive?"Keep the exact route of the single returning voice":"Keep the lookout cut of the corridor",proof);else art+=proof;
      if(archive&&s.proof){
         const {beats,delay}=M.reply;
         const x=491;
         const wave=(offset,rate,repeat=false)=>beats.map(t=>{
           const x0=x+Math.round((t+offset)*219),st=repeat?.58:.74;
           return `<path data-ej-echo-time="${t+offset}" d="M${x0} ${rate}l5-18 5 28 7-10" fill="none" stroke="${repeat?"#9dac86":"#d4b784"}" stroke-width="3.5" opacity="${st}"/>`;
         }).join("");
         tap("hear",451,552,389,121,"Tap the intake and hear the returning echo",
          `<g transform="translate(0 80)" data-ej-echo-comparison role="img" aria-label="One group of three taps, then the same softer group delayed">
           <path d="M478 486h348v98H472Z" fill="url(#ej-metal)" stroke="#392b2e" stroke-width="6"/>
           <path d="M493 498h299v66H493Z" fill="#332c31" stroke="#876a57" stroke-width="2"/>
           <path d="M500 518h289m-289 28h289m-260-47v63m48-63v63m49-63v63m47-63v63m47-63v63" stroke="#756a54" stroke-width="1.1" opacity=".55"/>
           ${wave(0,521)}${wave(delay,552,true)}
           <circle cx="808" cy="530" r="12" fill="#68574c" stroke="#a68166" stroke-width="3"/>
           <path d="M801 531q6-12 13-2" fill="none" stroke="#b29376" stroke-width="1.4"/>
          </g>`);
      }
   }
   return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-ej-room="'+room+'"><defs>'+
      '<linearGradient id="ej-wall" x2=".2" y2="1"><stop stop-color="#242632"/><stop offset=".51" stop-color="#59524c"/><stop offset="1" stop-color="#3d393a"/></linearGradient>'+
      '<linearGradient id="ej-metal" x2=".1" y2="1"><stop stop-color="#8e7666"/><stop offset=".47" stop-color="#5d5453"/><stop offset="1" stop-color="#40363d"/></linearGradient>'+
      '<linearGradient id="ej-blue"><stop stop-color="#8b8a80"/><stop offset=".71" stop-color="#595f62"/><stop offset="1" stop-color="#40434c"/></linearGradient>'+
      '<radialGradient id="ej-lamp"><stop stop-color="#a88a58" stop-opacity=".47"/><stop offset="1" stop-color="#d2a36c" stop-opacity="0"/></radialGradient>'+grain+'</defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#29272e"/><path d="M135 130h1010v359H135Z" fill="url(#ej-wall)"/>'+
      '<path d="M0 720l134-231h1014l132 231Z" fill="#564a43"/><path d="M0 720l134-231h1014l132 231Z" fill="url(#ej-wood)" opacity=".66"/>'+
      '<path d="M135 222h1010m-1010 77h1010m-1010 72h1010m-1010 75h1010M101 550h1075m-1108 67h1145m-1175 56h1203" stroke="#3c3337" stroke-width="8" opacity=".52"/>'+
      '<ellipse cx="630" cy="357" rx="412" ry="254" fill="url(#ej-lamp)"/>'+lower+FixtureLight.hang("echo-joint-pendant",630,137,{roof:20,wide:.91,enamel:"#504a48",spill:[630,565,233]})+'</g><g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
 }
 const homeArt=()=>'<g id="v-ej-enter">'+door(1009,257,176,254)+'</g>';
 return {scene,homeArt,sig,joint};
})();
