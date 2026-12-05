/* A repeatable experiment: the House moves the still life only after an actual departure. */
"use strict";
const StillLifeWorkshop=(()=>{
 const M=StillLifeModel, room="stillworkshop", landing="impressionarchive", key="still-life-workshop";
 const entry={x:1104,y:206,width:140,height:296}, exit={x:82,y:202,width:155,height:299};
 const trim={arch:false,leaf:true,wood:"#484035",stone:"#796b59"};
 const names={jug:"jug",pear:"pear","tin-dish":"tin dish","pruning-glove":"pruning glove"};
 const clueRooms={scar:"officegallery",paper:landing};
 const clueRects={scar:[318,276,126,70],paper:[821,294,130,79]};
 const partRects={scar:[328,360,104,58],paper:[845,391,78,62]};
 const xs=[367,542,717,892];
 const owns=id=>id===room;
 const available=()=>PressureArchive.available()&&PressureArchive.done();
 const here=()=>State.get().room===room;
 const linked=(a,b)=>(a===landing&&b===room&&available())||(a===room&&b===landing);
 const get=()=>M.edition(Number(State.get().counts?.code));
 const phase=()=>here()?"workshop":"corridor";
 const save=()=>M.clean(get(),State.flag(key),phase());
 function act(action,value){
   const out=M.apply(get(),save(),action,value);
   State.setFlag(key,out.state);
   return out;
 }
 function onTravel(from,to){
   if(from===room&&to===landing)act("travel","corridor");
   else if(from===landing&&to===room)act("travel","workshop");
 }
 function drawing(which,x,y,s=1,ink=false){
   const from={
    jug:'<path d="M-16-17h-5q-12-4-9-20 3-9 16-5m1-4h24l5 9-8 7q14 8 16 18 0 10-26 11Q-30 0-25-13q1-9 14-17l-7-7Z" fill="#616f65" stroke="#272d28" stroke-width="2"/><path d="M-15-43q6 3 19 0m-15 13Q-28-9-14-5m-5-8 4-9" fill="none" stroke="#a4a792" stroke-width="1.8"/>',
    pear:'<path d="M-5-34q5-3 10 0 5 3 5 10t8 12q7 16-17 18-18 0-19-12-1-7 9-17Z" fill="#9b874e" stroke="#4c4430" stroke-width="2"/><path d="M0-35q4-8 10-8m-21 26q-2 6-1 10m17-12 1 1m-12 5 1 1m8 11h3" fill="none" stroke="#573f2b" stroke-width="1.9"/>',
    "tin-dish":'<path d="M-30-9h60L20 1Q0 9-20 1Z" fill="#575953" stroke="#292d2b" stroke-width="2"/><ellipse cy="-10" rx="30" ry="7.4" fill="#88887e" stroke="#b1a592" stroke-width="2"/><ellipse cy="-9" rx="20" ry="4" fill="#555855"/><path d="M9-13l7 2m7 4h-6m-36 7 7 2" stroke="#333c37"/>',
    "pruning-glove":'<path d="M-31-7v-14l14 1 4-12 5-1 3 12 4-14 5 1v13l6-9 4 2-2 10 6-4 5 3-9 14Q0 4-19 0Z" fill="#875950" stroke="#432e2d" stroke-width="2"/><path d="M-23-19v17m18-17q-3 4 1 11m-19 3 10-1m1-16 1 7" stroke="#c08e77" stroke-width="1.1" fill="none"/>'
   }[which]||"";
   return `<g transform="translate(${x} ${y}) scale(${s})"${ink?' opacity=".72" style="mix-blend-mode:multiply"':""}>${from}</g>`;
 }
 function proofBoard(mark){
  const clue=get().clues[mark];
  const caption=`From the left, cradle ${clue.slot+1} bears a ${names[clue.prop]} imprint.`;
  return `<svg class="still-proof" viewBox="0 0 328 132" role="img" aria-label="${caption}" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="322" height="126" rx="7" fill="${mark==="scar"?"#a68863":"#c3a37e"}" stroke="#685540" stroke-width="4"/>
    <path d="M18 23h56m208-1h29M11 110l26 4 29-4h83m-122-11 16 1m214 14 45-5" fill="none" stroke="#73563d" opacity=".58"/>
    ${[42,123,204,285].map((x,i)=>`<ellipse cx="${x}" cy="90" rx="34" ry="13" fill="none" stroke="#765e48" stroke-width="1.7"/> <path d="M${x-3} 112h6" stroke="#70533b" stroke-width="1.8"/>${i===clue.slot?drawing(clue.prop,x,89,1.05,true):""}`).join("")}
   </svg>`;
 }
 function markArt(mark){
   if(!available())return "";
   const s=save(),[x,y,w,h]=clueRects[mark],[px,py,pw,ph]=partRects[mark];
   const part=mark==="scar"?"collar":"wedge";
   return `<g id="v_still-${mark}" transform="translate(${x} ${y})"><path d="M0 3L${w-6} 0l6 7v${h-9}H0Z" fill="${mark==="scar"?"#746044":"#a38e6e"}" stroke="#3f352e" stroke-width="3"/><path d="M9 14h18m72-3h17M9 59h32m49 1h24" fill="none" stroke="#b29873" opacity=".65"/><path d="M20 36h89" stroke="#46382d" stroke-width="1.8" stroke-dasharray="3 4"/></g>
    <g id="v_still-${part}"><path d="M${px-5} ${py+ph}h${pw+10}v7H${px-5}Z" fill="#574035" stroke="#2d2727" stroke-width="2"/>
     ${s.parts.includes(part)?"":`<g transform="translate(${px+pw/2} ${py+ph-16})">${part==="collar"?'<path d="M-17 5v-23h7v15h19v-15h8V5Z" fill="#a18456" stroke="#4e3e2d" stroke-width="2"/><path d="M-15-12v12H14" fill="none" stroke="#c6a975" stroke-width="2"/>':'<path d="M-22 5 19-12l3 16Z" fill="#805d48" stroke="#342822" stroke-width="2"/><path d="M-11 2 18-7" stroke="#b68b68" stroke-width="1.3"/>'}</g>`}
    </g>`;
 }
 function markSpots(hs,mark){
   if(!available())return "";
   const part=mark==="scar"?"collar":"wedge";
   return hs("still-"+mark,...clueRects[mark],mark==="scar"?"Examine the scraped eyelet plate":"Examine the creased carbon sheet","v_still-"+mark)
       +(save().parts.includes(part)?"":hs("still-"+part,...partRects[mark],"Take the "+(part==="collar"?"brass collar":"tapered wedge"),"v_still-"+part));
 }
 function inspect(mark){
   if(!available()||State.get().room!==clueRooms[mark])return;
   if(!save().seen.includes(mark)){act("inspect",mark);AudioM.woodCatch();}
   Popups.open({title:mark==="scar"?"The scraped eyelet plate":"The carbon underprint",className:"work-panel quiet-puzzle",
    bodyHTML:`<div class="work-illustration">${proofBoard(mark)}</div><details><summary>Describe this mark</summary><p>From the left, the ${["first","second","third","fourth"][get().clues[mark].slot]} cradle shows a ${names[get().clues[mark].prop]} in the old pinned arrangement. The blank cradles give no evidence.</p></details>`});
 }
 function take(mark){
   const p=mark==="scar"?"collar":"wedge";
   if(!available()||State.get().room!==clueRooms[mark]||save().parts.includes(p))return;
   act("take",p);AudioM.pickup();Rooms.render();
 }
 const feedback={fitted:"The holdfast locks into its rail.",pinned:"The rail sets back to its marks. One prop is held.",jammed:"The ratchet caught. Lift the pawl.",released:"The ratchet releases.",wrong:"The proof missed a trace.",filed:"Both of the old traces line up."};
 function hint(){
   const e=get(),s=save();
   const row=(label,a)=>`<p><strong>${label}</strong></p><ol class="still-inventory">${a.map(p=>`<li>${names[p]}</li>`).join("")}</ol>`;
   Popups.open({title:"Scratches on the staging rail",className:"work-panel quiet-puzzle",
    bodyHTML:row("Original position, left to right",e.start)+row("On the table now",s.scene)+
    `<details><summary>Hint</summary><p>Leave once with nothing pinned. See which way the House sends the objects. Choosing what to hold resets the rail. A held object then stays at its original cradle while the other three move in that same direction, skipping the held cradle. The eyelet plate and carbon sheet remember two parts of an older arrangement. The holdfast needs the brass collar and tapered wedge.</p></details>`});
 }
 function run(a,value){
  if(!here()||(!available()&&a!=="release"))return;
  const out=act(a,value);
  if(!feedback[out.notice])return;
  if(out.notice==="filed")AudioM.discover();
  else if(out.notice==="wrong"||out.notice==="jammed")AudioM.error();
  else AudioM.woodCatch();
  Rooms.render();
  Dialogue.say(feedback[out.notice]);
 }
 function scene(hs){
  const s=save(),quality=Settings.get("quality");
  const still=Settings.get("reducedMotion")||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-still-room="">
  <defs>
   <linearGradient id="still-wall" x2=".2" y2="1"><stop stop-color="#24242a"/><stop offset=".75" stop-color="#504037"/><stop offset="1" stop-color="#332d2c"/></linearGradient>
   <linearGradient id="still-floor" x2="0" y2="1"><stop stop-color="#3d332e"/><stop offset="1" stop-color="#221e21"/></linearGradient>
   <radialGradient id="still-spill"><stop stop-color="#c49a6d" stop-opacity=".35"/><stop offset="1" stop-color="#b18a65" stop-opacity="0"/></radialGradient>
   <linearGradient id="still-skirt" x2="0" y2="1"><stop stop-color="#4f4038"/><stop offset=".13" stop-color="#352a2a"/><stop offset="1" stop-color="#2a2427"/></linearGradient>
   <linearGradient id="still-felt" x2=".14" y2="1"><stop stop-color="#675747"/><stop offset=".7" stop-color="#51473c"/><stop offset="1" stop-color="#40372f"/></linearGradient>
   <linearGradient id="still-cone" x2="0" y2="1"><stop stop-color="#dfbe86" stop-opacity=".23"/><stop offset="1" stop-color="#ca996c" stop-opacity="0"/></linearGradient>
   <filter id="still-soft"><feGaussianBlur stdDeviation="11"/></filter>
   <pattern id="still-plaster" patternUnits="userSpaceOnUse" width="493" height="493"><image href="art/impression-archive/rough-plaster.webp" width="493" height="493"/></pattern>
  </defs>
  <g id="layer-back">
   <path d="M0 0h1280v720H0Z" fill="#272327"/><path d="M85 114H1198V497H85Z" fill="url(#still-wall)"/>
   ${quality==="low"?"":`<path d="M85 114H1198V497H85Z" fill="url(#still-plaster)" opacity="${quality==="high"?".29":".15"}" style="mix-blend-mode:soft-light"/>`}
   <path d="M85 497h1113l82 223H0Z" fill="url(#still-floor)"/>
   <path d="M85 497h1113M73 535h1137M52 592h1177M21 672h1239M268 500 182 720m285-220-41 220m230-220 10 220m160-220 57 220m158-220 103 220" fill="none" stroke="#231e21" stroke-width="4"/>
   <path d="M85 469h1113v26H85Z" fill="url(#still-skirt)" stroke="#241e21" stroke-width="2"/>
   <path d="M265 468h163m43 0h183m33 0h339m36 0h103" stroke="#806554" opacity=".34" stroke-width="1.3"/>
   <path d="M913 125q13 59 10 72l-14 20 17 12-5 54m-11-60-16 10-6 18m-610 58-11 30 4 8-14 38m-2-33 16-5" fill="none" stroke="#271f22" stroke-width="1.7" opacity=".76"/>
   <path d="M1038 164h123l-5 123-27-10-16 17-76-8Z" fill="#292527" opacity=".53"/><path d="M1038 165l117 1m-118 120 28 4m84-110-6 71m-97-60-1 65" stroke="#6c554a" fill="none" opacity=".55" stroke-width="2"/>
   <path d="M1024 176l5 1m-7 48 6 2m130-69 7 2m-3 94 9 2" stroke="#936d53" opacity=".5"/>
   <ellipse cx="630" cy="404" rx="510" ry="251" fill="url(#still-spill)"/>
   ${quality!=="low"?`<path d="M574 206h27l180 302H381Z" fill="url(#still-cone)" filter="url(#still-soft)" pointer-events="none">${quality==="high"&&!still?'<animate attributeName="opacity" dur="8s" values="1;.94;.96;.82;.98;1" keyTimes="0;.2;.24;.58;.61;1" repeatCount="indefinite"/>':""}</path>`:""}
   <path d="M586 116v75m-17 15 12-16h13l12 16Z" fill="#625244" stroke="#211d23" stroke-width="3"/>
   <ellipse cx="587" cy="206" rx="14" ry="2.6" fill="#d4b78d"/>
   <path d="M318 164q26 102-11 209m42-197q16 61-4 103m684-100q-6 97 21 173m12-137q-8 74 13 128" fill="none" stroke="#211b22" opacity=".45" stroke-width="2.4"/>
  </g>
  <g id="layer-mid">
   ${RoomArt.threshold("still-exit",exit,{...trim,receiving:landing})}
   <g id="v_still-table" data-still-table="" data-scene="${s.scene.join(",")}" data-anchor="${s.anchor}" data-jammed="${s.jammed}" data-proof="${s.proved}">
    <ellipse cx="631" cy="651" rx="396" ry="30" fill="#1a1518" opacity=".47"/>
    ${FurnitureArt.table("still-stage",{x:284,y:475,w:672,depth:67,splay:24,apron:19,floor:649,material:"oak",style:"workshop"})}
    <path d="M319 481h608l10 49H307Z" fill="url(#still-felt)" stroke="#372b24" stroke-width="3"/>
    <path d="M327 488h594m-605 35h602" stroke="#896f56" opacity=".48" fill="none" stroke-width="1.3" stroke-dasharray="7 2"/>
    ${quality==="high"?'<path d="M337 493h37m51 1h29m364 25h54m40-23h17m-377 27h37" fill="none" stroke="#907458" stroke-width="1" opacity=".45"/>':""}
    ${xs.map((x,i)=>`<g id="v_still-slot-${i}"><ellipse cx="${x}" cy="508" rx="48" ry="10" fill="#554737" stroke="#b29a6d" stroke-width="1.5"/><ellipse cx="${x}" cy="505" rx="29" ry="7" fill="#282327" opacity=".42"/>${quality==="low"?"":`<ellipse cx="${x+(x-590)*.044}" cy="507" rx="${s.scene[i]==="tin-dish"?42:33}" ry="6" fill="#1f1a18" opacity=".39"/>`}${drawing(s.scene[i],x,504,1.32)}${s.anchor&&s.scene[i]===s.anchor?'<path d="M'+(x-36)+' 496v28h72v-28h-7v19h-58v-19Z" fill="#ac8c5d" stroke="#45392b" stroke-width="2"/>':""}</g>`).join("")}
    <g id="v_still-rail"><path d="M328 550h485v29H328Z" fill="#4b4239" stroke="#332820" stroke-width="3"/><path d="M349 561h118m24 0h106m21 0h110m17 0h48" fill="none" stroke="#958264" stroke-width="2" stroke-dasharray="5 3"/></g>
    <g id="v_still-grip"><path d="M818 546h50v41h-50Z" fill="#5e4e40" stroke="#362922" stroke-width="3"/><path d="M827 554v20h31v-20" fill="none" stroke="#ad8a57" stroke-width="3"/></g>
    <g id="v_still-proof"><path d="M882 552h28l13 20h-53Z" fill="#695343" stroke="#352b26" stroke-width="3"/><path d="M896 553v-18m-6 0h12" stroke="#bc955e" stroke-width="3"/>
     ${s.jammed?'<path d="M903 552l12-12 10 5" stroke="#a65c49" fill="none" stroke-width="4"/>':""}</g>
   </g>
   ${s.proved?`<g id="v_still-receipt"><path d="M972 500h83l10 27-90 3Z" fill="#b79e7a" stroke="#695239" stroke-width="2"/><path d="M983 508h59m-56 5h49m-46 5h58" stroke="#76624f" stroke-width="1.3"/></g>`:""}
  </g><g id="layer-front"></g><g id="hotspots">
   ${RoomArt.doorHit(hs,"still-exit",exit,"Return to the Impression Archive")}
   ${hs("still-rail",327,544,478,43,"Inspect the staging rail","v_still-rail")}
   ${s.parts.length===2&&!s.joined?hs("still-grip",788,537,83,79,"Fit the collar and wedge","v_still-grip"):""}
   ${s.joined&&s.demo&&!s.jammed&&!s.proved?xs.map((x,i)=>hs("still-slot-"+i,x-67,414,134,110,"Pin the "+names[s.scene[i]],"v_still-slot-"+i)).join(""):""}
   ${s.jammed?hs("still-proof",873,532,96,87,"Lift the jammed pawl","v_still-proof"):s.trial&&s.seen.length===2&&!s.proved?hs("still-proof",873,532,96,87,"Pull a proof from the table","v_still-proof"):""}
   ${s.proved?hs("still-receipt",969,484,96,57,"Read the matching impression","v_still-receipt"):""}
  </g></svg>`;
 }
 const actions={"still-exit":()=>{if(here())Rooms.goto(landing);},"still-grip":()=>run("join"),
   "still-rail":hint,"still-proof":()=>run(save().jammed?"release":"impress"),
   "still-receipt":()=>{if(here()&&save().proved)Popups.open({title:"The inspector's second impression",
    className:"work-panel quiet-puzzle",bodyHTML:"<p>When I asked who moved the things, they said the wife was forgetful. I held one still. Something moved the other three while she was outside with me.</p>"});}};
 xs.forEach((_,i)=>{actions["still-slot-"+i]=()=>run("pin",save().scene[i]);});
 const leads={officegallery:{"still-scar":()=>inspect("scar"),"still-collar":()=>take("scar")},
   [landing]:{"still-paper":()=>inspect("paper"),"still-wedge":()=>take("paper"),"still-entry":()=>{if(linked(State.get().room,room))Rooms.goto(room);}}};
 return {room,owns,available,linked,onTravel,scene,actions,leads,markArt,markSpots,
  entryArt:()=>available()?RoomArt.threshold("still-entry",entry,{...trim,receiving:room}):"",
  entrySpot:hs=>available()?RoomArt.doorHit(hs,"still-entry",entry,"Enter the Still Life Workshop"):""};
})();
