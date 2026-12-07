/* The conservatory’s mechanical witness. The ordinary gallery route
 * stays open; paper and audible beating report the same experiment. */
"use strict";
const TwoTinesRoom=((M,A)=>{
 const home="conservatory",bay="tinesbay",ledger="tinesledger",areas=[bay,ledger];
 const owns=id=>areas.includes(id),enabled=()=>State.flag("fullSurvey")===true;
 const linked=(from,to)=>enabled()&&from!==to&&[[home,bay],[bay,ledger]].some(pair=>pair.includes(from)&&pair.includes(to));
 const edition=()=>M.edition(State.get().counts.code);
 const data=()=>{const e=edition();return {e,s:M.restore(e,State.flag(M.key))};};
 const lead="Two tongues resonated through the wall. The dismissed second voice was on this side of the glass.";
 const labels=["Square heel","Notched heel","Forked heel"];
 const hints=[
  "Find the old heel impression and stop on the shelf in the next room.",
  "The worn pointer on the wall shows how they turned the phase wheel. Its center is the same shape as the wheel beside the roller.",
  "Match the shell left by the tongue, slide the clamp to the worn stop, and strike. A flat paper trace means both tongues agree."
 ];
 const note={empty:"There’s no loose tongue on the block.",phase:"The rhythm stopped, but the pen is still wavering.",beating:"Two pitches. The trace is rippling.",unwitnessed:"That is one tone. I should compare it to what they left behind.",single:"One trace, from two tongues.",filed:"So there was someone else here."};
 function go(to){
  if(!linked(State.get().room,to)||Rooms.transitioning()||Popups.count())return;
  if(owns(to)){
   // The two physical clues are on the wall and shelf in plain sight.
   // Taking in the room counts; no separate inspection click is required.
   const {e,s}=data(),n=to===ledger?0:1;
   if(!(s.seen&(1<<n))){M.act(e,s,"observe",n);State.setFlag(M.key,s);}
  }
  Rooms.goto(to);
 }
 function use(id,n){
  if(!enabled()||Rooms.transitioning()||Popups.count())return;
  const room=State.get().room;
  if(id==="observe"){
   if(room===(n===0?ledger:bay))RoomFeedback.show(n===0
      ?"An old heel wore through the varnish. So did one stop."
      :"Someone polished only one edge of this pointer.");
   return;
  }
  if(room!==bay)return;
  const {e,s}=data();
  if(s.filed)return;
  const result=M.act(e,s,id,n);
  if(!["unchanged","empty","not-yet"].includes(result)){
   State.setFlag(M.key,s);
   if(id==="strike")AudioM.sampleOneShot(M.tone(e,s));
   else if(result==="filed"){
    State.setCheckpoint(lead);State.logEvent("survey","Recorded the conservatory’s second voice");AudioM.discover();
   }else AudioM.woodCatch();
   Rooms.render();Game.refreshHUD();
  }
  if(note[result])RoomFeedback.show(note[result]);
 }
 function walk(){
  const id=State.get().room;
  if(!enabled()||!owns(id)||Rooms.transitioning()||Popups.count())return;
  const {e,s}=data(),before=s.filed;
  const ok=TwoTinesNative.open(id,e,s,{save(next){State.setFlag(M.key,next);},
    cloth:()=>State.flag("tines-cloth-up")===true,
    putCloth:v=>State.setFlag("tines-cloth-up",v),
    leave(room,lost){
      if(s.filed&&!before){State.setCheckpoint(lead);State.logEvent("survey","Recorded the conservatory’s second voice");}
      if(lost)RoomFeedback.show("I can still use the bench from here.");
      if(room!==id)requestAnimationFrame(()=>go(room));else{Rooms.render();Game.refreshHUD();}
    }});
  if(!ok)RoomFeedback.show("I can still use the bench from here.");
 }
 const entry=hs=>enabled()?hs("tines-entry",1219,328,46,126,"Turn to the resonance bench"):"";
 const phaseTicks=Object.freeze([[0,-41],[41,0],[0,41],[-41,0]]);
 const foot=["M-17-12H17V12H-17Z","M-17-12H17V12H5v-8H-5v8H-17Z","M-17-12H17V12H10V-1H-10V12H-17Z"];
 function scene(id,preview=false){return (hs=()=>{})=>{
  const {e,s}=data(),inBay=id===bay,quality=Settings.get("quality"),medium=quality!=="low";
  let hit="";
  const side=inBay?CountervoiceRoom.portal(hs):CreasedAddressRoom.entry(hs,preview);
  const h=(name,x,y,w,b,label)=>{if(!preview)hit+=hs("tines-"+name,x,y,w,b,label);};
  const exit=inBay?{x:1014,y:184,width:150,height:347}:{x:124,y:184,width:150,height:347};
  const door=RoomArt.threshold(inBay?"tines-archive":"tines-return",exit,
    {open:true,leaf:false,arch:false,stone:"#695c48",receiving:inBay?ledger:bay});
  h(inBay?"open-ledger":"close-ledger",exit.x,exit.y,exit.width,exit.height,inBay?"Enter the records room":"Return to the resonance bench");
  h("walk",inBay?114:1001,591,122,62,inBay?"Walk around the resonance bench":"Walk around the calibration shelf");
  const markerX=inBay?161:1057;
  const floorMarker=`<g data-tines-walk-footing transform="translate(${markerX} 614)" opacity=".84">
     <path d="M-37 15Q-35 3-15 -7h44l15 22Z" fill="#302a23" stroke="#534536" stroke-width="2"/>
     <path d="M-14 10l12-4h15l-12 4Zm11-7L8-1h15l-12 4Z" fill="#c1a982"/>
  </g>`;
  const [px,py]=phaseTicks[e.phase];
  if(inBay){
   h("back",27,329,51,117,"Return to the conservatory");
   h("witness",581,172,134,114,"Feel the worn pointer on the calibration wheel");
   if(!s.filed){
    for(let i=0;i<3;i++)h("material-"+i,470+98*i,565,83,57,"Fit the tongue with a "+labels[i].toLowerCase());
    // Eight physical detents, sharing a rail and addressable by keyboard.
    A.rail.forEach((x,i)=>h("slide-"+i,x-14,411,28,39,"Seat the clamp at stop "+(i+1)));
    h("strike",395,337,57,73,"Strike the reference and loose tongues");
    h("turn",877,464,72,57,"Turn the phase wheel a quarter turn");
    if(s.joined)h("take",792,368,81,105,"Lift the single paper trace");
   }
  }else h("shelf",412,258,437,224,"Feel the old heel impression and clamp track");
  const work=inBay?A.built(e,s,quality)
   +`<g data-tines-witness transform="translate(648 228)">
      <circle r="51" fill="#322d29" stroke="#86735c" stroke-width="5"/>
      <circle r="40" fill="#40372c" stroke="#5c5145" stroke-width="2"/>
      ${phaseTicks.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#ad9979"/>`).join("")}
      <path d="M0 0L${px*.78} ${py*.78}" stroke="#d5be91" stroke-width="5" stroke-linecap="round"/>
      <circle r="7" fill="#8b7353" stroke="#271c16" stroke-width="2"/>
    </g>`
   +foot.map((d,i)=>`<g transform="translate(${511+i*98} 593)" data-tines-foot="${i}"><path d="M-37-20H37L30 23H-32Z" fill="#3d342b" stroke="#8c6e4e" stroke-width="2"/><path d="${d}" fill="${["#8f8f8c","#af8562","#665348"][i]}" stroke="#ac9980" stroke-width="2"/><path d="M-13-8H11" stroke="#d4bb8e" opacity=".61"/></g>`).join("")
   :`<g data-tines-shelf>
      <path d="M408 242H860V482H408Z" fill="#322a22" stroke="#201b16" stroke-width="13"/>
      <path d="M424 254H844V462H424Z" fill="url(#tines-wall)" stroke="#9e8664" stroke-width="5"/>
      <path d="M424 417H844L869 459H401Z" fill="#574634" stroke="#33291f" stroke-width="5"/>
      <g transform="translate(527 345) scale(2.15)"><path d="${foot[e.material]}" fill="#302821" stroke="#c3a881" stroke-width="1.4"/><path d="M-10-7H9" stroke="#a17f58" stroke-width=".7"/></g>
      <path d="M572 412H815L828 436H562Z" fill="#777067" stroke="#3a3229" stroke-width="3"/>
      ${A.rail.map((_,i)=>`<path d="M${586+i*32} 415v17" stroke="${i===e.slot?"#ece0c4":"#3d3830"}" stroke-width="${i===e.slot?8:2}" opacity="${i===e.slot?.96:.7}"/>`).join("")}
      <path d="M${579+e.slot*32} 438h14" stroke="#ac8f68" stroke-width="2"/>
      <path d="M647 280h111v79h-111Z" fill="#57483b" stroke="#342a22" stroke-width="2"/>
      <path d="M665 336c11-33 17-33 27 0s17 33 27 0 17-33 27 0" fill="none" stroke="#a68665" stroke-width="2"/>
    </g>`;
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="tines-wall" x2="0" y2="1"><stop stop-color="#756c5b"/><stop offset="1" stop-color="#343935"/></linearGradient>
    <linearGradient id="tines-floor" x2="0" y2="1"><stop stop-color="#504639"/><stop offset="1" stop-color="#1a1c1a"/></linearGradient>
    <radialGradient id="tines-lantern" cx=".50" cy=".39" r=".61"><stop stop-color="#d4ad73" stop-opacity=".29"/><stop offset="1" stop-color="#171b1c" stop-opacity=".79"/></radialGradient>
    <radialGradient id="tines-damp"><stop stop-color="#162d26" stop-opacity=".54"/><stop offset="1" stop-color="#142622" stop-opacity="0"/></radialGradient>
    <linearGradient id="tines-brass-light" x2=".8" y2="1"><stop stop-color="#76634e"/><stop offset=".45" stop-color="#493c30"/><stop offset=".70" stop-color="#a6865c"/><stop offset="1" stop-color="#43372e"/></linearGradient>
    ${medium?`<pattern id="tines-plaster" width="1090" height="438" patternUnits="userSpaceOnUse" x="94" y="96"><image href="art/service-interiors/plaster-${quality}.webp" width="1090" height="438" preserveAspectRatio="none"/></pattern>`:""}
   </defs>
   <g id="layer-back"><path d="M0 0H1280V720H0Z" fill="#202424"/><path d="M94 96H1180V531H94Z" fill="url(#tines-wall)"/>
   ${medium?'<path d="M94 96H1180V531H94Z" fill="url(#tines-plaster)" opacity=".55" style="mix-blend-mode:soft-light"/>':""}
   <g opacity=".82"><ellipse cx="283" cy="471" rx="196" ry="59" fill="url(#tines-damp)"/><ellipse cx="821" cy="162" rx="202" ry="68" fill="url(#tines-damp)"/>
   <path d="M100 355h179v-43h192m377-40h113v-95h195" fill="none" stroke="#3c4a40" stroke-width="3.5" opacity=".56"/>
   <path d="M100 355h179v-43h192m377-40h113v-95h195" fill="none" stroke="#ac9674" stroke-width="1" opacity=".48"/>
   <path d="M123 421l18 15 8 19 13 2 11 20m791-323 11 31-7 14 7 20 14 11 3 23m-766 188 12 23-6 18 5 23" fill="none" stroke="#493e31" stroke-width="1.8" opacity=".62"/>
   <path d="M102 490l87 8h36l16 9m650-12 34-5 24 4 22-2" fill="none" stroke="#a19576" stroke-width="1" opacity=".31"/></g>
   <path d="M94 531h1086l100 189H0Z" fill="url(#tines-floor)"/>
   <path d="M93 516h1087v12H93Z" fill="#3e372e"/>
   <path d="M294 531L188 720m265-189-48 189m264-189 15 189m156-189 79 189m102-189 145 189M68 583h1141M35 650h1210" stroke="#272823" stroke-width="3" fill="none"/>
   <path d="M0 0h1280l-100 96H94Z" fill="#262624"/>
   <path d="M96 104H1180" stroke="#86735e" stroke-width="2" opacity=".35"/>
   <path d="M627 68h25v6h-25Zm12 6v47" stroke="#5a4d39" stroke-width="3.3" fill="#372f26"/>
   <path d="M635 107h10v12h-10zm-14 10h37q1 8 13 15H609q10-7 12-15Z" fill="url(#tines-brass-light)" stroke="#29231c" stroke-width="2.5"/>
   <ellipse cx="640" cy="134" rx="30" ry="7" fill="#a18158" stroke="#3a3024" stroke-width="2"/>
   <ellipse cx="641" cy="134" rx="15" ry="4" fill="#f3ca8b"/>
   <path d="M624 134q1 12 17 14 17-2 17-14" fill="none" stroke="#6f5840" stroke-width="1.1"/>
   <path d="M0 0H1280V720H0Z" fill="url(#tines-lantern)" opacity=".75"/>
   ${door}${side.art}</g>
   <g id="layer-front"><g id="tines-work">${work}${preview?"":floorMarker}
   ${inBay?"":`<path d="M823 440q8 14 3 33t1 27m-32-56q4 11-2 20m22-15v43m-66-45q10 8 10 19" stroke="#552e26" stroke-width="3" stroke-linecap="round" fill="none" opacity=".56"/>`}
   </g></g><g id="hotspots">${hit}${preview?"":side.hit}</g></svg>`;
 };}
 const actions={"crease-entry":()=>CreasedAddressRoom.actions["crease-entry"](),"countervoice-entry":()=>CountervoiceRoom.actions["countervoice-entry"](),"tines-walk":walk,"tines-entry":()=>go(bay),"tines-back":()=>go(home),"tines-open-ledger":()=>go(ledger),"tines-close-ledger":()=>go(bay),
  "tines-witness":()=>use("observe",1),"tines-shelf":()=>use("observe",0),
  "tines-strike":()=>use("strike"),"tines-turn":()=>use("turn",1),"tines-take":()=>use("take"),
  ...Object.fromEntries([["material",3],["slide",8]].flatMap(([n,k])=>Array.from({length:k},(_,i)=>["tines-"+n+"-"+i,()=>use(n,i)])))};
 const objective=()=>enabled()&&owns(State.get().room)&&!data().s.filed?"Find why the conservatory recorded two voices":null;
 const receipt=()=>enabled()&&data().s.filed?"<p>"+lead+"</p>":"";
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>The Two Tines</h3>'+receipt()+'</section>':"";
 const pending=()=>enabled()&&State.flag("twoTinesRequired")===true&&!data().s.filed;
 return Object.freeze({owns,pending,listed:()=>enabled()?areas:[],linked,hints,entry,scene,actions,objective,receipt,journal});
})(TwoTines,TwoTinesArt);
