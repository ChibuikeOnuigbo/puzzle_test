/* Campaign entry and durable proof for the true-3D Deleted Wing renderer. */
const CampaignWing = (() => {
  let active=null;
  const complete=()=>State.flag("wing-pressure-foil")===true;
  const available=()=>State.flag("fullSurvey")===true&&State.flag("campaignWingRequired")===true
    &&State.flag("annexProof")===true&&State.flag("signalReturnComplete")===true&&!State.flag("finalOpen");
  const witnessTag=()=>complete()&&State.flag("wing-witness-tag")===true;
  const shortcut=()=>available()&&complete();
  const clockPaused=()=>!!active&&(active.phase!=="ready"||active.paused);
  const isOpen=()=>!!active;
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
    return shortcut()?'<g id="v_wing-return"><path d="M1109 385h90v158h-90Z" fill="#362f23" stroke="#7b6c54" stroke-width="5"/><path d="M1120 395h65v137h-65Z" fill="#42392a"/><path d="M1131 409h43v13h-43Z" fill="#7b6141"/><circle cx="1175" cy="468" r="4" fill="#c5a270"/></g>':"";
  }
  const studyHotspot=hs=>shortcut()?hs("wing-return",1106,383,97,163,"Take the unlocked passage back to the Projection Booth","v_wing-return"):"";
  function returnToBooth(){
    if(shortcut()&&room()==="study") Rooms.goto("projection","The schoolroom stair still meets the Projection Booth.");
  }
  function journal(){
    return complete()?'<section class="investigation-journal"><h3>Ash Annex pressure foil</h3><p>The relief clerk sent a witness out by the Study stair. The training copy erased that route instead of recording the departure. The passage between the Projection Booth and Study stays open.</p>'+(witnessTag()?'<p>The brass tag under the screen was marked from the inside. Someone had already hidden here before Mara opened the stair.</p>':"")+'</section>':"";
  }

  function open(){
    if(!available()||room()!=="projection"||active)return;
    if(complete()){Rooms.goto("study","The released Ash Annex stair still reaches the Study.");return;}
    if(location.origin==="null"){
      Puzzles.paperPopup("THE ASH ANNEX","<p>This optional 3D room needs the campaign’s local web server. The original booth exits still work.</p>");
      return;
    }
    const token=nonce(), shell=document.createElement("div");
    shell.className="campaign-wing-shell";
    shell.innerHTML='<header><strong>The Ash Annex</strong><button class="btn small" type="button" data-wing-back>Back to Booth</button></header><p data-wing-load role="status">Opening the 3D passage…</p>';
    const back=shell.querySelector("[data-wing-back]"), status=shell.querySelector("[data-wing-load]");
    const frame=document.createElement("iframe");
    frame.title="The Ash Annex: 3D hide-and-seek and room exchange";
    frame.setAttribute("allow","fullscreen; autoplay");
    frame.setAttribute("sandbox","allow-scripts allow-same-origin");
    frame.tabIndex=0;
    const src=new URL("src/preview/",location.href);
    src.searchParams.set("hunt","1");src.searchParams.set("campaign",token);
    src.searchParams.set("quality",Settings.get("quality")||"high");
    if(Settings.get("reducedMotion"))src.searchParams.set("still","1");
    if(new URLSearchParams(location.search).has("wingQA"))src.searchParams.set("qa","1");
    const visit={phase:"loading",paused:false,frame,token,handle:null,alarm:null};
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
        failed("This browser could not start WebGL. The Ash Annex is optional; return to the booth to continue.");
      }else if(data.kind==="pause"&&visit.phase==="ready"&&typeof data.paused==="boolean"&&data.paused!==visit.paused){
        State.logTime();visit.paused=data.paused;
      }else if(data.kind==="leave"&&visit.phase==="ready"){
        Popups.close(visit.handle);
      }else if(data.kind==="folio"&&visit.phase==="ready"&&room()==="projection"&&available()&&!complete()){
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
    visit.alarm=setTimeout(()=>failed("The 3D passage did not load. Return to the booth and try again, or continue through the existing route."),10000);
    frame.src=src.href;
    shell.appendChild(frame);
    State.logTime();
  }

  return {open,available,complete,witnessTag,shortcut,clockPaused,isOpen,boothArt,boothSpots,studyArt,studyHotspot,returnToBooth,journal};
})();
