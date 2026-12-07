"use strict";
const StoneStayedRoom=(M=>{
 const {room:R}=M, here=()=>State.get().room, seed=()=>M.edition(State.get().counts.code);
 const state=()=>M.restore(seed(),State.flag(M.key));
 const enabled=()=>State.flag("fullSurvey")===true&&State.flag("chalk-yard")?.filed===true;
 const owns=r=>[R.cutaway,R.bench,R.refuge].includes(r);
 const linked=(a,b)=>M.routes(a,b,enabled(),state(),seed());
 const ready=()=>!Rooms.transitioning()&&!Popups.count();
 const path=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const group=(id,art,attrs="")=>`<g id="v_ss-${id}" ${attrs}>${art}</g>`;
 const hit=(h,id,x,y,w,z,label)=>h("ss-"+id,x,y,w,z,label,"v_ss-"+id);
 const hatch=()=>enabled()?group("entry",
  path("M1002 516h95l54 105H968Z","#231e1a","#161816",5)+
  path("M1004 523h90l46 92H978Z","#595047","#83745e",3)+
  path("M1011 531h79l37 75H990Z","#3e4038","#211f1c",3)+
  path("M998 576h112m-105-20h95","none","#706757",2)+
  path("M1040 582h27","none","#181a17",10)+path("M1041 579q12-19 25 0","none","#b6986b",5)+
  path("M1001 606h117","none","#9a7e52",2)):"";
 const entry=h=>enabled()?hit(h,"entry",964,515,191,111,"Lift the shelter’s stone hatch"):"";
 const shape=[
  "M-42-23h23l9 14h20l9-14h23v46h-84Z",
  "M-42-22h22q20 32 40 0h22v44h-84Z",
  "M-42-22h26v16h32v-16h26v44h-84Z"
 ];
 const specs=(q)=>q==="low"?"":"url(#ss-iron)";
 const block=(id,n,x,y,k=1,seated=false)=>{
  const detail=Settings.get("quality")!=="low";
  return `<g transform="translate(${x} ${y}) scale(${k})">`+
   path(shape[id],"#51493d","#2d2823",3).replace("/>",' transform="translate(0 5)"/>')+
   path(shape[id],seated?"#928270":"#a29683","#2d2823",3)+
   (detail?path(shape[id],"url(#ss-stone)","#cec1ac",1).replace("/>",' opacity=".42"/>'):"")+
   path(`M${n===0?-35:25} 3h10v12h-10Z`,"#4e493e","#302f28",1.4)+
   path("M-39 21h78m-73-34 17-3m42 29 8-7m-28 9h9","none","#716254",1.5)+"</g>";
 };
 const frame=(id,x,to)=>`<g data-wall-frame="${x},159,172,334">`+
   RoomArt.threshold("ss-"+id,{x:x+6,y:165,width:160,height:328},{arch:false,leaf:false,stone:"#615448",receiving:to})+"</g>";
 const info=["Smeaton’s lighthouse stood on stone joints cut to hold each other, not loose blocks pressed together.",
  "This is my model, not his. Find the edges that hold under a wash. I’ve left the names on the side that stays dry. — Mara"];
 const proof=["Folks called it a cellar. It was the only room you could hear your own breathing in.",
  "Etta. Nell. The House kept the boots and the blankets, but it didn’t get these names. — Mara"];
 function paper(name,lines,id){
  const body=document.createElement("div");
  for(const line of lines){const p=document.createElement("p");p.textContent=line;body.append(p);}
  body.append(FieldNotebook.excerptButton(M.key+":"+id,name,lines));
  Popups.open({title:name,bodyEl:body});
 }
 function cut(e,h,passive){
  const clue=`<g role="img" aria-label="Cutaway: two stone profiles meet with their corner cuts opposite each other, under a vertical pin.">`+
   path("M366 185h535v268H366Z","#524437","#302720",9)+
   path("M384 204h493v230H384Z","#a68d70","#63513f",3)+
   block(e.pockets[0],e.notches[0],548,333,1.37,true)+block(e.pockets[1],e.notches[1],706,333,1.37,true)+
   path("M619 232h18v105h-18Z","#797167","#4c4136",2)+
   path("M584 271h89m-45-14v-19m0 130v26","none","#625745",2)+
   path("M399 223h83m274 173h99","none","#715a43",2)+"</g>";
  return {art:frame("forward",980,passive?null:R.bench)+clue+
   group("paper",path("M480 491l79-17 104 30-61 48-119-20Z","#a99577","#574535",3)+path("M505 507l53-15 66 15m-104 9 67 12","none","#725d50",2)),
   hot:hit(h,"forward",979,160,172,334,"Enter the stone bench room")+hit(h,"paper",477,472,191,82,"Read Mara’s cutaway page")};
 }
 function bench(e,s,h,passive){
  const tray=FurnitureArt.table("ss-stone-table",{x:358,y:552,w:598,depth:51,splay:14,apron:15,floor:668,material:"oak",style:"workshop"});
  const quality=Settings.get("quality"),photographic=specs(quality);
  const cover=path("M378 262h534l34 289H348Z","#554e47","#312a27",6)+path("M393 274h502l31 263H371Z","#606255","#9b9278",3)+
   (photographic?path("M397 278h495l28 255H378Z",photographic).replace("/>",' opacity=".24"/>'):"")+
   path("M388 351q196-12 308-5t193-19M387 460l105-1m293-103 99 8m-504 167 82 2m357-2 94-11","none","#88816e",1.3);
  const tie=path("M485 438h266l-8 27H490Z",s.pin?"#8b765a":"#3e3b32","#302e27",3)+
   path("M501 446h228m-115 5h23","none",s.pin?"#c6a97b":"#6f6454",2);
  const seats=e.pockets.map((type,i)=>{
   const x=533+i*166, y=404,style=s.seated[i]===null?"open":"seated";
   const mark=e.notches[i]===0?x-38:x+23;
   return group("fit-"+i,path(`M${x-62} 357h124v80h-124Z`,"#423f36","#918674",3)+
    (style==="open"?`<g transform="translate(${x} ${y}) scale(1.16)">${path(shape[type],"#272d28","#97816d",2.5)}</g>`+
     path(`M${mark} 408h12v16h-12Z`,"#867058"):block(type,e.notches[i],x,y,1.12,true)),`data-ss-seat="${style}"`);
  }).join("");
  const tiles=e.tiles.map(tile=>{
   const i=tile.id,x=480+i*152, raised=s.selected===i;
   return group("tile-"+i,path(`M${x-58} 478h116l8 67h-132Z`,raised?"#766853":"#47433b","#534a3f",3)+
    (s.seated.includes(i)?"":block(i,tile.notch^Number(s.rotated[i]),x,raised?492:512,.95)),`data-ss-piece="${i}"`);
  }).join("");
  const pin=group("pin",path(s.pin?"M619 302h15v119h-15Z":"M619 253h15v121h-15Z","#847862","#3e372c",3)+
   path(s.pin?"M614 307h26":"M611 261h30","none","#c09c68",7),`data-ss-pin="${s.pin}"`);
  const turn=group("flip",path("M827 457h55v66h-55Z","#4f493d","#38332c",3)+path("M841 493a14 12 0 1 1 21 7m-9-6 9 6-7 8","none","#a98d63",3));
  const water=group("water",path("M385 346v-92h74v20h-54v72Z","#69614e","#32312a",4)+
   path("M422 254v-23m-18 0h32","none","#b48b59",6)+
   path("M405 277h43l17 14m-67 11v23","none","#9e8a70",2));
  const manifold=path("M452 274h157q23 0 23 15v18m0-18q0-15 28-15h84","none","#403931",7)+
   path("M452 274h157q23 0 23 15v18m0-18q0-15 28-15h84","none","#90806a",2);
  const troughs=[0,1].map(i=>{
   const x=485+i*222,wet=s.washed&&i!==e.side;
   const ripple=wet&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches?
    `<path d="M${x-40} 317q27-7 72 0" fill="none" stroke="#6e9d92" stroke-width="2" stroke-dasharray="7 10" opacity=".63"><animate attributeName="stroke-dashoffset" values="17;0" dur="1s" repeatCount="indefinite"/></path>`:"";
   return group("follow-"+i,path(`M${x-58} 285h116l-7 44h-103Z`,wet?"#384f47":"#837b64","#394037",3)+
    (wet?path(`M${x-44} 301h74m-43 7h47m-75 7h66`,"none","#8bb4a8",2.3):path(`M${x-37} 305h19m7 0h43`,"none","#c0ae86",1.6))+ripple,`data-ss-wet="${wet}"`);
  }).join("");
  let hot="";
  if(!s.dry){
   for(let i=0;i<3;i++)if(!s.pin&&!s.seated.includes(i))hot+=hit(h,"tile-"+i,421+i*152,467,120,81,`Pick up the ${M.shapes[i]} stone`);
   for(let i=0;i<2;i++)if(!s.pin)hot+=hit(h,"fit-"+i,468+i*166,348,126,94,`Fit the stone to the ${i?"right":"left"} recess`);
   if(!s.pin&&s.selected!==null)hot+=hit(h,"flip",815,446,79,92,"Turn the stone over");
   if(!s.washed)hot+=hit(h,"pin",606,237,71,179,s.pin?"Raise the pin":"Lower the pin");
   if(s.pin&&!s.washed)hot+=hit(h,"water",366,211,99,135,"Turn the wash valve");
   if(s.washed)for(let i=0;i<2;i++)hot+=hit(h,"follow-"+i,422+i*222,277,126,67,`Follow the ${i===e.side?"dry":"wet"} ${i?"right":"left"} trough`);
  }
  if(s.dry)hot+=hit(h,"out",977,160,175,334,"Enter the dry refuge");
  return {art:tray+cover+tie+manifold+water+troughs+seats+tiles+pin+(!s.pin?turn:"")+
   (s.dry?frame("out",979,passive?null:R.refuge):
    path("M984 167h161v326H984Z","#3b3e35","#2c2b25",5)+path("M994 178h140v303H994Z","#525044","#645b4b",3)+
    path("M994 240h138m-138 64h138m-138 57h138m-138 57h138M1052 177v63m32 0v64m-47 1v56m58 0v58m-32 0v62","none","#39362f",3)+
    path("M1000 274l21 10-12 31 18 18 1 42","none","#74604e",2)),hot};
 }
 function refuge(s,h){
  const shelf=FurnitureArt.table("ss-refuge-shelf",{x:412,y:532,w:489,depth:65,splay:12,apron:14,floor:653,material:"oak",style:"workshop"});
  return {art:shelf+
   path("M456 203h397v288H456Z","#333534","#272623",7)+path("M481 226h342v247H481Z","#464a40","#6d6151",4)+
   path("M495 450h315v24H495Z","#634e3d","#312923",3)+
   group("proof",path("M559 460l42-52 142 8-32 52Z",s.proof?"#8e7c67":"#c4a785","#594737",3)+
    path("M608 427l82 5m-94 8 91 5m-99 10 75 2","none","#786049",2)),
   hot:hit(h,"proof",553,405,196,85,s.proof?"Read Mara’s refuge names again":"Read the dry refuge names")};
 }
 function scene(h,r=here(),passive=false){
  const e=seed(),s=state(),q=Settings.get("quality"),spot=passive?()=>"":h;
  const from=r===R.cutaway?R.home:r===R.bench?R.cutaway:R.bench;
  const pane=r===R.cutaway?cut(e,spot,passive):r===R.bench?bench(e,s,spot,passive):refuge(s,spot);
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-stone-stayed="${r}" data-door-wall="92,62,1188,493">
   <defs><linearGradient id="ss-wall" x2="0%" y2="100%"><stop stop-color="#544b41"/><stop offset="1" stop-color="#373a34"/></linearGradient>
   <linearGradient id="ss-floor" x2="0%" y2="100%"><stop stop-color="#584b40"/><stop offset="1" stop-color="#2f2b27"/></linearGradient>
   ${q==="low"?"":`<pattern id="ss-stone" patternUnits="userSpaceOnUse" width="112" height="112"><image href="assets/textures/basement-security/masonry.webp" width="112" height="112"/></pattern><pattern id="ss-iron" patternUnits="userSpaceOnUse" width="183" height="183"><image href="art/reel-cabinet/cast-iron-${q==="high"?"high":"medium"}.webp" width="183" height="183"/></pattern>`}
   </defs><g id="layer-back"><rect width="1280" height="720" fill="#272a28"/>
   ${path("M92 62h1096v431H92Z","url(#ss-wall)")}${q==="low"?"":DoorwayView.wall({x:92,y:62,width:1096,height:431},"ss-storm-store",q)}
   ${path("M92 493h1096l92 227H0Z","url(#ss-floor)")}${path("M92 492h1096M55 585h1170M21 670h1238M290 493 199 720m324-227-33 227m264-227 39 227m202-227 101 227","none","#302a27",4)}
   ${FixtureLight.hang("ss-hood",638,146,{roof:58,wide:1,enamel:"#5e5642",spill:[630,473,398]})}
   </g><g id="layer-mid">${frame("back",150,passive?null:from)}${pane.art}</g><g id="layer-front"></g>
   <g id="hotspots">${hit(spot,"back",149,158,174,336,"Return to the previous room")}${pane.hot}</g></svg>`;
 }
 function go(dest){if(ready()&&linked(here(),dest)){AudioM.creakDoor();Rooms.goto(dest);}}
 function act(verb,arg){
  if(!ready())return;
  const {s,why}=M.act(seed(),state(),here(),verb,arg);
  if(!why)return;
  const focus=document.activeElement?.dataset?.hs;
  State.setFlag(M.key,s);RoomFeedback.clear();Rooms.render();Game.refreshHUD();
  const next=why==="dry-way"?"ss-out":why==="wet-line"?"ss-follow-0":why==="turn"?"ss-fit-0":focus;
  if(next)document.querySelector(`#scene-holder > svg #hotspots [data-hs="${next}"]`)?.focus({preventScroll:true});
  if(why==="snag")RoomFeedback.show("The cut catches on the edge.");
  if(why==="misaligned")RoomFeedback.show("The pin can’t pass through yet.");
  if(why==="drip")RoomFeedback.show("Water ran through that side.");
  if(why==="kept"){AudioM.discover();State.logEvent("survey","Found the dry refuge names");paper("THE REFUGE NAMES",proof,"proof");}
  else if(why==="dry-way")AudioM.unlock();
  else AudioM.woodCatch();
 }
 const actions={"ss-entry":()=>go(R.cutaway),"ss-forward":()=>go(R.bench),"ss-out":()=>go(R.refuge),
  "ss-back":()=>go(here()===R.cutaway?R.home:here()===R.bench?R.cutaway:R.bench),
  "ss-paper":()=>{if(ready())paper("THE STONE CUTAWAY",info,"cutaway");},
  "ss-proof":()=>{if(ready()){if(state().proof)paper("THE REFUGE NAMES",proof,"proof");else act("evidence");}},
  "ss-flip":()=>act("flip"),"ss-pin":()=>act("pin"),"ss-water":()=>act("water"),
  ...Object.fromEntries([0,1,2].map(i=>["ss-tile-"+i,()=>act("choose",i)])),
  ...Object.fromEntries([0,1].flatMap(i=>[["ss-fit-"+i,()=>act("fit",i)],["ss-follow-"+i,()=>act("follow",i)]]))};
 const hints=["Match the cutaway’s stone outlines and corner cuts. Turn a stone over to move its cut.",
  "The pin drops after both stones sit flush. Wash both sides with the valve.",
  "Follow the trough that stays dry. The way back stays open."];
 const objective=()=>owns(here())&&!state().proof?(here()===R.cutaway?"Look at the two joints":here()===R.bench?"Find the side that stays dry":"Read the refuge names"):null;
 return {enabled,owns,linked,listed:()=>enabled()?[R.cutaway,R.bench,R.refuge]:[],actions,hatch,entry,scene,objective,hints};
})(StoneStayed);
