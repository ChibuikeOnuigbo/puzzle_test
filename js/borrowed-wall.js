/* A physical finder reads the reverse of two impressions, then seats two
   registration shoes on the upstairs wall. The return knock stays unchanged. */
const BorrowedWall = (() => {
  const panels={
    diningroom:{kind:"jamb",piece:"body",x:358,y:142,w:314,h:81,part:"Take the brass finder body"},
    linenroom:{kind:"sill",piece:"glass",x:422,y:134,w:377,h:86,part:"Take the smoked finder glass"},
  };
  const get=k=>State.flag("borrowed-"+k), set=(k,v=true)=>State.setFlag("borrowed-"+k,v);
  const here=()=>State.get().room;
  const enabled=()=>State.flag("fullSurvey")===true&&State.flag("borrowedWallRequired")===true;
  const pending=()=>enabled()&&State.flag("roomDeleted_child")===true&&!State.flag("negative-space-filed")&&!Investigation.trapped();
  const index=()=>Math.max(0,Math.trunc(Number(State.get().counts.code))||0);
  const readKeys=["Left","Middle","Right"];
  const math=()=>{
    const n=index();
    return {jamb:(n%2)*2,sill:Math.floor(n/2)%3,jambSeat:Math.floor(n/6)%3,sillSeat:Math.floor(n/18)%3};
  };
  const hints=[
    "Take the brass finder body above the Dining Room archive shelf and the smoked glass from the Linen Room. Fit them on either rail.",
    "Slide the finder until both brass pins sit inside its window. Take the raised mark, not the painted strokes.",
    "The two impressions face backwards. Swap left and right when you set the upstairs wall; the middle stays the middle.",
    "If the ink curtain drops, take shelter in the Linen Room and lower the felt lever.",
  ];
  const currentLead=()=>{
    if(!pending()||!SkyArchive.filed())return null;
    if(get("jam"))return "Close the felt lever at the Linen Room rack";
    if(get("jamb")==null||get("sill")==null)return "Trace the Dining Room and Linen Room impressions with the finder";
    return "Seat the two registration shoes at the missing upstairs door";
  };
  const notes=()=>{
    if(!enabled()||get("jamb")==null&&get("sill")==null)return "";
    const note=(key,label)=>get(key)==null?"":`<p>${label}: ${readKeys[get(key)]}, seen from the back.</p>`;
    return `<section class="investigation-journal"><h3>The Borrowed Wall</h3>${note("jamb","Hinge pins")}${note("sill","Sill break")}</section>`;
  };

  let currentView="", seat=0, sliding=false, pointerId=null, wallActive=false;
  let choices={jamb:-1,sill:-1}, mountedRoom="", lastHolder=null, scanNotice=false;
  const redraw=()=>{Rooms.render();Game.refreshHUD();};
  const leave=()=>{
    currentView="";seat=0;sliding=false;pointerId=null;wallActive=false;scanNotice=false;
    choices={jamb:-1,sill:-1};
  };
  function take(room,conf) {
    if(!pending()||here()!==room)return;
    if(!get(conf.piece)){set(conf.piece);AudioM.pickup();redraw();}
  }
  function viewer(room){
    if(!pending()||here()!==room)return;
    if(!get("body")||!get("glass")) {
      Dialogue.say("The finder needs its brass frame and the smoked glass from the linen rack.");
      return;
    }
    if(!get("fit")){
      Dialogue.clear();
      Popups.open({title:"THE SMOKED FINDER",
        bodyHTML:'<svg viewBox="0 0 360 86" role="img" aria-label="Brass body and loose smoked glass" class="borrow-tool"><path d="M18 15h126v50H18Z M36 26v28h92V26Z" fill-rule="evenodd" fill="#ad865a" stroke="#5d4939" stroke-width="4"/><path d="M188 19 320 10v53l-132 9Z" fill="#59706c" stroke="#a58c6c" stroke-width="4"/><path d="m199 54 99-29" stroke="#b6ad8a" stroke-width="3" opacity=".58"/></svg>',
        buttons:[{label:"Fit the smoked glass",cls:"primary",onClick(){
          if(!pending()||here()!==room)return;
          set("fit");AudioM.woodCatch();currentView=room;seat=1;redraw();focus("track");
        }}]});
      return;
    }
    currentView=currentView===room?"":room;
    seat=1;redraw();
    if(currentView)focus("track");
  }
  function focus(id){
    lastHolder?.querySelector(`[data-borrow-act="${id}"]`)?.focus({preventScroll:true});
  }
  function symbol(index, x, y, visible){
    const color=visible?"#e2c696":"#a07b5c";
    return `<path d="M${x-24} ${y+12}v-25h47v25${index===0?"m-42-25v-6m0 13v9":index===2?"m39-25v-6m0 13v9":"m-20-26v-6m0 13v9"}" fill="none" stroke="${color}" opacity="${visible?1:.4}" stroke-width="3.5"/>`;
  }
  // Centers of the three painted slate wells; logical drag detents are unchanged.
  const well=(conf,i)=>conf.x+conf.w*[.233,.5,.778][i];
  function nodeFor(conf,room,idx) {
    const ed=math(),actual=ed[conf.kind+"Seat"], valid=idx===actual;
    const geo=ed[conf.kind], start=well(conf,idx), centerY=conf.y+conf.h/2;
    const pins=valid?`<circle cx="${start-42}" cy="${centerY-21}" r="4.2" fill="#f0d29e"/><circle cx="${start+42}" cy="${centerY+18}" r="4.2" fill="#f0d29e"/>`:
      `<circle cx="${start-42}" cy="${centerY-21}" r="2.5" fill="#9b7e6a"/>`;
    const actualMark=valid?conf.kind==="jamb"
      ? `<path data-borrow-mark="${geo}" d="M${start+(geo===0?-17:17)} ${centerY-12}v7m0 10v7" stroke="#e6cb9c" stroke-width="5" stroke-linecap="round"/>`
      : `<path data-borrow-mark="${geo}" d="M${start-24} ${centerY+11}h${6+geo*15}m8 0h${34-geo*15}" stroke="#e6cb9c" stroke-width="4.6" stroke-linecap="round"/>`
      : symbol((geo+2+idx)%3,start,centerY,false);
    return `<g data-borrow-finder transform="translate(${start} ${centerY})">
      <path d="M-55-34H57L65 43H-48Z" fill="#171615" opacity=".66"/>
      <path d="M-52-36H52l6 7v60l-6 6H-51l-6-6v-60Z" fill="#3c3025" stroke="#271d18" stroke-width="6"/>
      <path d="M-47-29H48V30H-47Z" fill="${valid?"#374a43":"#423a39"}" stroke="#8d7657" stroke-width="3"/>
      <path d="M-48-31h97m-98 1v53" fill="none" stroke="#d7b381" stroke-width="2.1"/>
      <path d="M50-29v62H-42" fill="none" stroke="#625044" stroke-width="3"/>
      <path d="M-46-27h24l-24 26Z" fill="#c1b094" opacity=".23"/>
      <g transform="translate(${-start} ${-centerY})">${actualMark}${pins}</g></g>`;
  }
  function updateScan(conf,room,layer){
    if(scanNotice){RoomFeedback.clear();scanNotice=false;}
    layer.querySelector("[data-borrow-window]").innerHTML=nodeFor(conf,room,seat);
    const control=layer.querySelector('[data-borrow-act="track"]');
    control.setAttribute("aria-valuenow",String(seat+1));
    const ed=math(), valid=seat===ed[conf.kind+"Seat"];
    control.setAttribute("aria-valuetext",readKeys[seat]+(valid?"; two brass pins. "+(conf.kind==="jamb"?"Hinges: ":"Sill break: ")+readKeys[ed[conf.kind]]+" from the back.":"; printed marks only."));
  }
  function takeTrace(conf){
    if(!pending()||currentView!==here()||!get("fit"))return;
    const ed=math();
    if(ed[conf.kind+"Seat"]!==seat){scanNotice=true;RoomFeedback.show("Only ink here. Find both brass pins.");return;}
    set(conf.kind,ed[conf.kind]);
    AudioM.discover();currentView="";redraw();focus("use");
    const kind=conf.kind==="jamb"?"Hinges":"Sill break";
    RoomFeedback.show(kind+": "+readKeys[ed[conf.kind]]+" from the back.");
  }
  function rect(id,x,y,w,h,label,role="button",extra=""){
    return `<rect class="borrow-target" data-hoverable data-borrow-act="${id}" role="${role}" tabindex="0" aria-label="${label}"
      x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="transparent" ${extra}/>`;
  }
  function rail(conf,room) {
    const {x,y,w,h}=conf, ed=math(), i=ed[conf.kind+"Seat"];
    const placed=currentView===room;
    const partPossessed=get(conf.piece);
    const oneLabel=conf.kind==="jamb"?"Inspect the blind jamb rail":"Inspect the woven sill rail";
    const screwX=well(conf,i);
    return `<g data-borrow-fixture="${conf.kind}">
        <path d="M${x+2} ${y+6}h${w}v${h}h-${w}Z" fill="#181511" opacity=".58"/>
        ${PuzzleMaterial.inlay(BORROWED_RAIL_PATINA,x,y,w,h)}
        ${[0,1,2].map(j=>symbol(j,well(conf,j),y+h*.49,false)).join("")}
        <path d="M${screwX-9} ${y+8}h18" stroke="#d8b887" stroke-width="3.6" stroke-linecap="round"/>
        <g data-borrow-window></g>
        ${placed?
          rect("track",x-3,y-8,w+6,h+17,"Slide the finder","slider",'aria-valuemin="1" aria-valuemax="3"')+
          `<path d="M${x+5} ${y+h+13}h${w/2-12}v38h-${w/2-12}Z" fill="#635a45" stroke="#9a8768" stroke-width="3"/>
             <path d="M${x+w/2+6} ${y+h+13}h${w/2-12}v38h-${w/2-12}Z" fill="#574c43" stroke="#917858" stroke-width="3"/>
             <path d="M${x+w*.25-12} ${y+h+31}h24m-10-8v16m${w*.5-9}-18 18 18m0-18-18 18" stroke="#e2c393" stroke-width="3" fill="none"/>`+
          rect("record",x,y+h+6,w/2,57,"Record the impression through the finder")+
          rect("use",x+w/2,y+h+6,w/2,57,"Put away the finder"):
          rect("use",x-3,y-7,w+6,h+13,oneLabel)}
        ${!partPossessed?`<path d="M${x+10} ${y+h+11}h121l17 10-12 20H${x+16}Z" fill="${conf.piece==="glass"?"#75837b":"#a88a69"}" stroke="#594a3e" stroke-width="5"/>
           <path d="M${x+29} ${y+h+30}l74-6" stroke="#c6b49b" stroke-width="3"/>
           ${rect("part",x,y+h+7,151,50,conf.part)}`:""}
      </g>`;
  }
  function wall() {
    if(!pending()||here()!=="landing")return false;
    if(get("jam")){Dialogue.say("The ink curtain has dropped. Get behind the linen rack and lower its felt lever.");return true;}
    if(get("jamb")==null||get("sill")==null){
      Dialogue.say("The painted door has no hinges. Find the two reverse impressions in the archive and Linen Room.");
      return true;
    }
    wallActive=true;redraw();focus("jamb");
    return true;
  }
  function wallArt(layer){
    if(get("jam"))return `<g pointer-events="none" data-borrow-curtain>
      <path d="M146 147h164v348l-55-14-43 12-66-11Z" fill="#262329" stroke="#4d3a3c" stroke-width="6"/>
      <path d="M162 151v331m27-330v328m73-330v334m32-332v333" stroke="#644e52" stroke-width="6" opacity=".55"/>
      <path d="M240 217q-21-18-34 3l-1 32 12 12-20 28-7 68h69l-3-70-17-29Z" fill="#2e252b"/>
      <path d="M215 236l19 2" stroke="#896867" opacity=".42" fill="none" stroke-width="2"/></g>`;
    if(!wallActive)return "";
    return `<g data-borrow-wall-controls>
      <path d="M405 343h335v153H405Z" fill="#41332b" stroke="#907456" stroke-width="6"/>
      <path d="M422 360h128v57H422Zm172 0h128v57H594Z" fill="#655343" stroke="#7b6350" stroke-width="3"/>
      ${rect("jamb",412,349,145,74,"Cycle the hinge shoe")+rect("sill",588,349,145,74,"Cycle the sill shoe")}
      <path d="M467 431h215v44H467Z" fill="#756552" stroke="#a18460" stroke-width="3"/>
      <text x="575" y="459" text-anchor="middle" fill="#edc996" font-family="Georgia" font-size="22">Seat both shoes</text>
      ${rect("commit",459,425,233,60,"Seat both shoes")}
      <g data-borrow-choice pointer-events="none"></g>
    </g>`;
  }
  function updateWall(layer){
    layer.querySelector("[data-borrow-choice]").innerHTML=
      `<g fill="#e7ca9f" text-anchor="middle" font-family="Georgia" font-size="22"><text x="487" y="394">${readKeys[choices.jamb]||"Hinge"}</text><text x="658" y="394">${readKeys[choices.sill]||"Sill"}</text></g>`;
    for(const [key,label] of [["jamb","Hinge shoe"],["sill","Sill shoe"]])
      layer.querySelector(`[data-borrow-act="${key}"]`).setAttribute("aria-label",label+": "+(readKeys[choices[key]]||"not set")+". Cycle.");
  }
  function commit(){
    if(!wallActive||!pending()||here()!=="landing")return;
    if(choices.jamb<0||choices.sill<0){RoomFeedback.show("Set both shoes first.");return;}
    if(choices.jamb!==2-get("jamb")||choices.sill!==2-get("sill")){
      set("jam");wallActive=false;choices={jamb:-1,sill:-1};
      AudioM.dread();redraw();Dialogue.say("The ink curtain drops. The linen rack has a felt brake.");return;
    }
    set("installed");
    State.setFlag("negative-space-filed");
    State.setCheckpoint("The finder located the erased doorway. Two real registration shoes hold it in place.");
    wallActive=false;
    AudioM.discover();redraw();lastHolder?.querySelector('.hotspot[data-hs="chwall"]')?.focus({preventScroll:true});
    Dialogue.say("A real seam. The return rhythm has somewhere to land.");
  }
  function release(){
    if(!pending()||here()!=="linenroom"||!get("jam"))return;
    set("jam",false);AudioM.woodCatch();redraw();
  }

  function mount(holder,room){
    lastHolder=holder;
    if(mountedRoom!==room){leave();mountedRoom=room;}
    const svg=holder.querySelector(":scope > svg"), conf=panels[room];
    if(!svg)return;
    if(!pending()){
      if(enabled()&&room==="landing"&&State.flag("roomDeleted_child")&&get("installed"))
        svg.querySelector("#v_cdoor")?.insertAdjacentHTML("beforeend",`<path data-borrow-restored-seam d="M127 156h134v331H127Z" fill="none" stroke="#ceb489" stroke-width="4"/>
          <path d="${2-get("jamb")===0?"M121 220h13m-13 166h13":"M256 220h13m-13 166h13"}" stroke="#aa8b62" stroke-width="8"/>`);
      return;
    }
    if(!conf&&room!=="landing")return;
    const markup=conf?rail(conf,room)+(room==="linenroom"&&get("jam")?
      `<path d="M338 475h100v82H338Z" fill="#665843" stroke="#9b8165" stroke-width="5"/><path d="M356 493q28 43 64 0" fill="none" stroke="#b58162" stroke-width="8"/>${rect("release",315,449,125,118,"Lower the felt lever behind the linen rack")}`:""):wallArt();
    if(!markup)return;
    svg.insertAdjacentHTML("beforeend",`<g data-borrow-interaction>${markup}</g>`);
    const layer=svg.querySelector("[data-borrow-interaction]");
    const actions={use:()=>viewer(room),part:()=>take(room,conf),record:()=>takeTrace(conf),release,commit,
      jamb:()=>{choices.jamb=choices.jamb===0?2:0;updateWall(layer);},
      sill:()=>{choices.sill=(choices.sill+1)%3;updateWall(layer);}};
    if(room==="landing"&&wallActive&&!get("jam"))updateWall(layer);
    layer.querySelectorAll("rect[data-borrow-act]").forEach(el=>{
      const id=el.dataset.borrowAct;
      if(id==="track")return;
      const invoke=e=>{
        if(Popups.count()||Rooms.transitioning()||here()!==room)return;
        e.preventDefault();e.stopPropagation();actions[id]?.();
      };
      el.addEventListener("click",invoke);
      el.addEventListener("keydown",e=>{if(!e.repeat&&(e.key==="Enter"||e.key===" "))invoke(e);});
    });
    const track=layer.querySelector('[data-borrow-act="track"]');
    if(!conf||!track)return;
    updateScan(conf,room,layer);
    function stepFromPointer(e) {
      const inverse=svg.getScreenCTM()?.inverse();if(!inverse)return;
      const {x}=new DOMPoint(e.clientX,e.clientY).matrixTransform(inverse);
      const next=Math.max(0,Math.min(2,Math.floor((x-conf.x)*3/conf.w)));
      if(next!==seat){seat=next;updateScan(conf,room,layer);}
    }
    track.addEventListener("pointerdown",e=>{
      if(e.pointerType==="touch"||Popups.count()||Rooms.transitioning()||!e.isPrimary)return;
      e.stopPropagation();e.preventDefault();
      pointerId=e.pointerId;sliding=true;
      track.setPointerCapture?.(pointerId);
      stepFromPointer(e);track.focus({preventScroll:true});
    });
    track.addEventListener("pointermove",e=>{if(sliding&&pointerId===e.pointerId){e.stopPropagation();stepFromPointer(e);}});
    function end(e){if(pointerId===e.pointerId){sliding=false;pointerId=null;e.stopPropagation();}}
    for(const event of ["pointerup","pointercancel","lostpointercapture"])track.addEventListener(event,end);
    // A finger only owns gestures begun on the finder rail; room panning
    // still works outside it. Stop native scrolling for this local drag.
    let finger=null;
    track.addEventListener("touchstart",e=>{
      if(Popups.count()||Rooms.transitioning()||e.touches.length!==1)return;
      const touch=e.changedTouches[0];if(!touch)return;
      e.preventDefault();e.stopPropagation();
      finger=touch.identifier;
      stepFromPointer(touch);track.focus({preventScroll:true});
    },{passive:false});
    track.addEventListener("touchmove",e=>{
      const touch=Array.from(e.changedTouches).find(t=>t.identifier===finger);
      if(!touch)return;
      e.preventDefault();e.stopPropagation();stepFromPointer(touch);
    },{passive:false});
    for(const event of ["touchend","touchcancel"])track.addEventListener(event,e=>{
      if(!Array.from(e.changedTouches).some(t=>t.identifier===finger))return;
      finger=null;e.stopPropagation();
    });
    track.addEventListener("keydown",e=>{
      let next=seat;
      if(e.key==="ArrowLeft")next=Math.max(0,seat-1);
      else if(e.key==="ArrowRight")next=Math.min(2,seat+1);
      else if(e.key==="Home")next=0;
      else if(e.key==="End")next=2;
      else if(e.key==="Enter"){e.preventDefault();e.stopPropagation();takeTrace(conf);return;}
      else return;
      e.preventDefault();e.stopPropagation();seat=next;updateScan(conf,room,layer);
    });
  }
  return {enabled,pending,currentLead,hints,notes,mount,wall,leave};
})();
