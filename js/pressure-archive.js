/* An optional attendance investigation. It never gates the office report or supplies a key. */
"use strict";
const PressureArchive=(()=>{
 const R=PressurePaper, A=PressureArchiveArt, room="impressionarchive", key="pressure-archive",
   clueRooms={reference:"nightroster",statements:"handoff",letter:"officegallery"};
 const available=()=>OfficeGallery.available()&&OfficeGallery.done();
 const here=()=>State.get().room===room;
 const save=()=>R.clean(State.flag(key));
 const edition=()=>R.edition(Number(State.get().counts?.code));
 const done=()=>save().filed;
 const roomName=()=>available()?[room]:[];
 const hereLink=(a,b)=>(a==="officegallery"&&b===room&&available())||(a===room&&b==="officegallery");
 const paper=()=> "The film had no porter. The emergency route leaves from the rear of the attendance room, away from the lens. The last two impressions pull toward it: he carried someone out before they struck his name.";
 const entryArt=()=>available()?'<g data-wall-frame="984,148,172,312">'+RoomArt.threshold("pressure-entry",A.open,{...A.options,receiving:room})+"</g>":"";
 const entrySpot=hs=>available()?RoomArt.doorHit(hs,"pressure-entry",A.open,"Enter the copy store"):"";
 const pageArt=id=>available()?A.slip(id):"";
 const pageSpot=(id,hs)=>available()?(id==="letter"?
   hs("pressure-letter",861,418,128,91,A.labels.letter,"v_pressure-letter"):A.slipSpot(id,hs)):"";
 const enter=()=>{if(State.get().room==="officegallery"&&available())Rooms.goto(room);};
 const back=()=>{if(here())Rooms.goto("officegallery");};
 const getOn=(action,value)=>{const result=R.reduce(edition(),save(),action,value);State.setFlag(key,result.state);return result;};
 function inspect(id){
  if(!available()||State.get().room!==clueRooms[id])return;
  const e=edition(), page=e.pages.find(v=>v.place===id);
  const seen=save().seen.includes(id);
  if(!seen){getOn("inspect",id);AudioM.pickup();}
  Popups.open({title:A.labels[id],className:"work-panel quiet-puzzle pressure-paper-panel",
    bodyHTML:`<div class="work-illustration">${A.sourceInspection(page)}</div><details><summary>Describe the paper</summary><p>The left tear is ${page.left}; the right tear is ${page.right}. Turning the paper swaps sides. This is one of the three leaves for the copy-store carrier.</p></details>`});
 }
 function indexMark(){
  if(!here()||!available())return;
  if(!save().seen.includes(R.SOURCE)){getOn("inspect",R.SOURCE);AudioM.woodCatch();}
  const e=edition();
  Popups.open({title:"The carrier's brass indexing stop",className:"work-panel quiet-puzzle pressure-paper-panel",
    bodyHTML:`<div class="work-illustration">${A.register(e)}</div><details><summary>Describe the stops</summary><p>Match the first exposed tear to the ${e.start} stop on the left. Join all three leaves edge to edge. The last exposed tear meets the ${e.end} stop on the right.</p></details>`});
 }
 function take(which){
  if(!here()||!available()||save().held.includes(which))return;
  getOn("take",which);AudioM.pickup();Rooms.render();
  Dialogue.say(which==="foil"?"A clean witness foil. It will show where pressure reached the paper, not where ink touched it.":"The brass tracing shoe. It fits beside the witness foil.");
 }
 function journal(){
  return done()?`<section class="investigation-journal"><h3>The crossed-out porter</h3><p>${paper()}</p></section>`:"";
 }
 const messages={
  placed:"",
  "kept":"The original impression has been kept.",
  "lift clamp":"The carrier is jammed. Lift it and reseat the sheets.",
  "no impression":"The press made no trace. Check what is missing or whether the light is falling across the paper.",
  "seam does not meet":"A torn seam failed to meet its neighbor.",
  "original impression":"The original route is on the foil."
 };
 const names={foil:"witness foil",shoe:"tracing shoe"};
 function inspectBench(){
  if(!here()||!available())return;
  const e=edition(),body=document.createElement("div");
  body.className="pressure-paper";
  const handle=Popups.open({title:"The impression bench",bodyEl:body,className:"work-panel quiet-puzzle pressure-paper-panel"});
  const b=(action,text,{value="",disabled=false,toggled}={})=>`<button class="btn small pressure-control" type="button" data-pressure-action="${action}" data-pressure-value="${value}"${disabled?" disabled":""}${toggled!==undefined?` aria-pressed="${toggled}"`:""}>${text}</button>`;
  function draw(status="",focus=null){
   const s=save(),open=body.querySelector("details")?.open,parts=s.held.length,full=s.order.length===3;
   body.innerHTML=`<p class="puzzle-glance">${s.filed?"Original impression kept.":s.jammed?"Lift the jammed clamp.":!s.seen.includes(R.SOURCE)?"Look at the brass stops before clamping.":parts<2?"Find the two parts around the copy store.":!full?"Match each neighboring tear.":!s.clamped?"Mount both parts and seat the clamp.":s.lamp==="face"?"Try the light from the side.":"Take a single impression."}</p>
   <div class="work-illustration">${A.bench(e,s)}</div>
   ${s.filed?`<p class="pressure-receipt">${paper()}</p>`:`
    <div class="pressure-work-controls" aria-label="Loose leaves">${s.seen.filter(v=>Object.hasOwn(clueRooms,v)&&!s.order.includes(v)).map(v=>b("place","Place "+A.labels[v],{value:v,disabled:s.clamped||s.jammed})).join("")}</div>
    <div class="pressure-work-controls pressure-slots" aria-label="Pages on the carrier">${s.order.map((v,i)=>{
     const page=e.pages.find(p=>p.place===v), flip=s.flip[v],left=flip?page.right:page.left,right=flip?page.left:page.right;
     return `<span class="pressure-slot"><small>Sheet ${i+1} · <span class="pressure-sr">Left ${left}, right ${right}. </span></small>${b("flip","Turn "+(i+1),{value:v,disabled:s.clamped||s.jammed,toggled:flip})}${b("remove","Lift "+(i+1),{value:v,disabled:s.clamped||s.jammed})}</span>`;
    }).join("")}</div>
    <div class="pressure-work-controls ${s.jammed?"pressure-jammed":""}" aria-label="Impression controls">
      ${s.held.filter(x=>!s.fitted.includes(x)).map(x=>b("fit","Fit "+names[x],{value:x,disabled:s.clamped||s.jammed})).join("")}
      ${b("lamp","Side light",{disabled:s.jammed,toggled:s.lamp==="side"})}
      ${s.clamped?b("release",s.jammed?"Clear jam":"Lift clamp"):b("clamp","Seat clamp",{disabled:s.fitted.length<2||!full})}
      ${b("press","Press foil",{disabled:!s.clamped||s.jammed})}
    </div>`}
   <p role="status" class="puzzle-feedback">${messages[status]||""}</p>
   <details${open?" open":""}><summary>Help</summary><p>Look at the two brass stops. Collect the old time-office, landing and gallery leaves, then join their torn edges to reach the stops. Turning a leaf swaps its edges. Fit both parts on their mounts, set the side light and take an impression. Inspecting and turning pages costs nothing. If the clamp jams, lift it and reposition the sheets; you keep every part.</p></details>`;
   if(focus) (body.querySelector(`[data-pressure-action="${focus.action}"][data-pressure-value="${focus.value}"]:not(:disabled)`)
      ||body.querySelector("[data-pressure-action]:not(:disabled)")
      ||body.querySelector("summary"))?.focus({preventScroll:true});
  }
  body.addEventListener("click",event=>{
   if(Popups.top()!==handle)return;
   const control=event.target.closest("button[data-pressure-action]");
   if(!control||control.disabled||!body.contains(control))return;
   const action=control.dataset.pressureAction,value=control.dataset.pressureValue;
   const result=getOn(action,value);
   if(result.notice==="original impression"){
    State.setCheckpoint("Optional: recovered the erased porter's emergency route.");
    AudioM.discover();Game.refreshHUD();
   } else if(result.notice==="seam does not meet"||result.notice==="lift clamp")AudioM.error();
   else if(["seat","clamp","release","fit"].includes(action))AudioM.woodCatch();
   draw(result.notice,{action,value});
  });
  draw();
 }
 function scene(hs){
  const s=save(),quality=Settings.get("quality");
  const steady=Settings.get("reducedMotion")||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-pressure-room="">
    <defs>
      <linearGradient id="pressure-room-wall" x2="11%" y2="100%"><stop stop-color="#211d24"/><stop offset=".62" stop-color="#3b322e"/><stop offset="1" stop-color="#2a2327"/></linearGradient>
      <linearGradient id="pressure-room-floor" x2="8%" y2="100%"><stop stop-color="#46372f"/><stop offset="1" stop-color="#251d20"/></linearGradient>
      <clipPath id="pressure-wall-clip"><path d="M99 103H1181V482H99Z"/></clipPath>
      <clipPath id="pressure-floor-clip"><path d="M99 501H1181L1280 720H0Z"/></clipPath>
      <pattern id="pressure-wall-grain" patternUnits="userSpaceOnUse" width="493" height="493"><image href="art/impression-archive/rough-plaster.webp" width="493" height="493"/></pattern>
      <filter id="pressure-practical-soft" x="-12%" y="-8%" width="124%" height="116%"><feGaussianBlur stdDeviation="11"/></filter>
      <linearGradient id="pressure-practical" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#deba84" stop-opacity=".22"/><stop offset=".7" stop-color="#dca976" stop-opacity=".073"/><stop offset="1" stop-color="#ad714c" stop-opacity="0"/></linearGradient>
      <linearGradient id="pressure-lamp-metal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#746355"/><stop offset=".55" stop-color="#41352f"/><stop offset="1" stop-color="#231e21"/></linearGradient>
      <radialGradient id="pressure-room-warm"><stop stop-color="#bb8758" stop-opacity=".47"/><stop offset="1" stop-color="#98604b" stop-opacity="0"/></radialGradient>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="720" fill="#211b22"/><path d="M99 103H1181V501H99Z" fill="url(#pressure-room-wall)"/>
      <path d="M0 63l99 40v398L0 720Zm1280 0-99 40v398l99 219Z" fill="#28212a"/>
      ${quality!=="low"?`<path data-pressure-plaster d="M99 103H1181V482H99Z" fill="url(#pressure-wall-grain)" opacity="${quality==="high"?".33":".15"}" style="mix-blend-mode:soft-light"/>`:""}
      <g clip-path="url(#pressure-wall-clip)" data-pressure-damp="">
       <path d="M710 103h172l-18 32-25 8-9 38-18-9-9 20-23-43-22 5-23-28Z" fill="#211f23" opacity=".4"/>
       <path d="M810 114q6 62 1 82m22-67q1 31-5 55m25-46 2 30m277 249q7-105 12-203m-16 203q5-64 4-101" fill="none" stroke="#18191e" stroke-width="2.2" opacity=".42"/>
       ${quality==="high"?'<path d="M741 107q13 28 32 30l19 17 7-8 17 7q9-22 31-26m-48 34-5 29m-19-38q-1 31-5 49m322 265q-18-34-6-63m25 63q-7-12-4-52" fill="none" stroke="#7a7770" stroke-width="1.2" opacity=".29"/>':""}
      </g>
      <path d="M99 501H1181L1280 720H0Z" fill="url(#pressure-room-floor)"/>
      <path d="M83 536h1116m-1145 63h1173M17 676h1245M311 501 238 720m255-219-38 219m330-219 60 219m209-219 90 219" fill="none" stroke="#231c1f" stroke-width="4"/>
      <path d="M104 482h1076v14H104Z" fill="#46362d" stroke="#2c2228" stroke-width="3"/>
      <g clip-path="url(#pressure-floor-clip)">
       <ellipse cx="618" cy="637" rx="221" ry="38" fill="#17161a" opacity=".48"/>
       <path d="M447 620q17-9 35-7l15-4q38 5 42 13l18 3-15 4-42-2-43 6-24-4Z" fill="#201b1b" opacity=".68"/>
       ${quality==="high"?'<path d="M434 646l27-3-8 7-15 1ZM523 641l18-5-2 9-12 1Zm-39 11 7-1 4 1-11 3Z" fill="#877155" opacity=".42"/><path d="M448 623q15-7 38-6m12-5 17 3m-51 20 5-1m50-3 19-3" fill="none" stroke="#98706b" stroke-width="1" opacity=".46"/>':""}
      </g>
      <ellipse cx="619" cy="394" rx="410" ry="263" fill="url(#pressure-room-warm)"/>
      <path d="M592 207h52l177 351H428Z" fill="url(#pressure-practical)" ${quality==="low"?'opacity=".38"':'filter="url(#pressure-practical-soft)"'} pointer-events="none">${quality==="high"&&!steady?'<animate attributeName="opacity" dur="6.4s" values="1;.92;.96;.89;1" keyTimes="0;.24;.37;.65;1" repeatCount="indefinite"/>':""}</path>
      <g data-pressure-practical="">
       <path d="M623 95q-4 35-3 82" fill="none" stroke="#17151a" stroke-width="4.4"/><path d="M624 101q-2 44-2 65" fill="none" stroke="#967c64" stroke-width="1" opacity=".48"/>
       <ellipse cx="621" cy="99" rx="11" ry="3" fill="#2e2526" stroke="#211a21"/>
       <path d="M613 174h15v10h-15Z" fill="#514536" stroke="#262023" stroke-width="2.8"/>
       <path d="M611 183h20l19 22q-29 10-59 0Z" fill="url(#pressure-lamp-metal)" stroke="#221d21" stroke-width="2.9"/>
       <path d="M598 203q22-3 47 0m-35-16-9 13" fill="none" stroke="#ab8f73" stroke-width="1.1" opacity=".54"/>
       <ellipse cx="621" cy="206" rx="25" ry="3.8" fill="#392a25"/><ellipse cx="621" cy="205.8" rx="17" ry="2.5" fill="#debd87"/>
      </g>
      <path d="M761 133l23 40-9 19 23 28m-13-45 12-6m-30 234 35-14 19 3 22-18m205-180 19 26-6 20 22 32" fill="none" stroke="#211b21" stroke-width="2" opacity=".69"/>
    </g><g id="layer-mid">
      ${RoomArt.threshold("pressure-exit",A.exit,{...A.options,receiving:"officegallery"})}
      ${StillLifeWorkshop.entryArt()}
      ${StillLifeWorkshop.markArt("paper")}
      <g id="v_pressure-index"><path d="M391 246h143v102H391Z" fill="#604537" stroke="#2e2324" stroke-width="6"/>
        <path d="M402 255h122v81H402Z" fill="#a5845f"/><path d="M414 283h25v17h-25Zm76 0h25v17h-25Z" fill="#4c392b"/><path d="M443 290h44m-11-6 11 6-11 6" fill="none" stroke="#dfb48f" stroke-width="2"/></g>
      <g id="v_pressure-press">
       ${FurnitureArt.table("pressure-bench",{x:428,y:487,w:402,depth:56,splay:30,apron:14,floor:643,material:"oak",style:"workshop"})}
       <path d="M485 517h279l43 31H455Z" fill="#514234" stroke="#291f21" stroke-width="4"/>
       <path d="M503 521h247l34 22H480Z" fill="#776047" stroke="#9b7e5b" stroke-width="2"/>
       <path d="M509 524h244l-7-15H512Z" fill="#8a704c" stroke="#4f3c2d" stroke-width="2"/>
       ${s.filed?'<path d="M596 524h99l13 12H589Z" fill="#d0b588" stroke="#745538" stroke-width="1.6"/>':""}
      </g>
      <g id="v_pressure-shoe">${FurnitureArt.wallShelf("pressure-tool-bracket",269,412,102)}
        ${!s.held.includes("shoe")?'<path d="M285 403h71v10h-71v-10Zm9-14h14v11h-14Zm39 5h13v7h-13Z" fill="#ac875d" stroke="#4b392a" stroke-width="2"/>':""}
      </g>
      <g id="v_pressure-foil">${FurnitureArt.sideboard("pressure-cabinet",930,370,151,206,{material:"walnut",wrap:false})}
        ${!s.held.includes("foil")?'<path d="M937 370h51l13 10h-66Z" fill="#9b9a90" stroke="#5a594e" stroke-width="2"/><path d="M947 372h32" stroke="#c1c1b5" stroke-width="1.2"/>':""}
      </g>
    </g><g id="layer-front"></g><g id="hotspots">
      ${RoomArt.doorHit(hs,"pressure-exit",A.exit,"Return to the Watch Gallery")}
      ${StillLifeWorkshop.entrySpot(hs)}
      ${StillLifeWorkshop.markSpots(hs,"paper")}
      ${available()?hs("pressure-index",380,235,166,112,"Inspect the brass end stops","v_pressure-index")+hs("pressure-press",442,469,364,159,"Work the paper impression bench","v_pressure-press"):""}
      ${available()&&!s.held.includes("shoe")?hs("pressure-shoe",262,378,105,55,"Lift the brass tracing shoe","v_pressure-shoe"):""}
      ${available()&&!s.held.includes("foil")?hs("pressure-foil",924,350,87,50,"Lift the blank witness foil","v_pressure-foil"):""}
    </g>
   </svg>`;
 }
 const actions={
  "pressure-exit":back,"pressure-index":indexMark,"pressure-press":inspectBench,
  "pressure-foil":()=>take("foil"),"pressure-shoe":()=>take("shoe")
 };
 const leads={nightroster:{"pressure-reference":()=>inspect("reference")},handoff:{"pressure-statements":()=>inspect("statements")},officegallery:{"pressure-letter":()=>inspect("letter"),"pressure-entry":enter}};
 return {room,available,hereLink,roomName,entryArt,entrySpot,pageArt,pageSpot,scene,actions,leads,journal,done};
})();
