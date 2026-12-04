/* The third Missing Minute frame is a physical press route on new Full Survey saves. */
const MinuteCarrier = (() => {
  const rack="minuterack", gantry="minutegantry", mouth="minutemouth", memory="memory";
  const zones=[rack,gantry,mouth], here=()=>State.get().room, inRoom=id=>here()===id;
  const get=key=>State.flag("minute-carrier-"+key);
  const set=(key,value=true)=>State.setFlag("minute-carrier-"+key,value);
  const owns=id=>zones.includes(id);
  const enabled=()=>State.flag("minuteCarrierRequired")===true&&State.flag("missingMinuteRequired")===true
    &&State.flag("fullSurvey")===true&&State.flag("finalOpen")===true&&!ReturnDelivery.active()&&!State.get().ending;
  const available=()=>enabled()&&(State.get().investigation.reel===2||get("filed")===true);
  const pending=()=>available()&&State.get().investigation.reel===2;
  const active=()=>available()&&owns(here());
  const phase=()=>["jam","through"].includes(get("phase"))?get("phase"):"ready";
  const filed=()=>get("filed")===true;
  const all=15, pairs=[3,5,9,6,10,12];
  const toothNames=["Ring","Pin","Hook","Cross"];
  const ticks=mask=>toothNames.filter((_,i)=>mask&(1<<i));
  const bits=mask=>toothNames.map((_,i)=>(mask>>i)&1).join("");
  function edition(code=State.get().counts.code){
    const seed=Math.trunc(Number(code))||0;
    const n=(seed%6+6)%6, p=(Math.trunc(seed/6)%3+3)%3;
    const lid=pairs[n], base=all^lid;
    const alternatives=pairs.filter(mask=>mask!==lid&&mask!==base);
    const spread=(value,others,slot)=>{
      const list=[others[p%others.length],others[(p+1)%others.length]];
      list.splice(slot,0,value);
      return list;
    };
    return {dent:base,leaders:spread(lid,[base,...alternatives],(n+p)%3),
      feet:spread(base,[lid,...alternatives.slice().reverse()],(n+2*p+1)%3)};
  }
  function linked(a,b) {
    if(!available())return false;
    const edge=(x,y)=>(a===x&&b===y)||(a===y&&b===x);
    if(a===memory&&b===rack)return !filed();
    if((a===rack&&b===memory)||edge(rack,gantry))return true;
    if(edge(gantry,mouth))return phase()==="through";
    return a===mouth&&b===memory&&filed();
  }
  const travel=to=>{if(linked(here(),to))Rooms.goto(to);};
  const redraw=()=>{Rooms.render();Game.refreshHUD();};
  const proof="The clear carrier takes the gate number and the bedroom together. At 8:18, the knife passes over empty metal instead of cutting the room away again.";
  const hints=[
    "Take the split carrier in the rack room and the backing comb by the gantry.",
    "The rack rubbing shows pressed teeth, not the clean holes. Choose a leader that opens at the unpressed teeth.",
    "Fit the backing comb. Its pads belong under the pressed teeth. A hole over a raised pad trips the knife.",
    "If the guard comes down, duck under the rack and back the feed out with the rewind wheel.",
  ];
  function objective(){
    if(!pending())return null;
    if(!active())return "Open the under-press passage in the Splice Room";
    if(filed())return "Return to the master recording";
    if(phase()==="jam")return "Rewind the feed under the Stock Rack";
    if(phase()==="through")return "Follow the carrier and inspect the delivery tray";
    return "Compare the rack rubbing and fit the carrier at the gantry";
  }
  const journal=()=>filed()?'<section class="investigation-journal"><h3>The Uncut Carrier</h3><p>'+proof+'</p></section>':"";
  function gate(){
    Dialogue.clear();
    return Popups.open({title:"THE MISSING MINUTE",bodyHTML:"<p>The last frame stops under the blade. Take the open passage beside the master reel.</p>",
      ...Game.puzzleGuide({title:"The Uncut Carrier",hints})});
  }
  function handleReel(){
    if(!enabled()||!inRoom(memory)||State.get().investigation.reel!==2)return false;
    if(filed()){
      State.get().investigation.reel=3;
      State.setFlag("missingMinuteFiled");
      Game.refreshHUD();
      RoomActions.memory.machine();
      return true;
    }
    // The second frame opens the passage immediately, without an extra modal.
    redraw();
    if(!get("shown"))set("shown");
    else gate();
    return true;
  }
  function panel(title,bodyHTML,buttons=[]){
    Dialogue.clear();
    const guide=Game.puzzleGuide({title:"The Uncut Carrier",hints});
    return Popups.open({title,bodyHTML,className:"work-panel",...guide,buttons:[...guide.buttons,...buttons]});
  }
  function take(key,at){
    if(!active()||!inRoom(at)||get(key))return;
    set(key);AudioM.pickup();redraw();
    Dialogue.say(key==="frame"?"A split carrier. Its backing is missing.":"A backing comb. It has two raised feet.");
  }
  const dots=(mask,y=45)=>toothNames.map((name,i)=>`<g transform="translate(${42+i*81} ${y})">
    <path d="M-24-16h48v34h-48Z" fill="${mask&(1<<i)?"#432d2a":"#bda783"}" stroke="#4c3933" stroke-width="3"/>
    <text y="40" text-anchor="middle" fill="#493630" font-family="Georgia" font-size="16">${name}</text></g>`).join("");
  function rubbing(){
    if(!active()||!inRoom(rack))return;
    set("rubbing");
    const mask=edition().dent, caption=ticks(mask).join(" and ");
    panel("THE RACK RUBBING",`<p>The dark teeth pressed into the paper. The punched leader opens where they didn't.</p>
      <div class="work-illustration"><svg viewBox="0 0 328 118" role="img" aria-label="Pressed: ${caption}" data-minute-dents="${bits(mask)}">
      <path d="M4 4H324v110H4Z" fill="#a78e6d" stroke="#604d3e" stroke-width="4"/>${dots(mask)}</svg></div>
      <details><summary>Read the marks</summary><p>Pressed: ${caption}.</p></details>`);
  }
  function rule(){
    if(!active()||!inRoom(gantry))return;
    set("rule");
    panel("THE UNDERSIDE OF THE KNIFE", "<p>One guide to a tooth. A hole over a raised pad rings the cutter. An empty tooth leaves the paper loose.</p>");
  }
  function feed(){
    if(!active()||!inRoom(gantry)||phase()!=="ready")return;
    if(!get("frame")||!get("comb"))return Dialogue.say("The feed needs both the split carrier and its backing comb.");
    if(!get("fit"))return panel("THE SPLIT CARRIER","<p>The comb clips into the back, feet toward the paper.</p>",[
      {label:"Fit the backing comb",cls:"primary",onClick(){if(inRoom(gantry)&&phase()==="ready"){set("fit");AudioM.woodCatch();redraw();}}}]);
    if(!get("rubbing")||!get("rule"))return Dialogue.say("Compare the rack rubbing with the underside of the knife.");
    const {dent,leaders,feet}=edition(), prior=get("pick");
    const pick=Array.isArray(prior)?[prior[0],prior[1]]:[-1,-1], body=document.createElement("div");
    body.className="minute-carriage";
    body.innerHTML=`<div class="minute-settings">${[leaders,feet].map((row,i)=>`<fieldset><legend>${i?"Backing pads":"Leader holes"}</legend>
      ${row.map((mask,j)=>`<button type="button" class="btn small" aria-pressed="false" data-minute-pick="${i},${j}" data-minute-mask="${bits(mask)}">${ticks(mask).join(" · ")}</button>`).join("")}</fieldset>`).join("")}</div>
      <button type="button" class="btn small primary" data-minute-feed>Feed the carrier</button><p role="status"></p>`;
    const paint=()=>body.querySelectorAll("[data-minute-pick]").forEach(button=>{
      const [i,j]=button.dataset.minutePick.split(",").map(Number);
      button.setAttribute("aria-pressed",String(pick[i]===j));
    });
    paint();
    const handle=Popups.open({title:"THE PRESS FEED",bodyEl:body,className:"work-panel",...Game.puzzleGuide({title:"The Uncut Carrier",hints})});
    body.addEventListener("click",event=>{
      const button=event.target.closest("[data-minute-pick]");
      if(button){const [i,j]=button.dataset.minutePick.split(",").map(Number);pick[i]=j;paint();return;}
      if(!event.target.closest("[data-minute-feed]")||phase()!=="ready"||!inRoom(gantry))return;
      if(![leaders[pick[0]],feet[pick[1]]].every(Number.isInteger)){
        body.querySelector("[role=status]").textContent="Set both guides first.";return;
      }
      set("pick",[...pick]);
      const ok=leaders[pick[0]]===(all^dent)&&feet[pick[1]]===dent;
      Popups.close(handle);
      set("phase",ok?"through":"jam");redraw();
      if(ok){AudioM.woodCatch();return;}
      AudioM.dread();Dialogue.say("The guard drops. Duck under the Stock Rack and rewind.");
    });
  }
  function rewind(){
    if(!active()||!inRoom(rack)||phase()!=="jam")return;
    panel("UNDER THE RACK","<p>The knife keeps searching the bare rail above you.</p>",[
      {label:"Back the feed out",cls:"primary",onClick(){if(inRoom(rack)&&phase()==="jam"){set("phase","ready");AudioM.woodCatch();redraw();}}}]);
  }
  function file(){
    if(!active()||!inRoom(mouth)||phase()!=="through")return;
    if(!filed()){set("filed");State.setCheckpoint("At 8:18 the clear carrier keeps both the address and the spare bedroom.");AudioM.discover();redraw();}
    panel("THE INTACT PRINT",`<p>${proof}</p>`);
  }
  const rackActions={"minute-master":()=>travel(memory),"minute-gantry":()=>travel(gantry),
    "minute-frame":()=>take("frame",rack),"minute-rubbing":rubbing,"minute-rewind":rewind};
  const gantryActions={"minute-rack":()=>travel(rack),"minute-mouth":()=>travel(mouth),
    "minute-comb":()=>take("comb",gantry),"minute-rule":rule,"minute-feed":feed};
  const mouthActions={"minute-back":()=>travel(gantry),"minute-file":file,"minute-shortcut":()=>travel(memory)};
  return {owns,enabled,available,pending,active,linked,phase,filed,get,hints,objective,journal,handleReel,
    enter:()=>{if(inRoom(memory))travel(rack);},rackActions,gantryActions,mouthActions,edition,bits};
})();
