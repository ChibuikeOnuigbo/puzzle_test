/* The assay is about light in the actual room, not tax arithmetic. */
"use strict";
const WindowLedgerRoom=(()=>{
  const home="measureloft",court="windowcountcourt",desk="windowcountdesk",key="window-duty-count";
  const here=()=>State.get().room,own=r=>r===court||r===desk;
  const offered=()=>State.flag("fullSurvey")===true&&State.flag("entered")===true;
  const listed=()=>offered()||own(here())?[court,desk]:[];
  const linked=(a,b)=>(offered()||own(here()))&&([home,desk].includes(a)&&b===court||a===court&&[home,desk].includes(b));
  const values=()=>WindowLedger.edition(State.get().counts.code);
  const valid=n=>Number.isInteger(n)&&n>=0&&n<=3;
  const note="1747. They only wanted a count of the openings that could let in light. I listed the bricked and painted bays separately. Later the office copied my list of dead bays as a list of empty rooms. There are people behind a wall that has no window.";
  const read=()=>{
    const raw=State.flag(key),dials=[0,1].map(i=>valid(raw?.dials?.[i])?raw.dials[i]:0);
    const filed=raw?.filed===true&&WindowLedger.match(values(),dials);
    return {lamp:raw?.lamp===true,dials,filed,kept:filed&&raw?.kept===true};
  };
  function go(dest){if(linked(here(),dest)&&!Popups.count()&&!Rooms.transitioning()){AudioM.creakDoor();Rooms.goto(dest);}}
  function change(id,i){
    if(Popups.count()||Rooms.transitioning())return;
    const s=read(),from=document.activeElement?.dataset?.hs;
    if(id==="lamp"&&here()===court){s.lamp=!s.lamp;AudioM.woodCatch();}
    else if(here()!==desk)return;
    else if(id==="dial"&&!s.filed){s.dials[i]=(s.dials[i]+1)%4;AudioM.woodCatch();}
    else if(id==="stamp"&&!s.filed){
      if(!WindowLedger.match(values(),s.dials)){AudioM.error();RoomFeedback.show("The count includes a dead bay or misses a real light.");return;}
      s.filed=true;AudioM.unlock();
    }else if(id==="file"&&s.filed){
      if(!s.kept){s.kept=true;AudioM.discover();State.logEvent("survey","Refiled the occupied rooms in the old window ledger");}
      const card=document.createElement("div"),p=document.createElement("p");p.textContent=note;
      card.append(p,FieldNotebook.excerptButton("window-duty:ledger","The window assessor’s ledger",[note]));
      State.setFlag(key,s);Rooms.render();Game.refreshHUD();
      Popups.open({title:"THE WINDOW ASSESSOR’S LEDGER",bodyEl:card});return;
    }else return;
    State.setFlag(key,s);Rooms.render();Game.refreshHUD();
    if(id==="dial")document.querySelector(`#scene-holder [data-hs="duty-dial-${i}"]`)?.focus({preventScroll:true});
    if(id==="stamp"&&from==="duty-stamp")
      document.querySelector('#scene-holder [data-hs="duty-file"]')?.focus({preventScroll:true});
  }
  function opening(id,x,dest) {
    return `<g id="v_${id}">
      <rect x="${x-8}" y="204" width="152" height="315" fill="url(#duty-wood)" stroke="#251c17" stroke-width="6"/>
      <rect x="${x}" y="216" width="136" height="300" fill="#222722"/>
      <path d="M${x} 216l23 55v197l-23 48m136-300-30 55v197l30 48" fill="#43372c"/>
      <path d="M${x+23} 420h83v48h-83Z" fill="#393229"/>
      <path d="M${x+23} 468h83l30 48h-136Z" fill="#74614a"/>
      ${dest===court?`<rect x="${x+36}" y="278" width="50" height="60" fill="#586367" stroke="#816446" stroke-width="5"/><path d="M${x+61} 279v57" stroke="#393d36" stroke-width="3"/>`:
        dest===home?`<rect x="${x+37}" y="286" width="62" height="100" fill="#434c46" stroke="#79664f" stroke-width="4"/><path d="M${x+45} 365h45m-45-21h45m-45-22h45" stroke="#a99973" opacity=".42"/>`:
        `<path d="M${x+31} 381h70v17h-70Zm6 14v58m58-58v58" fill="#594d3d" stroke="#3b2c23" stroke-width="6"/>`}
      <path d="M${x-3} 514h142" stroke="#a98b62" stroke-width="3" opacity=".78"/>
    </g>`;
  }
  const homeArt=()=>offered()?`<g id="v_duty-entry"><path d="M1025 211h136v316h-136Z" fill="#211e18" stroke="#736149" stroke-width="7"/>
    <path d="M1034 220h118v300h-118Z" fill="#353b30" stroke="#aa8b67" stroke-width="3"/><path d="M1034 220l27 48v209l-27 43m118-300-20 48v207l20 45" fill="#3e382c"/>
    <path d="M1061 477h71l20 43h-118Z" fill="#5b4c39"/><path d="M1084 283h35v59h-35Z" fill="#556871" stroke="#705e42" stroke-width="4"/></g>`:"";
  const homeSpot=hs=>offered()?hs("duty-entry",1014,204,158,332,"Walk into the light court","v_duty-entry"):"";
  function bay(k,j,i,lamp) {
    const x=376+j*166,y=169+i*150;
    const glass=k==="glass",brick=k==="brick";
    const body=glass?`<path d="M13 92V16q46-19 92 0v76Z" fill="url(#duty-glass)" stroke="#242a29" stroke-width="3"/>
      <path d="M22 81l33-58m5 55 28-44" stroke="#c0ccd2" opacity=".28" stroke-width="4"/>
      <path d="M59 11v81M13 53h92" stroke="#383b33" stroke-width="4"/>`
      :brick?`<path d="M13 92V16q46-19 92 0v76Z" fill="#6b5044" stroke="#3a2d27" stroke-width="3"/>
        ${Array.from({length:4},(_,i)=>`<path d="M14 ${29+i*17}h90m${i%2?-22:-44} -13v13m-35-13v13" stroke="#a0876a" opacity=".61" fill="none" stroke-width="2"/>`).join("")}`
      :`<path d="M13 92V16q46-19 92 0v76Z" fill="#393b39" stroke="#292a25" stroke-width="2"/>
        <path d="M20 85V20q39-15 77 0v65M59 13v72M21 54h77" fill="none" stroke="#57564c" opacity=".74" stroke-width="2"/>
        <path d="M22 71l21 4 13-3-9-4-20 4" fill="#8d7e6e" opacity=".48"/>`;
    return `<g transform="translate(${x} ${y})">
      <path d="M0 106V11q59-24 118 0v95Z" fill="${glass?"#8c775a":brick?"#785d49":"#514d43"}" stroke="#332d24" stroke-width="6"/>
      ${body}<path d="M-3 101h124l8 10H-12Z" fill="#635646" stroke="#352d23" stroke-width="3"/>
      ${lamp&&glass?`<path d="M13 94h92l23 28H-6Z" fill="#e1bd86" opacity=".23"/><path d="M18 96h84" stroke="#e9c288" stroke-width="2" opacity=".78"/><path d="M55 97h9l13 23H64Z" fill="#b18e61" opacity=".44"/>`:""}
      ${lamp&&!glass?`<path d="M17 31q35-17 76 2" fill="none" stroke="#af9a79" opacity=".23" stroke-width="4"/>`:""}
    </g>`;
  }
  function courtArt(s,rows) {
    return `<g role="img" aria-label="Upper bays: ${rows[0].join(", ")}. Lower bays: ${rows[1].join(", ")}.">
      <path d="M336 149v303m540-303v303" stroke="#968469" opacity=".26" stroke-width="3"/>
      <path d="M325 304h559m-559 154h559" fill="none" stroke="#26231e" stroke-opacity=".6" stroke-width="7"/>
      <path d="M331 300h552M331 454h552" fill="none" stroke="#a69170" stroke-opacity=".4" stroke-width="3"/>
      ${rows.flatMap((row,i)=>row.map((k,j)=>bay(k,j,i,s.lamp))).join("")}</g>
      <g id="v_duty-lamp">
       <ellipse cx="643" cy="588" rx="92" ry="13" fill="#1f1913" opacity=".52"/>
       <path d="M578 530h20l-9 59h-15Zm111 0h19l4 55h-16Zm-102 37h113" fill="#56422c" stroke="#30261c" stroke-width="4"/>
       <path d="M575 494h137l15 35H559Z" fill="url(#duty-wood)" stroke="#2e261d" stroke-width="5"/>
       <path d="M637 494v${s.lamp?-29:-14}" stroke="#452e20" stroke-width="9"/>
       <path d="M638 493v${s.lamp?-27:-12}" stroke="#aa8456" stroke-width="4"/>
       <g transform="translate(0 ${s.lamp?-15:0})"><path d="M616 476h46l6 21h-60Z" fill="#9c7b56" stroke="#443524" stroke-width="3"/>
       <path d="M621 471v-25h34v25Z" fill="${s.lamp?"#d2ad76":"#545043"}" stroke="#4b3c2b" stroke-width="6"/>
       <path d="M617 444h42l7-8h-54Z" fill="#826848" stroke="#31281e" stroke-width="3"/>
       <path d="M628 434v-10h21v10" fill="none" stroke="#a3875e" stroke-width="3"/></g>
      </g>`;
  }
  function deskArt(s){
    return `<g>
      <path d="M363 286h544v158H363Z" fill="url(#duty-wood)" stroke="#2d241b" stroke-width="8"/>
      <path d="M340 439h588v40H340Z" fill="url(#duty-wood)" stroke="#252019" stroke-width="5"/>
      <path d="M398 480l-11 82m454-82 7 82" stroke="#4d3a29" stroke-width="22"/>
      <path d="M487 228h263v37H487Z" fill="#312821" stroke="#8e724d" stroke-width="3"/>
      <text x="617" y="252" font-family="Georgia" font-size="20" text-anchor="middle" fill="#dbbd90">COUNT THE OPEN LIGHTS</text>
      ${["UPPER","LOWER"].map((n,i)=>`<g id="v_duty-dial-${i}" transform="translate(${482+i*180} 328)">
        <path d="M-48-25h96v111h-96Z" fill="#473b2b" stroke="#986f45" stroke-width="4"/>
        <circle cy="21" r="36" fill="#7d6246" stroke="#34291e" stroke-width="5"/>
        <circle cy="21" r="27" fill="#c1a378" stroke="#574631" stroke-width="2"/>
        <text y="31" text-anchor="middle" font-family="Georgia" font-size="31" fill="#392e23">${s.dials[i]}</text>
        <text y="73" text-anchor="middle" font-size="13" font-family="Georgia" fill="#d6be98">${n}</text></g>`).join("")}
      <g id="v_duty-stamp"><path d="M796 403h56l-4-14h-48Z" fill="#af8c62" stroke="#352a1f" stroke-width="3"/><path d="M819 391v-53m-14-2h29" stroke="#8b6d50" stroke-width="9" stroke-linecap="round"/></g>
      ${s.filed?`<g id="v_duty-file"><path d="M565 448l128-6 14 41-131 7Z" fill="#c6ae81" stroke="#69503a" stroke-width="3"/>
      <circle cx="676" cy="467" r="6" fill="#984f44"/><path d="M580 456h58m-56 6h44" stroke="#6c5841" fill="none"/></g>`:""}
    </g>`;
  }
  function scene(hs){
    const s=read(),rows=values(),work=here()===desk,tier=Settings.get("quality");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-duty-room="${here()}">
      <defs>
       <linearGradient id="duty-wood" x2="0" y2="1"><stop stop-color="#987553"/><stop offset=".17" stop-color="#725539"/><stop offset="1" stop-color="#4a3b2d"/></linearGradient>
       <linearGradient id="duty-glass" x2=".2" y2="1"><stop stop-color="#617a87"/><stop offset=".6" stop-color="#35484c"/><stop offset="1" stop-color="#273230"/></linearGradient>
       <radialGradient id="duty-light"><stop stop-color="#dfac72" stop-opacity=".48"/><stop offset="1" stop-color="#c79765" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="layer-back">
       <path d="M0 0h1280v720H0Z" fill="#202422"/><path d="M115 86h1050v452H115Z" fill="#46443c"/>
       ${tier==="low"?"":DoorwayView.wall({x:115,y:86,width:1050,height:452},"gallery-wall",tier)}
       <path d="M115 538h1050l115 182H0Z" fill="#494037"/>
       <path d="M88 582h1104m-1156 68h1208M394 539l-80 181m326-181v181m244-181 70 181" stroke="#312924" stroke-width="4"/>
       <path d="M117 533h1045" stroke="#2b251e" stroke-width="7"/>
       ${work?FixtureLight.hang("duty-desk",645,153,{enamel:"#70614b",wide:.87,spill:[648,548,370]}):s.lamp?`<ellipse cx="643" cy="414" rx="340" ry="217" fill="url(#duty-light)"/>`:""}
      </g>
      <g id="layer-mid">${opening("duty-back",153,work?court:home)}${work?deskArt(s):opening("duty-next",1020,desk)+courtArt(s,rows)}</g><g id="layer-front"></g>
      <g id="hotspots">${hs("duty-back",141,196,162,332,work?"Return to the light court":"Return to the measuring loft","v_duty-back")}
      ${work?(s.filed?hs("duty-file",555,438,158,58,"Read the assessor’s original ledger","v_duty-file"):
        [0,1].map(i=>hs("duty-dial-"+i,428+i*180,297,108,121,`${i?"Lower":"Upper"} row, ${s.dials[i]} counted. Turn count dial`,"v_duty-dial-"+i)).join("")+
        hs("duty-stamp",781,316,91,100,"Press the count into the ledger","v_duty-stamp")):
        hs("duty-next",1008,196,162,332,"Go to the count desk","v_duty-next")+hs("duty-lamp",553,420,181,116,s.lamp?"Lower the inspection lamp":"Raise the inspection lamp","v_duty-lamp")}
      </g></svg>`;
  }
  const actions={
   "duty-entry":()=>go(court),"duty-next":()=>go(desk),"duty-back":()=>go(here()===court?home:court),"duty-lamp":()=>change("lamp"),
   "duty-dial-0":()=>change("dial",0),"duty-dial-1":()=>change("dial",1),"duty-stamp":()=>change("stamp"),"duty-file":()=>change("file"),
  };
  const objective=()=>own(here())&&!read().kept?(read().filed?"Read the assessor’s ledger":"Count the real openings, one row at a time"):null;
  const hints=["The court has two rows. A frame doesn't mean there's glass.","Raise the lamp if the finishes blend together. Light crosses a real sill; paint and brick stop it.","Set the upper and lower counts separately and stamp the ledger."];
  const journal=()=>read().kept?'<section class="investigation-journal"><h3>The Window Ledger</h3><p>The house copied a list of blind bays as if it were a list of empty rooms.</p></section>':"";
  return {own,offered,listed,linked,homeArt,homeSpot,actions,scene,objective,hints,journal};
})();
