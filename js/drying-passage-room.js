/* Two physical ways into the blanket drop; neither is needed to finish the house. */
"use strict";
const DryingPassageRoom=(()=>{
  const {home,hall,service,end,key,owns,project}=DryingPassage;
  const loc=()=>State.get().room,seed=()=>State.get().counts.code;
  const read=()=>DryingPassage.state(State.flag(key));
  const live=()=>State.flag("fullSurvey")===true&&State.flag("entered")===true&&!State.flag("finalOpen");
  const textile=()=>Settings.get("quality")!=="low";
  const ready=id=>loc()===id&&!Rooms.transitioning()&&!Popups.count();
  const linked=(a,b)=>DryingPassage.linked(a,b,live()||owns(a),read())&&(
    a!==hall||b!==end||DryingPassage.safe(seed(),read().stop))&&(
    a!==service||b!==end||read().mat===true);
  const move=id=>{if(ready(loc())&&linked(loc(),id))Rooms.goto(id);};
  const listed=()=>live()||owns(loc())?[hall,service,...(read().route||loc()===end?[end]:[])]:[];
  const say=line=>{Dialogue.clear();Dialogue.say(line);};
  const update=s=>{State.setFlag(key,s);Rooms.render();Game.refreshHUD();};
  function change(id,a){
    if(!ready(id))return;
    Dialogue.clear();AudioM.woodCatch();update(DryingPassage.step(read(),seed(),a));
  }
  function cross(id,route){
    if(!ready(id))return;
    const s=read();
    if(route==="shade"?!DryingPassage.safe(seed(),s.stop):!s.mat){
      AudioM.woodCatch();
      say(route==="shade"?"The eye catches the bare stones. I stay behind the rail.":"Even one tread rings through the pipe. I step back.");
      return;
    }
    State.setFlag(key,DryingPassage.step(s,seed(),route));
    AudioM.footsteps(2);move(end);
  }
  function send(){
    if(!ready(end)||read().passed)return;
    AudioM.woodCatch();update(DryingPassage.step(read(),seed(),"send"));
    say("Two hands take the blanket. Someone is still down there.");
  }
  function describe(){
    if(!ready(hall)&&!ready(service))return;
    const e=DryingPassage.eye(seed()),s=read();
    const stops=["left","middle","right"];
    Puzzles.paperPopup("THE LAUNDRY PASSAGE",loc()===hall?
      `<p>The eye is above the ${e.x<0?"left":"right"} half of the back wall. The straight chalk tracks mark the exposed crossing.</p>
       <p>The screen is at the ${stops[s.stop]} runner. ${DryingPassage.safe(seed(),s.stop)?"Its shadow covers both chalk tracks all the way.":"A section of the chalk tracks remains visible beside the shadow."}</p>
       <p>The stone arch leads around the eye to a different passage.</p>`:
      `<p>Solid masonry hides this route, but the metal grate carries every footfall into the wall pipe. ${s.mat?"The thick felt lies over the grate.":"A wool felt runner is rolled beside the grate."}</p>`);
  }
  const hints=[
    "Follow either route. The eye watches the chalked path; the stone service arch hides you but the far grate is loud.",
    "Slide the screen until its shadow covers the entire chalk strip, or unroll the thick felt over the grate.",
    "Both paths reach the same drop. The waiting hand is inside the lower hatch."
  ];
  const objective=()=>loc()===hall?"Cross in shadow or take the service arch":loc()===service?
    (read().mat?"Step across the muffled floor":"Muffle the iron grate"):loc()===end&&!read().passed?"Pass the blanket down the hatch":null;
  const journal=()=>read().passed?`<section class="investigation-journal"><h3>The Blanket Drop</h3><p>Someone still shelters below the list. They took the blanket from my hands.</p></section>`:"";
  const entryBox={x:333,y:227,width:119,height:205};
  const entryArt=()=>live()?RoomArt.door("drying-entry",entryBox,{label:"LINEN",color:"#555c4e"}):"";
  const entrySpot=hs=>live()?hs("drying-entry",328,221,128,216,"Enter the laundry passage","v_drying-entry"):"";
  const actions={"drying-entry":()=>move(hall),"drying-out":()=>move(home),"drying-service":()=>move(service),
    "drying-back":()=>move(hall),"drying-felt":()=>change(service,"mat"),
    "drying-shade":()=>cross(hall,"shade"),"drying-quiet":()=>cross(service,"quiet"),
    "drying-send":send,"drying-return":()=>move(read().route==="quiet"?service:hall),"drying-describe":describe};
  for(let i=0;i<3;i++)actions["drying-stop-"+i]=()=>change(hall,i);
  const coords=(x,y)=>project(x,y).map(v=>v.toFixed(1)).join(" ");
  const shape=points=>points.map(([x,y],i)=>(i?"L":"M")+coords(x,y)).join("")+"Z";
  const door=(id,x,tag)=>RoomArt.door(id,{x,y:152,width:131,height:266},{label:tag,color:"#535a4b"});

  const light=x=>FixtureLight.hang("drying-light",x,170,{wide:.84,roof:60,enamel:"#72604b"});
  function base(name,wall,props,spots){
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg"${(name==="The Blanket Drop"||name==="The Service Turn")?' data-door-wall="96,68,1184,418"':""}><title>${name}</title>
    <defs>
      <linearGradient id="dry-wall" x2="0" y2="100%"><stop stop-color="#202720"/><stop offset=".56" stop-color="#53543f"/><stop offset="1" stop-color="#38372f"/></linearGradient>
      <linearGradient id="dry-floor" x2="0" y2="100%"><stop stop-color="#4b4d3c"/><stop offset="1" stop-color="#242922"/></linearGradient>
      <linearGradient id="dry-cloth" x2="100%" y2="25%"><stop stop-color="#60604e"/><stop offset=".46" stop-color="#929177"/><stop offset=".69" stop-color="#6f7560"/><stop offset="1" stop-color="#535744"/></linearGradient>
      <linearGradient id="dry-grate" x2="0" y2="100%"><stop stop-color="#424d44"/><stop offset="1" stop-color="#161c18"/></linearGradient>
      <radialGradient id="dry-vignette" r=".73"><stop offset=".48" stop-color="#0c120b" stop-opacity="0"/><stop offset="1" stop-color="#0c120b" stop-opacity=".71"/></radialGradient>
      <clipPath id="dry-paving"><path d="M96 418h1088l96 302H0Z"/></clipPath>
    </defs><g id="layer-back"><rect width="1280" height="720" fill="#2c3228"/>
      <path d="M96 68h1088v350H96Z" fill="url(#dry-wall)"/>
      <path d="M96 418h1088l96 302H0Z" fill="url(#dry-floor)"/>
      ${Settings.get("quality")==="low"?"":`
      <image href="assets/textures/basement-security/masonry.webp" x="96" y="68" width="1088" height="349" preserveAspectRatio="none" opacity=".21"/>
      <image href="assets/textures/basement-security/concrete.webp" x="0" y="417" width="1280" height="303" preserveAspectRatio="none" opacity=".31" clip-path="url(#dry-paving)"/>`}
      <path d="M96 411h1088v15H96Z" fill="#514737" stroke="#242921" stroke-width="3"/>
      <path d="M96 433h1088m-1104 58h1120M54 566h1171M28 649h1224M300 424 209 720m325-296-34 296m246-296 34 296m200-296 91 296" stroke="#232923" stroke-width="3" opacity=".72"/>
      ${wall}
    </g><g id="layer-mid">${props}</g><g id="layer-front"><rect width="1280" height="720" fill="url(#dry-vignette)" pointer-events="none"/></g>
    <g id="hotspots">${spots}</g></svg>`;
  }
  function gallery(hs){
    const {stop}=read(),e=DryingPassage.eye(seed()),[eyeX]=project(e.x,e.y);
    const cx=DryingPassage.centers[stop], [left,railY]=project(cx-DryingPassage.halfSpan,DryingPassage.railY), [right]=project(cx+DryingPassage.halfSpan,DryingPassage.railY);
    const [a,b]=DryingPassage.shadow(e,stop,0),[c,d]=DryingPassage.shadow(e,stop,4);
    const shade=shape([[a,0],[b,0],[d,4],[c,4]]);
    return base("The Drying Gallery",light(626),`
      ${RoomArt.door("drying-out",{x:112,y:152,width:111,height:266},{label:"NIGHT ROOM",color:"#535a4b"})}
      ${RoomArt.threshold("drying-service",{x:1055,y:153,width:119,height:265},{arch:true,leaf:false,stone:"#66634f",receiving:service})}
      <path d="${shape([[-.16,0],[.16,0],[.16,4],[-.16,4]])}" fill="#c3ac78" stroke="#8f805b" stroke-width="2.2"/>
      <path d="M${coords(0,.18)}L${coords(0,3.9)}" stroke="#514e38" stroke-dasharray="4 8" stroke-width="2"/>
      <path data-drying-shadow d="${shade}" fill="#111910" opacity=".73"/>
      <path d="M321 ${railY+8}h638" stroke="#232921" stroke-width="17"/><path d="M322 ${railY+4}h636" stroke="#7d7d64" stroke-width="4"/>
      <g data-drying-eye="${e.x<0?"left":"right"}" transform="translate(${eyeX} 225)">
        <path d="M-39-32h78v65h-78Z" fill="#524d3b" stroke="#292d24" stroke-width="4"/>
        <path d="M-34-26h68v51h-68Z" fill="#201f19" stroke="#7e7153" stroke-width="3"/>
        <path d="M-29 2Q-4-25 29 0 7 15-3 15-21 13-29 2Z" fill="#9f9071" stroke="#484335" stroke-width="3"/>
        <path d="M-14-6q11-9 30-1l4 6q-15 12-35 8Z" fill="#b0a17d" opacity=".58"/>
        <ellipse cx="3" cy="1" rx="10" ry="13" fill="#3b3a2c"/>
        <ellipse cx="3" cy="1" rx="6.5" ry="10" fill="#25231c"/>
        <circle cx="7" cy="-4" r="2.3" fill="#e0c091"/>
        <path d="M-30-11q16-13 30-8m-22 36h43" stroke="#8b7e62" stroke-width="1.8" opacity=".58" fill="none"/>
        <path d="M-35-29l4 3m62-3 4 3m-70 53 4 3m62-3 4 3" stroke="#b09a73" opacity=".53"/>
      </g>
      <g data-drying-screen="${stop}">
       <path d="M${left} ${railY-137}h${right-left}v134h-${right-left}Z" fill="url(#dry-cloth)" stroke="#3d4436" stroke-width="5"/>
       ${textile()?`<image href="art/witness-quarters/linen.webp" x="${left+4}" y="${railY-133}" width="${right-left-8}" height="126" preserveAspectRatio="none" opacity=".31"/>`:""}
       <path d="M${left+15} ${railY-126}q-11 69 4 114m54-112q-10 61 3 112m54-112q-7 66 7 110" stroke="#aaa88e" fill="none" opacity=".42" stroke-width="2.4"/>
       <path d="M${left-5} ${railY-144}h${right-left+10}m-${right-left+1} 5v150m${right-left-8} -150v150" stroke="#493a2c" stroke-width="8" fill="none"/>
       <circle cx="${left+3}" cy="${railY+10}" r="6" fill="#262b23"/><circle cx="${right-3}" cy="${railY+10}" r="6" fill="#262b23"/>
      </g>
      ${DryingPassage.centers.map((x,i)=>{const [p,q]=project(x,4.29);return `<g id="v_drying-stop-${i}"><path d="M${p-17} ${q}h34l8 11h-50Z" fill="#5e5b47" stroke="#272d22" stroke-width="3"/><path d="M${p-8} ${q+3}h16" stroke="#9d9879" stroke-width="3"/></g>`;}).join("")}
      <g id="v_drying-describe"><path d="M558 217h76v75h-76Z" fill="#493d30" stroke="#83745a" stroke-width="4"/><path d="M570 231h49m-49 11h36m-36 11h43m-43 11h28" stroke="#a39770" stroke-width="2"/></g>
      <path id="v_drying-shade" d="M616 674h48" stroke="#91886a" stroke-width="5"/>`,
      hs("drying-out",105,145,125,280,"Back to the Night Room","v_drying-out")+
      hs("drying-service",1046,143,137,281,"Walk into the stone service arch","v_drying-service")+
      hs("drying-describe",551,207,91,94,"Describe the eye, screen and chalk track","v_drying-describe")+
      DryingPassage.centers.map((x,i)=>{const [p,q]=project(x,4.29);return hs("drying-stop-"+i,p-38,q-12,76,46,"Roll the screen to the "+["left","middle","right"][i]+" track stop","v_drying-stop-"+i);}).join("")+
      hs("drying-shade",573,611,134,81,"Try the exposed chalk crossing","v_drying-shade"));
  }
  function annex(hs){
    const {mat}=read(),cistern=LowerCisternRoom.entrance(hs);
    return base("The Service Turn",light(759),`
      ${door("drying-back",147,"GALLERY")}${cistern.art}
      <path d="M424 419V124h101v295Z" fill="#353a30" stroke="#77715b" stroke-width="6"/>
      <path d="M470 419V111q0-33 37-33h374v30H507v311Z" fill="#555549" stroke="#292f27" stroke-width="4"/>
      <path d="M466 351h54m-54 48h54M572 79v40m167-40v40" stroke="#323a30" stroke-width="9"/>
      <path d="M575 494h366l69 125H513Z" fill="url(#dry-grate)" stroke="#21261e" stroke-width="8"/>
      ${Array.from({length:7},(_,i)=>`<path d="M${587-i*8} ${504+i*16}h${342+i*15}" stroke="#7e8270" stroke-width="7"/>`).join("")}
      <g id="v_drying-felt" data-drying-mat="${mat?"laid":"rolled"}">
       ${mat?`<path d="M577 496h364l57 119H519Z" fill="url(#dry-cloth)" stroke="#474a3a" stroke-width="4"/>
        ${textile()?'<defs><clipPath id="dry-felt-cut"><path d="M581 499h357l53 113H526Z"/></clipPath></defs><image href="art/witness-quarters/linen.webp" x="521" y="496" width="477" height="118" preserveAspectRatio="none" clip-path="url(#dry-felt-cut)" opacity=".32"/>':""}<path d="M563 524h393m-408 31h425m-445 33h461" stroke="#bab28b" stroke-width="2" stroke-dasharray="3 4"/>`:
       '<path d="M333 573q21-23 52 0l131-25v47l-131 26q-47 8-52-17Z" fill="url(#dry-cloth)" stroke="#444938" stroke-width="4"/><ellipse cx="361" cy="596" rx="23" ry="22" fill="#696d52" stroke="#a6a47e" stroke-width="4"/><path d="M352 600q8-23 19-5l-7 9" stroke="#474b3a" fill="none" stroke-width="3"/>'}
      </g>
      ${RoomArt.threshold("drying-quiet",{x:772,y:156,width:145,height:262},{arch:true,leaf:false,stone:"#696550",receiving:end})}
      <path id="v_drying-describe" d="M527 239h64v72h-64Z" fill="#736e59" stroke="#31382d" stroke-width="4"/><path d="M538 252h41m-41 9h33m-33 9h41" stroke="#494b3c" stroke-width="2"/>`,
      hs("drying-back",140,146,144,278,"Retreat into the gallery","v_drying-back")+cistern.hot+
      hs("drying-describe",519,226,77,92,"Describe the felt, grate and pipe","v_drying-describe")+
      hs("drying-felt",mat?523:325,mat?488:540,mat?475:196,mat?131:83,mat?"Roll the felt back":"Unroll the felt over the iron grate","v_drying-felt")+
      hs("drying-quiet",760,147,171,279,"Try the quiet corridor","v_drying-quiet"));
  }
  function drop(hs){
    const s=read(),note=UnplayedNoteRoom.entrance(hs);
    return base("The Blanket Drop",light(725),`
      ${door("drying-return",159,s.route==="quiet"?"SERVICE":"GALLERY")}${note.art}
      <g id="v_drying-bin"><ellipse cx="617" cy="533" rx="141" ry="26" fill="#1a231a" opacity=".75"/>
       <path d="M476 307h282l-33 201H507Z" fill="#5b4d3b" stroke="#302f25" stroke-width="7"/>
       <path d="M486 320h261m-246 69h230m-222 62h208" stroke="#917457" stroke-width="5"/>
       <path d="M524 330l30 172m54-173 5 175m54-175-13 175m52-175-26 174" stroke="#38382c" stroke-width="6"/>
       ${s.passed?"":'<path d="M489 306q57-39 101-17 39-16 117-5l33 24-15 15H505Z" fill="#9d9575" stroke="#5b5342" stroke-width="4"/><path d="M530 301q28-22 60-12m15 18q36-26 78-17" stroke="#c8b897" fill="none" opacity=".65" stroke-width="2"/>'}
      </g>
      <g id="v_drying-chute" data-drying-passed="${s.passed}">
       <path d="M853 253h218v163H853Z" fill="#353b30" stroke="#6d6c54" stroke-width="9"/>
       <path d="M871 271h183v124H871Z" fill="#991f15" opacity=".24"/>
       <path d="M874 277h175v111H874Z" fill="#232820" stroke="#171e17" stroke-width="6"/>
       <path d="M882 404h164l29 29H851Z" fill="#555341" stroke="#292e25" stroke-width="5"/>
       ${s.passed?'<path d="M891 380q76-13 150 0l15 18H878Z" fill="#7a7258" stroke="#555144" stroke-width="4"/>':
         '<path d="M1006 368q-22-5-31-18l-5-12q-5-11-9-2l1 7-9-10q-8-5-5 5l8 13-11-8q-7-3-4 5l13 17q16 13 43 23Z" fill="#9b8a6c" stroke="#554b3c" stroke-width="2"/>'}
      </g>`,
      hs("drying-return",146,145,155,278,"Return by the way you entered","v_drying-return")+note.hot+
      (!s.passed?hs("drying-send",844,242,235,189,"Pass the folded blanket to the waiting hand","v_drying-chute"):""));
  }
  return {owns,linked,listed,objective,hints,journal,gallery,annex,drop,entryArt,entrySpot,actions};
})();
