/* Mara's stop-strip: the hall actually changes, not just its painted doorway. */
const WeightRoom = (() => {
  const M=WeightJunction,key="weight-junction";
  const get=()=>State.flag(key)||M.fresh(),room=()=>State.get().room;
  const owns=r=>r===M.HUB||r===M.BELL||r===M.LEDGER;
  const available=()=>State.flag("weightJunctionRequired")===true&&State.flag("fullSurvey")===true&&
    State.flag("borrowed-installed")===true&&Investigation.encounter()==="restored";
  const done=()=>get().returnedProof;
  const pending=()=>available()&&!done()&&!State.flag("finalOpen");
  const active=()=>available()&&owns(room());
  const linked=(from,to)=>available()&&M.linked(get(),from,to);
  const listed=()=>available()?[M.HUB,...(get().folded?[]:[M.BELL]),M.LEDGER]:[];
  const edition=()=>M.evidence(State.get().counts.code);
  const verdict="Mara’s strip carries a raised stop-mark from both ends of the Bell Room. The same bell and watcher crossed back intact. The office had been removing real rooms, not repainting doorways.";
  const objective=()=>pending()&&active()?(get().filed?"Restore the Bell Room to finish the record":"Prove what comes back when a room returns"):null;
  const status={
    hook:"Hook lifted.",bob:"Weight lifted.",fitted:"The weight holds the hook steady.",
    wrong:"The teeth scrape. Something turns toward the sound.",held:"The watcher is at the grille. Get behind the baffle.",
    recovered:"The steps passed. The catch is free again.",aligned:"The teeth seat. The bell can carry the sound.",
    ring:"The bell answers. Watch the shadow at its threshold.",arrived:"The watcher is inside the Bell Room.",
    wait:"Wait for its shadow to pass the threshold.",unsafe:"Something the house still needs is inside.",
    folded:"The Ledger Recess moved to the bell side. Take its pressure strip.",
    restored:"The bell and its watcher came back together.",filed:"Mara’s stop-strip kept."
  };
  const hints=[
    "Lift the hook at the junction and the weight from the Bell Room. Read the brass trace in the Ledger Recess.",
    "The recess shows the back of the strip. Compare its relief from the other face.",
    "Draw the watcher to the bell. Its shadow moves past the jamb before you fold the room. Take the strip at the recess before the lever rises."
  ];
  const Shape=[
    '<ellipse rx="11" ry="8"/><path d="M-5 0h10"/>',
    '<path d="M-11 6V-6h7V2h8v-8h7V6Z"/>',
    '<path d="M-11 9 2-10h9L-2 9Z"/>'
  ];
  const mark=(shape,x,y,c="#ddc095")=>`<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round">${Shape[shape]}</g>`;
  const row=(marks,x,y)=>marks.map((i,j)=>mark(i,x+j*33,y)).join("");
  function apply(id,value){
    if(!active())return "ignored";
    const had=owns(room()), current=get();
    const result=M.use(current,room(),id,value,State.get().counts.code);
    if(result==="ignored")return result;
    if(result==="wait"||result==="unsafe"){RoomFeedback.show(status[result]);return result;}
    State.setFlag(key,current);
    if(result==="filed"){
      State.setCheckpoint("Mara’s stop-strip · caught between the old and new jambs.");
      State.logEvent("survey","Mara’s Bell Room stop-strip kept");
      AudioM.discover();
    }else if(result==="ring")AudioM.weighingBell();
    else if(["wrong","held"].includes(result))AudioM.error();
    else AudioM.woodCatch();
    if(had&&!Popups.count())repaint(status[result]);
    return result;
  }
  function repaint(line){
    const aim=document.activeElement?.dataset?.hs;
    Rooms.render();Game.refreshHUD();
    if(aim) (document.querySelector(`#scene-holder .hotspot[data-hs="${aim}"]`)||document.getElementById("stage")).focus({preventScroll:true});
    if(line)RoomFeedback.show(line);
  }
  function go(to){
    if(!linked(room(),to))return;
    if(to===M.HOME){
      const s=get();
      if(M.restore(s))State.setFlag(key,s);
    }
    Rooms.goto(to);
  }
  function inspectTrace(){
    if(room()!==M.LEDGER)return;
    apply("trace");
    const signs=edition().back;
    Popups.open({title:"The strip seen from behind",className:"quiet-puzzle weight-panel",bodyHTML:`
      <p class="puzzle-glance">The brass is mounted with its back toward you.</p>
      <div class="work-illustration"><svg viewBox="0 0 224 89" role="img" aria-label="Back of the strip, left to right: ${M.describe(signs)}">
        <path d="M13 17h198v56H13Z" fill="#51413a" stroke="#957454" stroke-width="3"/>
        <path d="M28 27h168v36H28Z" fill="#3a3030" stroke="#715747" stroke-width="2"/>
        ${row(signs,79,45)}
      </svg></div>
      <details><summary>Describe the relief</summary><p>Back of the strip, left to right: <span data-weight-back>${M.describe(signs)}</span>. The matching row on the machine faces outward.</p></details>`});
  }
  function bench(){
    if(room()!==M.HUB||!pending())return;
    const body=document.createElement("div");body.className="weight-bench";
    const handle=Popups.open({title:"The spring scale",bodyEl:body,className:"quiet-puzzle weight-panel"});
    const button=(id,name)=>`<button type="button" class="btn small" data-weight-op="${id}">${name}</button>`;
    const current=()=>get();
    const paint=()=>{
      const s=current(),open=body.querySelector("details")?.open;
      const tip=s.strikes===3?"Get behind the baffle.":!s.fitted?"Fit the hook and the weight together.":!s.trace?
        "Find the marked strip in the Ledger Recess.":"Read the back of the strip as seen from the other side.";
      body.innerHTML=`<p class="puzzle-glance">${tip}</p>
        <svg viewBox="0 0 422 135" class="weight-scale-art" role="img" aria-label="Spring scale with two mounts.">
          <path d="M25 115 67 70h311l29 45v14H25Z" fill="#60483c" stroke="#302527" stroke-width="5"/>
          <path d="M45 115h339m-306 6h133m74 0h58" stroke="#9c7b5f" stroke-width="3"/>
          <path d="M207 18v69m-72 10h148" stroke="#a38261" stroke-width="9"/>
          ${s.fitted?'<path d="M122 65h167M133 64v18m145-18v18" fill="none" stroke="#c09b78" stroke-width="5"/>':''}
          <path d="M150 71v-11q-4-14-17-6-7 9 3 13m128-11-9 11v22h21V67L264 56Z" stroke="#e1b784" fill="none" stroke-width="3"/>
          ${[0,1,2].map(i=>`<path d="M${326+i*13} 82l-6 19" stroke="${i<s.strikes?"#e29a82":"#675147"}" stroke-width="4"/>`).join("")}
        </svg>
        <div class="weight-buttons">${s.strikes===3?"":!s.fitted?
          (!(s.parts&1)?button("hook","Lift the hook"):"")+(s.parts===3?button("fit","Fit the weight"):""):
          s.trace&&!s.calibrated?edition().front.map((signs,i)=>`<button type="button" class="btn small weight-choice" data-weight-op="${i}"
            data-weight-relief="${M.describe(signs)}" aria-label="Relief: ${M.describe(signs)}"><svg viewBox="0 0 108 36" aria-hidden="true">${row(signs,21,18)}</svg></button>`).join(""):""}</div>
        <p class="weight-notice" role="status"></p>
        <details${open?" open":""}><summary>Help</summary><p>${hints.join(" ")}</p></details>`;
    };
    body.addEventListener("click",event=>{
      const op=event.target.closest("[data-weight-op]")?.dataset.weightOp;
      if(op==null)return;
      const key=/^[0-2]$/.test(op)?"align":op;
      const result=apply(key,Number(op));
      if(result==="aligned"||result==="held"){Popups.close(handle);repaint(status[result]);return;}
      paint();
      body.querySelector(".weight-notice").textContent=status[result]||"";
      (body.querySelector(`[data-weight-op="${op}"]`)||body.querySelector("button")||body.querySelector("summary"))?.focus({preventScroll:true});
    });
    paint();
  }
  const door=(id,x,y,w,h,live,shade)=>`<g id="v_${id}" data-weight-door="${live?"solid":"missing"}" transform="translate(${x} ${y})">
    <path d="M0 ${h}V46Q0 4 50 0h${w-100}q50 4 50 46v${h-46}Z" fill="${live?"#36302c":"#17151b"}" stroke="#8b7462" stroke-width="9"/>
    <path d="M14 ${h}V47q2-28 32-31h${w-91}q30 3 31 31v${h-47}Z" fill="${live?shade:"#100f15"}" stroke="#52443d" stroke-width="4"/>
    ${live?`<path data-weight-tell="floor-shadow" d="M25 ${h-1}h${w-51}l-36 23H6Z" fill="#19191d" opacity=".85"/>
      <path d="M${w-30} 69q-9 10-40 18-15 4-27 2" fill="none" stroke="#dec6a1" stroke-width="3"/>`:
      `<path data-weight-tell="still-thread" d="M${w-30} 69v49" fill="none" stroke="#ebccab" stroke-width="3"/>
      <path d="M19 ${h-5}h${w-38}" stroke="#adc1c1" stroke-opacity=".39" stroke-width="2"/>`}
    <path d="M0 ${h}h${w}" stroke="#ad9071" stroke-width="4"/>
  </g>`;
  const watcher=(x,y,s,inside=false)=>`<g transform="translate(${x} ${y}) scale(${inside?".95":".68"})" data-weight-watcher="${s.watcher.id}">
    <ellipse cx="6" cy="21" rx="58" ry="13" fill="#17161a" opacity=".88"/>
    <path d="M-18-168q9-18 33-5l13 22-3 30-10 14 25 23 15 76-19 4-16-53 1 70H1l-8-46-9 48-21-2 3-65-16 49-14-5 11-67 21-28-10-21Z" fill="#1f2026" stroke="#574752" stroke-width="3"/>
    <path d="M-22-160 4-171l17 12-4 29L1-115l-21-15Z" fill="#9e8c80"/>
    <path d="m-18-153 9 5m10-4 11-4m-28 23 13 7 15-10m-19-27-3 14 6 7" stroke="#463541" stroke-width="2.8" fill="none"/>
    <path d="M-32-85 1-73l32-13M-25-48l15 5m13-10 19-3M-19-25l12 4" fill="none" stroke="#8a5654" stroke-width="2"/>
    <path d="M14-119q8 36-6 52-10 12-8 31" fill="none" stroke="#ad7f54" stroke-width="2"/>
  </g>`;
  const archX=789;
  function entryArt(){
    return available()?`<g id="v_weight-entry">
      <path d="M716 562h129l33 100H680Z" fill="#735946" stroke="#2b2328" stroke-width="7"/>
      <path d="M728 574h104l29 76H700Z" fill="#29242b" stroke="#a3866d" stroke-width="4"/>
      <path d="M713 634h134m-128-17h119m-115-17h108m-103-14h96" fill="none" stroke="#655549" stroke-width="4"/>
      <path d="M709 644l26-64m114 65-25-65" fill="none" stroke="#adaa97" stroke-width="4"/>
    </g>`:"";
  }
  function entry(hs){
    return available()?hs("weight-entry",680,554,201,112,"Take the open steps to the Weighing Junction","v_weight-entry"):"";
  }
  function scene(hs){
    const s=get(),r=room(),hub=r===M.HUB,bell=r===M.BELL;
    const relief=edition().back, ledgerX=s.folded?342:archX;
    const hereWatcher=s.watcher.room===r&&!s.watcher.suspended;
    const opposite=s.watcher.room===M.BELL&&!s.watcher.suspended&&!s.folded;
    const baseDoor=door("weight-return",113,219,162,259,true,"#3f3838");
    const floorSeams=Array.from({length:8},(_,i)=>`<path d="M${128+i*148} 481 ${51+i*174} 720" />`).join("");
    const lath=Array.from({length:24},(_,i)=>`<path d="M${84+(i*149)%1120} ${112+(i*97)%300}l${11+i%9} -2m-3 6h${i%6+4}"/>`).join("");
    const scratch=Array.from({length:s.strikes},(_,i)=>`<path d="M${537+i*24} 480l-9 34" stroke="#dc987f" stroke-width="5"/>`).join("");
    const stageArt=hub?`
      ${s.folded?door("weight-hole",archX,168,231,298,false,""):
        door("weight-bell",342,167,218,299,true,"#483e37")}
      ${opposite?watcher(456,425,s):""}
      ${door("weight-ledger",ledgerX,168,s.folded?218:231,298,true,"#465152")}
      <g id="v_weight-bench">
        <path d="M548 493 579 411h157l44 82v94h-232Z" fill="url(#wj-iron)" stroke="#272127" stroke-width="7"/>
        <path d="M558 487h212v15H558Z" fill="#846750"/>
        <path d="M620 426h72v43h-72Z" fill="#232127" stroke="#9b7859" stroke-width="5"/>
        <path d="M652 432v30m-25-17h57" stroke="#6f594f" stroke-width="3"/>
        ${s.fitted?'<path d="M644 426q-13-18 0-22t12 11v38m18-8-9 8v14h18v-14l-9-8" stroke="#bd9774" stroke-width="4" fill="#6b5248"/>':
        !(s.parts&1)?'<path d="M590 464q-17-17 5-19 12 7 0 15h29" fill="none" stroke="#ba9878" stroke-width="5"/>':""}
        ${scratch}
      </g>
      ${hereWatcher?watcher(s.watcher.heading==="toward-bell"?701:565,435,s,true):""}
      <g id="v_weight-baffle"><path d="M1064 245h173v296l-46 37-126-40Z" fill="#413841" stroke="#29252d" stroke-width="8"/>
        <path d="M1080 266h136m-131 18h112m-112 18h112m-112 18h112m-112 18h112m-112 18h112m-112 18h112m-112 18h112" stroke="#746764" stroke-width="8" opacity=".72"/></g>
      ${s.calibrated?`
        <g id="v_weight-ring"><path d="M367 553l183-13v39l-183 25Z" fill="#60483e" stroke="#a17453" stroke-width="3"/><path d="M428 560q17-23 32 0v14h-32Z" fill="#c1935e"/></g>
        <g id="v_weight-fold"><path d="M813 520h218v67H813Z" fill="#3c3739" stroke="#987650" stroke-width="5"/>
          <path d="M837 573l21-36 43 9" fill="none" stroke="#c79d70" stroke-width="11" stroke-linecap="round"/>
          <path d="M929 538h86m-81 17h80m-80 16h76" stroke="#68574e" stroke-width="3"/></g>
      `:""}`
      :bell?`
        <g id="v_weight-bob">
          <path d="M395 195h492v317H395Z" fill="#30272b" stroke="#775c4c" stroke-width="11"/>
          <path d="M429 204v337m416-337v337" stroke="#5a4140" stroke-width="14"/>
          <path d="M558 438q19-42 33-115c15-92 135-92 149 0 13 73 23 103 37 115Z" fill="url(#wj-brass)" stroke="#362729" stroke-width="8"/>
          <path d="M575 435h189m-179-23h168m-144-111q20-40 69-27" fill="none" stroke="#e1b88b" stroke-width="4" opacity=".7"/>
          <path d="M658 435v52q-10 17-22 2h39" stroke="#8e674f" stroke-width="6" fill="none"/>
          ${!(s.parts&2)?'<path d="M782 555h83v34h-83Z" fill="#73573f" stroke="#33262a" stroke-width="6"/><path d="M810 541l6-17h19l7 17v24h-32Z" fill="#bf9762" stroke="#473033" stroke-width="4"/>':""}
        </g>
        ${hereWatcher?watcher(939,424,s,true):""}${PumpRoom.bellArt()}`
      :`
        ${hereWatcher?watcher(962,448,s,true):""}
        <path d="M816 186h299v290H816Z" fill="none" stroke="#887364" stroke-width="9"/>
        ${Array.from({length:8},(_,i)=>`<path d="M${837+i*36} 188v291" stroke="#4e464c" stroke-width="8"/>`).join("")}
        <g id="v_weight-trace"><path d="M372 196h320v128H372Z" fill="#5d453c" stroke="#27232a" stroke-width="7"/>
          <path d="M389 223h283v68H389Z" fill="url(#wj-brass)" stroke="#443637" stroke-width="6"/>
          <path d="M428 239H634v33H428Z" fill="#51433e"/>
          ${row(relief,491,254)}
        </g>
        <g id="v_weight-file" data-weight-drawer="${s.filed?"kept":s.folded?"open":"held"}"><path d="M465 395h267v169H465Z" fill="#46383b" stroke="#302530" stroke-width="6"/>
          <path d="M484 422h231v76H484Z" fill="${s.folded?"#18171b":"#665343"}" stroke="#8c6f58" stroke-width="5"/>
          ${s.folded&&!s.filed?'<path d="M493 461h198l-36 53H476Z" fill="#c6a780" stroke="#624e42" stroke-width="4"/><path d="M503 477h147m-145 12h129" stroke="#715b4b" stroke-width="3" stroke-dasharray="7 4"/>':
          '<path d="M570 455h50" stroke="#bb9171" stroke-width="6"/>'}</g>${PumpRoom.ledgerArt()}`;
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-weight-zone="${r}" data-weight-folded="${s.folded}">
      <defs>
        <linearGradient id="wj-wall" x2="0%" y2="100%"><stop stop-color="#22242a"/><stop offset=".55" stop-color="${hub?"#5b4f42":bell?"#644a42":"#485353"}"/><stop offset="1" stop-color="#30292b"/></linearGradient>
        <linearGradient id="wj-floor" x2="0%" y2="100%"><stop stop-color="#463a36"/><stop offset="1" stop-color="#252326"/></linearGradient>
        <linearGradient id="wj-iron"><stop stop-color="#302a2f"/><stop offset=".4" stop-color="#5d5351"/><stop offset="1" stop-color="#322c34"/></linearGradient>
        <linearGradient id="wj-brass"><stop stop-color="#826047"/><stop offset=".45" stop-color="#aa805d"/><stop offset="1" stop-color="#634b47"/></linearGradient>
        <radialGradient id="wj-lume"><stop stop-color="#e5ac79" stop-opacity=".22"/><stop offset="1" stop-color="#cca080" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="layer-back">
        <path d="M0 0h1280v720H0Z" fill="#29252c"/>
        <path d="M108 63h1055v419H108Z" fill="url(#wj-wall)" stroke="#332a2d" stroke-width="9"/>
        <path d="M0 720 108 482h1055l117 238Z" fill="url(#wj-floor)"/>
        <path d="M0 4 108 63v419L0 720ZM1280 5l-117 58v419l117 238Z" fill="#30292f"/>
        <path d="M108 352h1055m-1055 8h1055m-1055 107h1055" fill="none" stroke="#887260" stroke-width="3" opacity=".45"/>
        <path d="M109 95h1055m-1055 39h1055" stroke="#30292d" opacity=".6" stroke-width="5"/>
        <path d="M58 574h1165M23 647h1237" stroke="#211e23" stroke-width="4"/>
        <g stroke="#222027" stroke-width="3" fill="none">${floorSeams}</g>
        <g stroke="#bc937a" opacity=".24" fill="none">${lath}</g>
        <ellipse cx="680" cy="234" rx="516" ry="285" fill="url(#wj-lume)"/>
        <path d="M664 20v82m-48 23 16-33h66l17 33Z" fill="#85654f" stroke="#393032" stroke-width="6"/>
        <path d="M623 119h84" stroke="#d6ab7c" stroke-width="5" opacity=".78"/>
      </g>
      <g id="layer-mid">${baseDoor}${stageArt}</g>
      <g id="layer-front">${s.folded?`<g data-weight-meter>
        <rect x="586" y="615" width="117" height="39" rx="5" fill="#2c252a" stroke="#916f58" stroke-width="3"/>
        <text x="644" y="642" data-weight-time text-anchor="middle" fill="#e9bb8c" font-family="monospace" font-size="23">${Math.ceil(s.remaining)} s</text>
        </g>`:""}</g>
      <g id="hotspots">
      ${hs("weight-return",105,214,177,270,hub?"Return to the Spare Bedroom":"Return to the Junction","v_weight-return")}
      ${hub?`
        ${!s.folded?hs("weight-bell",334,160,233,310,"Enter the Bell Room","v_weight-bell"):""}
        ${hs("weight-ledger",ledgerX-6,161,s.folded?231:246,308,"Enter the Ledger Recess","v_weight-ledger")}
        ${!s.filed&&!s.calibrated&&s.strikes<3?hs("weight-bench",544,410,239,165,"Inspect the spring scale","v_weight-bench"):""}
        ${s.strikes===3?hs("weight-cover",1058,239,184,332,"Hide behind the baffle","v_weight-baffle"):""}
        ${s.calibrated&&!s.folded&&!s.filed?hs("weight-ring",360,536,195,75,"Sound the Bell Room","v_weight-ring"):""}
        ${s.calibrated&&(!s.filed||s.folded)?hs("weight-fold",806,514,230,80,s.folded?"Release the lever and restore the Bell Room":"Pull the lever to fold the Bell Room","v_weight-fold"):""}`
      :bell?`${!(s.parts&2)?hs("weight-bob",744,508,142,104,"Lift the brass weight below the bell","v_weight-bob"):""}${PumpRoom.bellEntry(hs)}`
      :`${!s.filed?hs("weight-trace",367,188,331,140,"Inspect the reverse side of the brass trace","v_weight-trace"):""}
        ${!s.filed&&s.folded?hs("weight-file",455,392,282,173,"Take Mara’s original stop-strip","v_weight-file"):""}${PumpRoom.ledgerEntry(hs)}`}
      </g>
    </svg>`;
  }

  const common={"weight-return":()=>go(room()===M.HUB?M.HOME:M.HUB)};
  const hubActions={...common,"weight-bell":()=>go(M.BELL),"weight-ledger":()=>go(M.LEDGER),"weight-bench":bench,
    "weight-cover":()=>apply("cover"),"weight-ring":()=>apply("ring"),"weight-fold":()=>apply(get().folded?"restore":"fold")};
  const bellActions={...common,"weight-bob":()=>apply("bob")};
  const ledgerActions={...common,"weight-trace":inspectTrace,"weight-file":()=>apply("file")};
  const enter=()=>{if(room()===M.HOME&&available())go(M.HUB);};
  const journal=()=>done()?`<section class="investigation-journal"><h3>Mara’s stop-strip</h3><p>${verdict}</p></section>`:"";
  const receipt=()=>done()?`<p>${verdict}</p>`:"";
  let last=performance.now();
  setInterval(()=>{
    const current=performance.now(), elapsed=Math.max(0, Math.min(.24,(current-last)/1000)); last=current;
    if(!active()||document.hidden||Popups.count()||Rooms.transitioning()||!document.getElementById("menu").classList.contains("hidden"))return;
    const s=get();
    if(!s.folded&&!s.watcher.travel)return;
    const event=M.tick(s,elapsed);
    if(event==="restored"||event==="arrived"){
      State.setFlag(key,s);AudioM.woodCatch();repaint(status[event]);
      return;
    }
    const gauge=document.querySelector("#scene-holder [data-weight-time]");
    const text=Math.ceil(s.remaining)+" s";
    if(gauge&&gauge.textContent!==text)gauge.textContent=text;
  },120);
  return {scene,entry,entryArt,enter,available,active,owns,linked,listed,pending,done,objective,hints,journal,receipt,
    hubActions,bellActions,ledgerActions};
})();
