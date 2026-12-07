"use strict";
const FootstepWitnessRoom=(M=>{
 const {home,floor,window:releaseRoom,store}=M,here=()=>State.get().room;
 const open=()=>OfficeGallery.available()&&OfficeGallery.done();
 const get=()=>M.restore(State.flag(M.key)),seed=()=>State.get().counts.code;
 const link=(a,b)=>M.links(a,b,open(),get());
 const ready=()=>!Rooms.transitioning()&&!Popups.count();
 const go=to=>{if(ready()&&link(here(),to)){AudioM.creakDoor();Rooms.goto(to);}};
 const words=[
  "They said two was too many to let through. So I held the shutter from under the floor and waited for Mara to lift the catch.",
  "On paper it was a transfer of furniture. In the dark, she called us by name.",
  "Leave the other pair of boots here. Someone might have to hold it for us next time. — Nell",
 ];
 const hints=[
  "The boards with brass screws have both ends fixed. Follow the quiet boards so the witness can follow you.",
  "Ask the witness to stay on the loaded tread. Its chain runs through the wall.",
  "Take the side doorway to the release and pull the handle while the tread is weighted.",
 ];
 const p=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const disk=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const id=(key,body,extra="")=>`<g id="v_fw-${key}" ${extra}>${body}</g>`;
 const hit=(spot,k,x,y,w,h,label)=>spot("fw-"+k,x,y,w,h,label,"v_fw-"+k);
 function read(){
  const body=document.createElement("div");
  for(const text of words){const el=document.createElement("p");el.textContent=text;body.append(el);}
  body.append(FieldNotebook.excerptButton("footstep-witness:letter","Nell’s second pair",words));
  Popups.open({title:"NELL’S SECOND PAIR",bodyEl:body});
 }
 function moveWitness(before){
  if(!before||Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const actor=document.querySelector("#scene-holder > svg #layer-mid [data-footstep-actor]");
  if(!actor)return;
  const after=actor.getAttribute("transform")?.match(/translate\(([^)]+)\)/)?.[1];
  if(!after||before===after)return;
  const motion=document.createElementNS("http://www.w3.org/2000/svg","animateTransform");
  for(const [k,v] of Object.entries({attributeName:"transform",type:"translate",additive:"sum",values:before.split(" ").map((x,i)=>Number(x)-Number(after.split(" ")[i])).join(" ")+";0 0",dur:".32s",calcMode:"spline",keyTimes:"0;1",keySplines:".28 .8 .5 1",begin:"indefinite"}))motion.setAttribute(k,v);
  actor.prepend(motion);motion.beginElement?.();
  motion.addEventListener("endEvent",()=>motion.remove(),{once:true});
 }
 function act(op,n){
  if(!ready())return;
  const old=get();
  if(here()===store&&op==="file"&&old.filed){read();return;}
  const {s,result}=M.act(old,here(),op,n,seed());
  if(!result)return;
  if(result==="empty"){AudioM.woodCatch();RoomFeedback.show("The plate is empty. The chain drops slack.");return;}
  const focus=document.activeElement?.dataset?.hs;
  const before=here()===floor?document.querySelector("#scene-holder > svg #layer-mid [data-footstep-actor]")?.getAttribute("transform")?.match(/translate\(([^)]+)\)/)?.[1]:null;
  State.setFlag(M.key,s);
  RoomFeedback.clear();
  Rooms.render();Game.refreshHUD();moveWitness(before);
  if(focus){
   const nodes=document.querySelector("#scene-holder > svg #hotspots");
   const next=result==="follow"&&s.step===2?"fw-hold":result==="hold"?"fw-window":result==="open"?"fw-cross":focus;
   (nodes?.querySelector(`[data-hs="${next}"]`)??nodes?.querySelector('[data-hs="fw-step-0"]'))?.focus({preventScroll:true});
  }
  if(result==="rattle"){AudioM.error();RoomFeedback.show("The loose board clapped. The witness backed away.");}
  else if(result==="file"){AudioM.discover();State.logEvent("survey","Crossed the freight shutter with Nell’s help");read();}
  else {AudioM.woodCatch();if(result==="hold")RoomFeedback.show("“Go round. I’ll stay here.”");}
 }
 // In the gap between the attendance plates. Projection flares only below
 // their front edge so the hatch reads as floor hardware, not a fourth plate.
 const galleryHatch=`<g id="v_fw-entry">${p("M755 625h75l48 82H709Z","#191917","#171716",5)}
 ${p("M759 631h68l40 70H720Z","#524d3e","#81745c",3)}
 ${p("M763 637h61l34 57H729Z","url(#og-floor)","#302c27",3)}
 ${p("M748 663h91m-108 21h119M770 642l-3 10m48 34h14","none","#726658",1.6)}
 ${p("M778 676h31","none","#28231f",11)}
 ${p("M781 674q12-22 25 0","none","#b99a70",5)}
 ${p("M733 696h120","none","#958364",2)}
 ${disk(765,641,2.2,"#aa9472")}${disk(827,641,2.2,"#aa9472")}</g>`;
 const entryArt=()=>open()?galleryHatch:"";
 const entrySpot=hs=>open()?hit(hs,"entry",706,620,176,94,"Lift the freight stair hatch"): "";
 const frame=(key,x,to,opts={})=>{
  const a={x:x+10,y:192,width:132,height:320};
  return `<g data-wall-frame="${x},182,152,330">${RoomArt.threshold("fw-"+key,a,
   {arch:false,leaf:false,stone:opts.stone||"#72635b",receiving:to})}</g>`;
 };
 function witness(x,y,scale){
  return `<g data-footstep-actor transform="translate(${x} ${y}) scale(${scale})" role="img" aria-label="The witness">
   <ellipse cy="2" rx="41" ry="10" fill="#17191b" opacity=".84"/>
   ${p("M-24-130q-19 19-22 50l17 5 6-11-9 41 11 24h9L-17 0h17l7-27 4 27h19l-6-39 19-31-12-57-16-20-22 2Z","#413e3a","#242426",4)}
   ${p("M-23-121l29 24 22-25m-62 24 11 3m35 14 12 0m-46 40 44 6m-31-8 2-22m24 25-5-24","none","#756054",2.4)}
   ${p("M-23-144q-8-30 17-36 28-4 32 26l-4 18-13 3-7 12-15-7Z","#302a29","#232427",3)}
   ${p("M-15-153q0-7 21-8l12 8-6 19-13 8-10-8Z","#aaa18c","#52605b",2.3)}
   ${p("M-10-147l7 1m7 0 6-1m-12 14 9-1M-20-158q12-15 34-8","none","#544c49",2)}
   ${p("M-24-1h24m12 0h16","none","#93816b",2)}</g>`;
 }
 function floorArt(s,spot,passive){
  const paths=[
   {x:536,y:630},{x:812,y:630},{x:560,y:558},{x:788,y:558},
  ];
  const board=(i,{x,y})=>{
   const row=Math.floor(i/2),side=i%2,tight=M.lane(row,seed())===side,d=row===0?94:82;
   const f=tight?"#584d40":"#45423e";
   const art=p(`M${x-d} ${y+24}l21-45h${d*2-42}l21 45Z`,f,"#282628",4)+
    p(`M${x-d+12} ${y+10}l${d*2-28} 1m${-d*2+35} -16h${d*2-38}m-71 18 38 1`,"none","#948068",1.3)+
    (tight?[-.67,.67].map(off=>disk(x+d*off,y+13,4,"#c4a081")+p(`M${x+d*off-2} ${y+13}h4`,"none","#47382c",1.6)).join(""):
      p(`M${x-10} ${y-18}l-4 11 8 5-11 11 1 12m${-d+38} -1 3-5m${d*2-44} 4 3-6`,"none","#2a2928",2.8));
   return id("step-"+i,art,`data-footstep-tread="${tight?"bolted":"split"}"`);
  };
  const plateY=s.stayed?502:495;
  const plate=id("hold",p(`M863 ${plateY}h105l26 32H839Z`,"#6a6252","#29292a",4)+
   p(`M852 ${plateY+22}h130m-117-13h98m-74 0-8 11m28-11v11m23-11 8 11`,"none","#a59b7d",2),
   `data-footstep-plate="${s.stayed?"loaded":"up"}"`);
  const x=s.stayed?922:s.step===0?337:s.step===1?paths[M.lane(0,seed())].x:paths[2+M.lane(1,seed())].x;
  const y=s.stayed?523:s.step===0?552:s.step===1?630:558;
  let hot="";
  if(s.step<2)for(const n of [0,1]){
   const index=s.step*2+n,b=paths[index],secure=M.lane(s.step,seed())===n;
   hot+=hit(spot,"step-"+index,b.x-90,b.y-24,180,55,`Step on the ${secure?"board with screws":"split board"}`);
  }
  if(s.step===2&&!s.stayed)hot+=hit(spot,"hold",837,442,158,98,"Ask the witness to hold the loaded tread");
  const dimVent=p("M401 245h278v172H401Z","#413c36","#302c2b",5)+
   p("M415 259h251v144H415Z","#27282a","#6c5d50",3)+
   Array.from({length:8},(_,i)=>p(`M416 ${268+i*17}h249l-7 8H422Z`,i%2?"#5e574c":"#625a4e","#37332f",1.3)).join("")+
   p("M408 253h259m-258 157h263","none","#8a785f",2);
  const conduit=p("M322 218h71l17-23h398l35 25h61","none","#282729",10)+
   p("M322 216h72l17-23h398l35 25h60","none","#78685a",3);
  const chain=p(s.stayed?"M921 503V174h138":"M921 495q-19-180 0-321h138","none","#2b2827",8)+
   p(s.stayed?"M921 503V174h138":"M921 495q-19-180 0-321h138","none","#9a866a",2.4);
  const routes=frame("window",1000,passive?null:releaseRoom);
  return {art:routes+conduit+dimVent+chain+p("M408 521h583l79 175H327Z","#35322f","#2b2728",4)+
    paths.map((b,i)=>board(i,b)).join("")+
    paths.filter((b,i)=>M.lane(Math.floor(i/2),seed())===i%2).map(({x,y},i)=>
      `<g transform="translate(${x+i*7} ${y+2}) rotate(${i?7:-11})" opacity=".64">${p("M-6 9q-10-6-3-14l10-5 9 3-6 10-3 1-2 5Zm26-7q-10-6-3-13l10-5 9 3-6 10-3 1-2 4Z","#343e40")}
        ${p("M-9 4l12 2m15-9 12 2","none","#8c8979",1)}</g>`).join("")+plate+witness(x,y,s.step===1&&!s.stayed?.84:.93),
   hot:hot+hit(spot,"window",1001,189,150,324,"Go around to the freight release")};
 }
 function releaseArt(s,spot,passive){
  const pressed=s.stayed;
  const sight=id("sight",p("M352 233h248v166H352Z","#413b36","#272528",12)+
   p("M370 251h212v130H370Z","#292b2b","#8c7b66",4)+
   (pressed?`<svg x="370" y="251" width="212" height="130" viewBox="0 0 212 130" overflow="hidden">${witness(106,177,.8)}</svg>`:"")+
   p("M372 363l70-111m3 128 84-129","none","#849496",1.7)+
   p("M421 252v129m53-129v129m56-129v129","none","#59534d",3),
   `data-footstep-glass="${pressed?"witness":"empty"}"`);
  const chain=p(pressed?"M997 153H769v242H645":"M997 153H769v225q8 20-28 25l-96-8","none","#2c2c2b",7)+
   p(pressed?"M997 153H769v242H645":"M997 153H769v225q8 20-28 25l-96-8","none","#a38a67",2.5);
  const handle=id("release",p("M630 344h140v111H630Z","#55524c","#28272a",6)+
    p("M648 355h98m-91 12h85m-92 72h100","none","#9e846a",2)+
    p(s.released?"M680 407l55 22":"M680 407l52-30","none","#452c27",13)+
    p(s.released?"M680 404l55 22":"M680 404l52-30","none","#ab7655",8));
  const shutter=id("shutter",
   p("M919 127h155l13 18v34H908v-34Z","#443d37","#252326",5)+
   p("M918 148h160v21H918Z","#51473d","#826c54",2)+
   disk(920,155,3,"#b38c63")+disk(1071,155,3,"#b38c63")+
   p("M926 177v335m140-335v335","none","#4f473f",6)+
   `<defs><clipPath id="fw-shutter-tracks"><path d="M932 175h130v337H932Z"/></clipPath></defs><g clip-path="url(#fw-shutter-tracks)">`+
   (!s.released?p("M930 175h133v337H930Z","#514844","#272326",4)+
     Array.from({length:13},(_,i)=>p(`M935 ${194+i*24}h121`,"none",i%2?"#302a29":"#87735b",2.3)).join(""):"")+"</g>");
  return {art:frame("cross",920,s.released&&!passive?store:null)+shutter+sight+chain+handle,
   hot:s.released?hit(spot,"cross",923,191,146,321,"Pass beneath the freight shutter"):
    hit(spot,"release",622,340,161,120,"Pull the shutter release")};
 }
 function storeArt(s,spot){
  const table=FurnitureArt.table("fw-cart",{x:412,y:395,w:470,depth:64,splay:32,apron:20,floor:589,material:"oak",style:"workshop"});
  const boot=(x,y)=>`<g transform="translate(${x} ${y})">${p("M0-45q15-9 45-2l4 33 42 14 9 15-18 11-74-6-15-7Z","url(#fw-hide)","#272320",4)}
   ${p("M3 12l77 7 12-4M13-32l27 9m-26-1 27-9m-27 18 30 9m-29 1 29-11","none","#b5a086",2)}</g>`;
  const casework=p("M893 155h210v354H893Z","#473f36","#272427",5)+p("M906 204h184m-184 71h184m-184 71h184m-184 71h184","none","#9a8267",4)+
   [0,1,2,3].map(i=>p(`M${921+i*8} ${186+i*71}h${145-i*16}v17H${921+i*8}Z`,"#777062","#332f2c",2)).join("");
  return {art:casework+table+boot(491,432)+boot(658,415)+id("file",
    p("M621 459l46-45 95 13-32 42Z",s.filed?"#938b72":"#b69f77","#594335",2)+
    p("M650 449l24-23 65 8m-70-1 61 9m-68-3 46 8","none","#685343",2),
    `data-footstep-letter="${s.filed?"read":"unread"}"`),
   hot:hit(spot,"file",604,391,172,86,s.filed?"Read Nell’s letter again":"Read the letter between the two boots")};
 }
 function scene(hs,r=here(),passive=false){
  const s=get(),spot=passive?()=>"":hs,q=Settings.get("quality");
  const source=r===floor?home:r===releaseRoom?floor:releaseRoom;
  const current=r===floor?floorArt(s,spot,passive):r===releaseRoom?releaseArt(s,spot,passive):storeArt(s,spot);
  const tone=r===floor?"#676052":r===releaseRoom?"#555654":"#514039";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-footstep-room="${r}" data-door-wall="99,72,1181,512">
   <defs><linearGradient id="fw-wall" x2="12%" y2="100%"><stop stop-color="${tone}"/><stop offset="1" stop-color="#2b2a2a"/></linearGradient>
    <linearGradient id="fw-floor" x2="0%" y2="100%"><stop stop-color="#4d413b"/><stop offset="1" stop-color="#2a2627"/></linearGradient>
    <linearGradient id="fw-hide" x2="23%" y2="94%"><stop stop-color="#766250"/><stop offset=".52" stop-color="#503e35"/><stop offset="1" stop-color="#2e2425"/></linearGradient></defs>
   <g id="layer-back"><rect width="1280" height="720" fill="#27262a"/>
   ${p("M99 72h1082v440H99Z","url(#fw-wall)")}${q==="low"?"":DoorwayView.wall({x:99,y:72,width:1082,height:440},"fw-wall-grain",q)}
   ${p("M99 512h1082l99 208H0Z","url(#fw-floor)")}${p("M99 503h1082m-1082 10h1082M69 574h1142M39 641h1202m-958-129-101 208m268-208-47 208m409-208 48 208m120-208 118 208","none","#282326",3)}
   ${FixtureLight.hang("fw-practical",r===store?654:640,149,{roof:32,wide:.82,enamel:"#63594c",spill:[680,486,373]})}</g>
   <g id="layer-mid">${frame("back",154,passive?null:source)}${current.art}</g><g id="layer-front"></g>
   <g id="hotspots">${hit(spot,"back",154,181,152,333,r===floor?"Return to the Watch Gallery":r===releaseRoom?"Return to the freight floor":"Return to the freight release")}${current.hot}</g></svg>`;
 }
 const step=i=>{if(get().step===Math.floor(i/2))act("step",i%2);};
 const actions={"fw-entry":()=>go(floor),"fw-window":()=>go(releaseRoom),"fw-cross":()=>go(store),
  "fw-back":()=>go(here()===floor?home:here()===releaseRoom?floor:releaseRoom),
  "fw-step-0":()=>step(0),"fw-step-1":()=>step(1),"fw-step-2":()=>step(2),"fw-step-3":()=>step(3),
  "fw-hold":()=>act("hold"),"fw-release":()=>act("release"),"fw-file":()=>act("file")};
 function objective(){
  if(!M.owns(here()))return null;
  const s=get();
  if(s.filed)return null;
  if(here()===floor)return s.stayed?"Go around to the freight release":"Help the witness across the floor";
  if(here()===releaseRoom)return s.released?"Pass beneath the shutter":"Release the shutter while the witness holds the tread";
  return "Read the letter beside the boots";
 }
 return {actions,owns:M.owns,open,link,entryArt,entrySpot,scene,objective,hints,listed:()=>open()?[floor,releaseRoom,store]:[]};
})(FootstepWitness);
