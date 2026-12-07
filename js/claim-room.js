/* The claimant's evidence uses two partial exposures and one independent hook.
   Optional: never owns the ordinary ward entrance or takes its evidence. */
"use strict";
const ClaimRoom=(()=>{
 const R=ClaimOptics,A=ClaimOpticsArt,home="tetherdispatch",room="claimroom",flag="claim-office";
 const doorIn={x:821,y:230,width:148,height:285};
 const doorOut={x:117,y:171,width:163,height:319};
 const door={open:true,arch:false,hinge:"right",wood:"#625042"};
 const titles={direct:"The dust exposure",glass:"The rear exposure",plate:"The scrubbed hook plate"};
 const names={filter:"Cracked filter",mount:"Reversible mirror mount"};
 const sources={direct:room,glass:"tetherfit",plate:home};
 const parts={filter:room,mount:"tetherfit"};
 const now=()=>State.get().room;
 const available=()=>TetherRoom.enabled()&&TetherRoom.done();
 const state=()=>R.clean(State.flag(flag));
 const edition=()=>R.edition(Number(State.get().counts.code));
 const links=(from,to)=>from===home&&to===room&&available()||from===room&&to===home;
 const listed=()=>available()?[room]:[];
 const done=()=>state().filed;
 function apply(verb,arg){
  const result=R.reduce(edition(),state(),verb,arg);
  State.setFlag(flag,result.state);return result;
 }
 function enter(){if(now()===home&&available())Rooms.goto(room);}
 function exit(){if(now()===room)Rooms.goto(home);}
 function inspection(which){
  if(!available()||sources[which]!==now())return;
  apply("observe",which);
  Popups.open({title:titles[which],className:"work-panel quiet-puzzle claim-panel",bodyHTML:`<div class="work-illustration">${A.frame(which,edition())}</div><details><summary>Inspect closer</summary><p>${
    which==="glass"?"The brass tab is on the back. Read this view from the other side of the glass.":which==="direct"?"The one straight beam catches only these two silhouettes.":"The darker scratch is where one hook was left empty."
  }</p></details>`});
 }
 function take(which){
  if(!available()||parts[which]!==now()||state().taken.includes(which))return;
  apply("take",which);AudioM.pickup();Rooms.render();
 }
 function receipt(){return "She came back for his things. The office scrubbed away her name, but the fold still holds half of her signature.";}
 const journal=()=>done()?'<section class="investigation-journal"><h3>The unclaimed belongings</h3><p>'+receipt()+'</p></section>':"";
 const hints={incomplete:"The bridge is still missing part of its setup.",wrong:"The impression tears as the rack settles.",
  jammed:"The keeper has caught. Release it from the side.",released:"The keeper moves again.",filed:"The original claim slip lifts free."};
 function rack(){
  if(!available()||now()!==room)return;
  const body=document.createElement("div");body.className="claim-rack";
  const handle=Popups.open({title:"The claim rack",className:"work-panel quiet-puzzle claim-panel",bodyEl:body});
  let selected="";
  const button=(id,value,label,{pressed=false,disabled=false}={})=>`<button class="btn small" type="button" data-claim-action="${id}" data-claim-value="${value}" aria-pressed="${pressed}" ${disabled?"disabled":""}>${label}</button>`;
  function render(note="",focus=null){
   const s=state(),details=body.querySelector("details")?.open;
   body.innerHTML=`<div class="work-illustration">${A.rack(s)}</div>${s.filed?`<p>${receipt()}</p>`:
    `<div class="claim-control" aria-label="Loose belongings">${R.props.map(p=>button("pick",p,p,{pressed:selected===p,disabled:s.jammed})).join("")}
    ${s.taken.filter(x=>!s.fitted.includes(x)).map(x=>button("fit",x,"Fit "+names[x],{disabled:s.jammed})).join("")}</div>
    <div class="claim-hooks" aria-label="Four physical hooks">${s.slots.map((p,i)=>button("hook",i,`Hook ${i+1}: ${p||"empty"}`,{disabled:s.jammed})).join("")}</div>
    <div class="claim-control">${s.jammed?button("release","","Release the keeper"):button("expose","","Take the impression")}</div>`}
    <p role="status" class="puzzle-feedback">${hints[note]||""}</p>
    <details${details?" open":""}><summary>Help</summary><p>Use the two partial exposures to order the belongings. The rear view is seen from behind the glass. The scrubbed plate marks the empty hook. Fit both parts, then take one impression; looking and moving objects carry no cost.</p></details>`;
   if(focus){const next=body.querySelector(`[data-claim-action="${focus.id}"][data-claim-value="${focus.value}"]:not(:disabled)`)||body.querySelector("button:not(:disabled), summary");next?.focus({preventScroll:true});}
  }
  body.addEventListener("click",event=>{
   if(Popups.top()!==handle)return;
   const b=event.target.closest("button[data-claim-action]");
   if(!b||b.disabled)return;
   const id=b.dataset.claimAction,value=b.dataset.claimValue;
   let notice="";
   if(id==="pick")selected=selected===value?"":value;
   else if(id==="hook"){notice=(selected?apply("hang",{prop:selected,hook:Number(value)}):apply("unhang",Number(value))).notice;selected="";}
   else notice=apply(id,value).notice;
   if(notice==="wrong"||notice==="jammed")AudioM.error();
   if(notice==="fit"||notice==="released")AudioM.woodCatch();
   if(notice==="filed"){AudioM.discover();Game.refreshHUD();}
   render(notice,{id,value});
  });
  render();
 }
 function attached(r,hs){
  if(!available())return "";
  const s=state();
  if(r==="dispatch"){
   if(hs)return RoomArt.doorHit(hs,"claim-enter",doorIn,"Walk to the Claim Room")+hs("claim-plate",292,395,128,94,"Examine the scrubbed hook plate","v_claim-plate");
   return RoomArt.threshold("claim-enter",doorIn,{...door,receiving:room})+`<g id="v_claim-plate"><path d="M304 404h106v70H304Z" fill="#786751" stroke="#322823" stroke-width="4"/><path d="M313 417h85m-84 37h84m-72-26v19m18-19v19m20-19v19m18-19v19" fill="none" stroke="#a38b68" stroke-width="2"/></g>`;
  }
  if(r==="fitting"){
   if(hs)return hs("claim-glass",724,212,192,111,"Examine the rear exposure","v_claim-glass")+
    (!s.taken.includes("mount")?hs("claim-mount",861,521,109,69,"Take the weighted mirror mount","v_claim-mount"):"");
   return `<g id="v_claim-glass"><path d="M729 223h172v91H729Z" fill="#58473e" stroke="#312927" stroke-width="5"/><path d="M740 235h146v66H740Z" fill="#657677" stroke="#958070" stroke-width="2"/><path d="M743 292l68-52m-39 60 77-59" stroke="#acb0a0" opacity=".32" stroke-width="1.35"/></g>${!s.taken.includes("mount")?'<g id="v_claim-mount"><path d="M863 566h102l-9 10h-87Z" fill="#463630"/><path d="M874 563h76l-14-15h-45Z" fill="#777775" stroke="#413630" stroke-width="2"/><path d="M884 553v-17h38v10" stroke="#969487" stroke-width="4" fill="none"/></g>':""}`;
  }
  return "";
 }
 function scene(hs){
  const s=state(),quality=Settings.get("quality");
  const boxes=quality==="low"?"":'<g opacity=".78" stroke="#362d26" stroke-width="2"><path d="M954 248h81v54h-81Z" fill="#564b3b"/><path d="M1036 235h91v67h-91Z" fill="#666050"/><path d="M950 243h89v12h-89Zm83-11h96v11h-96Z" fill="#7e7159"/><path d="M978 267h29v15h-29Zm82-3h29v15h-29Z" fill="#a49c82"/><path d="M983 272h19m65-2h15" stroke="#6c6050" stroke-width="1"/></g>';
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-claim-room="">
   <defs><linearGradient id="claim-wall" x2=".22" y2="1"><stop stop-color="#252626"/><stop offset=".72" stop-color="#54473f"/><stop offset="1" stop-color="#37302d"/></linearGradient>
   <pattern id="claim-plaster" width="415" height="415" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="415" height="415"/></pattern>
   <radialGradient id="claim-hall-light"><stop stop-color="#cdb28d" stop-opacity=".35"/><stop offset="1" stop-color="#ad8a63" stop-opacity="0"/></radialGradient></defs>
   <g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#232325"/><path d="M89 114h1090v388H89Z" fill="url(#claim-wall)"/>
   ${quality==="low"?"":`<path d="M89 114h1090v364H89Z" fill="url(#claim-plaster)" opacity="${quality==="high"?".31":".15"}" style="mix-blend-mode:soft-light"/>`}
   <path d="M89 502h1090l101 218H0Z" fill="#44382f"/><path d="M65 566h1147M43 616h1194M12 680h1257M340 502l-82 218m239-218-31 218m377-218 43 218m161-218 113 218" stroke="#2b282b" stroke-width="4" fill="none"/>
   <path d="M90 480h1088v18H90Z" fill="#665341" opacity=".58"/><path d="M90 490h1088" stroke="#282221" stroke-width="4"/>
   <ellipse cx="668" cy="623" rx="259" ry="34" fill="#211b1e" opacity=".51"/>
   <path d="M471 616l25-7 14 6-27 7Zm330 12 41-12-25 14Z" fill="#564c40" opacity=".77"/>
   <path d="M913 124q-19 50-14 116l-18 72m39-83-5 32m209 85q-9 49 4 112" stroke="#302925" stroke-width="2.9" fill="none" opacity=".37"/>
   <ellipse cx="686" cy="365" rx="424" ry="263" fill="url(#claim-hall-light)"/>
   <path d="M613 111v67m-32 22 19-19h25l20 19Z" fill="#665d56" stroke="#272322" stroke-width="4"/><path d="M590 200h45" stroke="#c6ad81" stroke-width="2"/>
   <path d="M786 129l27 38-6 19 19 17m219 180-8 46 17 21-6 25m-675-219 23-30-7-12" stroke="#2f2828" stroke-width="1.8" opacity=".64" fill="none"/></g>
   <g id="layer-mid">${RoomArt.threshold("claim-exit",doorOut,{...door,receiving:home})}
   <g id="v_claim-direct"><path d="M376 239h150v114H376Z" fill="#5b453b" stroke="#382b25" stroke-width="6"/><path d="M387 251h129v91H387Z" fill="#a88b62" stroke="#695441" stroke-width="2"/><path d="M400 323l13-52 21 8 12 19 44-20 10 45Z" fill="#6d5b49" opacity=".67"/></g>
   ${FurnitureArt.table("claim-workstand",{x:435,y:503,w:416,depth:48,splay:27,apron:14,floor:648,material:"walnut",style:"workshop"})}
   <g id="v_claim-rack"><path d="M459 450h360v91H459Z" fill="#594637" stroke="#2f2622" stroke-width="5"/><path d="M473 466h332v60H473Z" fill="#795f46" stroke="#44352a" stroke-width="3"/>
   ${[513,593,682,764].map(x=>`<path d="M${x} 470v21q0 7 7 7t6-7" stroke="#c1a47a" fill="none" stroke-width="2.6"/>`).join("")}</g>
   <path d="M955 305h173l-12 13H947Z" fill="#45392e" stroke="#322b28" stroke-width="2"/>${boxes}
   <path d="M977 320v50l-13 9m123-61v43l14 14" fill="none" stroke="#82715d" stroke-width="2" opacity=".66"/>
   ${FurnitureArt.sideboard("claim-sideboard",954,398,151,197,{material:"walnut",wrap:false})}
   ${!s.taken.includes("filter")?'<g id="v_claim-filter"><path d="M984 392h55l13 9h-64Z" fill="#775047" stroke="#4d392e" stroke-width="2"/><path d="M1002 393l5 3-2 3 13 1" fill="none" stroke="#b69e83" stroke-width="1"/></g>':""}
   </g><g id="layer-front"></g><g id="hotspots">
   ${RoomArt.doorHit(hs,"claim-exit",doorOut,"Return to the Returned Ledger")}
   ${available()?hs("claim-direct",369,230,166,129,"Inspect the direct exposure","v_claim-direct")+hs("claim-rack",449,437,385,104,"Work the claim rack","v_claim-rack"):""}
   ${available()&&!s.taken.includes("filter")?hs("claim-filter",973,371,112,57,"Take the cracked filter","v_claim-filter"):""}
   </g></svg>`;
 }
 const actions={"claim-enter":enter,"claim-exit":exit,"claim-rack":rack,
  ...Object.fromEntries(Object.keys(sources).map(id=>["claim-"+id,()=>inspection(id)])),
  ...Object.fromEntries(Object.keys(parts).map(id=>["claim-"+id,()=>take(id)]))};
 return {room,available,listed,links,scene,attached,actions,done,journal};
})();
