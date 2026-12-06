/* Original ceiling crawl rig: fixed railing first, then the eight bent legs, then the cloth cover. */
"use strict";
const TensionShelfArt=(T=>{
 const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const R=(x,y,w,h,f,s="none",sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const G=(id,art)=>'<g id="v_ts-'+id+'">'+art+'</g>';
 const back=[131,228,144,284],xs=[384,793,1015];
 const turn=()=>G("in",R(1084,98,67,38,"#555041","#332b29",3)+P("M1098 116h36m-9-7 9 7-9 7","none","#be9a6b",2));
 const enter=hs=>hs("ts-in",1079,93,82,48,"Turn into the ceiling gallery","v_ts-in");
 function doorway(passive){
   const [x,y,w,h]=back;
   return '<g id="v_ts-out" data-wall-frame="'+back.join(",")+'"><defs><clipPath id="ts-door-cut">'+R(x+9,y+9,w-18,h-9,"#fff")+'</clipPath></defs>'+
     R(x,y,w,h,"url(#ts-metal)","#302326",5)+R(x+9,y+9,w-18,h-9,"#292624","#88735d",2)+
     (passive?"":DoorwayView.slot(T.home,{x:x+9,y:y+9,width:w-18,height:h-9},{cut:"ts-door-cut"}))+
     P("M132 510h142","none","#9d8464",4)+'</g>';
 }
 const rootLegs=Array.from({length:8},(_,i)=>{
   const s=i<4?-1:1,n=i%4;
   return [s,n,12+n*4,18+n*9,45+n*12,((n%2)*2-1)*7];
 });
 function leg(i,phase){
   const [s,n,base,y,span,j]=rootLegs[i],walk=Math.sin(phase+(i%2)*Math.PI+n*.73)*.85;
   return {base:[s*base,y-24],elbow:[s*(base+18+walk*4),y-44+j],joint:[s*(span-11),y-27+j],
     foot:[s*(span+walk*9),y+22-Math.max(0,walk)*11]};
 }
 const legPath=(i,phase)=>{
   const k=leg(i,phase);
   return "M"+[k.base,k.elbow,k.joint,k.foot].map(points=>points.map(x=>x.toFixed(2)).join(" ")).join("L");
 };
 function creature(q,passive){
   return '<g data-ts-creature transform="translate(646 269)"><g data-ts-pose>'+
     rootLegs.map((_,i)=>'<g><path data-ts-leg="'+i+'" d="'+legPath(i,0)+'" fill="none" stroke="#2b211f" stroke-width="7" stroke-linecap="round"/>'+
      (q!=="low"?'<path data-ts-leg-glint="'+i+'" d="'+legPath(i,0)+'" fill="none" stroke="#966849" stroke-width="2.7" stroke-linecap="round"/>'+
        '<g data-ts-knee="'+i+'">'+E(0,0,4.7,4.7,"#3c2d27")+E(-.57,-.83,2.5,2.8,"#aa7450")+E(-.8,-1.0,1.05,1.05,"#65483c")+'</g>':"")+'</g>').join("")+
     P("M-36 2Q-46-25-16-36Q7-40 31-22Q46-5 29 16Q6 30-16 18Z","url(#ts-shell)","#2e241f",3)+
     P("M-30-23Q-27-2-14 13m-6-43Q-21-2-6 11m-1-41Q1-2 16 13m0-40Q20-9 31 5","none","#916648",q==="low"?1:2)+
     P("M-19-6Q-17-18 0-18Q16-20 21-6L18 14 9 21H-10L-20 8Z","url(#ts-wax)","#4a332c",2.5)+
     E(-9,-4,4,4,"#2c2526")+E(8,-5,4,4.5,"#2c2526")+E(14,-7,2,2,"#372728")+E(-15,-6,2,2,"#372728")+
     P("M-1-12l2 8-4 5m-6 7 16-1 5 5m-23 2 5 6","none","#684236",2)+
     P("M-7 10q4 6 14 2l-3 6-7 2Z","#532520")+
     (q==="high"?P("M-15-11l2 5-4 4 5 3m21-14 2 5-2 2m5 5-6 4 3 6","none","#69483d",1.35)+
       P("M-30-11l6 2-7 4m52-15 6 3m-28-17 5 4m-15-1 4 8","none","#b08052",1.2)+
       E(-5,7,1.3,1.4,"#612b24")+E(12,14,1.6,1.8,"#582a22"):"")+
     (!passive?'<path data-ts-drop d="M3 16q6 10 1 13-6 4-7-2 0-4 6-11Z" fill="#672b20"/>':"")+'</g></g>';
 }
 function scene(t,hs,q,passive=false){
   const s=t.state,e=t.e;
   const defs=`<defs>
     <linearGradient id="ts-wall" x2="0" y2="100%"><stop stop-color="#47494a"/><stop offset="1" stop-color="#282b2c"/></linearGradient>
     <linearGradient id="ts-floor" x2="13%" y2="100%"><stop stop-color="#4d4840"/><stop offset="1" stop-color="#2d292b"/></linearGradient>
     <linearGradient id="ts-metal" x2="80%" y2="88%"><stop stop-color="#98866b"/><stop offset=".65" stop-color="#534b40"/><stop offset="1" stop-color="#352f2b"/></linearGradient>
     <linearGradient id="ts-shell" x2="34%" y2="100%"><stop stop-color="#a16c46"/><stop offset=".58" stop-color="#624433"/><stop offset="1" stop-color="#332423"/></linearGradient>
     <linearGradient id="ts-wax" x2="71%" y2="89%"><stop stop-color="#bd9970"/><stop offset=".61" stop-color="#8b6950"/><stop offset="1" stop-color="#4f342c"/></linearGradient>
     <radialGradient id="ts-eye"><stop stop-color="#34292a" stop-opacity=".74"/><stop offset="1" stop-color="#262428" stop-opacity="0"/></radialGradient>
     ${q==="low"?"":`<pattern id="ts-grain" width="308" height="219" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="308" height="219"/></pattern>`}
   </defs>`;
   let shell=R(0,0,1280,720,"#282a2d")+R(104,76,1072,436,"url(#ts-wall)")+
     P("M104 512h1072l104 208H0Z","url(#ts-floor)","#292728",4);
   if(q!=="low")shell+=R(105,76,1070,435,"url(#ts-grain)").replace("/>",' opacity=".19" style="mix-blend-mode:soft-light"/>');
   shell+=P("M105 499h1070M105 516h1070M61 610h1158M18 675h1244M357 515l-74 205m265-205-41 205m219-205 51 205m217-205 95 205","none","#353033",3)+
     doorway(passive)+FixtureLight.hang("ts-worklight",651,185,{wide:.84,roof:76,enamel:"#685047",spill:[651,409,210]})+
     E(765,369,334,163,"url(#ts-eye)");
   let mid=P("M304 189h756l-2 21H305Z","url(#ts-metal)","#302829",4)+
     P("M334 188V78m696 110V79M301 189h763m-747 22h735","none","#4c4038",5)+
     '<path data-ts-hanger fill="none" stroke="#a38d6e" stroke-width="1.45" d="M644 207V237"/>'+creature(q,passive);
   for(const i of T.slots){
     const x=xs[i],tight=e.sound===i;
     const cord=tight?'<path data-ts-loaded-cord data-ts-anchor="'+x+'" d="M'+x+' 197v153" fill="none" stroke="#c1ab86" stroke-width="2.1"/>':
       P("M"+x+" 197v67m0 16q-11 22-7 50m5-62-10 9m11-6 12 12","none","#7f7561",2);
     mid+=G("line-"+i,cord+'<g'+(tight?' data-ts-guide="true"':'')+'>'+E(x,354,19,12,"#37342f")+E(x,350,14,9,"#8e7860")+
       E(x,350,7,5,"#3f352e")+(s.attached===i?P("M"+(x-3)+" 348v49h12l-1-49Z","url(#ts-metal)","#3d332c",2):"")+'</g>');
   }
   mid+=P("M296 472h101l25 17H280Z","url(#ts-metal)","#382c29",3)+P("M280 488h140v14H280Zm16 14h11v56h-11Zm94 0h12v56h-12Z","#514233","#322b29",3)+
     P("M519 221v230m11-84v82","none","#4f453a",3)+
     P("M840 498h258l37 36H793Z","url(#ts-metal)","#32292a",5)+
     P("M801 532h331v20H801Zm25 19h23v70h-23Zm243 0h25v70h-25Z","#4d4035","#30282a",4)+
     G("take",R(876,447,132,45,"#494238","#2f2826",3)+P("M879 480h128","none","#8a7556",3)+
       (!s.filed?P("M902 456h61l11 23-73 1Z","#b6a486","#5b473b",2)+P("M911 467h44","none","#856e54",1.6):""))+
     G("release",R(488,451,78,36,"#5e4b3a","#322229",4)+E(496,459,2.3,2.3,"#2d2321")+E(559,478,2.3,2.3,"#2d2321")+E(527,468,14,10,s.latched?"#876b50":"#a38a66"))+
     G("rod",s.rod?"":P("M292 474l101-16 5 9-104 18Z","url(#ts-metal)","#3b322a",2)+E(303,479,12,7,"#80664c"));
   const floorSigns=G("trace",
     P("M922 611q24-4 39-3l32-12 27-1 6 5-31 5-44 15-24 0Z","#462524")+
     P("M965 611l12-5 14-2 15 3-10 8-13-2-12 8-12-5Z","#7b6c55","#3d3228",1.2)+
     (q==="low"?"":P("M969 615l6-4m2 6 3-6m4 1 5-4m0 6 6-4m5-3 5-1","none","#b29c80",1)))+G("cross",P("M401 570h301l-19 38H377Z","#393735","#262527",4)+
     P("M411 576h276l-4 8H405Zm-14 19h285l-3 6H391Z","url(#ts-metal)","#544a3e",1)+
     P("M447 579l-17 17m60-17-16 18m113-18-17 16m79-16-14 17","none","#665c50",2))+
     G("reach",P("M707 577l84-24 34 1-81 31-43 6Z","#49433b","#292529",3)+
       P("M719 578l74-20","none","#9b8868",2));
   const cover=G("back",P("M286 519q37-13 78-10l6 97q-31-7-41 3-26-1-35 5l-35 4 6-93Z","#5c4f44","#362a2a",3)+
     P("M277 529l79-11m-72 20-9 67m19-73-5 62m39-69 1 68m20-73 7 61","none","#726154",2));
   let hot="";
   if(!passive){
     const h=(id,x,y,w,v,name)=>hs("ts-"+id,x,y,w,v,name,"v_ts-"+id);
     hot=h("out",...back,"Return through the ordinary doorway")+h("world",1030,623,157,67,"Walk into the ceiling gallery in first person");
     if(t.place===2||s.filed)hot+=h("trace",924,593,102,36,"Look at the bandage under the shelf");
     if(!s.filed){
       if(!s.rod)hot+=h("rod",282,443,128,53,"Pick up the weighted iron hook");
       if(s.rod&&!s.latched)for(const i of T.slots){
         const x=xs[i];hot+=h("line-"+i,x-32,207,64,160,e.sound===i?"Attach the hook to the unbroken strand":"Attach the hook to a frayed strand");
       }
       if(s.attached!==null&&!s.latched)hot+=h("release",477,436,100,62,"Release the tension weight");
       if(t.place===0)hot+=h("cross",477,559,219,64,"Step out from cover onto the bare rail");
       if(t.place===1)hot+=h("reach",700,547,132,62,"Cross past the rail to the witness shelf");
       if(t.place>0)hot+=h("back",271,520,96,107,"Back under the heavy cloth");
       if(t.place===2)hot+=h("take",870,438,153,68,"Take the read-through from the witness shelf");
     }
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-tension-shelf="'+(passive?"preview":"room")+'" data-door-wall="104,76,1176,512">'+defs+
     '<g id="layer-back">'+shell+'</g><g id="layer-mid"><g id="ts-physical">'+mid+'</g></g><g id="layer-front"><g id="ts-cover">'+
     floorSigns+
     '<ellipse data-ts-ground-shadow cx="640" cy="584" rx="51" ry="15" fill="url(#ts-eye)" opacity=".68"/>'+
     '<ellipse data-ts-player cx="291" cy="590" rx="55" ry="17" fill="#ceb181" opacity=".22"/>'+cover+
     P("M317 636h476m-58-8h75m183-4h55","none","#5a4d3c",2)+
     (!passive?G("world",P("M1086 646h82l19 29h-126Z","#51463b","#332b2b",3)+
       P("M1096 662h64m-52-6 9 6-9 4m28-10 10 6-10 4","none","#b09870",2)):"")+'</g></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {turn,enter,scene,legPath,leg};
})(TensionShelf);
