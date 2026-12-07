/* The rain bench: identify a real walker by the heel and the direction of travel. */
"use strict";
const RainBench=(()=>{
  const room="rainbench",home="porch",key="rain-bench";
  const loc=()=>State.get().room, owns=id=>id===room;
  const live=()=>State.flag("fullSurvey")===true&&State.flag("entered")===true;
  const available=()=>live()&&(!State.flag("finalOpen")||loc()===room);
  const linked=(from,to)=>from===room&&to===home||available()&&from===home&&to===room;
  const read=()=>State.flag(key)||{};
  const save=patch=>{State.setFlag(key,{...read(),...patch});Rooms.render();Game.refreshHUD();};
  const hints=[
    "Pull the work lamp down. Side light catches cuts that disappear from above.",
    "The peg holds Mara’s sole impression. Compare the side of its split heel with the marks in the shallow trays.",
    "The real departure’s toes point toward the outside sill. A copy can have the same heel but face back into the room."
  ];
  const journal=()=>read().filed?`<section class="investigation-journal"><h3>The Rain Bench</h3>
    <p>Mara used the porch side passage to protect an outside copy. The dry return in the office was a copy of her impression, not proof she came back.</p></section>`:"";
  const objective=()=>!owns(loc())||read().filed?null:read().trail!==undefined?"Check the lifted outside sill":
    read().low?"Trace the departing heel impression":"Bring the lamp down to the wet floor";
  const seed=()=>{const n=Number(State.get().counts.code);return Number.isSafeInteger(n)?Math.abs(n)%6:0;};
  const layout=n=>{
    const correct=n%3, split=n<3?"left":"right";
    return {correct,split,tracks:Array.from({length:3},(_,i)=>({
      heel:i===(correct+2)%3?(split==="right"?"left":"right"):split,
      outward:i!==(correct+1)%3}))};
  };
  const tell=i=>["Left tray","Middle tray","Right tray"][i];
  const x=i=>365+i*226;
  const feedback=line=>{Dialogue.clear();Dialogue.say(line);};
  const enter=()=>{if(linked(loc(),room))Rooms.goto(room);};
  const exit=()=>{if(linked(loc(),home))Rooms.goto(home);};
  const works=()=>owns(loc())&&available()&&!Rooms.transitioning();
  function trace(index){
    if(!works()||read().filed||read().trail!==undefined||!read().low)return;
    const rule=layout(seed()),track=rule.tracks[index];
    if(track.heel!==rule.split){feedback("The break in that heel is on the other edge.");return;}
    if(!track.outward){feedback("Those toes point back inside.");return;}
    save({trail:index});AudioM.woodCatch();feedback("There’s a clean lip under the sill where the real boot passed.");
  }
  function lift(){
    if(!works()||read().trail===undefined||read().filed)return;
    save({filed:true});
    AudioM.pickup();
    Puzzles.paperPopup("MARA’S DAMP SLEEVE",`<p>I left through the porch with the outside copy. If the office shows my footsteps returning, check which side the toes point.</p><p>I cut my own test sole. They copied the print but not the direction.</p>`);
  }
  function inspect(){
    if(!works())return;
    const rule=layout(seed());
    Puzzles.paperPopup("THE WET IMPRESSIONS",
      `<p>The stamp on the peg has a split on the <b>${rule.split}</b> heel.</p>`+
      (read().low?`<ul>${rule.tracks.map((t,i)=>`<li>${tell(i)}: ${t.heel}-split heel, toes ${t.outward?"toward the sill":"back toward the lamp"}.</li>`).join("")}</ul>`:
        "<p>The prints on the floor are too shallow to read under direct light.</p>"));
  }
  function sole(cx,cy,heel,outward,scale=1){
    const slit=heel==="left"?"M-18 23h11v8h-11Z":"M7 23h11v8H7Z";
    return `<g transform="translate(${cx} ${cy}) rotate(${outward?0:180}) scale(${scale})">
      <path d="M0-36c13 2 19 14 19 25 0 11-4 12-6 25l5 10v11h-36V25l5-11c-5-13-8-15-8-25 0-13 9-22 21-25Z" fill="#97866a" opacity=".82"/>
      <path d="${slit}" fill="#25251c"/>
      <path d="M-11-15L0-25l11 10M-11-3 0-12 11-3M-10 8 0 0 9 8M-7 31H7" fill="none" stroke="#2d2d23" stroke-width="2.5"/>
    </g>`;
  }
  function receipt(){
    if(!read().filed)return "";
    const heel=layout(seed()).split;
    return `<figure class="work-illustration" data-rain-bench-receipt>
      <svg viewBox="0 0 320 132" role="img" aria-label="The Porch and Office impressions have the same split heel, but face in opposite directions">
        <path d="M6 6h308v120H6Z" fill="#8a7658" stroke="#4b3b2d" stroke-width="3"/>
        <path d="M16 14h288v103H16Z" fill="#c0a884" stroke="#7f6a4c" stroke-width="2"/>
        <path d="M160 17v95" stroke="#8e7559" stroke-width="1"/>
        <g transform="translate(0 -2)" opacity=".94">
          ${sole(84,69,heel,true,.94)}${sole(236,69,heel,false,.94)}
        </g>
        <text x="84" y="110" text-anchor="middle" font-family="monospace" font-size="10" fill="#40362b">PORCH</text>
        <text x="236" y="110" text-anchor="middle" font-family="monospace" font-size="10" fill="#40362b">OFFICE</text>
      </svg><figcaption>Mara's real print points out. The office copy points back, with the same split heel.</figcaption>
    </figure>`;
  }
  function porchArt(){
    return available()?`<g id="v_rain-bench-side" transform="translate(-126 0)"><path d="M1002 645l40-18h96l31 54h-120Z" fill="#292b26" stroke="#141914" stroke-width="3"/>
      <path d="M1018 648l25-15m-6 24 17-17m11 32 13-29m13 28 7-27m16 29 2-27" stroke="#686355" opacity=".64" stroke-width="2.3"/>
      <path d="M1131 651v-73h6v75Z" fill="#514132" stroke="#2b2921" stroke-width="2"/>
      <path d="M1109 589h43l9 9-9 9h-43Z" fill="#3c3930" stroke="#80735a" stroke-width="1.6"/>
      <path d="M1121 598h28m-5-4 5 4-5 4" fill="none" stroke="#9b8861" stroke-width="1.8"/>
    </g>`:"";
  }
  const porchSpot=hs=>available()?hs("rain-bench-side",877,634,166,52,"Follow the side path to the rain bench","v_rain-bench-side"):"";
  function scene(hs){
    const s=read(),rule=layout(seed()), quality=Settings.get("quality");
    const tracks=rule.tracks.map((t,i)=>`<g id="v_rain-tray-${i}" data-rain-tray="${i}">
      <path d="M${x(i)-57} 443h116l28 109h-168Z" fill="#382e25" opacity=".6"/>
      <path d="M${x(i)-55} 436h112l27 108h-162Z" fill="url(#rain-bench-tray)" stroke="#15201b" stroke-width="5"/>
      <path d="M${x(i)-52} 442h106l23 94h-153Z" fill="#2c3027" stroke="#756954" stroke-width="2"/>
      ${s.low?sole(x(i),490,t.heel,t.outward,1.05):`<path d="M${x(i)-20} 486q24-12 42 2m-51 21q22 5 49-3" fill="none" stroke="#697366" opacity=".5" stroke-width="2"/>`}
      <path d="M${x(i)-56} 443h111m-74 89h61" stroke="#9b8968" opacity=".3"/>
    </g>`).join("");
    const slit=s.trail!==undefined||s.filed?`<g id="v_rain-sill"><path d="M900 348h161l32 16H877Z" fill="#8e7356" stroke="#2f281e" stroke-width="3"/>
      ${s.filed?"":'<path d="M940 348l52-9 27 12-50 9Z" fill="#bfaa83" stroke="#62533f" stroke-width="2"/>'}</g>`:"";
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="rain-bench-floor-cut"><path d="M0 720L109 389h1062l109 331Z"/></clipPath>
      <linearGradient id="rain-bench-wall" x2="0" y2="100%"><stop stop-color="#252725"/><stop offset=".67" stop-color="#494238"/><stop offset="1" stop-color="#2d2d27"/></linearGradient>
      <linearGradient id="rain-bench-tray" x2="10%" y2="100%"><stop stop-color="#4c5445"/><stop offset="1" stop-color="#746651"/></linearGradient>
      <linearGradient id="rain-bench-beam" x2="100%" y2="35%"><stop stop-color="#e4bd76" stop-opacity=".36"/><stop offset="1" stop-color="#b9a978" stop-opacity="0"/></linearGradient>
      <radialGradient id="rain-bench-vignette" r=".71"><stop offset=".55" stop-color="#060908" stop-opacity="0"/><stop offset="1" stop-color="#060908" stop-opacity=".66"/></radialGradient>
    </defs>
    <g id="layer-back">
      <path d="M0 0h1280v720H0Z" fill="#1a201e"/>
      <path d="M109 72h1062v316H109Z" fill="url(#rain-bench-wall)" stroke="#191a16" stroke-width="6"/>
      ${quality==="low"?"":`<image href="assets/textures/basement-security/masonry.webp" x="112" y="74" width="1055" height="313" opacity="${quality==="high"?.25:.14}" preserveAspectRatio="none"/>`}
      <path d="M0 720L109 389h1062l109 331Z" fill="#393731"/>
      ${quality==="low"?"":`<image href="assets/textures/basement-security/concrete.webp" x="0" y="388" width="1280" height="333" opacity="${quality==="high"?.41:.23}" preserveAspectRatio="none" clip-path="url(#rain-bench-floor-cut)"/>`}
      <path d="M96 432h1088M72 501h1136M44 594h1192M272 392 128 720m410-328-47 328m226-328 54 328m224-328 139 328" stroke="#232722" stroke-width="4"/>
      ${Array.from({length:7},(_,i)=>`<path d="M109 ${99+i*42}h1060" stroke="#232723" opacity=".6"/><path d="M110 ${100+i*42}h1059" stroke="#85745d" opacity=".22"/>`).join("")}
      <path d="M881 358V133h185v225Z" fill="#1b2523" stroke="#594d3c" stroke-width="7"/>
      <path d="M893 145h160v198H893Z" fill="#263d3e" stroke="#6a7568" stroke-width="2"/>
      ${s.trail!==undefined&&!s.filed?`<path d="M978 315l-3-39q-6-11-18-21l-7-14q-3-17 14-20 19 1 19 20l-3 12q15 8 24 18l7 44Z" fill="#151e20" opacity=".72"/>
      <path d="M966 251l10 2" stroke="#887c63" opacity=".3"/>`:""}
      <path d="M973 148v193m-77-91h153" stroke="#171f1f" stroke-width="6"/>
      ${Array.from({length:11},(_,i)=>`<path d="M${907+i*12} ${150+i*13%171}l-4 13" stroke="#b2c2b7" stroke-width="1" opacity=".37"/>`).join("")}
      <path d="M880 346h190v13H880Z" fill="#524532" stroke="#25241d" stroke-width="2"/>
      <path d="M890 346h170" stroke="#827058" stroke-width="2"/>
    </g>
    <g id="layer-mid">
       ${ChalkYard.benchArt()}
       ${GreenSillRoom.benchArt()}
       ${RoomArt.door("rain-back",{x:126,y:126,width:131,height:265},{label:"PORCH",color:"#50574a"})}
       <g id="v_rain-model">
         <path d="M499 155h189v159H499Z" fill="#332b22" stroke="#2b241d" stroke-width="5"/>
         <path d="M507 162h173v143H507Z" fill="#544737" stroke="#77644b" stroke-width="2"/>
         <path d="M576 179h33v7h-33Z" fill="#ad8861"/>
         ${sole(594,237,rule.split,true,1.48)}
       </g>
       ${s.low?`<path d="M327 436 493 423 999 482 1059 582 384 559Z" fill="url(#rain-bench-beam)"/>`:""}
       ${tracks}
       ${s.trail!==undefined?`<path d="M${x(s.trail)} 440q76-37 ${965-x(s.trail)}-70" fill="none" stroke="#c0ab7b" stroke-dasharray="3 15" stroke-linecap="round" stroke-width="2.8" opacity=".48"/>`:""}
       ${slit}
       <g id="v_rain-lamp" data-rain-lamp="${s.low?"low":"high"}">
         <path d="M271 584h130l-11 16H260Z" fill="#292b22" stroke="#171813" stroke-width="4"/>
         <path d="M303 585V251q0-25 26-25h32" fill="none" stroke="#23251e" stroke-width="9"/>
         <path d="M303 585V251q0-25 26-25h32" fill="none" stroke="#716451" stroke-width="2.8"/>
         <path d="M303 279h60v8h-60Zm0 137h60v8h-60Z" fill="#655943" stroke="#23241d"/>
         <g transform="translate(0 ${s.low?138:0})"><path d="M345 266h39l17 21h-68Z" fill="#7b6647" stroke="#24241d" stroke-width="3"/>
           <path d="M339 286h56" stroke="#e1bc75" stroke-width="3"/>
           <path d="M394 282q16-6 16-17" fill="none" stroke="#514130" stroke-width="4"/></g>
       </g>
    </g>
    <g id="layer-front"><path d="M0 0h1280v720H0Z" fill="url(#rain-bench-vignette)" pointer-events="none"/></g>
    <g id="hotspots">
      ${ChalkYard.benchSpot(hs)}
      ${GreenSillRoom.benchSpot(hs)}
      ${hs("rain-back",120,117,146,279,"Back to the porch","v_rain-back")}
      ${hs("rain-model",494,154,191,150,"Describe the sole and visible floor impressions","v_rain-model")}
      ${hs("rain-lamp",292,s.low?399:253,113,31,s.low?"Raise the work lamp":"Lower the work lamp","v_rain-lamp")}
      ${s.low&&s.trail===undefined&&!s.filed?rule.tracks.map((_,i)=>hs("rain-tray-"+i,x(i)-71,444,144,101,"Trace the "+tell(i).toLowerCase(),"v_rain-tray-"+i)).join(""):""}
      ${s.trail!==undefined&&!s.filed?hs("rain-sill",876,332,220,46,"Lift the paper sleeve under the sill","v_rain-sill"):""}
    </g></svg>`;
  }
  const actions={"rain-back":exit,"rain-model":inspect,"rain-lamp":()=>{if(works()){AudioM.woodCatch();save({low:!read().low});}},
    "rain-tray-0":()=>trace(0),"rain-tray-1":()=>trace(1),"rain-tray-2":()=>trace(2),"rain-sill":lift};
  return {owns,linked,available,enter,porchArt,porchSpot,scene,actions,objective,hints,journal,receipt};
})();
