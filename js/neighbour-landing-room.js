/* Optional west-wing rescue. The inspector uses the ordinary service passage. */
"use strict";
const NeighbourRoom=(()=>{
  const M=NeighbourLanding;
  const here=()=>State.get().room, seed=()=>State.get().counts.code, read=()=>M.state(State.flag(M.key));
  const available=()=>State.flag("fullSurvey")===true&&State.flag("portraitSorted")===true&&
    Investigation.encounter()==="restored"&&!State.flag("finalOpen");
  const active=()=>available()||M.owns(here());
  const linked=(a,b)=>M.linked(a,b,active());
  const listed=()=>active()?[M.landing,M.refuge]:[];
  const ready=id=>here()===id&&!Rooms.transitioning()&&!Popups.count();
  const settled=()=>read().phase===M.phases.crossed;
  const go=to=>{if(ready(here())&&linked(here(),to))Rooms.goto(to);};
  let animatedRoom="",boltMotion=null;
  const animate=()=>!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
  const failedPull=s=>{
    AudioM.woodCatch();
    RoomFeedback.show(s.slider===null?"The grip is in neutral. Its shoe grips neither line.":
      s.phase===M.phases.echo?"Something taps back inside the blind duct. The resident’s shutter does not move.":
      "The resident’s shutter lifts a finger’s width. The receiving bolt stops it.");
  };
  function change(id,action){
    if(!active()||!ready(id))return;
    const s=read(),next=M.step(s,seed(),id,action);
    if(JSON.stringify(s)===JSON.stringify(next)){
      if(action==="pull"&&!settled())failedPull(s);
      return;
    }
    const focus=document.activeElement?.dataset?.hs;
    Dialogue.clear();RoomFeedback.clear();State.setFlag(M.key,next);
    if(s.phase!==M.phases.crossed&&next.phase===M.phases.crossed)animatedRoom=id;
    if(s.latch!==next.latch&&animate())boltMotion=s.latch?44:0;
    Rooms.render();Game.refreshHUD();
    if(focus){
      const target=document.querySelector('#scene-holder .hotspot[data-hs="'+focus+'"]')||
        document.querySelector("#scene-holder [data-hs=neighbour-refuge], #scene-holder [data-hs=neighbour-landing]");
      target?.focus({preventScroll:true});
    }
    if(action==="pull"){
      if(next.phase===M.phases.crossed){AudioM.footsteps(3);RoomFeedback.show("The semaphore drops. Footsteps cross behind the grille.");}
      else failedPull(next);
    }else if(action==="meet"){
      AudioM.open();Dialogue.say(State.flag("drying-passage")?.passed?
        "You left the blanket. I knew the house hadn’t fooled everyone.":
        "I waited where Mara told me. The office called that room empty.");
    }else AudioM.woodCatch();
  }
  const objective=()=>M.owns(here())&&!read().met?(settled()?"Meet the resident in the shelter":"Open a safe passage for the resident"):null;
  const hints=[
    "The landing has two lines, but only one runs through to the resident. The other disappears into a blind duct.",
    "The shelter’s horizontal slide holds the far end of the resident’s shutter, not your passage. Withdraw it to clear the run.",
    "Seat the grip on the line that reaches the shutter, then pull. Walk through the tall service door to meet them.",
  ];
  const journal=()=>read().met?`<section class="investigation-journal"><h3>The Neighbour’s Landing</h3>
    <p>A resident crossed from the booth into the shelter. The office had marked the booth vacant.</p></section>`:"";
  const entryBox={x:1071,y:182,width:156,height:304};
  const entryArt=()=>available()?`<g data-wall-frame="1058,169,182,317">${RoomArt.threshold("neighbour-entry",entryBox,{leaf:false,arch:false,stone:"#6c665a",receiving:M.landing})}</g>`:"";
  const entrySpot=hs=>available()?RoomArt.doorHit(hs,"neighbour-entry",entryBox,"Follow the service steps to the Neighbour’s Landing"):"";
  const door=(id,x,to)=>RoomArt.door(id,{x,y:155,width:142,height:279},{color:"#514740",label:to});
  const doorSpot=(hs,id,x,label)=>RoomArt.doorHit(hs,id,{x,y:155,width:142,height:279},label);
  const skin=(name,main,spots)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <title>${name}</title><defs>
    <linearGradient id="nb-wall" x2="0" y2="100%"><stop stop-color="#242a2a"/><stop offset=".61" stop-color="#514b40"/><stop offset="1" stop-color="#383430"/></linearGradient>
    <linearGradient id="nb-floor" x2="0" y2="100%"><stop stop-color="#4a483d"/><stop offset="1" stop-color="#22231e"/></linearGradient>
    <linearGradient id="nb-brass" x2="10%" y2="100%"><stop stop-color="#b6a488"/><stop offset=".42" stop-color="#767360"/><stop offset=".52" stop-color="#a98a5e"/><stop offset="1" stop-color="#564c3a"/></linearGradient>
    <radialGradient id="nb-dark" r=".73"><stop offset=".47" stop-color="#0b0e0a" stop-opacity="0"/><stop offset="1" stop-color="#0b0e0a" stop-opacity=".79"/></radialGradient>
    <clipPath id="nb-panel"><rect x="389" y="333" width="250" height="81"/></clipPath>
    <clipPath id="nb-pave"><path d="M110 427h1060l110 293H0Z"/></clipPath>
    <clipPath id="nb-grille"><rect x="865" y="259" width="130" height="143"/></clipPath>
  </defs>
  <g id="layer-back"><rect width="1280" height="720" fill="#2c2927"/>
    <path d="M110 77h1060v359H110Z" fill="url(#nb-wall)"/>
    <path d="M110 427h1060l110 293H0Z" fill="url(#nb-floor)"/>
    ${Settings.get("quality")==="low"?"":`<image href="assets/textures/basement-security/masonry.webp" x="110" y="77" width="1060" height="350" preserveAspectRatio="none" opacity=".24"/>
    <image href="assets/textures/basement-security/concrete.webp" x="0" y="427" width="1280" height="293" preserveAspectRatio="none" opacity=".28" clip-path="url(#nb-pave)"/>`}
    <path d="M110 420h1060v14H110Z" fill="#625647" stroke="#242622" stroke-width="3"/>
    <path d="M110 438h1060M85 500h1110M53 575h1174M26 652h1228M337 430 244 720m314-290-33 290m199-290 35 290m186-290 98 290" stroke="#282622" fill="none" stroke-width="3"/>
    ${FixtureLight.hang("neighbour-lamp",642,165,{wide:.92,roof:72,enamel:"#72604b"})}
  </g><g id="layer-mid">${main}</g><g id="layer-front"><rect width="1280" height="720" fill="url(#nb-dark)" pointer-events="none"/></g>
  <g id="hotspots">${spots}</g></svg>`;
  const person=(x,y,scale=1,walking=false)=>`<g transform="translate(${x} ${y}) scale(${scale})" aria-hidden="true">
    <ellipse cx="0" cy="8" rx="29" ry="7" fill="#171815" opacity=".85"/>
    ${[[-8,1],[6,-1]].map(([h,dir])=>`<g transform="translate(${h} -55)">
      <path d="M-5 0h10l1 54-10 2-2-25Z" fill="#363934" stroke="#22241f" stroke-width="2"/>
      ${walking?`<animateTransform attributeName="transform" additive="sum" type="rotate"
        values="${dir*14} 0 0;${dir*-14} 0 0;${dir*14} 0 0" dur=".42s" repeatCount="3"/>`:""}
    </g>`).join("")}
    <path d="M-17-86l-9 27 7 20 8-3-3-15 8-6 17-3 8 21 8-2-3-26-14-16Z" fill="#6a6254" stroke="#393630" stroke-width="2"/>
    <path d="M-10-62l-11 34q24 8 46-3L13-65Z" fill="#5e5c4e" stroke="#34372e" stroke-width="2"/>
    <path d="M-10-95q-3-16 12-19 12-1 14 13l-4 13-12 5Z" fill="#ab886c" stroke="#504035" stroke-width="2"/>
    <path d="M-13-98q-5-17 12-20 23 0 20 18-14-1-20-6l-4 12Z" fill="#4a4239"/>
    <path d="M-7-86l16 6 6-7M-7-70l-4 33" fill="none" stroke="#b19b83" opacity=".56" stroke-width="2"/>
  </g>`;
  function landing(hs,passive=false){
    const s=read(),i=M.socket(seed()),x=[461,601];
    const outer=j=>x[j];
    const sliding=s.slider===null?531:x[s.slider];
    const receive=settled(), moving=!passive&&animatedRoom===M.landing&&animate();
    const stopX=outer(1-i)+(i?78:119),stopY=i?251:247;
    if(!passive)animatedRoom="";
    return skin("The Neighbour’s Landing",`
      ${door("neighbour-out",129,"WEST ROOM")}${door("neighbour-refuge",1037,"SHELTER")}
      <path d="M340 431h370l26 26H319Z" fill="#35302a" stroke="#252722" stroke-width="5"/>
      <path d="M377 319h272v109H377Z" fill="#483e32" stroke="#2c2923" stroke-width="7"/>
      <path d="M389 333h250v81H389Z" fill="#2b2d25" stroke="#776956" stroke-width="3"/>
      ${Settings.get("quality")==="low"?"":'<image href="assets/textures/basement-security/concrete.webp" x="389" y="333" width="250" height="81" preserveAspectRatio="none" opacity=".21" clip-path="url(#nb-panel)"/>'}
      <path d="M383 326h261" stroke="#8e8065" stroke-width="2" opacity=".52"/>
      ${[399,627].flatMap(px=>[343,406].map(py=>`<circle cx="${px}" cy="${py}" r="3.6" fill="#786b54" stroke="#23221a" stroke-width="1.4"/><path d="M${px-2} ${py+1}l4-2" stroke="#29271e"/>`)).join("")}
      <path d="M827 276h185v156H827Z" fill="#262821" stroke="#645b4b" stroke-width="8"/>
      <path d="M854 248h153v161H854Z" fill="#20251f" stroke="#726858" stroke-width="5"/>
      <g clip-path="url(#nb-grille)">
        <path d="M861 263h145v139H861Z" fill="#272b25"/>
        <path d="M870 391l53-34h77v43H869Z" fill="#55523f" opacity=".75"/>
        ${!receive?person(938,401,.87):moving?`<g>${person(938,401,.87,true)}<animateTransform attributeName="transform" type="translate" values="0 0;26 -3;52 0;78 -3;110 0" keyTimes="0;.25;.5;.75;1" dur="1.05s" fill="freeze"/></g>`:""}
        <path data-neighbour-shutter="${receive?"up":"down"}" d="M875 260v145m20-145v145m20-145v145m20-145v145m20-145v145m20-145v145m20-145v145"
          transform="translate(0 ${receive?-133:s.phase===M.phases.blocked?-9:0})" fill="none" stroke="#746b59" opacity=".46" stroke-width="4">
          ${moving?'<animateTransform attributeName="transform" type="translate" values="0 0;0 -133" keyTimes="0;1" dur=".46s" fill="freeze"/>':""}
        </path>
      </g>
      <g data-neighbour-pulley="${i}" ${passive?"":`role="img" aria-label="The ${i?"right":"left"} cable continues around a grooved pulley to the grille"`}>
        <path d="M776 188h53v57h-48Z" fill="#54493c" stroke="#2b2622" stroke-width="4"/>
        <circle cx="808" cy="217" r="18" fill="url(#nb-brass)" stroke="#382d25" stroke-width="5"/>
        <circle cx="808" cy="217" r="10" fill="#4b4032" stroke="#a2835e" stroke-width="2"/>
        <circle cx="808" cy="217" r="3.6" fill="#aa8f6d"/>
      </g>
      <path data-neighbour-route d="M${outer(i)} 335V216Q${outer(i)} 203 ${outer(i)+14} 203H794q21 0 21 23v73h42" fill="none" stroke="#272821" stroke-width="9"/>
      <path d="M${outer(i)} 335V216Q${outer(i)} 203 ${outer(i)+14} 203H794q21 0 21 23v73h42" fill="none" stroke="#b0a48c" stroke-width="3"/>
      ${[outer(i)+24,790].map(px=>`<path d="M${px} 197v12" stroke="#473f30" stroke-width="6"/><path d="M${px-1} 198v10" stroke="#877862" stroke-width="2"/>`).join("")}
      <path d="M${outer(1-i)} 335V${i?251:247}h${i?78:119}m-3-11v22h13v-22Z" fill="none" stroke="#262921" stroke-width="8"/>
      <path d="M${outer(1-i)} 335V${i?251:247}h${i?78:119}m-3-11v22h13v-22Z" fill="none" stroke="#8a7e69" stroke-width="3"/>
      <g data-neighbour-terminal="${1-i}" transform="translate(${stopX} ${stopY})" ${passive?"":`role="img" aria-label="The ${i?"left":"right"} line ends in a capped fitting"`}>
        <path d="M-4-13h14v26H-4Z" fill="#615548" stroke="#302721" stroke-width="3"/>
        <path d="M3-10h9q11 10 0 20H3Z" fill="url(#nb-brass)" stroke="#3a2d26" stroke-width="2"/>
        <path d="M8-7h4m-4 14h4" stroke="#ba9970" opacity=".53"/>
      </g>
      ${s.phase===M.phases.echo?`<path data-neighbour-echo d="M${i?552:733} ${i?251:247}h17" stroke="#b67d59" stroke-width="6" stroke-linecap="round"/>`:""}
      ${[0,1].map(j=>`<g id="v_neighbour-${j}" data-neighbour-socket="${j}">
        <circle cx="${x[j]}" cy="354" r="21" fill="#575346" stroke="#211f1c" stroke-width="4"/>
        <path d="M${x[j]-11} 350h22v12h-22Z" fill="#1d201b" stroke="#a39479" stroke-width="2"/>
      </g>`).join("")}
      <path d="M425 389h221" stroke="#1e211a" stroke-width="10"/>
      <path d="M425 387h219" stroke="#918368" stroke-width="3"/>
      <g id="v_neighbour-pull" data-neighbour-grip="${s.slider??"neutral"}" transform="translate(${sliding} 389)">
        <path d="M-15-16h30v31h-30Z" fill="#706756" stroke="#201f19" stroke-width="4"/>
        <path d="M-6 1v24q6 12 17 1l10-12" fill="none" stroke="#252321" stroke-width="12"/>
        <path d="M-6 1v24q6 12 17 1l10-12" fill="none" stroke="url(#nb-brass)" stroke-width="8"/>
        <path d="M18 13l13-15" stroke="#a58a6e" stroke-width="14" stroke-linecap="round"/>
      </g>
      <g data-neighbour-semaphore="${s.phase}" transform="translate(833 297)">
        <circle r="9" fill="#503f2d" stroke="#b18c5a" stroke-width="3"/>
        <path d="M0 0h45l9 8-9 8H0Z" fill="#9c7754" stroke="#453b2e" stroke-width="3"
          transform="rotate(${receive?69:s.phase===M.phases.blocked?12:-53})"/>
      </g>
      <path d="M849 405h159l19 24H826Z" fill="#5e5549" stroke="#2a2b25" stroke-width="4"/>
      <path d="M726 359h61v7h-61Zm9 10h42" fill="#4b4338" stroke="#5b4c3b" stroke-width="2"/>`,
      doorSpot(hs,"neighbour-out",129,"Return to the West Bedroom")+
      doorSpot(hs,"neighbour-refuge",1037,"Walk through the service door to the shelter")+
      (!receive?[0,1].map(j=>hs("neighbour-"+j,x[j]-35,326,70,51,"Seat the grip on the "+(j?"right":"left")+" line","v_neighbour-"+j)).join("")+
      hs("neighbour-pull",sliding-29,385,65,48,"Pull the shutter grip","v_neighbour-pull"):""));
  }
  function refugeScene(hs){
    const s=read(),receive=settled(),end=s.latch?44:0,from=boltMotion;
    boltMotion=null;
    return skin("The Neighbour’s Shelter",`
      ${door("neighbour-landing",129,"LANDING")}${ShutWindRoom.entryArt()}
      <path d="M749 181h268v245H749Z" fill="#322f27" stroke="#6e6250" stroke-width="8"/>
      <path d="M765 198h234v222H765Z" fill="#24251f" stroke="#3d392d" stroke-width="6"/>
      <path d="M789 397l42-36h100l48 38Z" fill="#514a3d"/>
      <path d="M780 222h201v173H780Z" fill="none" stroke="#82755d" stroke-width="3"/>
      <path d="M793 225v${receive?14:162}m28-${receive?14:162}v${receive?14:162}m28-${receive?14:162}v${receive?14:162}m28-${receive?14:162}v${receive?14:162}m28-${receive?14:162}v${receive?14:162}m28-${receive?14:162}v${receive?14:162}m28-${receive?14:162}v${receive?14:162}"
        fill="none" stroke="#605746" opacity=".55" stroke-width="4"/>
      <g id="v_neighbour-latch" data-neighbour-latch="${s.latch?"clear":"seated"}">
        <path d="M897 349h79v36h-79Z" fill="#514838" stroke="#302b23" stroke-width="4"/>
        <path d="M863 363h56v14h-56Z" fill="#302f26" stroke="#937e5f" stroke-width="3"/>
        <g transform="translate(${end} 0)" data-neighbour-bolt-leaf>
          <path d="M865 366h61v8h-61Z" fill="url(#nb-brass)" stroke="#292820" stroke-width="2"/>
          <ellipse cx="908" cy="370" rx="7" ry="12" fill="#ab8d67" stroke="#4e4534" stroke-width="3"/>
        </g>
      </g>
      <ellipse cx="566" cy="512" rx="238" ry="32" fill="#23221e" opacity=".67"/>
      <path d="M363 460h390l33 31H340Z" fill="#756450" stroke="#2b2a22" stroke-width="5"/>
      <path d="M345 488h437v21H345Zm28 23h18v52h-18Zm357 0h18v52h-18Z" fill="#4b3c2f" stroke="#292620" stroke-width="5"/>
      <path d="M375 456q86-20 202-13 41-1 54 14l-14 16H363Z" fill="#69685a" stroke="#494637" stroke-width="3"/>
      <path d="M379 454q93-13 187-7m-173 12 201-6" fill="none" stroke="#aba08a" opacity=".36" stroke-width="2"/>
      ${receive?`<g id="v_neighbour-meet" data-neighbour-resident="shelter">${person(687,504,1.41)}</g>`:""}
      <path d="M343 230h225v9H343Z" fill="#8e7859" stroke="#4d4131" stroke-width="4"/>
      <path d="M344 257q22 7 44-5l35 1 9 107-29 11-33-8-19 2Z" fill="#514d45" stroke="#34312b" stroke-width="3"/>
      <path d="M363 267l17 15-8 72m30-90 8 98" fill="none" stroke="#85816a" stroke-width="3" opacity=".45"/>
      <path d="M350 359q46 7 81-2" fill="none" stroke="#302d26" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M365 241v30m178-30v30" stroke="#3f372a" stroke-width="6"/>
      <path d="M391 248q-7 19 1 29m54-30q-3 10-1 21m58-22v31" fill="none" stroke="#6e644e" stroke-width="4"/>`,
      doorSpot(hs,"neighbour-landing",129,"Return to the Neighbour’s Landing")+ShutWindRoom.entrySpot(hs)+
      (!receive?hs("neighbour-latch",855,330,149,67,s.latch?"Re-seat the receiving bolt":"Withdraw the receiving bolt from the shutter","v_neighbour-latch"):"")+
      (receive&&!s.met?hs("neighbour-meet",644,334,87,185,"Talk to the resident beside the bench","v_neighbour-meet"):""));
  }
  const actions={"neighbour-entry":()=>go(M.landing),"neighbour-out":()=>go(M.home),
    "neighbour-landing":()=>go(M.landing),"neighbour-refuge":()=>go(M.refuge),
    "neighbour-0":()=>change(M.landing,0),"neighbour-1":()=>change(M.landing,1),
    "neighbour-pull":()=>change(M.landing,"pull"),"neighbour-latch":()=>change(M.refuge,"latch"),
    "neighbour-meet":()=>change(M.refuge,"meet")};
  return {owns:M.owns,available,linked,listed,objective,hints,journal,entryArt,entrySpot,landing,refugeScene,actions,preview:()=>landing(()=>"",true)};
})();
