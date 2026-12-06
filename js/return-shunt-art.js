/* Original workshop surfaces, no clue imagery baked behind a hotspot. */
"use strict";
const ReturnShuntArt=(()=>{
 const wallTint="#3f4a46";
 const t=d=>`<path d="${d}" fill="none" stroke="#c5b387" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
 const sym=k=>k==="cup"?"M-18-9v8q18 30 36 0v-8M-20-10h40":"M-17 14l27-27m-3-2 8 8m-11-1 6 6m-11-1 5 5";
 const screw=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="#938061" stroke="#4f4132"/><path d="M${x-2} ${y+1}l4-2" stroke="#3d3931" stroke-width="1"/>`;
 function badge(k,x,y,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})" data-shunt-mark="${k}"><path d="M-26-22h52v44h-52Z" fill="#34362f" stroke="#807057" stroke-width="2"/>${t(sym(k))}</g>`;}
 const nick=(x,y,q)=>q==="low"?"":Array.from({length:q==="high"?36:13},(_,i)=>{
   const X=x+((i*131)%232),Y=y+(i*29%83);
   return `<path d="M${X} ${Y}l${2+i%6} ${i%3-1}" fill="none" stroke="${i%2?"#ba9e73":"#262522"}" stroke-width=".71" opacity=".51"/>`;
 }).join("");
 function creature(x,y,scale,q,s){
   const k=s.runner.steps,tilt=k%2?4:-2,coat="M-20-106q39-43 70-25l22 29 1 27-18 12-6 54-17 3-4-42-13 4-7 46-28-1 6-10 3-52-12-13Z";
   return `<g transform="translate(${x} ${y}) scale(${scale})" data-shunt-pawn="${s.runner.id}" data-shunt-steps="${k}">
    <defs><clipPath id="rs-pawn-hide"><path d="${coat}"/></clipPath></defs>
    <ellipse cy="1" cx="28" rx="68" ry="13" fill="#141718" opacity=".83"/>
    <ellipse cx="6" cy="0" rx="31" ry="5" fill="#121719"/>
    <path d="${coat}" fill="url(#rs-pawn-hide-finish)" stroke="#231f24" stroke-width="4"/>
    ${q==="low"?"":`<path d="${coat}" fill="url(#rs-wall-grain)" clip-path="url(#rs-pawn-hide)" opacity=".63" style="mix-blend-mode:soft-light"/>`}
    <path d="M-20-84q15 8 18 29l-13 14 13 8 25-23-12-32m55 6q12 16 25 31l-12 12-17-15-10-13" fill="#76594c" stroke="#403432" stroke-width="3"/>
    <path d="M-13-53l23 4" stroke="#d6a251" stroke-width="5" data-shunt-witness-band/>
    <path d="M-14-52l22 5m-18-3-1-5m12 7v-4" stroke="#8d5146" stroke-width="1.3"/>
    <g transform="rotate(${tilt} 37 -124)">
      <path d="M15-128l2-22 16-16 26 1 16 14 1 22-12 17-38 1Z" fill="#826d60" stroke="#4b3939" stroke-width="4"/>
      <path d="M22-141q25-17 50-11l3 13-24 9-30 3Z" fill="#1f2323" stroke="#a78b65" stroke-width="3"/>
      <path d="M28-133l9-3m11-6l11-3" stroke="#dbb479" stroke-width="2"/>
      <path data-shunt-jaw-trace d="M65-129l4 10-7 10-6 2v-12Z" fill="#612f2e" stroke="#402625"/>
      <path d="M58-108q3 9-2 15m9-19 2 6" stroke="#8a4c41" stroke-width="1.4" fill="none"/>
    </g>
    <path d="M1-78l14-6 13 3 12 14m-12 14 14-13 11 4M1-15l-2 11 14-1m21-15 1 15 10 1" fill="none" stroke="#8d7866" stroke-width="2" opacity=".69"/>
   </g>`;
 }
 const labels={longrecord:"Return to the original ward record",shuntworks:"Go to the shunt works",shunteast:"Go through the east bay",shuntwest:"Go through the west bay",shuntcover:"Go behind the felt baffle"};
 const theme={shuntworks:"#4c5550",shunteast:"#525247",shuntwest:"#555143",shuntcover:"#514745"};
 function scene(M,room,s,e,hs,q,preview=false){
   const {threshold}=RoomArt,{desk,home,east,west,cover}=M.rooms,detail=q!=="low";
   let art="",hot="";
   const hit=(key,x,y,w,h,label,body)=>{art+=`<g id="v-rs-${key}">${body}</g>`;hot+=hs("rs-"+key,x,y,w,h,label,"v-rs-"+key);};
   const base=(name)=>name==="wood"?"wood":"wet-stone";
   const roomGrain=detail?`<pattern id="rs-wall-grain" width="310" height="280" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="310" height="280" preserveAspectRatio="none"/></pattern><pattern id="rs-floor-grain" width="260" height="190" patternUnits="userSpaceOnUse"><image href="art/service-interiors/${base(room===cover?"wood":"stone")}-${q}.webp" width="260" height="190" preserveAspectRatio="none"/></pattern>`:"";
   const surface=(target,x,y,w,h)=>{
     const id="rs-go-"+target;
     if(preview)return;
     if(!M.linked(s,room,target)){
      if(!M.missing(s)||s.gone!==target)return;
      const flat=`<g data-shunt-missing="${target}" data-shunt-tells="still-thread dead-rebound">
       <path d="M${x-3} ${y}h${w+6}v${h-7}h-${w+6}Z" fill="#464640" stroke="#594e44" stroke-width="7"/>
       <path d="M${x+9} ${y+14}h${w-18}v${h-18}h-${w-18}Z" fill="#373c36" stroke="#6b6551" stroke-width="5"/>
       <path d="M${x+15} ${y+h-35}h${w-30}m-${w-30} 12h${w-30}" fill="none" stroke="#49483f" opacity=".84" stroke-width="4"/>
       <path data-shunt-thread="still" d="M${x+.69*w} ${y+19}v63" stroke="#ac9674" fill="none" stroke-width="1.8"/>
       <path d="M${x+.69*w-3} ${y+82}h6" stroke="#ac8361" stroke-width="1.9"/>
      </g>`;
      hit("hear-"+target,x+12,y+55,w-24,h-75,"Tap the missing threshold",flat);
      return;
     }
     hot+=RoomArt.doorHit(hs,id,{x,y,width:w,height:h},labels[target]);
     const isBay=[east,west].includes(target);
     art+=`<g data-wall-frame="${[x-12,y-12,w+24,h+12].join(",")}">${threshold(id,{x,y,width:w,height:h},{arch:false,open:true,leaf:!isBay,hinge:x>640?"right":"left",wood:"#575a50",stone:"#8f8169",receiving:target})}</g>`;
     if(isBay){
       art+=`<g transform="translate(${x} ${y})" clip-path="url(#v-${id}-joinery-opening)">
${M.visible(s)&&s.runner.room===target?creature(w*.37,h-.8,.75,q,s):""}
        <g class="shunt-thread-pull" style="transform-origin:${w*.69}px 19px"><path data-shunt-thread="pull" d="M${w*.69} 19q-4 36 1 63" stroke="#ac9674" fill="none" stroke-width="1.8"/></g></g>`;
     }
   };
   const control=(raised)=>{
     art+=`<ellipse cx="643" cy="598" rx="221" ry="20" fill="#191d1c" opacity=".81"/>
      <path d="M501 395 542 335h187l53 65-28 173H522Z" fill="#212526" stroke="#343730" stroke-width="4"/>
      <path d="M515 407l37-61h168l51 57-14 24H520Z" fill="url(#rs-iron)" stroke="#94816c" stroke-width="3"/>
      <path d="M522 429h231v131H522Z" fill="url(#rs-iron)" stroke="#292b26" stroke-width="5"/>
      <path d="M538 541h194" stroke="#8f795c" stroke-width="1.8" opacity=".48"/>
      ${detail?nick(522,444,q):""}
      ${screw(542,451)}${screw(734,451)}${screw(543,545)}${screw(734,545)}
      <g transform="translate(636 499)">
       <path d="M-62 5a62 62 0 0 1 124 0v22H-62Z" fill="#242826" stroke="#8a785c" stroke-width="3"/>
       <path d="M-51 1a51 51 0 0 1 102 0" fill="none" stroke="#9e8b60" stroke-width="1.8" stroke-dasharray="3 4"/>
       <path data-shunt-clock d="M0 0-48 5" stroke="${s.runner.room===e.live?"#e4ae67":"#c2a683"}" stroke-width="2.4" transform="rotate(${s.phase==="traded"?Math.max(0,s.timer/e.hold)*180:s.runner.room===e.live?136:0})" data-shunt-loaded="${s.runner.room===e.live}"/>
       <circle r="4.4" fill="#926a4e"/>
      </g>`;
     if(!raised){
       hit("face",545,350,177,82,"Face the shunt instruments",`<path d="M553 391l33-33h105l27 33-15 18H570Z" fill="#8c7859" stroke="#544c3c" stroke-width="2"/>${t("M599 386h68m-42-12 8-8 8 8")}`);
       return;
     }
     const lever=(x,y,arm)=>`<g transform="translate(${x} ${y})"><rect x="-26" y="-20" width="52" height="37" rx="5" fill="#2a302c" stroke="#7b6c57" stroke-width="2"/><path d="M0 4l${arm?-14:15}-27" stroke="#aa9473" stroke-width="6" stroke-linecap="round"/><circle cx="${arm?-14:15}" cy="-23" r="7" fill="#845b4c" stroke="#44382e" stroke-width="2"/></g>`;
     hit("trip",531,280,88,76,"Pull the inspection blind",lever(568,329,false));
     hit("swap",655,280,91,76,"Pull the counterweight to trade the missing bay",lever(703,329,true));
     hit("face",552,572,181,68,"Look back to the doors",`<path d="M559 602l35-22h106l25 23-26 13H589Z" fill="#786349" stroke="#463e34" stroke-width="2"/>${t("M627 604l10-9 10 9")}`);
   };
   if(room===desk){
     if(s.panel){
       art+=`<path d="M116 96h1043v455H116Z" fill="#29312e" opacity=".85" data-shunt-instrument-wall/><path d="M446 141v146m388-146v146" stroke="#2b302a" stroke-width="22"/><path d="M444 147v140m388-146v146" stroke="#726454" stroke-width="5"/>`;
       control(true);
     }else{
       surface(home,70,215,167,292);surface(west,291,194,172,313);surface(east,816,194,172,313);surface(cover,1049,215,167,292);
       control(false);
       if(M.visible(s)&&s.runner.room===desk)art+=creature(473,546,1.1,q,s);
       if(s.phase==="traded")hit("return",548,610,175,58,"Restore the bay while its scale holds",`<path d="M567 621h132l17 28H555Z" fill="#69513d" stroke="#2c2426" stroke-width="4"/>${t("M605 636h55m-10-6 10 6-10 6")}`);
       if(s.phase==="echo-returned"&&M.visible(s)&&s.runner.room===e.live&&!s.checkedReturn){
         hit("verify",568,611,138,67,"Compare the returning runner’s amber wrist band",`<path d="M576 626l116-5-7 35-102 3Z" fill="#514934" stroke="#322926" stroke-width="4"/><path d="M596 640l66-3" stroke="#d5aa64" stroke-width="7"/>`);
       }
     }
   }else{
     surface(desk,106,180,177,327);
     if(room===cover){
       const gather=s.covered?-39:0, felt="M-70 0H390v303l-39 25-41-17-38 25-49-18-66 21-48-17-60 12-61-18-58 10Z";
       art+=`<g data-shunt-baffle>
        <defs><clipPath id="rs-wet-felt"><path d="${felt}"/></clipPath>
          <linearGradient id="rs-felt-ribs" x2="100%" y2="0%"><stop stop-color="#6e6956"/><stop offset=".37" stop-color="#4e5042"/><stop offset=".74" stop-color="#393f35"/><stop offset="1" stop-color="#6b6456"/></linearGradient></defs>
        <path d="M360 185h577" stroke="#201d1c" stroke-width="19"/><path d="M375 179h538" stroke="#56463d" stroke-width="11"/><path d="M391 176h530" stroke="#aa8b65" opacity=".66" stroke-width="2"/>
        <g transform="translate(496 184)"><g data-shunt-felt-shift style="transform:translateX(${gather}px)">
         <path d="${felt}" transform="translate(8 7)" fill="#252a26" opacity=".66"/>
         <path d="${felt}" fill="url(#rs-felt-ribs)" stroke="#292d29" stroke-width="5"/>
         ${detail?`<image data-shunt-felt-material href="art/return-shunt/scuffed-felt-${q}.webp" x="-70" y="0" width="467" height="343" preserveAspectRatio="none" clip-path="url(#rs-wet-felt)" opacity="${q==="high"?.72:.50}" style="mix-blend-mode:normal"/>`:""}
         <path d="M-42 12q-5 129 2 286M14 11q15 198 4 282M74 18q-10 204 5 283m60-290q16 198 9 292m71-285q-8 174-2 283m71-287q12 161 5 288m58-285 11 261" stroke="#8c846c" stroke-width="${detail?3.1:6}" fill="none" opacity=".51"/>
         <path d="M9 301l139 8 56 9m-123-30-19 11m178 9 37 3 13-5" stroke="#593f39" stroke-width="4.7" opacity=".72"/>
         ${[-57,32,127,218,309,378].map(x=>`<circle cx="${x}" cy="-3" r="5" fill="#36332a" stroke="#8a7451" stroke-width="1.3"/>`).join("")}
        </g></g>
       </g>`;

       hit("hide",478,464,305,80,s.covered?"Step out from behind the felt":"Crouch behind the felt baffle",`<path d="M493 511l136-23 139 25-15 16H522Z" fill="#332f2c" opacity=".78"/>`);
       if(!s.winding)hit("wind",976,334,142,138,"Wind the sheltered clockwork",`<path d="M983 366h120v116H983Z" fill="url(#rs-iron)" stroke="#746654" stroke-width="4"/><rect x="1007" y="389" width="69" height="67" rx="34" fill="#483d35" stroke="#a99267" stroke-width="4"/>${t("M1032 418h19l13-19m-16 19v15")}`);
       for(const [i,k] of ["cup","reed"].entries()){
         const x=446+i*257;
         hit(k,x,568,153,109,"Ring the "+k+" striker",`<path d="M${x+2} 645l16-60h111l15 60H${x+2}Z" fill="url(#rs-iron)" stroke="#987e5f" stroke-width="4"/>${badge(k,x+73,610,.76)}`);
       }
       if(s.sheet&&!s.done)hit("file",979,537,165,113,"File the salvaged scale record",`<path d="M990 580l25-36h113l7 60H987Z" fill="#847257" stroke="#483d34" stroke-width="4"/>${t("M1015 573h85m-86 7h70")}`);
     }else{
       art+=`<path d="M440 163h677v64H440Z" fill="#444946" stroke="#8d7a61" stroke-width="5"/>
        <path d="M474 189h283q38 8 38 43v115m-22-156h277v156" fill="none" stroke="#232827" stroke-width="16"/>
        <path d="M472 184h283q42 8 42 42v104m-28-145h277v145" fill="none" stroke="#7c7361" stroke-width="5"/>
        <ellipse cx="772" cy="595" rx="290" ry="27" fill="#1d2120" opacity=".77"/>
        <path d="M541 480l74-106h324l78 107-27 81H573Z" fill="url(#rs-iron)" stroke="#32362f" stroke-width="6"/>
        <path d="M570 485l49-87h312l61 87Z" fill="#3c443c" stroke="#988a6f" stroke-width="4"/>
        <path d="M600 474l39-58h274l43 58Z" fill="#292c2a" stroke="#776f5f" stroke-width="4"/>
        <path d="M607 530l312-30 27 19-53 14-64-3-91 21-117-10Z" fill="#592b2d" opacity=".7"/>
        ${detail?nick(605,488,q):""}`;
       if(!preview&&room===e.live)art+=badge(e.tone,778,305,1.58);
       if(!preview&&M.visible(s)&&s.runner.room===room)art+=creature(1050,573,1.24,q,s);
       if(!preview&&s.phase==="traded"&&room===e.lost&&!s.sheet)hit("lift",633,410,219,99,"Lift the original scale impression",`<path d="M644 466l62-44 109 8 29 35-65 27-122-9Z" fill="#a58e69" stroke="#514737" stroke-width="4"/>${t("M697 457l105 7m-111 2 83 10")}`);
     }
   }
   if(!preview&&!s.panel)hit("world",47,574,147,79,"Walk the physical shunt in first person",
    '<path d="M58 633l27-49h99l-11 51H58Z" fill="#4f4838" stroke="#2b2925" stroke-width="4"/><path d="M75 623h94m-84-10h85m-79-10h84m-79-10h82" stroke="#948368" stroke-width="3"/>');
   const dark=s.covered&&room===cover;
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-shunt-room="${room}" data-shunt-stage="${s.phase}" data-shunt-view="${s.panel?"instruments":"front"}" data-shunt-covered="${dark}" data-door-wall="47,88,1237,508">
    <defs>${roomGrain}
    <linearGradient id="rs-wall" x2="31%" y2="100%"><stop stop-color="${theme[room]||wallTint}"/><stop offset=".52" stop-color="#4c5249"/><stop offset="1" stop-color="#373d37"/></linearGradient>
    <linearGradient id="rs-ground" x2="0%" y2="100%"><stop stop-color="#4d4b3f"/><stop offset="1" stop-color="#34362e"/></linearGradient>
    <linearGradient id="rs-iron" x2="37%" y2="100%"><stop stop-color="#9a8569"/><stop offset=".31" stop-color="#696252"/><stop offset=".8" stop-color="#4c4840"/><stop offset="1" stop-color="#383733"/></linearGradient>
    <linearGradient id="rs-pawn-hide-finish" x2="29%" y2="100%"><stop stop-color="#796360"/><stop offset=".63" stop-color="#504641"/><stop offset="1" stop-color="#302e2b"/></linearGradient></defs>
    <g id="layer-back"><rect width="1280" height="720" fill="url(#rs-wall)"/>
    ${detail?'<path d="M45 83h1192v420H45Z" fill="url(#rs-wall-grain)" opacity=".61" style="mix-blend-mode:soft-light"/>':""}
    <path d="M0 518h1280v202H0Z" fill="url(#rs-ground)"/>
    ${detail?'<path d="M1 518h1278v202H1Z" fill="url(#rs-floor-grain)" opacity=".4" style="mix-blend-mode:soft-light"/>':""}
    <path d="M0 506h1280v11H0ZM0 578h1280M0 654h1280M153 720l247-209m214 209 46-209m438 209-282-209" fill="none" stroke="#2f322b" stroke-width="5"/>
    <path d="M50 165h1181m-995 20h749" fill="none" stroke="#706955" stroke-width="3" opacity=".61"/>
    ${FixtureLight.hang("return-shunt",636,138,{roof:40,wide:.91,enamel:"#505c50",spill:[636,521,302]})}</g>
    <g id="layer-mid">${art}</g><g id="layer-front">${dark?'<path d="M0 0h1280v720H0Z" fill="#202720" opacity=".21" pointer-events="none"/>':""}</g><g id="hotspots">${hot}</g></svg>`;
 }
 return {scene};
})();
