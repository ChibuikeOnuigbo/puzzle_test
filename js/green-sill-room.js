/* An early optional encounter: shelter lists were erased, not empty. */
"use strict";
const GreenSillRoom=(()=>{
  const {home,court,bay,witness,key,sideName,owns}=GreenSill;
  const here=()=>State.get().room, read=()=>State.flag(key)||{}, seed=()=>State.get().counts.code;
  const available=()=>State.flag("fullSurvey")===true&&State.flag("entered")===true&&!State.flag("finalOpen");
  const linked=(a,b)=>GreenSill.linked(a,b,read(),available()||owns(a));
  const ready=id=>here()===id&&!Rooms.transitioning()&&!Popups.count();
  const go=id=>{if(linked(here(),id)&&ready(here()))Rooms.goto(id);};
  function render(state){
    State.setFlag(key,state);Rooms.render();Game.refreshHUD();
  }
  function hear(){
    if(!ready(bay))return;
    const changed=GreenSill.turn(seed(),read(),here(),HouseDirector);
    if(!changed)return;
    AudioM.woodCatch();render(changed);
  }
  function fasten(i){
    if(!ready(court))return;
    Dialogue.clear();
    const s=read(), next=GreenSill.dog(seed(),s,i);
    if(next){AudioM.woodCatch();render(next);}
    else if(!s.shifted) Dialogue.say("The bolt is trembling in its slot. I won’t put my fingers in there.");
    else if(!s.braced) Dialogue.say("The bolt hits solid brick. The other lintel still has depth.");
  }
  function describe(){
    if(!ready(court))return;
    const dir=sideName[GreenSill.side(seed(),read())];
    Puzzles.paperPopup("THE TWO JAMBS",`<p>The ${dir} jamb frames a deep room with a green lamp, worn inner hinges and a cloth leaning into its draft. The other stops at a brick back with a cloth hanging straight.</p><p>${!read().shifted?"Both floor bolts shiver. The wash recess faces away from the jambs.":read().braced?"The live jamb’s floor bolt is seated.":"The live jamb’s floor bolt can now drop into a socket."}</p>`);
  }
  function recover(){
    if(!ready(witness)||read().filed)return;
    render({...read(),filed:true});AudioM.pickup();
    Puzzles.paperPopup("THE NIGHT SLATE",`<p>Three names were scraped off the office list. On the night slate each still has a bed number and the same note: “Ask before you move them.”</p><p>Under the last line, Mara pressed a second tally deep into the wood. By morning the plaster was back, but the hooks were still warm.</p>`);
  }
  const listed=()=>available()||owns(here())?[court,bay,...(GreenSill.canCross(read())||here()===witness?[witness]:[])]:[];
  const journal=()=>read().filed?`<section class="investigation-journal"><h3>The Green Sill</h3>
    <p>The office’s shelter list was corrected after the fact. Mara’s night slate preserves three missing names and their assigned beds.</p></section>`:"";
  function receipt(){
    if(read().filed!==true)return "";
    const shelter=State.flag("chalk-yard")?.filed===true;
    return `<figure class="work-illustration" data-green-sill-receipt>
      <svg viewBox="0 0 360 126" role="img" aria-label="Night slate: beds 1, 2 and 3 assigned. Office copy: vacant, no names.">
        <path d="M4 4h352v118H4Z" fill="#aa9870" stroke="#695941" stroke-width="3"/>
        <path d="M17 13h156v100H17Z" fill="#35443c" stroke="#6f5c40" stroke-width="4"/>
        <path d="M187 13h156v100H187Z" fill="#d5bf91" stroke="#7d664a" stroke-width="2"/>
        <g font-family="Georgia, serif" font-size="13" text-anchor="middle">
          <text x="95" y="35" fill="#eee0ac">NIGHT SLATE</text>
          <text x="264" y="35" fill="#58422b">OFFICE COPY</text>
          <text x="264" y="86" fill="#723c29">VACANT</text>
        </g>
        <path d="M208 49h112m-112 8h112m-112 45h112" stroke="#a18b65" opacity=".66"/>
        <g fill="none" stroke="#ddcda6" stroke-width="2.6" stroke-linecap="round">
          <path d="M41 59v30m0-9h24v9m-24-14h24v5m-21-5v-6h8v6"/>
          <path d="M83 59v30m0-9h24v9m-24-14h24v5m-21-5v-6h8v6"/>
          <path d="M125 59v30m0-9h24v9m-24-14h24v5m-21-5v-6h8v6"/>
        </g>
        <text x="53" y="105" fill="#e8d7ad" text-anchor="middle" font-size="10">1</text>
        <text x="95" y="105" fill="#e8d7ad" text-anchor="middle" font-size="10">2</text>
        <text x="137" y="105" fill="#e8d7ad" text-anchor="middle" font-size="10">3</text>
      </svg>
      <figcaption>Mara’s slate assigned three beds. The office copy listed none.${shelter?" The Dry Store’s card separately records that the blankets were used.":""}</figcaption>
    </figure>`;
  }
  const objective=()=>here()===court&&!read().filed?(read().braced?"Follow the braced passage":read().shifted?"Seat the bolt at the live jamb":"Look away from the two jambs"):
    here()===bay&&!read().shifted?"Close the running tap":here()===witness&&!read().filed?"Read the night slate":null;
  const hints=[
    "The wash alcove faces the back of the wall. Close its running tap and listen.",
    "Back at the jambs, only a deep opening has worn hinge cuts and a cloth pulled by a draft.",
    "Drop that jamb’s floor bolt into its socket, then cross. Both ways back stay usable."
  ];
  const benchArt=()=>available()?`<g id="v_sill-entry">
    <path d="M1051 589h136l52 71h-227Z" fill="#171e19" stroke="#1a2019" stroke-width="6"/>
    <path d="M1061 593h118l43 61h-194Z" fill="#56604d" stroke="#8b8266" stroke-width="3"/>
    <path d="M1065 601h112l37 47h-178Zm-5 19h133m-150 18h165" fill="none" stroke="#272d24" stroke-width="2.3"/>
    <path d="M1104 645q0-15 17-15t21 15" fill="none" stroke="#c1a176" stroke-width="3"/>
  </g>`:"";
  const benchSpot=hs=>available()?hs("sill-entry",1014,579,216,87,"Lift the green floor hatch","v_sill-entry"):"";
  const detailed=()=>Settings.get("quality")!=="low";
  function shell(subtitle,parts,spots){
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg"><title>${subtitle}</title>
     <defs>
       <linearGradient id="sill-plaster" x2="0" y2="100%"><stop stop-color="#232b25"/><stop offset=".7" stop-color="#495148"/><stop offset="1" stop-color="#39392b"/></linearGradient>
       <linearGradient id="sill-step" x2="0" y2="100%"><stop stop-color="#544b3d"/><stop offset="1" stop-color="#282e29"/></linearGradient>
       <linearGradient id="sill-iron" x2="0" y2="100%"><stop stop-color="#7a8170"/><stop offset=".49" stop-color="#50574a"/><stop offset="1" stop-color="#2d332c"/></linearGradient>
       <radialGradient id="sill-edge" r=".7"><stop offset=".53" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#070b09" stop-opacity=".72"/></radialGradient>
       <radialGradient id="sill-spill"><stop stop-color="#b1bb8a" stop-opacity=".34"/><stop offset="1" stop-color="#91a275" stop-opacity="0"/></radialGradient>
       <pattern id="sill-brick" width="92" height="46" patternUnits="userSpaceOnUse"><path d="M0 0h92v46H0Z" fill="#41483f"/><path d="M0 2h92M0 23h92M46 2v21M1 23v23M91 23v23" stroke="#282e29" stroke-width="2"/><path d="M5 6h36m12 2h29M9 28h70" stroke="#6d7260" opacity=".35"/></pattern>
       <clipPath id="sill-paving-cut"><path d="M128 436h1024l128 284H0Z"/></clipPath>
     </defs><g id="layer-back">
       <rect width="1280" height="720" fill="#1d2621"/>
       <path d="M128 79h1024v357H128Z" fill="url(#sill-plaster)"/>
       ${detailed()?'<image href="assets/textures/basement-security/paint.webp" x="128" y="79" width="1024" height="355" preserveAspectRatio="none" opacity=".34"/>':""}
       <path d="M0 30l128 49v357L0 720Z" fill="#313932"/><path d="M1280 29l-128 50v357l128 284Z" fill="#282e29"/>
       <path d="M128 436h1024l128 284H0Z" fill="url(#sill-step)"/>
       ${detailed()?'<image href="assets/textures/basement-security/concrete.webp" x="0" y="426" width="1280" height="294" clip-path="url(#sill-paving-cut)" preserveAspectRatio="none" opacity=".42"/>':""}
       <path d="M128 436h1024M105 492h1070M70 568h1140M27 659h1226M276 436 193 720m326-284-28 284m270-284 28 284m215-284 83 284" stroke="#2c3028" stroke-width="3" opacity=".68"/>
       <ellipse cx="621" cy="324" rx="507" ry="297" fill="url(#sill-spill)"/>
       <path d="M128 423h1024v13H128Z" fill="#494535" stroke="#262b24" stroke-width="2"/>
     </g><g id="layer-mid">${parts}</g>
     <g id="layer-front"><rect width="1280" height="720" fill="url(#sill-edge)" pointer-events="none"/></g>
     <g id="hotspots">${spots}</g></svg>`;
  }
  const lamp=(id,x)=>FixtureLight.hang(id,x,125,{wide:.77,roof:63,enamel:"#69785e"});
  function courtScene(hs){
    const s=read(),i=GreenSill.side(seed(),s),x=[346,749];
    return shell("The Green Sill",`
      ${lamp("sill-court-light",632)}
      ${RoomArt.door("sill-out",{x:155,y:214,width:103,height:217},{color:"#556151",label:"RAIN BENCH"})}
      ${RoomArt.threshold("sill-hide",{x:1012,y:201,width:115,height:230},{leaf:false,arch:false,stone:"#676e59",receiving:bay})}
      ${x.map((u,j)=>{
        const live=i===j, fast=live&&s.braced;
        return `<g data-sill-opening="${j}" data-sill-depth="${live?"room":"wall"}">
          ${RoomArt.threshold("sill-aperture-"+j,{x:u,y:154,width:171,height:277},{leaf:false,arch:false,stone:"#727966",
            receiving:live?witness:undefined,apertureDetail:live?"":'<rect x="12" y="12" width="146" height="267" fill="url(#sill-brick)"/>'})}
          ${live?'<path d="M'+(u+15)+' 253h7v20h-7Zm0 84h7v20h-7Z" fill="#b1a48a" stroke="#403c2c"/>':""}
          <path d="M${u+139} 223v5l-6 6" stroke="#96866b" stroke-width="2.4" fill="none"/>
          <path d="M${u+133} 230${live?"q-12 12-37 30l8 12q21-8 35-38Z":"q-3 27-9 49l14 2q5-23 2-54Z"}" fill="#b5ad8c" stroke="#494a3e" stroke-width="1.5"/>
          <g id="v_sill-bolt-${j}" data-sill-bolt="${fast?"seated":"up"}">
            <ellipse cx="${u+86}" cy="487" rx="56" ry="12" fill="#20241d" opacity=".71"/>
            <path d="M${u+49} 461h72l17 27H${u+34}Z" fill="url(#sill-iron)" stroke="#252b22" stroke-width="3"/>
            ${live?`<path d="M${u+70} 470h35l5 10h-46Z" fill="#20271f"/>`:`<path d="M${u+68} 470h37l3 9h-44Z" fill="#6a6e5b" stroke="#2f362a"/>`}
            <path d="M${u+74} 470V${fast?451:419}h24v${fast?19:51}" stroke="#8d9b81" stroke-width="5" fill="none"/>
            <path d="M${u+68} 469h12v8h-12ZM${u+92} 469h12v8H${u+92}Z" fill="#555b4a" stroke="#34382e" stroke-width="1.5"/>
          </g>
        </g>`;
      }).join("")}
      <g id="v_sill-describe"><path d="M604 302h73v89h-73Z" fill="#5d5946" stroke="#35382d" stroke-width="4"/>
        <path d="M617 314h47v59h-47Z" fill="#817b61"/><path d="M623 326h35m-35 12h25m-25 12h35m-35 12h15" stroke="#59523b" stroke-width="2"/></g>`,
      hs("sill-out",152,210,112,225,"Return to the Rain Bench","v_sill-out")+
      hs("sill-hide",1005,191,131,250,"Face the wash recess away from the jambs","v_sill-hide")+
      hs("sill-describe",602,298,78,99,"Describe the two jambs and their clues","v_sill-describe")+
      (s.braced?hs("sill-cross",x[i]+13,155,145,259,"Cross the braced sill","v_sill-aperture-"+i):
        x.map((u,j)=>hs("sill-bolt-"+j,u+31,422,116,68,"Try the "+sideName[j]+" floor bolt","v_sill-bolt-"+j)).join("")));
  }
  function bayScene(hs){
    const settled=read().shifted, animate=!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
    return shell("The Wash Recess",`${lamp("sill-bay-light",640)}
      ${RoomArt.door("sill-unhide",{x:162,y:144,width:137,height:287},{label:"SILL",color:"#506354"})}
      <g id="v_sill-basin"><ellipse cx="651" cy="539" rx="167" ry="24" fill="#161d17" opacity=".65"/>
       <path d="M503 367h284l27 71H479Z" fill="#706f5e" stroke="#2e392d" stroke-width="6"/>
       <path d="M482 438h328l-18 58H506Z" fill="#606050" stroke="#2d372b" stroke-width="6"/>
       <path d="M515 385h262l-10 44H505Z" fill="#343b33" stroke="#8c8977" stroke-width="3"/>
       <ellipse cx="641" cy="414" rx="72" ry="8" fill="#adb8a0" opacity=".28"/>
       <path d="M535 494v44m224-44v44M648 388v-91h44v22" fill="none" stroke="#4c5747" stroke-width="11"/>
       <g id="v_sill-tap">
         <path d="M645 296h27m-14-8v15" fill="none" stroke="#a3a08b" stroke-width="5"/>
         ${settled?"":`<path d="M692 321q5 43-3 83" stroke="#b7cab4" stroke-width="3" opacity=".52" fill="none">
           ${animate?'<animate attributeName="opacity" values=".42;.7;.42" dur="1.4s" repeatCount="indefinite"/>':""}</path>
          <ellipse cx="688" cy="408" rx="30" ry="6" fill="none" stroke="#a7bca8" stroke-width="1.7" opacity=".54"/>`}
       </g>
       <path d="M531 365q26-58 82-17v82q-53-8-103 6Z" fill="#a09879" stroke="#4c5648" stroke-width="3"/>
       <path d="M551 361l-21 65m48-71-21 71" stroke="#d1c19c" opacity=".45" stroke-width="2"/>
       ${settled?'<path d="M491 321h-22m40-8-10-22m27 14 7-22" stroke="#bdbea0" opacity=".71" stroke-width="2" fill="none"/>':""}
      </g>`,hs("sill-unhide",152,137,155,301,"Turn back toward the two jambs","v_sill-unhide")+
        (!settled?hs("sill-listen",627,268,105,133,"Turn off the running tap","v_sill-tap"):""));
  }
  function witnessScene(hs){
    const s=read(),meridian=FalseMeridianRoom.fromNight(hs);
    return shell("The Night Room",`${lamp("sill-witness-light",673)}
      ${RoomArt.door("sill-return",{x:178,y:166,width:129,height:266},{label:"SILL",color:"#54634d"})}
      ${DryingPassageRoom.entryArt()}${meridian.art}
      <g id="v_sill-greenlight">
       <ellipse cx="632" cy="280" rx="295" ry="140" fill="url(#sill-spill)"/>
       <path d="M498 192h286v126H498Z" fill="#252e26" stroke="#544d3d" stroke-width="8"/>
       <path d="M511 203h261v103H511Z" fill="#596f58" opacity=".8"/>
       <path d="M575 204v103m65-103v103m65-103v103m-194-53h261" stroke="#2c3d31" stroke-width="6"/>
       <path d="M520 214h245m-244 83h242" stroke="#a8ae85" opacity=".32" stroke-width="2"/>
      </g>
      <g id="v_sill-names">
        <path d="M470 359h341v11H470Z" fill="#6f614b" stroke="#353a2e" stroke-width="3"/>
        <path d="M744 342l19-5 16 2m-26 8 25-6m-16 9 11 2" stroke="#9a6552" stroke-width="2.1" opacity=".83"/>
        ${[523,642,761].map((x,i)=>`<path d="M${x} 366v62q15 14 23-3v-14" fill="none" stroke="#9d9274" stroke-width="5"/>
          ${i<2?`<path d="M${x-24} 434q27-18 49 2l9 94h-70Z" fill="${i?"#76745a":"#626d5b"}" stroke="#2e3d30" stroke-width="4"/><path d="M${x-7} 439l-9 87m25-86 9 87" opacity=".54" stroke="#a89b7a" stroke-width="2"/>`:""}`).join("")}
      </g>
      <g id="v_sill-slate">
       <ellipse cx="980" cy="499" rx="119" ry="13" fill="#1e2720" opacity=".73"/>
       <path d="M892 386h168l24 29H868Z" fill="#797153" stroke="#3c4234" stroke-width="4"/>
       <path d="M879 415h194m-186 0v77m177-77v77" stroke="#4b4e3a" stroke-width="13"/>
       ${!s.filed?'<path d="M929 367h86l13 33h-112Z" fill="#384940" stroke="#b49b6a" stroke-width="4"/><path d="M933 377h64m-66 8h59m-65 8h72" opacity=".85" stroke="#c0b491" stroke-width="2"/>':""}
      </g>`,DryingPassageRoom.entrySpot(hs)+meridian.hot+EmptyCotRoom.entry(hs)+hs("sill-return",166,156,153,284,"Return to the Green Sill","v_sill-return")+
        (!s.filed?hs("sill-slate",877,349,194,71,"Take Mara’s night slate","v_sill-slate"):""));
  }
  const actions={"sill-entry":()=>go(court),"sill-out":()=>go(home),"sill-hide":()=>go(bay),"sill-unhide":()=>go(court),
    "sill-listen":hear,"sill-bolt-0":()=>fasten(0),"sill-bolt-1":()=>fasten(1),"sill-cross":()=>go(witness),
    "sill-slate":recover,"sill-return":()=>go(court),"sill-describe":describe};
  return {owns,linked,listed,benchArt,benchSpot,actions,courtScene,bayScene,witnessScene,objective,hints,journal,receipt};
})();
