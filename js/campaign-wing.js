/* Campaign entry and durable proof for the true-3D Deleted Wing renderer. */
const CampaignWing = (() => {
  let active=null;
  const complete=()=>State.flag("wing-pressure-foil")===true;
  const available=()=>State.flag("fullSurvey")===true&&State.flag("campaignWingRequired")===true
    &&State.flag("annexProof")===true&&State.flag("signalReturnComplete")===true&&!State.flag("finalOpen");
  const witnessTag=()=>complete()&&State.flag("wing-witness-tag")===true;
  const returnSeal=()=>complete()&&State.flag("wing-return-seal")===true;
  const census=()=>complete()&&State.flag("wing-erased-census")===true;
  const shortcut=()=>available()&&complete();
  const canListen=()=>shortcut()&&census();
  const listened=()=>census()&&State.flag("wing-listening-proof")===true;
  const clockPaused=()=>!!active&&(active.phase!=="ready"||active.paused);
  const isOpen=()=>!!active;
  const dreamRead=()=>State.flag("etta-rail-impression")===true;
  const canDream=()=>State.flag("fullSurvey")===true&&!State.get().ending&&WarmCopy.normalize(State.flag(WarmCopy.key)).witness;
  const canWard=()=>canDream()&&dreamRead();
  const wardRead=()=>State.flag("hand-ward-card")===true;
  const canCinder=()=>State.flag("fullSurvey")===true&&!State.get().ending&&LintelRoom.done();
  const cinderRead=()=>State.flag("cinder-court-proof")===true;
  const chapter=()=>WING_TIMING_NAMES[active?.cinder?"cinder":active?.ward?"ward":active?.dream?"dream":active?.listening?"listening":active?.returning?"returning":"annex"];
  const room=()=>State.get().room;
  const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,"0")).join("");

  function boothArt(){
    if(!available())return "";
    return `<g id="v_wing-hatch" transform="translate(391 0)"><path d="M746 154h91v237h-91Z" fill="#34362e" stroke="#70654f" stroke-width="7"/>
      <g data-door-leaf><path d="M757 165h68v216h-68Z" fill="${complete()?"#423e2d":"#252e29"}"/>
      <path d="M757 376h68M766 185h51" stroke="#9a825b" stroke-width="4"/>
      <circle cx="814" cy="287" r="5" fill="#c2a477"/>
      ${RoomArt.doorCaption(complete()?"STUDY":"ASH ANNEX",792,223,{width:59})}</g></g>`;
  }
  const boothSpots=()=>available()?[["wing-hatch",1128,150,105,247,complete()?"Take the Ash Annex shortcut to the Study":"Enter the Ash Annex – The Deleted Wing"]]:[];
  function studyArt(){
    return shortcut()?`<g id="v_wing-return"><path d="M1109 385h90v158h-90Z" fill="#362f23" stroke="#7b6c54" stroke-width="5"/><path d="M1120 395h65v137h-65Z" fill="#42392a"/><path d="M1131 409h43v13h-43Z" fill="#7b6141"/><circle cx="1175" cy="468" r="4" fill="#c5a270"/></g>
      <g id="v_wing-sightbreak">
        <path d="M1128 350h49v25h-49Z" fill="#332922" stroke="#211d19" stroke-width="3"/>
        <path d="M1133 353h39v18h-39Z" fill="${returnSeal()?"#838065":"#a3865c"}" stroke="#5a4d39" stroke-width="2"/>
        <circle cx="1137" cy="362" r="1.8" fill="#d1b990"/><circle cx="1167" cy="362" r="1.8" fill="#d1b990"/>
        <path d="M1143 365h7v-7h11" stroke="#e0c69d" stroke-width="1.5" fill="none"/>
      </g>`+(canListen()?`<g id="v_wing-listening"><path d="M1119 303h72v25h-72Z" fill="#36283a" stroke="#1d2021" stroke-width="3"/>
        <path d="M1124 307h62v17h-62Z" fill="#66523a"/><circle cx="1128" cy="316" r="2" fill="#c2aa85"/>
        <circle cx="1182" cy="316" r="2" fill="#c2aa85"/><path d="M1151 312q4-5 8 0l4 8h-16Zm19 4h5m-34 0h-5" fill="none" stroke="#d2b086" stroke-width="1.5"/></g>`:""):"";
  }
  const studyHotspot=hs=>shortcut()?hs("wing-return",1106,383,97,163,"Take the unlocked passage back to the Projection Booth","v_wing-return")+
    hs("wing-sightbreak",1120,343,68,36,returnSeal()?"Revisit the Ash Return":"Follow the witness’s brass route marker into the Ash Return","v_wing-sightbreak")+
    (canListen()?hs("wing-listening",1108,286,95,48,listened()?"Revisit the Listening Vault":"Follow the bell engraving to the Listening Vault","v_wing-listening"):""):"";
  function returnToBooth(){
    if(shortcut()&&room()==="study") Rooms.goto("projection","The schoolroom stair still meets the Projection Booth.");
  }
  function journal(){
    return complete()?'<section class="investigation-journal"><h3>Ash Annex pressure foil</h3><p>The relief clerk sent a witness out by the Study stair. The training copy erased that route instead of recording the departure. The passage between the Projection Booth and Study stays open.</p>'+(witnessTag()?'<p>The brass tag under the screen was marked from the inside. Someone had already hidden here before Mara opened the stair.</p>':"")+(returnSeal()?"<p>The witness’s return seal marks a path around either end of the stone partition, out of sight of the keeper.</p>":"")+(census()?"<p>Mara’s erased census pictured seven figures. The last face was scratched out; the House counted six. She marked that seventh place as occupied, but not by a guest.</p>":"")+(listened()?"<p>Mara’s raised impression has six worker marks and one bell. The training copy left out the bell, then mistook its echo for another attendance mark.</p>":"")+'</section>':"";
  }

  function open(){launch(false);}
  function openReturn(){launch(true);}
  function openListening(){if(canListen())launch(true,true);}
  function openDream(){if(canDream())launch(true,false,true);}
  function openWard(){if(canWard())launch(true,false,false,true);}
  function openCinder(){if(canCinder())launch(true,false,false,false,true);}
  function cinderJournal(){return cinderRead()?'<section class="investigation-journal"><h3>The Cinder Court</h3><p>The seal on the porter’s tracing names Nell before the funeral. The office struck her name from the roll after she went through the kiln stair.</p></section>':"";}
  function cinderArt(){
    return canCinder()?'<g id="v-cinder-entry"><path d="M375 481h128l46 60H335Z" fill="#292122" stroke="#98735a" stroke-width="5"/><path d="M388 485h99l31 51H364Z" fill="#1a1619"/><path d="M388 498h104m-110 9h116m-123 11h127m-134 12h147" stroke="#746453" stroke-width="4"/><path d="M349 534v-49l31-35m130 84v-49l-17-34" fill="none" stroke="#8c735a" stroke-width="4"/></g>':"";
  }
  const cinderSpot=hs=>canCinder()?hs("cinder-entry",333,464,218,83,"Descend the kiln stair","v-cinder-entry"):"";
  function wardJournal(){return wardRead()?'<section class="investigation-journal"><h3>The Hand Signal Ward</h3><p>The staff made a language of hands. When the House remembered how to answer, they stopped knocking.</p></section>':"";}
  function dreamJournal(){
    return dreamRead()?'<section class="investigation-journal"><h3>Etta’s Service Rail</h3><p>When the walls wandered, Etta followed what could carry weight. Her pressing cloth left a real impression. The pictures kept the rail, not the people who used it.</p></section>':"";
  }
  function launch(returning,listening=false,dream=false,ward=false,cinder=false){
    const anchor=cinder?"lintelplate":ward?WarmCopy.hall:dream?WarmCopy.niche:returning?"study":"projection";
    if(room()!==anchor||active||(cinder?!canCinder():ward?!canWard():dream?!canDream():!available()||returning&&!complete()))return;
    if(!returning&&complete()){Rooms.goto("study","The released Ash Annex stair still reaches the Study.");return;}
    const backRoom=cinder?"the Far Face":ward?"Vestibule":dream?"Recess":returning?"Study":"Booth";
    const name=cinder?"The Cinder Court":ward?"The Hand Signal Ward":dream?"Etta’s Service Rail":listening?"The Listening Vault":returning?"The Ash Return":"The Ash Annex";
    if(location.origin==="null"){
      Puzzles.paperPopup("THE ASH ANNEX","<p>This optional 3D room needs the campaign’s local web server. The ordinary exits still work.</p>");
      return;
    }
    const token=nonce(), shell=document.createElement("div");
    shell.className="campaign-wing-shell";
    shell.innerHTML=`<header><strong>${name}</strong><button class="btn small" type="button" data-wing-back>Back to ${backRoom}</button></header><p data-wing-load role="status">Opening the 3D passage…</p>`;
    const back=shell.querySelector("[data-wing-back]"), status=shell.querySelector("[data-wing-load]");
    const frame=document.createElement("iframe");
    frame.title=cinder?"The Cinder Court, with the lantern bench and porter":ward?"The Hand Signal Ward: castings, airflow and two solid passages":dream?"Etta’s rail: move the pressing cloth through the service passage":listening?"The Listening Vault: light, sound and two paths":returning?"The Ash Return: 3D pursuit and break in sight":"The Ash Annex: 3D hide-and-seek and room exchange";
    frame.setAttribute("allow","fullscreen; autoplay");
    frame.setAttribute("sandbox","allow-scripts allow-same-origin");
    frame.tabIndex=0;
    const src=new URL("src/preview/",location.href);
    src.searchParams.set("hunt","1");src.searchParams.set("campaign",token);
    if(dream)src.searchParams.set("etta","1");
    if(cinder){
      src.searchParams.set("cinder","1");src.searchParams.set("edition",String(State.get().counts.code));
      if(cinderRead())src.searchParams.set("filed","1");
    }
    if(ward){src.searchParams.set("ward","1");src.searchParams.set("edition",String(State.get().counts.code));}
    if(listening||dream||ward||cinder){
      if(listening)src.searchParams.set("listening","1");
      src.searchParams.set("sfx",String(Settings.get("master")*Settings.get("sfx")));
    }
    else if(returning)src.searchParams.set("sightbreak","1");
    src.searchParams.set("quality",Settings.get("quality")||"high");
    if(Settings.get("reducedMotion"))src.searchParams.set("still","1");
    if(new URLSearchParams(location.search).has("wingQA"))src.searchParams.set("qa","1");
    const visit={phase:"loading",paused:false,frame,token,handle:null,alarm:null,listening,dream,ward,cinder,returning};
    State.logTime();
    active=visit;
    const failed=(message)=>{
      if(active!==visit)return;
      State.logTime();
      visit.phase="unavailable";
      frame.remove();status.hidden=false;status.textContent=message;
      back.focus({preventScroll:true});
    };
    const receive=event=>{
      if(active!==visit||event.origin!==location.origin||event.source!==frame.contentWindow)return;
      const data=event.data;
      if(!data||data.channel!=="house17-wing"||data.token!==token)return;
      if(data.kind==="ready"&&visit.phase==="loading"){
        clearTimeout(visit.alarm);
        State.logTime();visit.phase="ready";status.hidden=true;
        frame.focus({preventScroll:true});
      }else if(data.kind==="no-webgl"&&visit.phase==="loading"){
        clearTimeout(visit.alarm);
        failed(`This browser could not start WebGL. Return to the ${backRoom} to continue.`);
      }else if(data.kind==="pause"&&visit.phase==="ready"&&typeof data.paused==="boolean"&&data.paused!==visit.paused){
        State.logTime();visit.paused=data.paused;
      }else if(data.kind==="leave"&&visit.phase==="ready"){
        Popups.close(visit.handle);
      }else if(data.kind==="cinder-note"&&cinder&&visit.phase==="ready"&&room()===anchor&&canCinder()&&!cinderRead()){
        State.setFlag("cinder-court-proof");
        State.logEvent("survey","Kept Nell’s original entry from the Cinder Court");
      }else if(data.kind==="cinder-finish"&&cinder&&visit.phase==="ready"&&room()===anchor){
        State.logTime();visit.phase="finished";Popups.close(visit.handle);Rooms.render();Game.refreshHUD();
      }else if(data.kind==="ward-note"&&ward&&visit.phase==="ready"&&room()===anchor&&canWard()&&!wardRead()){
        State.setFlag("hand-ward-card");
        State.logEvent("survey","Recovered the hand-off card from the Signal Ward");
      }else if(data.kind==="ward-finish"&&ward&&visit.phase==="ready"&&room()===anchor){
        State.logTime();visit.phase="finished";Popups.close(visit.handle);Rooms.render();Game.refreshHUD();
      }else if(data.kind==="etta-impression"&&dream&&visit.phase==="ready"&&room()===anchor&&canDream()&&!dreamRead()){
        State.setFlag("etta-rail-impression");
        State.logEvent("survey","Recovered the impression made by Etta’s pressing cloth");
      }else if(data.kind==="etta-finish"&&dream&&visit.phase==="ready"&&room()===anchor){
        State.logTime();visit.phase="finished";Popups.close(visit.handle);Rooms.render();Game.refreshHUD();
      }else if(data.kind==="listening-proof"&&listening&&visit.phase==="ready"&&room()==="study"&&canListen()&&!listened()){
        State.setFlag("wing-listening-proof");
        State.logEvent("survey","Recovered Mara's raised bell impression");
      }else if(data.kind==="listening-finish"&&listening&&visit.phase==="ready"&&room()==="study"&&canListen()){
        State.logTime();visit.phase="finished";Popups.close(visit.handle);Rooms.render();Game.refreshHUD();
      }else if(data.kind==="census"&&returning&&!listening&&visit.phase==="ready"&&room()==="study"&&shortcut()&&!census()){
        State.setFlag("wing-erased-census");
        State.logEvent("survey","Read the seven figures in Mara’s erased census");
      }else if(data.kind==="return-seal"&&returning&&!listening&&visit.phase==="ready"&&room()==="study"&&shortcut()){
        State.logTime();visit.phase="finished";
        if(!returnSeal()){
          State.setFlag("wing-return-seal");
          State.logEvent("survey","Took the witness’s return seal around the solid partition");
          AudioM.discover();
        }
        Popups.close(visit.handle);
        Rooms.render();Game.refreshHUD();
        RoomFeedback.show("The witness’s return seal is in your notes.");
      }else if(data.kind==="folio"&&!returning&&visit.phase==="ready"&&room()==="projection"&&available()&&!complete()){
        State.logTime();visit.phase="finished";
        State.setFlag("wing-pressure-foil");
        if(data.witnessTag===true)State.setFlag("wing-witness-tag");
        State.logEvent("survey","Recovered the Ash Annex pressure foil and marked the Study stair");
        AudioM.discover();
        Popups.close(visit.handle);
        Rooms.goto("study","The Ash Annex stair opens into the Study. Mara’s pressure foil is in your notes.",
          "Ash Annex: the training copy erased a real witness route. The Study stair is now open both ways.");
      }
    };
    const cleanup=()=>{
      if(active!==visit)return;
      State.logTime();
      clearTimeout(visit.alarm);window.removeEventListener("message",receive);
      frame.remove();active=null;
      State.logTime();Game.refreshHUD();
    };
    visit.handle=Popups.open({title:"THE ASH ANNEX",bodyEl:shell,className:"campaign-wing-panel",noHead:true,onClose:cleanup});
    back.addEventListener("click",()=>Popups.close(visit.handle));
    window.addEventListener("message",receive);
    visit.alarm=setTimeout(()=>failed("The 3D passage did not load. You can return to the previous room."),10000);
    frame.src=src.href;
    shell.appendChild(frame);
    State.logTime();
  }

  return {open,openReturn,openListening,openDream,dreamJournal,openWard,wardJournal,canWard,openCinder,cinderArt,cinderSpot,cinderJournal,available,complete,witnessTag,returnSeal,census,listened,shortcut,clockPaused,isOpen,chapter,boothArt,boothSpots,studyArt,studyHotspot,returnToBooth,journal};
})();
