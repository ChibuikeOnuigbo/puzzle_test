"use strict";
const ColdHandoffRoom=((C)=>{
  const here=()=>State.get().room,edition=()=>C.edition(State.get().counts.code);
  const open=()=>State.flag("fullSurvey")===true&&(State.flag("green-sill")?.braced===true||C.own(here()));
  const read=e=>C.restore(State.flag(C.key),e);
  const ready=()=>!Rooms.transitioning()&&!Popups.count();
  const linked=(a,b)=>C.linked(a,b,open());
  const path=(d,fill,stroke="none",w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const pos=[431,635,840], damperPos=[948,1027];
  const letter=["Mara, you said leave one mitten in the warmer, so you’d know I was still here. I’ve put both in. The woman next to me has no gloves. — Nell","Under that, a second hand: Keep this line on. Put the fuel against my own name. — Mara"];
  function marks(i,x,y){
    const d=[`M${x-10} ${y-7}v13l10 8 10-8v-13m-10 21v8`,`M${x-9} ${y}a9 9 0 1 0 18 0 9 9 0 1 0-18 0`,`M${x-9} ${y-11}v22m18-22v22m-18-16h18m-18 6h18m-18 6h18`][i];
    return `<circle cx="${x}" cy="${y}" r="21" fill="url(#warm-brass)" stroke="#272423" stroke-width="2.5"/>`+
      path(d,"none","#342b24",2.5);
  }
  function doorway(id,x,dest,nested=false){
    const bounds={x:x+14,y:225,width:121,height:304};
    return `<g id="v_${id}" data-wall-frame="${x},209,149,322"><defs><clipPath id="clip-${id}"><rect x="${bounds.x}" y="${bounds.y}" width="121" height="304"/></clipPath></defs>`
       +path(`M${x} 529V209h149v320H${x}Z`,"url(#warm-wood)","#221e1d",5)
       +path(`M${x+14} 529V225h121v304Z`,"#252726","#a18664",2)
       +(nested?path(`M${x+14} 225l22 40v219l-22 45m121-304-26 40v219l26 45`,"#4b3d32")+
          path(`M${x+36} 484h73l26 45h-121Z`,"#665644"):
          DoorwayView.slot(dest,bounds,{cut:"clip-"+id}))
       +path(`M${x+13} 527h122`,"none","#9b805f",3)+"</g>";
  }
  const homeArt=(passive=false)=>open()?`<defs><linearGradient id="warm-wood" x2="100%" y2="0%"><stop stop-color="#51443a"/><stop offset=".22" stop-color="#8a6f52"/><stop offset=".36" stop-color="#5b4734"/><stop offset="1" stop-color="#332b26"/></linearGradient></defs>`+doorway("warm-enter",1007,C.landing,passive):"";
  const homeSpot=hs=>open()?hs("warm-enter",1007,209,149,322,"Enter the narrow return duct room","v_warm-enter"):"";
  function go(to){if(ready()&&linked(here(),to))Rooms.goto(to);}
  function update(action,i){
    if(!ready()||(action==="test"?here()!==C.landing:here()!==C.ward))return;
    const e=edition(),s=read(e),focused=document.activeElement?.dataset?.hs;
    const result=C.stroke(s,e,action,i);
    if(!result)return;
    if(result==="leak"||result==="vent"){
      AudioM.woodCatch();
      RoomFeedback.show(result==="leak"?"The warm air escapes through the split seam.":"The outer flue is taking the warmth.");
      return;
    }
    State.setFlag(C.key,s);RoomFeedback.clear();
    if(result==="thaw")RoomArt.trigger("cold-handoff-thaw");
    Rooms.render();Game.refreshHUD();
    if(result==="letter"||result==="reread"){
      if(result==="letter"){
        State.logEvent("survey","Found why Mara kept the ward’s warming line alive");
        AudioM.discover();
      }
      const body=document.createElement("div");
      for(const line of letter){const p=document.createElement("p");p.textContent=line;body.append(p);}
      body.append(FieldNotebook.excerptButton("cold-handoff:nell","Nell’s mittens",letter));
      document.querySelector('#scene-holder [data-hs="warm-letter"]')?.focus({preventScroll:true});
      Popups.open({title:"NELL’S MITTENS",bodyEl:body});
      return;
    }
    if(result==="thaw")AudioM.unlock();else AudioM.woodCatch();
    if(focused)document.querySelector(`#scene-holder [data-hs="${result==="thaw"?"warm-letter":focused}"]`)?.focus({preventScroll:true});
  }
  function collar(x,y,tag,returnSide,s,e){
    const i=pos.indexOf(x),t=s.tested,live=tag===e.live;
    const label=returnSide?`${C.symbols[tag]} seam, ${t?(live?"strip lashes outward":"strip stays flat"):"strip at rest"}`:`${C.symbols[tag]} collar${s.wrap===i?", jacket fitted":""}`;
    return `<g id="v_warm-collar-${i}" role="img" aria-label="${label}" transform="translate(${x} ${y})">`+
      path("M-65-41h130v82H-65Z","url(#warm-iron)","#201e1b",6)+
      path("M-59-31h118m-111 57h112","none","#a29376",1.65)+
      path("M-75-27v54m150-54v54","none","#978166",7)+
      path("M-67-30v60m134-60v60","none","#282927",3)+marks(tag,0,-4)+
      (returnSide?path(t&&live?"M50-14q22 9 47-19l-8 18 16-1q-25 17-55 8Z":"M50-14l8 6 2 42-7 6-4-14Z","#d1b78d","#857354",1.6)+
          (t&&live?path("M67-22q25-4 34-18m-25 39q16-2 27-9","none","#a7bdba",2.5):""):
        s.wrap===i?path("M-44-35q40-7 87 0v69q-46-7-87 2Z","none","#ae8462",12)+path("M-42-29h85m-84 58h82","none","#5c4535",3.4):"")+"</g>";
  }
  const chest=(s,e,detail,motion)=>{
    const hot=s.thawed;
    const feed=e.inside===0?"M810 398h79l59-13":"M810 414h217v-29";
    return `<g data-warming-box="${hot?"clear":"frosted"}" role="img" aria-label="${hot?"Clear glass, two mittens and a letter":"Opaque ice in the warming-box glass"}">
      <ellipse cx="646" cy="531" rx="254" ry="24" fill="#151817" opacity=".63"/>
      <path d="M466 451h24v77h-24Zm313 0h24v77h-24Z" fill="#302e2b" stroke="#201e1d" stroke-width="5"/>
      <path d="M452 324l31-15h307l31 16v134H452Z" fill="url(#warm-wood)" stroke="#242120" stroke-width="7"/>
      <rect x="466" y="337" width="340" height="110" rx="8" fill="${hot?"#705944":"#485e61"}" stroke="url(#warm-brass)" stroke-width="8"/>
      ${hot?`<g id="v_warm-letter">
        <path d="M508 422q-13-18 4-28l1-25q14-17 36-6l14 30 18-4 4 9-17 23q-28 13-60 1Z" fill="#6a3e36" stroke="#40302c" stroke-width="3"/>
        <path d="M556 428q14-27 34-42l31-11 13 9-3 22-37 17-16 9Z" fill="#875049" stroke="#4b322c" stroke-width="3"/>
        <path d="M669 386l92-13 15 47-93 13Z" fill="#ccb686" stroke="#634f3d" stroke-width="3"/>
        <path d="M687 398l49-7m-46 17 61-9m-53 16 45-6" stroke="#776149" fill="none" stroke-width="2"/>
        <path d="M480 349h315l-111 80H552Z" opacity=".09" fill="#f3d7ac"/>
        </g>`:`<path d="M482 350h308v84H482Z" fill="url(#warm-frost)"/>
        <path d="M482 352q66-10 115 6t111 1 82-7v11q-50 11-85 6t-91-2-132 2Zm0 72q37-19 79-7t81 3 88-4 60 6v12H482Z" fill="#c3d3c9" opacity=".39"/>
        ${Array.from({length:detail?33:16},(_,j)=>{const x=492+(j*47)%283,y=j%2?351+(j*13)%24:432-(j*13)%19,k=j%2?1:-1,l=10+(j*19)%32,b=(j*29)%23-11;
          return path(`M${x} ${y}q${b} ${k*l*.69} ${b+3} ${k*l}m-2 ${-k*l*.36}l9 ${-k*5}m-11 ${-k*l*.28}l-8 ${-k*5}`,"none",j%3===0?"#d1ded3":"#99b5b4",j%3===0?1.6:.92);}).join("")}
        `}</g>
      ${motion?'<rect x="482" y="350" width="308" height="84" rx="5" fill="url(#warm-frost)" style="pointer-events:none"><animate attributeName="opacity" from=".87" to="0" dur=".62s" fill="freeze"/></rect>':""}
      ${path(feed,"none","#241f1d",17)}${path(feed,"none",hot?"#b08a66":"#9c7860",8)}`;
  };
  function scene(hs,room=here(),passive=false){
    const e=edition(),s=read(e),work=room===C.ward,tier=Settings.get("quality"),fine=tier!=="low";
    const h=(...args)=>passive?"":hs(...args);
    let art=doorway("warm-back",133,work?C.landing:C.home,passive),spots=h("warm-back",133,209,149,322,work?"Return to the draught room":"Return to the cot wash bay","v_warm-back");
    if(!work){art+=doorway("warm-next",1002,C.ward,passive);spots+=h("warm-next",1002,209,149,322,"Enter the warming room","v_warm-next");}
    const backLine=work?"M926 249h167q23 0 23 26v207q0 23-29 23h-60":"M347 249h-29q-22 0-22 22v215q0 22 28 22h408";
    art+=path(backLine,"none","#2b2926",17)+path(backLine,"none","#76614c",9)+
      path("M347 249h579","none","#272523",28)+path("M347 246h579","none","#6f5b4a",16)+
      pos.map((x,i)=>collar(x,249,work?e.ports[i]:e.symbolsInBay[i],!work,s,e)).join("");
    if(work){
      art+=path("M347 452h85v12h-84Zm12 11v54m64-54v54","#49392c","#2c2822",4)+
        (s.wrap===null?'<path d="M358 451q7-26 28-27 27-2 34 11l2 14-22 5-15-7-20 7Z" fill="#98704f" stroke="#483a2f" stroke-width="3"/><path d="M365 449q13-18 24-16 17 3 24 11" fill="none" stroke="#b79569" stroke-width="3"/>':"");
      const animate=!passive&&RoomArt.consume("cold-handoff-thaw")&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
      art+=chest(s,e,fine,animate)+
        path(`M${damperPos[1-e.inside]} 378V307h88v-89`,"none","#292423",18)+
        path(`M${damperPos[1-e.inside]} 378V307h88v-89`,"none","#9c7860",8)+
        path(`M${damperPos[1-e.inside]+88} 218v-25h43`,"none","#756759",10)+
        path(`M${damperPos[1-e.inside]+116} 184l8 8-8 8m10-8h16`,"none","#99afad",2.6)+
        damperPos.map((x,i)=>`<g id="v_warm-flap-${i}"><circle cx="${x}" cy="385" r="28" fill="url(#warm-brass)" stroke="#382d25" stroke-width="4"/>`+
          path(`M${x} 387l${s.flap===i?16:-13} -17`,"none","#322a25",7)+"</g>").join("");
      if(!s.thawed){
        spots+=pos.map((x,i)=>h("warm-collar-"+i,x-66,206,132,88,
          `${s.wrap===i?"Remove":"Fit"} the insulating jacket at the ${C.symbols[e.ports[i]]} collar`,"v_warm-collar-"+i)).join("");
        spots+=damperPos.map((x,i)=>h("warm-flap-"+i,x-34,350,68,74,`Turn damper ${i+1}, pipe leads ${i===e.inside?"into the warming box":"out through the stone vent"}${s.flap===i?", open":""}`,"v_warm-flap-"+i)).join("");
      }else spots+=h("warm-letter",501,352,280,84,"Read the letter beside the two mittens","v_warm-letter");
    }
    if(!work||!s.thawed){
      const x=work?957:638;
      const id=work?"warm-draw":"warm-test";
      art+=`<g id="v_${id}" transform="translate(${x} 514)">
          <ellipse cy="31" rx="98" ry="12" fill="#1a1b1b" opacity=".74"/>
          <path d="M-92 26l25-32 116-16 29 23-16 21Z" fill="url(#warm-wood)" stroke="#2a211c" stroke-width="5"/>
          <path d="M-70 14l24-28 83-9 25 22-28 13Z" fill="#684638" stroke="#302925" stroke-width="4"/>
          <path d="M-58 8l20-17m-6 22 19-20m-6 20 19-22m-5 23 20-24m0 22 19-22" fill="none" stroke="#ac8467" stroke-width="2"/>
          <path d="M18-21q23-27 25-54m-6 2h27" fill="none" stroke="#ac8c67" stroke-width="9" stroke-linecap="round"/>
          <path d="M54-11h42v15H55Z" fill="#96866d" stroke="#342d29" stroke-width="3"/>
        </g>`;
      spots+=h(id,x-98,428,184,118,work?"Draw warm air with the bellows":"Pump cold air through the return to test the strips","v_"+id);
    }
    // Inline quality tiers keep the physical clues identical. The passive
    // projection omits portals to keep nested doorway views finite.
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-handoff-place="${room}" data-door-wall="103,60,1177,530">
      <defs>
       <linearGradient id="warm-wall" x2="0%" y2="100%"><stop stop-color="#303839"/><stop offset=".62" stop-color="#4d4a40"/><stop offset="1" stop-color="#292e2e"/></linearGradient>
       <linearGradient id="warm-wood" x2="100%" y2="0%"><stop stop-color="#51443a"/><stop offset=".22" stop-color="#8a6f52"/><stop offset=".36" stop-color="#5b4734"/><stop offset="1" stop-color="#332b26"/></linearGradient>
       <linearGradient id="warm-brass" x2="15%" y2="100%"><stop stop-color="#c3ad84"/><stop offset=".43" stop-color="#89745c"/><stop offset="1" stop-color="#5d4d41"/></linearGradient>
       <linearGradient id="warm-iron" x2="0%" y2="100%"><stop stop-color="#605a4c"/><stop offset=".49" stop-color="#57483e"/><stop offset="1" stop-color="#2d3130"/></linearGradient>
       <linearGradient id="warm-frost" x2="80%" y2="100%"><stop stop-color="#afc1b7"/><stop offset=".52" stop-color="#637b7e"/><stop offset="1" stop-color="#839891"/></linearGradient>
       <radialGradient id="warm-floor"><stop stop-color="#65513e"/><stop offset="1" stop-color="#232424"/></radialGradient>
      </defs><g id="layer-back">
       <path d="M0 0h1280v720H0Z" fill="#22272a"/><path d="M103 60h1074v470H103Z" fill="url(#warm-wall)"/>
       ${fine?DoorwayView.wall({x:103,y:60,width:1074,height:470},"gallery-wall",tier):""}
       <path d="M103 530h1074l103 190H0Z" fill="url(#warm-floor)"/>
       <path d="M103 530h1074M63 603h1154M26 672h1228M375 530l-69 190m334-190v190m265-190 69 190" fill="none" stroke="#262528" stroke-width="4"/>
       <path d="M109 521h1059" stroke="#72604d" stroke-width="6"/>
       ${FixtureLight.hang(work?"warm-ward-light":"warm-draft-light",636,145,{roof:51,wide:.87,enamel:"#565b50",spill:[636,526,342]})}
      </g><g id="layer-mid">${art}</g><g id="layer-front"></g><g id="hotspots">${spots}</g>
    </svg>`;
  }
  const objective=()=>{const s=read(edition());return !C.own(here())||s.kept?null:s.thawed?"Read the letter beside the mittens":"Get warmth to the ice-bound box";};
  const hints=["Try the bellows in the return. One cloth strip moves away from its pipe.","Find that same symbol in the warming room and close the split with the leather jacket.","Follow the pipe into the box, not the one that goes to the outside. Open that damper and draw warm air."];
  const journal=()=>read(edition()).kept?'<section class="investigation-journal"><h3>Nell’s mittens</h3><p>Mara paid for fuel herself to keep Nell and the patient beside her warm.</p></section>':"";
  const actions={"warm-enter":()=>go(C.landing),"warm-next":()=>go(C.ward),"warm-back":()=>go(here()===C.landing?C.home:C.landing),"warm-test":()=>update("test"),"warm-draw":()=>update("pull"),"warm-letter":()=>update("letter")};
  pos.forEach((_,i)=>actions["warm-collar-"+i]=()=>update("wrap",i));
  damperPos.forEach((_,i)=>actions["warm-flap-"+i]=()=>update("flap",i));
  return {own:C.own,linked,homeArt,homeSpot,actions,scene,preview:id=>()=>scene(()=>"",id,true),listed:()=>open()?[C.landing,C.ward]:[],objective,hints,journal};
})(ColdHandoff);
