/* An embodied crossing, not a lock: lay the board where both ends can bear it. */
"use strict";
const ChalkYard=(()=>{
  const yard="chalkyard",store="chalkstore",home="rainbench",key="chalk-yard";
  const names=["left","middle","right"];
  const pos=[{near:290,far:354},{near:641,far:640},{near:992,far:927}];
  const room=()=>State.get().room,owns=id=>id===yard||id===store;
  const canVisit=()=>State.flag("fullSurvey")===true&&State.flag("entered")===true&&!State.flag("finalOpen");
  const read=()=>{
    const data=State.flag(key)||{};
    const i=data.board;
    return {...data,board:Number.isInteger(i)&&i>=0&&i<pos.length?i:null};
  };
  const layout=n=>{
    const v=Math.abs(Number.isSafeInteger(n)?n:0)%6, correct=v%3;
    return pos.map((point,i)=>({...point,nearOK:i===correct||i===(correct+(v>=3?2:1))%3,
      farOK:i===correct||i===(correct+(v>=3?1:2))%3}));
  };
  const deck=()=>layout(Number(State.get().counts.code));
  const safe=(banks,i)=>Number.isInteger(i)&&!!banks[i]?.nearOK&&!!banks[i]?.farOK;
  const linked=(from,to)=>from===store&&to===yard||
    from===yard&&to===home||canVisit()&&(from===home&&to===yard||
      from===yard&&to===store&&safe(deck(),read().board)&&read().tilted!==true);
  const listed=()=>canVisit()||owns(room())?[yard,...(safe(deck(),read().board)||room()===store?[store]:[])]:[];
  const update=data=>{State.setFlag(key,{...read(),...data});Rooms.render();Game.refreshHUD();};
  const say=line=>{Dialogue.clear();Dialogue.say(line);};
  const move=to=>{if(linked(room(),to)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(to);};
  const ready=id=>room()===id&&!Popups.count()&&!Rooms.transitioning();
  function lift(){
    if(!ready(yard))return;
    Dialogue.clear();AudioM.woodCatch();update({carry:true,board:null,tilted:false});
  }
  function place(i){
    if(!ready(yard)||!read().carry||!pos[i])return;
    AudioM.woodCatch();update({carry:false,board:i,tilted:false});
  }
  function cross(){
    if(!ready(yard))return;
    const {board,tilted}=read();
    if(!Number.isInteger(board)||tilted)return;
    if(linked(yard,store)){AudioM.footsteps(2);move(store);return;}
    const b=deck()[board];
    update({tilted:true});
    AudioM.woodCatch();
    say(b.nearOK?"The far lip gives. My weight is still on this bank.":"This end rolls off the broken seat. I’m still on this bank.");
  }
  const hints=[
    "Check both rims of the channel. An intact socket has two lips and a horizontal rubbed seat; a broken one has a cutaway lip and a jagged gap.",
    "The board can only carry you where it has an intact socket at each end. The two false crossings each fail at a different bank.",
    "Lift the board back to move it. If it tips, you stay on this side and keep the board."
  ];
  function describe(){
    if(!ready(yard))return;
    Puzzles.paperPopup("THE CHANNEL SEATS",
      `<ul>${deck().map((b,i)=>`<li>${names[i]} crossing: near seat ${b.nearOK?"intact":"broken"}; far seat ${b.farOK?"intact":"broken"}.</li>`).join("")}</ul>`);
  }
  function uncover(){
    if(!ready(store)||read().uncovered)return;
    AudioM.open();update({uncovered:true});
  }
  function recover(){
    if(!ready(store)||!read().uncovered||read().filed)return;
    AudioM.pickup();update({filed:true});
    Puzzles.paperPopup("THE SHELTER CARD",`<p>Mara made a chalk mark beside each blanket that was used.</p><p>“When the office calls this place empty, leave the bedding where it was. Send the record outside. Let the room remember the people.”</p>`);
  }
  const journal=()=>read().filed?`<section class="investigation-journal"><h3>The Chalk Yard</h3>
    <p>Mara used the drain crossing to make a real shelter behind the copied porch. The shelter card and occupied blankets survived even after the office called the house vacant.</p></section>`:"";
  const objective=()=>room()===yard?(read().carry?"Lay the board across two intact seats":
      Number.isInteger(read().board)?(read().tilted?"Lift the rocking board":"Test the board from this bank"):
      "Bridge the channel with Mara’s board"):
    room()===store&&!read().filed?(read().uncovered?"Recover the shelter card":"Lift the cover beside the blankets"):null;
  const benchArt=()=>canVisit()?RoomArt.door("chalk-to-yard",{x:1101,y:142,width:132,height:249},
    {color:"#4f5448",label:"YARD"}):"";
  const benchSpot=hs=>canVisit()?hs("chalk-to-yard",1093,136,149,256,"Step through the side door to the Chalk Yard","v_chalk-to-yard"):"";
  function sockets(x,y,ok){
    return ok?`<path d="M${x-50} ${y-10}h100v22h-100Z" fill="#4e5148" stroke="#202823" stroke-width="2.4"/>
      <path d="M${x-44} ${y-10}v12h88v-12" fill="none" stroke="#a49a79" stroke-width="4"/>
      <path d="M${x-31} ${y-3}h60" stroke="#c8ba90" stroke-width="1.9" opacity=".72"/>`:
      `<path d="M${x-51} ${y-7}h25l9 11 17-4 14 10 16-18h22v23h-104Z" fill="#171f1c" stroke="#524e40" stroke-width="2.1"/>
      <path d="M${x-37} ${y-3}l13 4 9 7m50-12-8 11-10 7" stroke="#807154" stroke-width="1.8" fill="none"/>`;
  }
  function board(n,f,top,bottom,tilted){
    return `<g data-chalk-board="${tilted?"tilted":"seated"}">
      <path d="M${f-45} ${top}h92l${n-f+23} ${bottom-top}H${n-69}Z" fill="#100e0a" opacity=".5" transform="translate(6 5)"/>
      <path d="M${f-44} ${top}h88L${n+62} ${bottom}H${n-62}Z" fill="url(#chalk-wood)" stroke="#362c21" stroke-width="3"/>
      <path d="M${f-42} ${top+4}h84M${n-62} ${bottom-4}h124M${f-18} ${top+8}L${n-25} ${bottom-11}M${f+13} ${top+10}L${n+26} ${bottom-16}" fill="none" stroke="#c7ac7e" stroke-width="2" opacity=".75"/>
      <path d="M${n-62} ${bottom-1}h124v9h-124z" fill="#392c23" stroke="#241e18" stroke-width="2"/>
      ${tilted?`<path d="M${n-69} ${bottom+1}l8-13m${-12} 4l4-17" stroke="#b4a078" opacity=".55"/>`:""}
    </g>`;
  }
  function shell({inside=false,main,front="",spots}){
    const quality=Settings.get("quality");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="chalk-wall" x2="0" y2="100%"><stop stop-color="#252a27"/><stop offset="1" stop-color="#403e32"/></linearGradient>
        <linearGradient id="chalk-stone" x2="0" y2="100%"><stop stop-color="#545449"/><stop offset="1" stop-color="#252b27"/></linearGradient>
        <linearGradient id="chalk-water" x2="0" y2="100%"><stop stop-color="#121e1c"/><stop offset=".51" stop-color="#2e403b"/><stop offset="1" stop-color="#17201d"/></linearGradient>
        <linearGradient id="chalk-wood" x2="0" y2="100%"><stop stop-color="#64513a"/><stop offset=".65" stop-color="#7e6547"/><stop offset="1" stop-color="#5d4933"/></linearGradient>
        <radialGradient id="chalk-glow"><stop stop-color="#b59157" stop-opacity=".32"/><stop offset="1" stop-color="#b59157" stop-opacity="0"/></radialGradient>
        <radialGradient id="chalk-vig" r=".71"><stop offset=".47" stop-color="#101814" stop-opacity="0"/><stop offset="1" stop-color="#101814" stop-opacity=".66"/></radialGradient>
      </defs>
      <g id="layer-back"><rect width="1280" height="720" fill="#252c27"/>
      <path d="M101 57h1078v308H101Z" fill="url(#chalk-wall)"/>
      ${quality==="low"?"":'<image href="assets/textures/basement-security/masonry.webp" x="101" y="57" width="1078" height="308" preserveAspectRatio="none" opacity=".28"/>'}
      ${[108,163,217,272,325].map(y=>`<path d="M102 ${y}h1075" stroke="#232822" stroke-width="3" opacity=".58"/>`).join("")}
      <path d="M0 720L101 364h1078l101 356Z" fill="url(#chalk-stone)"/>
      ${quality==="low"?"":'<image href="assets/textures/basement-security/concrete.webp" x="0" y="366" width="1280" height="354" preserveAspectRatio="none" opacity=".28"/>'}
      <path d="M0 720L101 352V64H0ZM1280 720l-101-368V64h101Z" fill="#252c27" opacity=".9"/>
      <path d="M103 367h1074M30 624h1220M12 694h1256" stroke="#222921" stroke-width="3"/>
      <ellipse cx="${inside?881:571}" cy="464" rx="490" ry="276" fill="url(#chalk-glow)"/>
      ${FixtureLight.hang("chalk-" +(inside?"store":"yard"),inside?877:566,147,{wide:.88,roof:65,enamel:"#545240"})}</g>
      <g id="layer-mid">${main}</g><g id="layer-front">${front}
      <rect width="1280" height="720" fill="url(#chalk-vig)" pointer-events="none"/></g>
      <g id="hotspots">${spots}</g></svg>`;
  }
  function yardScene(hs,passive=false){
    const shortcut=passive?{art:"",hot:""}:ErasedFootwayRoom.fromChalk(hs);
    const s=read(),banks=deck(),selected=banks[s.board];
    const pp=selected?(s.tilted?{top:!selected.farOK?363:326,bottom:!selected.nearOK?548:520}:{top:328,bottom:524}):null;
    const animate=!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
    return shell({
      main:`<g id="v_chalk-channel">
        <path d="M143 320h994l98 218H45Z" fill="#232922" stroke="#3f422e" stroke-width="5"/>
        <path d="M162 334h955l94 188H71Z" fill="#121816" stroke="#181e19" stroke-width="4"/>
        <path d="M182 371h915l70 131H115Z" fill="url(#chalk-water)" stroke="#1c2620" stroke-width="4"/>
        <path d="M174 388h927m-948 40h975m-1003 43h1027m-1034 18h1043" fill="none" stroke="#72897b" opacity=".32" stroke-width="1.6">
          ${animate?'<animate attributeName="opacity" values=".15;.32;.15" dur="6.8s" repeatCount="indefinite"/>':""}</path>
        <path d="M164 335h952M73 520h1136" stroke="#8d846b" stroke-width="2"/>
      </g>
      ${banks.map((b,i)=>`<g id="v_chalk-seat-${i}" data-chalk-seat="${i}">
        ${sockets(b.far,330,b.farOK)}${sockets(b.near,513,b.nearOK)}</g>`).join("")}
      ${selected?`<g id="v_chalk-cross">${board(selected.near,selected.far,pp.top,pp.bottom,s.tilted)}</g>`:""}
      <g id="v_chalk-home">
        <path d="M27 667l39-103h106l35 103-9 18H25Z" fill="#292923" stroke="#181c17" stroke-width="5"/>
        <path d="M66 564h106l34 103H27Z" fill="#635744" stroke="#302d23" stroke-width="4"/>
        <path d="M62 576h114M55 596h128M47 618h142M38 642h161" stroke="#a08e6b" stroke-width="2.5" opacity=".76"/>
        <path d="M31 667h170v14H31Z" fill="#413729" stroke="#241e17" stroke-width="2"/>
        <path d="M50 660v-49l25-63m112 112v-49l-22-62" stroke="#3c3c32" stroke-width="6" fill="none"/>
        <g transform="translate(0 270) scale(1 .6)">${RoomArt.doorCaption("RAIN BENCH",115,677,{width:86,fixed:true})}</g>
      </g>
      <path d="M156 310h972l9 10H144Z" fill="#595545" stroke="#2a2c23" stroke-width="2"/>
      <path d="M169 314h936" stroke="#938366" stroke-width="1.4" opacity=".63"/>
      ${RoomArt.threshold("chalk-store-frame",{x:760,y:89,width:146,height:229},{arch:false,leaf:false,stone:"#6f6250",receiving:"chalkstore",
        apertureDetail:'<path d="M5 216V28h136v188Z" fill="#29322a"/><path d="M52 111h62v91H52Z" fill="#5c503c"/><path d="M48 202h71" stroke="#a38a61" stroke-width="4"/>'})}
      <g id="v_chalk-rack">
        <path d="M418 625h434l25 23H397Z" fill="#292c23" stroke="#20251f" stroke-width="4"/>
        <path d="M429 644v23m412-23v23" stroke="#1d241e" stroke-width="9"/>
        ${!s.carry&&!selected?'<path d="M438 607h404l21 24H421Z" fill="url(#chalk-wood)" stroke="#392e23" stroke-width="3"/><path d="M451 613h367m-376 7h400" stroke="#b29e70" opacity=".58" stroke-width="1.6"/>':""}
      </g>
      ${s.carry?'<g id="v_chalk-carry"><path d="M422 671h442l24 39H392Z" fill="url(#chalk-wood)" stroke="#32291e" stroke-width="4"/><path d="M435 677h411m-421 12h437" stroke="#b49b6b" opacity=".64" stroke-width="2"/></g>':""}
      ${shortcut.art}
      <g id="v_chalk-description">
        <rect x="1010" y="138" width="107" height="88" fill="#73654d" stroke="#2f2d24" stroke-width="4"/>
        <path d="M1030 160v14h29v-14m14 1v9l13 6 12-11" stroke="#383c30" fill="none" stroke-width="4"/>
        <path d="M1030 190h67m-67 14h45" stroke="#3f3b30" stroke-width="2" opacity=".62"/>
      </g>`,
      spots:shortcut.hot+hs("chalk-home",24,551,182,139,"Walk back to the Rain Bench","v_chalk-home")
        +hs("chalk-description",1005,130,119,102,"Describe the near and far channel supports","v_chalk-description")
        +(!s.carry?hs("chalk-lift",selected?selected.near-63:414,selected?494:602,selected?126:450,selected?47:67,selected?"Lift the weathered board again":"Lift the weathered crossing board",selected?"v_chalk-cross":"v_chalk-rack"):"")
        +(s.carry?banks.map((b,i)=>hs("chalk-place-"+i,b.near-62,459,124,75,"Lay the board in the "+names[i]+" crossing","v_chalk-seat-"+i)).join(""):"")
        +(selected&&!s.tilted?hs("chalk-cross",selected.far-46,351,92,131,"Step onto the board toward the Dry Store","v_chalk-cross"):"")
    });
  }
  function storeScene(hs){
    const s=read(), detailed=Settings.get("quality")!=="low";
    return shell({inside:true,main:`
      ${RoomArt.door("chalk-bank",{x:150,y:114,width:148,height:267},{label:"YARD",color:"#535342"})}
      <g id="v_chalk-bunk">
        <path d="M382 271h171v259H382Z" fill="#42352a" stroke="#25251e" stroke-width="8"/>
        <path d="M401 304h137m-137 107h137" stroke="#8f7756" stroke-width="6"/>
        <path d="M400 326q44-25 135-17v58H400Zm0 98q66-25 135-15v64H400Z" fill="#7a5145" stroke="#4a4335" stroke-width="3"/>
        ${detailed?`<defs><clipPath id="chalk-cloth"><path d="M400 326q44-25 135-17v58H400Zm0 98q66-25 135-15v64H400Z"/></clipPath></defs>
        <image href="art/witness-quarters/linen.webp" x="400" y="300" width="139" height="182" opacity=".38" preserveAspectRatio="none" clip-path="url(#chalk-cloth)"/>`:""}
        <path d="M415 344q42-31 111-12m-111 111q42-31 111-12" stroke="#bd9c77" stroke-width="2" fill="none" opacity=".8"/>
        <path d="M393 367v154m148-154v154" stroke="#6d563e" stroke-width="5"/>
      </g>
      <g id="v_chalk-locker"><ellipse cx="861" cy="521" rx="140" ry="17" fill="#181b16" opacity=".64"/><path d="M754 212h209v306H754Z" fill="#302e25" stroke="#494535" stroke-width="7"/>
        <path d="M766 232h186v253H766Z" fill="#4e4739" stroke="#69634d" stroke-width="3"/>
        <path d="M770 461h177v28H770Z" fill="#705a41" stroke="#282b21" stroke-width="3"/>
        <path d="M777 465h159m-115-185h61" stroke="#a18d69" opacity=".64"/>
        <g id="v_chalk-cover" transform="${s.uncovered?"translate(825 453) scale(.45 .49) translate(-820 -310)":""}">
          <path d="M777 314q65 16 166 0v151q-89-9-166-1Z" fill="#585f4e" stroke="#25291f" stroke-width="4"/>
          <path d="M808 325q10 41-5 123m45-117q-10 43 3 113m49-108q-8 47 6 109" fill="none" stroke="#8a8a70" stroke-width="2"/>
        </g>
        ${s.uncovered&&!s.filed?'<g id="v_chalk-card"><path d="M818 393l56-8 30 20-53 17Z" fill="#d3b485" stroke="#785a3d" stroke-width="2"/><path d="M835 401l36-8m-27 14 37-9" stroke="#76634b" stroke-width="1.4"/></g>':""}
      </g>
      ${StoneStayedRoom.hatch()}
      <path d="M638 590q94-22 139 5-19 20-127 12Z" fill="#252b21" opacity=".72"/>
      `,spots:hs("chalk-bank",142,105,166,275,"Return across the board to the near bank","v_chalk-bank")
      +StoneStayedRoom.entry(hs)
      +(!s.uncovered?hs("chalk-cover",774,312,171,150,"Lift the shelter’s canvas cover","v_chalk-cover"):"")
      +(s.uncovered&&!s.filed?hs("chalk-card",808,380,106,53,"Take Mara’s shelter card","v_chalk-card"):"")
    });
  }
  const actions={"chalk-arrive":()=>move(yard),"chalk-home":()=>move(home),"chalk-bank":()=>move(yard),
    "chalk-lift":lift,"chalk-cross":cross,"chalk-description":describe,
    "chalk-place-0":()=>place(0),"chalk-place-1":()=>place(1),"chalk-place-2":()=>place(2),
    "chalk-cover":uncover,"chalk-card":recover};
  return {layout,safe,owns,linked,listed,benchArt,benchSpot,actions,yardScene,storeScene,objective,hints,journal};
})();
if(typeof module!=="undefined"&&module.exports)module.exports={layout:ChalkYard.layout,safe:ChalkYard.safe};
