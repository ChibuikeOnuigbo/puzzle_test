/* C106: the house can repaint an elevation, but the old nosings are still there. */
"use strict";
const LandingMeasureRoom = (() => {
  const home="tallyshelf", well="measurewell", loft="measureloft", key="landing-measure";
  const here=()=>State.get().room, own=r=>r===well||r===loft;
  const offered=()=>State.flag("fullSurvey")===true && State.flag("entered")===true;
  const listed=()=>offered()||own(here())?[well,loft]:[];
  const link=(a,b)=>(offered()||own(here()))&&([home,loft].includes(a)&&b===well||a===well&&[home,loft].includes(b));
  const values=()=>LandingMeasure.shape(State.get().counts.code);
  const seed=()=>State.get().counts.code;
  const read=()=>{
    const s=State.flag(key);
    return {hole:LandingMeasure.reading(values(),s?.hole)!==null?s.hole:null, stamped:s?.stamped===true, kept:s?.stamped===true&&s?.kept===true};
  };
  function travel(room){
    if(!link(here(),room)||Rooms.transitioning()||Popups.count())return;
    AudioM.creakDoor();Rooms.goto(room);
  }
  const receipt="Mara had seen the impossible landing long before we came. Her rubbings show the caretaker left the real stairs intact to bring Nell down without passing the watch gallery.";
  function use(id){
    if(here()!==loft||Rooms.transitioning()||Popups.count())return;
    const s=read(),from=document.activeElement?.dataset?.hs;
    if(typeof id==="number"){
      if(s.stamped||s.hole===id||LandingMeasure.reading(values(),id)===null)return;
      s.hole=id;AudioM.woodCatch();
    }else if(id==="imprint"){
      if(s.stamped)return;
      const r=LandingMeasure.press(s.hole,seed());
      if(r!=="witness"){
        if(r==="copy")AudioM.error();
        RoomFeedback.show(r==="choose"?"The sight needs a bracket.":"Wrong tread. The split circle is on the stair below.");
        return;
      }
      s.stamped=true;AudioM.unlock();
    }else if(id==="receipt"){
      if(!s.stamped||s.kept)return;
      s.kept=true;AudioM.discover();
      State.logEvent("survey","Kept Mara’s true elevation of the landing");
    }else return;
    State.setFlag(key,s);Rooms.render();Game.refreshHUD();
    if(id==="imprint"&&from==="measure-imprint")
      document.querySelector('#scene-holder [data-hs="measure-receipt"]')?.focus({preventScroll:true});
    if(id==="receipt"){
      if(from==="measure-receipt")
        document.querySelector('#scene-holder [data-hs="measure-back"]')?.focus({preventScroll:true});
      Puzzles.paperPopup("THE STAIR THEY LEFT OUT","<p>"+receipt+"</p>");
    }
  }
  const y=(i)=>463-i*70;
  const rank=["low","middle","high"];
  const glyph=(shape,x,Y,tint)=>`<path d="${shape==="split circle"?"M-2-11a11 11 0 0 0 0 22m4-22a11 11 0 0 1 0 22":shape==="two notches"?"M-7-7V7m14-14V7":"M-10 8L0-9 10 8Z"}" transform="translate(${x} ${Y})" fill="none" stroke="${tint}" stroke-linecap="round" stroke-width="3"/>`;
  const entranceArt=()=>!offered()?"":`<g id="v_measure-entry">
    <path d="M548 539h184l37 60H511Z" fill="#201914" stroke="#7c654b" stroke-width="5"/>
    <path d="M556 545h169l27 45H527Z" fill="#47382a" stroke="#987453" stroke-width="2"/>
    <path d="M559 557h163m-176 15h190" stroke="#2e251c" stroke-width="2"/>
    <path d="M617 568q4-13 20-13t20 13" fill="none" stroke="#b59871" stroke-width="4"/></g>`;
  const entrySpots=()=>offered()?[["measure-entry",511,534,258,70,"Lift the stairwell hatch","v_measure-entry"]]:[];
  function portal(id,x,next){
    return `<g id="v_${id}"><path d="M${x-10} 200h168v326h-168Z" fill="url(#measure-oak)" stroke="#291f18" stroke-width="6"/>
      <path d="M${x} 215h148v303h-148Z" fill="#151817" stroke="#9f8060" stroke-width="2"/>
      <g opacity=".82">
        ${next===loft?`<rect x="${x+52}" y="285" width="51" height="76" fill="#434b43" stroke="#79654a" stroke-width="4"/>
          <path d="M${x+59} 339h35m-35-17h35m-35-18h35" stroke="#b4a583" stroke-opacity=".4"/>`:
          next===well?`<path d="M${x+38} 473h76l-16-82H${x+54}Z" fill="#393022"/>
          ${[0,1,2,3].map(i=>{const y=470-i*18,l=x+38+i*4,r=x+114-i*4;
            return `<path d="M${l} ${y}h${r-l}l-3-8H${l+3}Z" fill="#655037" stroke="#3e3427" stroke-width="1.5"/>`;
          }).join("")}`:
          `<rect x="${x+47}" y="297" width="57" height="90" fill="#574c3b"/>
           <path d="M${x+50} 321h51m-51 29h51m-51 28h51" stroke="#9e835a" stroke-width="4"/>`}
       </g>
      <path d="M${x} 215l38 39v219l-38 45m148-303-34 39v216l34 48" fill="#332e25"/>
      <path d="M${x+38} 473h76l34 45h-148Z" fill="#575043"/></g>`;
  }
  function stair(marks){
    return `<g data-measure-stair role="img" aria-label="Mara’s brass plate shows a split circle. The real stair marks from lowest to highest: ${marks.join(", ")}.">
       <path d="M360 529h560v-28H815v-70H681v-70H546v-70H385v70h88v70h140v69H360Z" fill="#101010" opacity=".57"/>
       ${marks.map((m,i)=>`<g transform="translate(${737-i*132} ${y(i)})">
          <path d="M0 0h158v57H0Z" fill="url(#measure-oak)" stroke="#3b2a1e" stroke-width="4"/>
          <path d="M-29-21h158l29 21H0Z" fill="url(#measure-tread)" stroke="#543c27" stroke-width="3"/>
          <path d="M13 39q38-10 136-5m-120 7h60" fill="none" stroke="#463425" stroke-width="2"/>
          ${Settings.get("quality")!=="low"?[7,14,44,51].map((n,j)=>`<path d="M11 ${n}q53 ${j%2?4:-4} 96 0l33 ${j-1}" fill="none" stroke="#c59c6c" stroke-width="${j%2?.8:1.2}" opacity=".23"/>`).join(""):""}
          <circle cx="9" cy="10" r="2" fill="#342a20"/><circle cx="148" cy="10" r="2" fill="#342a20"/>
          ${glyph(m,81,22,"#dbbf8f")}</g>`).join("")}
       <path d="M398 289v-34l436 175v30M423 265v57m111-13v82m138-25v81m163-14v77" fill="none" stroke="#503e2e" stroke-width="10" stroke-linejoin="round"/>
       <path d="M405 255l441 178" fill="none" stroke="#c6a780" stroke-opacity=".45" stroke-width="3"/>
       <path d="M425 214h135v50H425Z" fill="#403329" stroke="#987b54" stroke-width="3"/>
       ${glyph("split circle",454,238,"#e1c495")}
       <text x="480" y="243" font-family="Georgia" font-size="17" fill="#e1c495">M. H.</text>
    </g>`;
  }
  function tool(s){
    const sightY=s.hole===null?249:y(s.hole);
    return `<g>
      <rect x="391" y="202" width="427" height="321" rx="8" fill="#262320" stroke="#594b3a" stroke-width="8"/>
      <rect x="405" y="216" width="399" height="293" fill="#3e4746" stroke="#876e51" stroke-width="4"/>
      <path d="M415 491L792 235m-377 92 135-104M651 495l141-110" fill="none" stroke="#aab1a0" opacity=".12" stroke-width="7"/>
      <path d="M597 231v268" stroke="#ab9d81" stroke-opacity=".42" stroke-width="4"/>
      <g transform="translate(0 ${s.stamped?0:-70})" opacity="${s.stamped ? .56 : .27}">
        <path d="M423 482h62v-70h63v-70h72v-70h82" fill="none" stroke="#141d1c" stroke-width="9"/>
        <path d="M423 479h62v-70h63v-70h72v-70h82" fill="none" stroke="${s.stamped?"#cdc393":"#a0ada3"}" stroke-width="2.8"/>
        <path d="M427 496h65v-71h62v-70h71v-69h73" fill="none" stroke="#16201f" stroke-width="2"/>
      </g>
      ${rank.map((name,i)=>`<g id="v_measure-hole-${i}" data-measure-rank="${name}">
        <path d="M419 ${y(i)}h367" stroke="#c1b39b" stroke-opacity=".31" stroke-dasharray="8 7" stroke-width="2"/>
        <path d="M775 ${y(i)-8}h24v16h-24Z" fill="#7a6142" stroke="#24231e" stroke-width="2"/>
        <circle cx="787" cy="${y(i)}" r="4.5" fill="#191a15"/></g>`).join("")}
      <path d="M785 200v${sightY-207}" stroke="#c8b194" stroke-width="1.7"/>
      <path d="M666 ${sightY-8}h119v16H666Z" fill="#947452" stroke="#3d3329" stroke-width="2"/>
      <circle cx="670" cy="${sightY}" r="8.5" fill="#cfc19b" stroke="#594733" stroke-width="3"/>
      ${s.hole!==null?`<path d="M424 ${sightY}h234" fill="none" stroke="#ecce8e" stroke-width="3"/>`:""}
      ${glyph("split circle",440,242,"#d2bf94")}
      <g id="v_measure-imprint"><path d="M886 369h93v137h-93Z" fill="#5c4e40" stroke="#2e2922" stroke-width="4"/>
        <circle cx="932" cy="409" r="17" fill="#887458" stroke="#392d24" stroke-width="4"/>
        <path d="M928 408l-13 34" stroke="#bb9e73" stroke-width="7" stroke-linecap="round"/>
        <path d="M896 480h73" stroke="#22211c" stroke-width="10"/></g>
      <g id="v_measure-receipt">${s.stamped&&!s.kept?`<path d="M899 478h63v38l-11 10-52-9Z" fill="#bcac89" stroke="#6e573c" stroke-width="2"/>${glyph("split circle",928,501,"#835743")}`:""}</g>
    </g>`;
  }
  function scene(hs,room=here()){
    const upstairs=room===loft,s=read(),marks=values(),tier=Settings.get("quality");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-measure-site="${room}">
      <defs>
       <linearGradient id="measure-plaster" x2="0" y2="1"><stop stop-color="#42453d"/><stop offset="1" stop-color="#2b2e29"/></linearGradient>
       <linearGradient id="measure-oak" x2="0" y2="1"><stop stop-color="#92714b"/><stop offset=".13" stop-color="#70543a"/><stop offset=".58" stop-color="#65503a"/><stop offset="1" stop-color="#473629"/></linearGradient>
       <linearGradient id="measure-tread" x2="0" y2="1"><stop stop-color="#715332"/><stop offset=".75" stop-color="#a58054"/><stop offset="1" stop-color="#bc9864"/></linearGradient>
       <radialGradient id="measure-light"><stop stop-color="#bc9061" stop-opacity=".33"/><stop offset="1" stop-color="#bc9061" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="layer-back">
        <path d="M0 0h1280v720H0Z" fill="#22231f"/><path d="M102 76h1076v478H102Z" fill="url(#measure-plaster)"/>
        ${tier==="low"?"":DoorwayView.wall({x:102,y:76,width:1076,height:478},"gallery-wall",tier)}
        <path d="M102 554h1076l102 166H0Z" fill="#41382d"/>
        <path d="M101 538h1078M61 612h1158M20 678h1240M390 554l-72 166m551-166 76 166m-309-166v166" stroke="#211d19" stroke-width="4" fill="none"/>
        <path d="M130 148h1020m-1012 52v254m1010-302v321m-915-332 47 15 19-5m-36 322 78-5m690-93 62-16 23 4" fill="none" stroke="#727364" stroke-opacity=".3" stroke-width="2"/>
        <ellipse cx="627" cy="302" rx="401" ry="304" fill="url(#measure-light)"/>
        ${FixtureLight.hang("measure-pendant",623,157,{enamel:"#675d48",wide:.84,spill:[623,564,298]})}
      </g>
      <g id="layer-mid">
        ${portal("measure-back",148,upstairs?well:home)}
        ${upstairs?tool(s)+WindowLedgerRoom.homeArt():portal("measure-up",1019,loft)+stair(marks)}
      </g><g id="layer-front"></g><g id="hotspots">
        ${hs("measure-back",136,191,174,342,upstairs?"Return to the real stair":"Return through the shelf hatch","v_measure-back")}
        ${upstairs?WindowLedgerRoom.homeSpot(hs):""}
        ${upstairs?
          (!s.stamped?rank.map((name,i)=>hs("measure-hole-"+i,669,y(i)-32,142,64,
            "Set the sight in the "+name+" bracket"+(s.hole===i?", selected":""),"v_measure-hole-"+i)).join("")+
             hs("measure-imprint",873,366,115,121,"Pull the impression lever","v_measure-imprint"):
             s.kept?"":hs("measure-receipt",873,474,115,60,"Take Mara’s stair rubbing","v_measure-receipt")):
          hs("measure-up",1007,191,174,342,"Climb to the measuring loft","v_measure-up")}
      </g></svg>`;
  }
  const actions={
    "measure-entry":()=>travel(well),"measure-back":()=>travel(here()===well?home:well),"measure-up":()=>travel(loft),
    ...Object.fromEntries(rank.map((_,i)=>["measure-hole-"+i,()=>use(i)])),
    "measure-imprint":()=>use("imprint"),"measure-receipt":()=>use("receipt"),
  };
  const objective=()=>own(here())&&!read().kept?(read().stamped?"Keep the stair rubbing":"Match Mara’s marked tread"):null;
  const hints=["The little plate above the actual stair has Mara's initials beside a split circle.",
    "See which tread has the same cut, counting from the lowest one. The loft's brackets follow that height order.",
    "Set the sight in the matching bracket, pull the lever, and collect the impression."];
  const journal=()=>read().kept?'<section class="investigation-journal"><h3>The Missing Landing</h3><p>'+receipt+'</p></section>':"";
  return {own,link,listed,entranceArt,entrySpots,scene,actions,objective,hints,journal};
})();
