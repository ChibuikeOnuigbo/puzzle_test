/* Late street branch: a figure's gesture matters more than the office bell. */
"use strict";
const WaitingRoom=(()=>{
 const M=WaitingSignal;
 const here=()=>State.get().room,seed=()=>State.get().counts.code,read=()=>M.state(State.flag(M.key));
 const available=()=>State.flag("fullSurvey")===true&&ReturnDelivery.active()&&State.flag("returnFrameFiled")===true;
 const linked=(a,b)=>M.linked(a,b,available()||M.owns(here()),read());
 const listed=()=>available()||M.owns(here())?[M.awning,M.desk,...(read().crossed?[M.street]:[])]:[];
 const ready=()=>!Rooms.transitioning()&&!Popups.count();
 const move=id=>{if(ready()&&linked(here(),id))Rooms.goto(id);};
 let lastSound="",arrival=0,slide=-1;
 const lines={
    shutter:"",
    warning:"The bell reached the waiting figure. It ducks behind the glass. The watchman stays at the gate.",
    muffled:"The two covered grilles swallow the strike.",
    lure:"The far shutter rattles. Boots turn away from the gate.",
    guard:"The watchman is still at the gate. I keep to the shelter.",
 };
 function act(a){
   if(!ready()||!M.owns(here()))return;
   const where=here(), old=read(), {s,event}=M.step(old,seed(),where,a);
   if(event==="none")return;
   const focus=document.activeElement?.dataset?.hs;
   Dialogue.clear();RoomFeedback.clear();
   if(JSON.stringify(old)!==JSON.stringify(s))State.setFlag(M.key,s);
   if(event==="cross"){move(M.street);return;}
   if(event==="shutter"){slide=a;AudioM.woodCatch();}
   if(event==="warning"||event==="muffled"||event==="lure"){
      AudioM.streetBell(M.gains(s,seed()));
      if(event==="lure"){AudioM.footsteps(3);arrival=performance.now();}
      lastSound=event;
   }
   if(event==="shutter")lastSound="";
   Rooms.render();Game.refreshHUD();
   if(focus)(document.querySelector('#scene-holder [data-hs="'+focus+'"]')||
     document.querySelector('#scene-holder [data-hs="signal-return"]'))?.focus({preventScroll:true});
   if(lines[event])RoomFeedback.show(lines[event]);
   if(event==="witness")Dialogue.say("The whistle was for people, not parcels. The office must have stopped counting us when the path was covered.");
 }
 const hints=[
   "The figure behind the glass is pointing to the side where people are waiting. Don't send the bell there.",
   "In the bell booth, a lifted shutter carries a sharp rattle to its alcove. A lowered one leaves only a dull knock.",
   "Send it into the empty alcove. When the watchman leaves the middle, cross by the open gate."
 ];
 const objective=()=>M.owns(here())&&!read().met?(read().crossed?"Meet the waiting figure under the far lamp":"Draw the watchman away from the crossing"):null;
 const journal=()=>read().met?`<section class="investigation-journal"><h3>The Waiting Signal</h3><p>The street bell was a warning between neighbours. The office logged it as a delivery signal after it cut their walkway from the record.</p></section>`:"";
 const rect=(x,y,width=140,height=274)=>({x,y,width,height});
 // This is a bend behind gate 18, not another door on the lawn.
 const pathBox={x:1118,y:544,w:99,h:112}, postX=1166, postY=640;
 const entryArt=()=>{
   if(!available())return"";
   const q=Settings.get("quality"), surface="M1094 684c21-18 29-39 51-53 38-25 75-45 135-60v36c-55 20-94 44-141 74Z";
   return `<g id="v_signal-entry" data-signal-path>
     <defs><clipPath id="signal-path-gravel"><path d="${surface}"/></clipPath><linearGradient id="signal-path-earth" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#3f4844"/><stop offset=".69" stop-color="#253230"/><stop offset="1" stop-color="#182729"/></linearGradient></defs>
     <path d="${surface}" fill="url(#signal-path-earth)"/>
     ${q==="low"?"":`<image clip-path="url(#signal-path-gravel)" href="art/service-interiors/wet-stone-${q}.webp" x="1090" y="566" width="195" height="120" preserveAspectRatio="none" opacity=".49" style="mix-blend-mode:soft-light"/>`}
     <path d="M1107 674q28-35 76-47t97-48m-144 90q26-13 53-19l54-24" fill="none" stroke="#738071" stroke-width="1.5" opacity=".54"/>
     <path d="M1121 663l7-17 6 5m28-17 16-13 5 2m-41 58 10-11 7 3m88-47 10-7 7 1" fill="none" stroke="#787967" stroke-width="2" opacity=".44"/>
     <g transform="translate(${postX} ${postY})" data-path-placard>
       <path d="M-19 1q9-6 21-6l33 7-18 4-37-2Z" fill="#141b1a" opacity=".81"/>
       <path d="M-12 1l8-6 9 2 4 5-9 2Z" fill="#383d34"/>
       <path d="M7-27l-1 23-3 3 1-44Z" fill="#1e2520"/>
       <path d="M-6 0v-87l8-2 5 4v85Z" fill="#414d42" stroke="#202924" stroke-width="2.6"/>
       <path d="M-3-2v-83L1-86v84Z" fill="#6c735b" opacity=".49"/>
       <path d="M-37-75l63-3 10 14-11 12-61 3Z" fill="#182623" stroke="#233330" stroke-width="1.3"/>
       <path d="M-39-78l32-1 4 2 27-4 12 14-13 11-37 1-4-2-20 4Z" fill="#535e4d" stroke="#25332c" stroke-width="1.5"/>
       <path d="M-36-76l59-3 10 12-11 9-57 3Z" fill="none" stroke="#899174" opacity=".47"/>
       ${q==="low"?"":'<path d="M-34-72l31-2m10 15 11-2m-53 4 17-1m13 42v-25M4-8v-17" stroke="#9d9c77" opacity=".4" stroke-width=".9"/>'}
       <path d="M-21-66l37-1m-8-5 8 5-8 5" fill="none" stroke="#262c25" stroke-width="4.1" stroke-linecap="round"/>
       <path data-path-engraving d="M-21-66l37-1m-8-5 8 5-8 5" fill="none" stroke="#c9bc91" stroke-width="2.5" stroke-linecap="round"/>
       ${q==="low"?"":'<path d="M-20-63l29-1m0 3 5-3m-22-10-9 2M0-9l-.4-23m-31-23l7 1 3-2" fill="none" stroke="#aaad8a" stroke-width=".95" opacity=".64"/><path d="M-7-20l-4 7v9m14-11 3 6 3 3" fill="none" stroke="#496559" stroke-width="1.5" opacity=".8"/>'}
       ${q==="low"?"":'<path d="M-32-75l22 1 13-3m-34 13 10 2m40-9 5 2m-30 9-10 1m8 42 3-24" fill="none" stroke="#a7ad8c" stroke-width=".8" opacity=".54"/>'}
       <circle cx="-30" cy="-66" r="1.7" fill="#212924"/><circle cx="24" cy="-68" r="1.55" fill="#303527"/>
     </g>
   </g>`;
 };
 const entrySpot=hs=>available()?hs("signal-entry",pathBox.x,pathBox.y,pathBox.w,pathBox.h,"Follow the service path around gate 18","v_signal-entry"):"";
 const frame=(id,b,label)=>RoomArt.door(id,b,{label,color:"#4a564f"});
 const button=(hs,id,b,label)=>RoomArt.doorHit(hs,id,b,label);
 function common(title,scene,spots){
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><title>${title}</title>
   <defs>
    <linearGradient id="ws-wall" x2="0%" y2="100%"><stop stop-color="#212b2b"/><stop offset=".6" stop-color="#545748"/><stop offset="1" stop-color="#2e3b35"/></linearGradient>
    <linearGradient id="ws-floor" x2="0%" y2="100%"><stop stop-color="#394640"/><stop offset="1" stop-color="#1b2929"/></linearGradient>
    <linearGradient id="ws-metal" x2="0%" y2="100%"><stop stop-color="#a59b7c"/><stop offset=".4" stop-color="#5a6251"/><stop offset="1" stop-color="#343c34"/></linearGradient>
    <linearGradient id="ws-glass" x2="0%" y2="100%"><stop stop-color="#809c8d" stop-opacity=".33"/><stop offset="1" stop-color="#202d26" stop-opacity=".65"/></linearGradient>
    <radialGradient id="ws-edge" r=".75"><stop offset=".46" stop-color="#06100e" stop-opacity="0"/><stop offset="1" stop-color="#06100e" stop-opacity=".77"/></radialGradient>
    <clipPath id="ws-paving"><path d="M98 440h1082l100 280H0Z"/></clipPath>
    <clipPath id="ws-pane"><path d="M485 187h302v220H485Z"/></clipPath>
   </defs><g id="layer-back"><rect width="1280" height="720" fill="#26312d"/>
    <path d="M98 77h1082v367H98Z" fill="url(#ws-wall)"/><path d="M98 440h1082l100 280H0Z" fill="url(#ws-floor)"/>
    ${Settings.get("quality")==="low"?"":`<image href="assets/textures/basement-security/masonry.webp" x="98" y="78" width="1082" height="361" preserveAspectRatio="none" opacity=".24"/>
      <image href="assets/textures/basement-security/concrete.webp" x="0" y="440" width="1280" height="280" preserveAspectRatio="none" opacity=".3" clip-path="url(#ws-paving)"/>`}
    <path d="M98 430h1082v13H98Z" fill="#585e50" stroke="#27352e" stroke-width="3"/>
    <path d="M98 445h1082M80 498h1120M49 573h1179M24 650h1226M337 443 262 720m266-277-44 277m270-277 28 277m199-277 87 277" fill="none" stroke="#222d28" stroke-width="3"/>
    ${FixtureLight.hang("waiting-signal-lamp",652,164,{wide:.9,roof:70,enamel:"#6f7461"})}
   </g><g id="layer-mid">${scene}</g><g id="layer-front"><rect width="1280" height="720" fill="url(#ws-edge)" pointer-events="none"/></g>
   <g id="hotspots">${spots}</g></svg>`;
 }
 function figure(x,y,scale,side,ghost,walking=0){
   const flip=side===0?-1:1;
   return `<g data-signal-figure="${ghost?"witness":"watchman"}" transform="translate(${x} ${y}) scale(${scale})"><g><g transform="scale(${flip} 1)">
     <ellipse cx="0" cy="7" rx="32" ry="10" fill="#101b17" opacity=".64"/>
     <path d="M-15-64-18 2h10L0-43l10 46 10-1-4-65Z" fill="${ghost?"#5c7060":"#262d2a"}" stroke="#252f28" stroke-width="2"/>
     <path d="${ghost?"M-16-88-29-58l-4 31 14 4 8-34 3 20 27 6-5-29 13-4 17-15 20-9-2-7-28 7-15 12-7-12Z":
       "M-18-87-34-56l-5 34 8 3 10-30-1 24-7 15 21 10 14-5 10 3 21-11-12-13-5-32 12 32 9-5-7-40-17-20Z"}"
       fill="${ghost?"#789183":"#3d4338"}" stroke="#2b3c33" stroke-width="2"/>
     <path d="M-20-100q6-20 20-23 15-3 22 16l-9 27-16 4-15-13Z" fill="${ghost?"#a1b2a0":"#666d5a"}" stroke="#3a4b41" stroke-width="3"/>
     ${ghost?'<path d="M-6-105l4 5m10-5-1 7m-8 11h7" stroke="#354f48" stroke-width="2"/>' :
       '<path d="M-16-105l32 2-4 23H-8Z" fill="#252d26"/><path d="M-13-92l5 1m15-2 5-1" stroke="#ab8767" stroke-width="2"/>'}
     <path d="M-11-74q13 9 24-3m-20 14-5 27" fill="none" stroke="#839083" opacity=".62" stroke-width="2.5"/>
   </g>${walking?`<animateTransform attributeName="transform" type="translate" values="${walking} -3;${walking*.77} 0;${walking*.43} -3;${walking*.2} 0;0 0" dur=".86s" fill="freeze"/>`:""}
   </g></g>`;
 }
 function awning(hs){
   const s=read(), side=M.blocked(seed());
   const entry=rect(131,164), booth=rect(321,186,122,256), crossing=rect(997,160,159,281);
   const x=s.actor===null?1068:s.actor===0?849:933;
   const moveActor=s.actor!==null&&performance.now()-arrival<2200&&!Settings.get("reducedMotion")&&here()===M.awning;
   return common("The Waiting Awning",`
      ${frame("signal-home",entry,"PORCH")}${frame("signal-desk",booth,"BELL")}
      ${RoomArt.threshold("signal-cross",crossing,{arch:false,leaf:false,stone:"#6e776a",receiving:M.street})}
      <path d="M475 179h322v232H475Z" fill="#475c50" stroke="#252f28" stroke-width="8"/>
      <g id="v_signal-witness" data-signal-shelter="${side}">
        <g clip-path="url(#ws-pane)">
          <path d="M485 187h302v220H485Z" fill="#30483f"/>
          <path d="M486 406l85-79h143l72 79Z" fill="#627669" opacity=".35"/>
          ${!s.crossed?figure(side===0?598:665,395,1.12,side,true):""}
        </g>
        <path d="M485 187h302v220H485Z" fill="url(#ws-glass)" stroke="#718477" stroke-width="2"/>
        <path d="M636 187v220m-149-112h299" stroke="#394840" stroke-width="8"/>
        <path d="M633 193v207" stroke="#819487" stroke-width="2"/>
      </g>
      <path d="M466 411h337v16H466Z" fill="#647365" stroke="#303e34" stroke-width="4"/>
      <path d="M817 201h56v224h-56Zm88 0h56v224h-56Z" fill="#263731" stroke="#617063" stroke-width="4"/>
      <path d="M832 246h29v121h-29Zm88 0h29v121h-29Z" fill="#35433b" stroke="#829080" stroke-width="2"/>
      <path d="M828 270h39m-38 26h38m-38 26h38m-38 26h38M915 270h39m-38 26h38m-38 26h38m-38 26h38" fill="none" stroke="#556b5b" stroke-width="3"/>
      <g id="v_signal-actor" data-signal-actor="${s.actor===null?"gate":M.sides[s.actor]}">
        ${figure(x,451,s.actor===null?1.56:1.23,s.actor,false,moveActor?(1068-x)/1.23:0)}
      </g>`,button(hs,"signal-home",entry,"Return to the main porch")+
      button(hs,"signal-desk",booth,"Enter the protected bell booth")+
      button(hs,"signal-cross",crossing,"Cross the open service gate if the way is clear")+
      hs("signal-look",480,185,305,226,"Describe the witness gesture and the watchman’s position","v_signal-witness"));
 }
 function grill(i,x,s,animate){
   const open=s.gates[i], heard=lastSound&&M.gains(s,seed())[i]>=M.bounds.threshold;
   const plateY=open?-49:0;
   return `<g id="v_signal-shutter-${i}" data-signal-shutter="${open?"open":"closed"}" transform="translate(${x} 254)">
     <path d="M-88-26h176v161H-88Z" fill="#343e35" stroke="#788273" stroke-width="7"/>
     <path d="M-75-13h150v136H-75Z" fill="#27372e" stroke="#4b6455" stroke-width="4"/>
     ${Array.from({length:5},(_,k)=>`<path d="M-67 ${k*22+7}H67" stroke="#677a69" stroke-width="3"/>`).join("")}
     <g transform="translate(0 ${plateY})" data-signal-slide>
       <path d="M-75 15H75v92H-75Z" fill="url(#ws-metal)" stroke="#293830" stroke-width="5"/>
       <path d="M-66 27H66m-130 57h126" stroke="#8e997d" opacity=".62" stroke-width="2"/>
       <rect x="-18" y="69" width="36" height="8" rx="4" fill="#958768" stroke="#3e4338" stroke-width="2"/>
       ${animate?`<animateTransform attributeName="transform" type="translate" values="0 ${open?0:-49};0 ${plateY}" dur=".32s" calcMode="spline" keySplines=".35 0 .65 1" keyTimes="0;1" fill="freeze"/>`:""}
     </g>
     <path d="M-65 112H64l16 19H-80Z" fill="#526258" stroke="#2c3c34" stroke-width="4"/>
     <path data-signal-rattle="${heard?"sharp":"dull"}" d="M8 123q36-23 62-7-23 10-51 15Z" fill="${heard?"#c5b091":"#938f73"}" stroke="#576450" stroke-width="2">
       ${heard&&!Settings.get("reducedMotion")?'<animateTransform attributeName="transform" type="rotate" values="0 10 126;-13 10 126;9 10 126;-4 10 126;0 10 126" dur=".61s" fill="freeze"/>':""}</path>
   </g>`;
 }
 function desk(hs){
   const s=read(), back=rect(140,165), moving=Settings.get("reducedMotion")?-1:slide;
   slide=-1;
   return common("The Bell Booth",`
     ${frame("signal-back",back,"AWNING")}
     ${grill(0,450,s,moving===0)}${grill(1,850,s,moving===1)}
     <path d="M450 226v-37h400v38m-200-38v26" stroke="#293d32" fill="none" stroke-width="11"/>
     <path d="M451 221v-29h398v30m-199-30v24" stroke="#8a8e75" fill="none" stroke-width="3"/>
     <g id="v_signal-strike" data-signal-last="${lastSound}">
       <path d="M608 316q1-49 42-52 40 7 42 52l15 25H593Z" fill="url(#ws-metal)" stroke="#403e32" stroke-width="5"/>
       <path d="M601 337h98m-78-46q25-23 51-2" fill="none" stroke="#c0af85" stroke-width="2.8"/>
       <circle cx="650" cy="349" r="6" fill="#9a8866" stroke="#332f2a" stroke-width="2"/>
       <path d="M650 354v100" stroke="#b4a787" stroke-width="4" stroke-dasharray="3 4"/>
       <path d="M633 454h34v16h-34Z" fill="#8d7b5e" stroke="#514334" stroke-width="4"/>
     </g>
     <g id="v_signal-duct-note"><path d="M973 238h82v87h-82Z" fill="#817a62" stroke="#333c30" stroke-width="4"/>
       <path d="M983 252h60m-59 12h48m-47 12h56" stroke="#514739" stroke-width="2"/></g>
     <path d="M345 423h206m204 0h197" fill="none" stroke="#677666" stroke-width="5"/>`,button(hs,"signal-back",back,"Return to the sheltered awning")+
     (!s.crossed?[0,1].map((i)=>hs("signal-shutter-"+i,(i===0?450:850)-89,220,178,176,(s.gates[i]?"Lower ":"Lift ")+M.sides[i]+" acoustical shutter","v_signal-shutter-"+i)).join("")+
       hs("signal-strike",588,259,126,215,"Pull the bell rope","v_signal-strike"):"")+
     hs("signal-duct",969,230,91,106,"Describe which grilles are passing sound","v_signal-duct-note"));
 }
 function street(hs){
   const s=read(), back=rect(134,165), shelter=M.blocked(seed());
   return common("The Street Return",`
     ${frame("signal-return",back,"AWNING")}
     <path d="M294 422h736l71 24H247Z" fill="#475b50" stroke="#29382f" stroke-width="5"/>
     <path d="M417 420V188h483v232Z" fill="#293c35" stroke="#6e8273" stroke-width="8"/>
     <path d="M423 401h467l-84-84H525Z" fill="#405449" opacity=".8"/>
     <path d="M516 341l-50 62m118-59-41 62m110-63-19 61m89-63 30 62m53-64 43 64" stroke="#597062" stroke-width="3" opacity=".54"/>
     <path d="M433 211h454m-450 12h442" stroke="#5c7462" stroke-width="4"/>
     <g id="v_signal-meet" data-signal-recorded="${s.met}">
       ${s.crossed?`${figure(647,475,1.72,shelter,true)}
         <path d="M603 479q48 8 105-1l88 14-123 14Z" fill="#252f28" opacity=".45"/>`:""}
     </g>
     <path d="M1004 273h89v137h-89Z" fill="#47584c" stroke="#2c3b30" stroke-width="6"/>
     <path d="M1017 287h62v73h-62Z" fill="#605e4a" stroke="#252f29" stroke-width="3"/>
     <path d="M1024 311h47m-47 15h31m-31 14h43" stroke="#bbb095" stroke-width="2.3"/>`,button(hs,"signal-return",back,"Return to the sheltered awning")+
     (!s.met?hs("signal-witness",575,268,199,228,"Speak to the waiting figure under the lamp","v_signal-meet"):""));
 }
 function describe(isDuct){
   if(!ready()||here()!==(isDuct?M.desk:M.awning))return;
   const s=read();
   const info=isDuct?M.sides.map((name,i)=>`<p>${name}: ${s.gates[i]?"shutter raised; the grille carries a sharp rattle":"shutter lowered; the sound is muffled"}.</p>`).join(""):
     `<p>A figure behind the glass points firmly to the ${M.sides[M.blocked(seed())]} alcove, where someone is waiting. The watchman ${s.actor===null?"blocks the middle gate":`has moved into the ${M.sides[s.actor]} alcove`}.</p>`;
   Puzzles.paperPopup(isDuct?"THE TWO SHUTTERS":"UNDER THE AWNING",info);
 }
 const actions={"signal-entry":()=>move(M.awning),"signal-home":()=>move(M.home),"signal-desk":()=>move(M.desk),
   "signal-back":()=>move(M.awning),"signal-cross":()=>act("cross"),"signal-return":()=>move(M.awning),
   "signal-shutter-0":()=>act(0),"signal-shutter-1":()=>act(1),"signal-strike":()=>act("ring"),
   "signal-witness":()=>act("witness"),"signal-look":()=>describe(false),"signal-duct":()=>describe(true)};
 return {owns:M.owns,available,linked,listed,objective,hints,journal,entryArt,entrySpot,awning,desk,street,actions};
})();
