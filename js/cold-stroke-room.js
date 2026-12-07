"use strict";
const ColdStrokeRoom=(M=>{
 const {room:R,key}=M,owns=r=>[R.gallery,R.bench,R.shed].includes(r);
 const here=()=>State.get().room,seed=()=>State.get().counts.code,get=()=>M.restore(State.flag(key));
 const open=()=>HoistRoom.enabled()&&HoistRoom.done(),link=(a,b)=>M.links(a,b,open(),get());
 const ready=()=>!Rooms.transitioning()&&!Popups.count();
 const go=r=>{if(ready()&&link(here(),r)){AudioM.creakDoor();Rooms.goto(r);}};
 const words=["1769: do not cool the working cylinder. Let its steam cool in a separate vessel.",
  "Mara’s pencil in the margin: if the house has copied the return, follow the one that still moves the little vane."];
 const proof=["They stamped the false return OPEN. The rod on that side never moved.",
  "I kept the fine beam hot until the last cage rose. By then there was nobody at the top to count us. — Mara"];
 const hints=["Look at the two chambers on the workshop drawing. The cylinder stays hot; the glass vessel on its own stand takes the cold.",
  "The catch in the Drawing Store keeps the exhibit’s return rod in its guide.",
  "The real return spins the paper vane. Watch which side it moves to after the first stroke."];
 const p=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const g=(id,body,attr="")=>`<g id="v_cs-${id}" ${attr}>${body}</g>`;
 const hit=(h,k,x,y,w,height,label)=>h("cs-"+k,x,y,w,height,label,"v_cs-"+k);
 function paper(title,lines,slug){
  const body=document.createElement("div");
  for(const line of lines){const e=document.createElement("p");e.textContent=line;body.append(e);}
  body.append(FieldNotebook.excerptButton("cold-stroke:"+slug,title,lines));
  Popups.open({title,bodyEl:body});
 }
 const homeArt=()=>open()?g("entry",p("M770 534h121l47 58H718Z","#423630","#252327",6)+
  p("M774 543h111l34 44H737Z","#57473d","#9a7b5c",3)+
  p("M758 561h142m-150 13h160m-113-24q12-11 25 0v4h-25Z","none","#b3916c",2.5)):"";
 const homeSpot=h=>open()?hit(h,"entry",721,531,214,64,"Lift the hatch beneath the ledger bench"):"";
 function frame(id,x,to){
  return `<g data-wall-frame="${x},184,156,332">`+
   RoomArt.threshold("cs-"+id,{x:x+10,y:194,width:136,height:322},{arch:false,leaf:false,stone:"#7b6c60",receiving:to})+"</g>";
 }
 function diagram(s,h,passive){
  const sketch=g("chart",
   p("M388 145h511v261H388Z","#5f514b","#342e2d",8)+p("M409 165h469v224H409Z","#aa9c7c","#705843",4)+
   p("M462 210h116v112H462Zm13 26h89m-49-26v-20m-45 124h101m-40-89 6 10-6 10 6 10","none","#684e46",4)+
   p("M575 261h78l37-23h47","none","#775c51",6)+
   p("M753 225q29-14 64 0v83q-31 15-63 0Z","none","#506b69",5)+
   p("M769 251l-5 8 5 8 5-8Zm19 16-6 9 6 9 6-9Zm16-23-5 8 5 8 5-8Z","#586e67")+
   p("M466 354h361m-351 10h341","none","#8b7966",2)+
   '<text x="478" y="191" fill="#564641" font-size="18" font-family="serif">1769</text>',
   'role="img" aria-label="Workshop sketch marked 1769: a warm cylinder on the left and a separate cold glass vessel on the right"');
  const catchPlate=g("catch",p("M553 435h165l24 40H532Z","#6b5848","#322c2b",4)+
   p(s.pinned?"M597 449h83v12h-83Z":"M597 450l42-25 41 24Z","#b49169","#4b3b34",4)+
   p("M620 462h36","none","#352b2a",5),`data-engine-catch="${s.pinned?"seated":"loose"}"`);
  return {art:frame("forward",973,passive?null:R.bench)+sketch+catchPlate,
   hot:hit(h,"chart",389,145,512,265,"Read the workshop drawing")+
    (!s.open?hit(h,"catch",529,414,218,72,s.pinned?"Raise the return catch":"Seat the catch in the rod guide"):"")+
    hit(h,"forward",973,185,156,331,"Walk around to the desk engine")};
 }
 function instrument(s,h,passive){
  const real=M.show(seed(),s.runs),cycle=s.open?.96:s.runs===1?.5:0,q=Settings.get("quality");
  const table=FurnitureArt.table("cs-exhibit",{x:303,y:496,w:647,depth:48,splay:17,apron:16,floor:650,material:"oak",style:"workshop"});
  const exhibit=`<g transform="translate(301 165)" data-cs-picture>${ColdStrokeArt.art({cycle,mode:s.mode||"jacket",returnSide:s.hose,real,latched:s.pinned,level:q,inset:true})}</g>`;
  const discharge=[0,1].map(i=>{
   const y=248+i*86,selected=s.hose===i,truth=real===i;
   return g("hose-"+i,p(`M796 ${y}h102l20 10-20 17H796Z`,"#393635","#6d6458",2.8)+
    p(`M806 ${y+12}h78l12-6`,"none",selected?"#b09b76":"#605951",3)+
    p(truth?`M847 ${y+8}q14-12 28-4l-7 8-6-4-7 8Z`:`M847 ${y+6}h27v6h-27Z`,
      truth?"#d1b696":"#736758","#51433a",1),
    `data-cs-vane="${truth?"moving":"still"}" data-cs-selected="${selected}"`);
  }).join("");
  const valve=(i,name)=>g("valve-"+i,p(`M${441+i*135} 550h111l12 36H${427+i*135}Z`,
   s.mode===name?"#907557":"#5a4e43","#3f312d",3)+p(i===0?"M480 580v-21h30v21Zm6-7h18m-9-13v-6":
   "M624 562q10-5 24 0v14q-10 7-24 0Zm9 0-2 8 5 4","none","#d7bc93",2.4),
   `data-cs-valve="${name}" data-cs-selected="${s.mode===name}"`);
  const crank=g("cycle",p("M774 537h119l16 45H755Z","#514438","#302925",4)+p(s.runs===0?"M809 561l46-13":"M809 555l47 15","none","#b2936d",8)+p("M799 552h15l5 10-7 9h-14Z","#726957","#332c28",3));
  const cage=frame("cross",968,s.open&&!passive?R.shed:null);
  const grilleTop=s.open?159:215,grilleBottom=s.open?201:509;
  const grille=p("M972 133h146l15 23v53H958v-53Z","#4b4844","#302c2a",5)+
   p("M967 163h157v29H967Z","#555550","#88745e",2.6)+
   p("M990 211v303m110-303v303","none","#6b6357",5)+
   `<g data-cs-cage="${s.open?"raised":"closed"}">`+
   (s.open?"":Array.from({length:8},(_,i)=>p(`M${997+14*i} ${grilleTop}V${grilleBottom}`,"none","#857967",4)).join(""))+
    p(`M990 ${grilleTop}h110m-110 ${grilleBottom-grilleTop}h110`,"none","#87745d",6)+"</g>";
  const hardware=p("M813 369v-90l-9-9h-14m25 114v-17l-9-12h-16","none","#2d2a29",10)+
   p("M813 369v-90l-9-9h-14m25 114v-17l-9-12h-16","none","#88765f",3.5)+
   p("M428 541h470v56H424Z","#483931","#2a2524",4)+p("M437 593h450m-450-45h456","none","#806450",2);
  const modes=["jacket","separate"];
  return {art:cage+grille+table+exhibit+hardware+discharge+modes.map((m,i)=>valve(i,m)).join("")+crank,
   hot:s.open?hit(h,"cross",967,177,158,343,"Enter the model cage stores"):
    [0,1].map(i=>hit(h,"hose-"+i,792,238+i*86,130,52,(i?"Lower":"Upper")+(real===i?" return: paper vane lifts":" return: paper vane stays flat"))).join("")+
    modes.map((n,i)=>hit(h,"valve-"+i,430+i*135,540,118,54,n==="jacket"?"Cool the working cylinder":"Cool the separate glass vessel")).join("")+
    hit(h,"cycle",757,520,154,80,"Turn the model through one stroke")};
 }
 function archive(s,h){
  const work=FurnitureArt.table("cs-proof",{x:384,y:406,w:492,depth:60,splay:19,apron:12,floor:619,material:"oak",style:"workshop"});
  const chest=p("M551 348h220l49 93H503Z","#433a33","#2f2927",6)+p("M523 417l40-63h193l27 63Z","#332d29","#a18a6d",3)+
   p("M543 432h251m-247 9h242","none","#877057",2);
  const slip=g("proof",p("M583 422l52-51 102 17-25 46Z",s.proof?"#9f8f78":"#c2a77e","#594b3e",3)+
   p("M620 416l25-32 69 13m-83 10 69 14m-59-18 63 12","none","#765643",2),`data-cs-proof="${s.proof}"`);
  return {art:work+chest+slip,hot:hit(h,"proof",539,350,226,94,s.proof?"Read Mara’s note again":"Read what Mara wrote beneath the model")};
 }
 function scene(h,r=here(),passive=false){
  const s=get(),h2=passive?()=>"":h,q=Settings.get("quality");
  const current=r===R.gallery?diagram(s,h2,passive):r===R.bench?instrument(s,h2,passive):archive(s,h2);
  const previous=r===R.gallery?R.home:r===R.bench?R.gallery:R.bench;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-cold-stroke="${r}" data-door-wall="90,70,1190,516">
   <defs><linearGradient id="cs-room" x2="9%" y2="100%"><stop stop-color="${r===R.bench?"#556263":"#65584f"}"/><stop offset="1" stop-color="#333132"/></linearGradient>
   <linearGradient id="cs-floor" x2="0%" y2="100%"><stop stop-color="#5a5248"/><stop offset="1" stop-color="#252327"/></linearGradient></defs>
   <g id="layer-back"><rect width="1280" height="720" fill="#25262b"/>
   ${p("M90 70h1100v446H90Z","url(#cs-room)")}${q==="low"?"":DoorwayView.wall({x:90,y:70,width:1100,height:446},"cs-patina",q)}
   ${p("M90 516h1100l90 204H0Z","url(#cs-floor)")}${p("M90 509h1100m-1100 10h1100M64 582h1148M27 661h1221m-942-145-74 204m277-204-38 204m309-204 53 204m145-204 101 204","none","#302a28",3)}
   ${FixtureLight.hang("cs-light",r===R.bench?612:635,147,{roof:34,wide:.88,enamel:"#54554d",spill:[628,446,460]})}</g>
   <g id="layer-mid">${frame("back",151,passive?null:previous)}${current.art}</g><g id="layer-front"></g>
   <g id="hotspots">${hit(h2,"back",150,182,158,338,r===R.gallery?"Return to the Porter’s Ledger":r===R.bench?"Return to the drawing store":"Return to the desk engine")}${current.hot}</g>
  </svg>`;
 }
 function update(op,n){
  if(!ready()||!owns(here()))return;
  const old=get();
  if(here()===R.shed&&op==="proof"&&old.proof){paper("MARA’S WORKS NOTE",proof,"works-note");return;}
  const {s,why}=M.act(old,here(),op,n,seed());
  if(!why)return;
  const el=document.activeElement?.dataset?.hs;
  const next=why==="lift"?"cs-cross":el;
  State.setFlag(key,s);RoomFeedback.clear();Rooms.render();Game.refreshHUD();
  if(next)document.querySelector(`#scene-holder > svg #hotspots [data-hs="${next}"]`)?.focus({preventScroll:true});
  const lines={scrape:"The return rod jumps out of its guide.",empty:"Neither side is ready yet.", "cold-cylinder":"The large cylinder fogs and loses its stroke.",
   "ghost-return":"The flat vane never moved.", "first-stroke":"The small vessel fogs. The moving vane switches sides."};
  if(lines[why])RoomFeedback.show(lines[why]);
  if(op==="cycle"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
   const moving=document.querySelector("#scene-holder > svg #layer-mid [data-cs-rocker]");
   if(why==="first-stroke"||why==="lift")moving?.animate([{transform:"rotate(-5deg)"},{transform:"rotate(2deg)",offset:.51},{transform:"rotate(0deg)"}],{duration:420,easing:"ease-out"});
   else if(why!=="empty")moving?.animate([{transform:"rotate(0deg)"},{transform:"rotate(-2deg)",offset:.48},{transform:"rotate(0deg)"}],{duration:220});
  }
  if(why==="read"){AudioM.discover();State.logEvent("survey","Kept Mara’s note from the model cage stores");paper("MARA’S WORKS NOTE",proof,"works-note");}
  else if(why==="lift")AudioM.unlock();
  else AudioM.woodCatch();
 }
 const actions={"cs-entry":()=>go(R.gallery),"cs-forward":()=>go(R.bench),"cs-cross":()=>go(R.shed),
  "cs-back":()=>go(here()===R.shed?R.bench:here()===R.bench?R.gallery:R.home),
  "cs-chart":()=>{if(ready()&&here()===R.gallery)paper("THE SEPARATE VESSEL",words,"drawing");},
  "cs-catch":()=>update("clip"),"cs-hose-0":()=>update("hose",0),"cs-hose-1":()=>update("hose",1),
  "cs-valve-0":()=>update("mode","jacket"),"cs-valve-1":()=>update("mode","separate"),
  "cs-cycle":()=>update("cycle"),"cs-proof":()=>update("proof")};
 const objective=()=>owns(here())&&!get().proof?(here()===R.gallery?"Look for the working drawing":here()===R.bench?"Make the model carry a full return":"Read the note below the model") : null;
 return {actions,open,owns,link,scene,homeArt,homeSpot,objective,hints,listed:()=>open()?[R.gallery,R.bench,R.shed]:[]};
})(ColdStroke);
