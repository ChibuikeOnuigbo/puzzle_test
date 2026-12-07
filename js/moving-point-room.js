"use strict";
const MovingPointRoom=(M=>{
 const {home,studio,telescope,niche}=M,here=()=>State.get().room,e=()=>M.edition(State.get().counts.code);
 const get=()=>M.restore(e(),State.flag(M.key));
 const open=()=>State.flag("fullSurvey")===true&&State.flag("atticTruth")===true;
 const linked=(a,b)=>M.routes(a,b,open(),get());
 const ready=()=>!Rooms.transitioning()&&!Popups.count();
 const go=r=>{if(ready()&&linked(here(),r)){AudioM.creakDoor();Rooms.goto(r);}};
 const p=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const c=(x,y,r,f,s="none",w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const g=(key,body,tag="")=>`<g id="v_mp-${key}" ${tag}>${body}</g>`;
 const h=(fn,key,x,y,w,z,label)=>fn("mp-"+key,x,y,w,z,label,"v_mp-"+key);
 const lips=["Cross","Ring","Bar","Loop"];
 const note=["When Herschel compared the curious point with the nearby stars in 1781, he first took it for a comet.",
  "There’s a point in the house’s plates like that. It isn’t one of our fixed lamps. Keep both exposures, then turn the roof instrument toward where the point went. — Mara"];
 const proof=["Something outside kept returning to the same stretch of roof. It never appeared on the house’s attendance strip.",
  "I marked it by comparison. A spot can be painted onto a plate, but a painted spot can’t move between two otherwise matching skies. — Mara"];
 const hints=["The two glasses need to share their three fixed marks before you pin them. Turn the top plate or move it one notch.",
  "When the marks line up, only one study point has two positions. Its name is a shape you can see on the roof telescope.",
  "Aim the instrument at the newer position of the point that moved. The ordinary ladder back stays open."];
 function read(title,lines,id){
  const body=document.createElement("div");
  for(const line of lines){const para=document.createElement("p");para.textContent=line;body.append(para);}
  body.append(FieldNotebook.excerptButton("moving-point:"+id,title,lines));
  Popups.open({title,bodyEl:body});
 }
 // The Attic floor starts at y=600. Leave the ordinary ladder (x=1150+) clear.
 const entryArt=()=>open()?g("entry",
  p("M986 602h109l44 88H949Z","#171312","#100e0c",4)+
  p("M990 607h102l39 77H956Z","#453729","#6b5340",3)+
  p("M995 614h93l31 62H967Z","#493d33","#211b17",4)+
  p("M985 637h115m-128 20h138","none","#292019",2)+
  p("M992 617l-3 7 28-3m82 32-17-3m14 21h-27","none","#73614d",1.5)+
  p("M1029 652q10-13 31-2","none","#241d16",10)+
  p("M1030 648q11-25 29-1","none","#b49b76",6)+
  p("M1034 642l3 2m2-7 3 2m3-2 2 3m4-1 1 3","none","#725c45",1.4)+
  c(1030,650,4,"#716051","#2c241c")+c(1060,650,4,"#716051","#2c241c")):"";
 // A small spill from the workroom below: this stays behind the floor edge and
 // lights only the neighbouring boards when the torch is pointed elsewhere.
 const entrySpill=()=>open()?'<defs><linearGradient id="mp-sill-spill" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#9a7647" stop-opacity=".2"/><stop offset="1" stop-color="#9a7647" stop-opacity="0"/></linearGradient></defs>'+
  '<g aria-hidden="true" data-mp-sill="true">'+
  p("M971 677h145l5 15H957Z","url(#mp-sill-spill)")+
  p("M975 676h138","none","#9d784d",2).replace("/>",' opacity=".32"/>')+'</g>':"";
 const entryHit=fn=>open()?h(fn,"entry",947,599,193,94,"Lift the roof workroom hatch"):"";
 const starGlyph=(i,x,y,ink)=>`<g transform="translate(${x} ${y})">`+
  [p("M-8 0H8M0-8V8","none",ink,2),c(0,0,7,"none",ink,2),
   p("M-8 2H8m-13-5h10","none",ink,2),p("M-6 4q-2-9 4-10 10 0 8 5-1 6-5 5Z","none",ink,2)][i]+"</g>";
 function door(id,x,there){
  return `<g data-wall-frame="${x},183,154,333">`+
   RoomArt.threshold("mp-"+id,{x:x+10,y:193,width:134,height:323},{arch:false,leaf:false,stone:"#776759",receiving:there})+"</g>";
 }
 function glass(s,fn,passive){
  const v=e(),origin=[652,319],sz=16;
  const tx=([x,y])=>[origin[0]+x*sz,origin[1]-y*sz];
  const middle=xy=>M.position(xy,s);
  const plate=(anchors,stars,color,shifted)=>{
   const f=shifted?middle:xy=>xy;
   const pins=anchors.map((xy,i)=>{
    const [x,y]=tx(f(xy)),r=5+i*1.7;
    return i===0?c(x,y,r,"none",color,2):
      i===1?p(`M${x-r} ${y+r}h${2*r}v${-2*r}h${-2*r}Z`,"none",color,2):
      p(`M${x-r} ${y+r}l${r} ${-2*r} ${r} ${2*r}Z`,"none",color,2);
   }).join("");
   const dots=stars.map((xy,i)=>{
    const at=tx(f(xy));
    return starGlyph(i,at[0],at[1],color);
   }).join("");
   return pins+dots;
  };
  const rim=p("M422 159h443l57 29v271H404V187Z","#453e3a","#29282a",8)+p("M430 174h453v261H430Z","#313435","#8a775f",5)+
   p("M468 195h379v246H468Z","#243039","#393b39",5)+
   p("M468 269h379m-379 60h379m-379 60h379M504 204v210m62-210v210m63-210v210m63-210v210m63-210v210m63-210v210","none","#46514f",1.1);
  const clips=p("M420 454h504v39H418Z","#5b4737","#312a26",5)+p("M431 467h471m-434-1v13m48-13v13m47-13v13m62-13v13m51-13v13m60-13v13m59-13v13m61-13v13","none","#8d6e50",2)+p("M398 489h515v76H391Z","#413935","#2d2a2a",4);
  const controls=[
   ["roll",408,499,96,66,"Turn the top glass a quarter","M444 544a11 10 0 1 1 17 1m-7-7 8 8-11 2"],
   ["left",520,498,60,60,"Slide the top glass left","M565 528h-29l10-8m-10 8 10 8"],
   ["right",585,498,60,60,"Slide the top glass right","M598 528h28l-10-8m10 8-10 8"],
   ["up",650,498,60,60,"Slide the top glass upward","M682 538v-23l-8 9m8-9 8 9"],
   ["down",715,498,60,60,"Slide the top glass downward","M745 513v25l-8-10m8 10 8-10"],
   ["pin",789,498,113,60,"Pin the two plates in place","M831 534l20-15 9 6-20 15Z"],
  ];
  const bench=FurnitureArt.table("mp-plate-bench",{x:380,y:533,w:554,depth:82,splay:14,apron:15,floor:657,material:"oak",style:"workshop"});
  const wear=Settings.get("quality")==="low"?"":p("M423 159h444l54 28v272H405V186Zm8 15v261h453V174Z","url(#mp-metal)","#6b645c",1).replace("/>"," fill-rule=\"evenodd\" opacity=\".46\"/>");
  const art=door("next",975,passive?null:telescope)+bench+rim+wear+
   `<g data-mp-anchor="${M.registered(v,s)?"matching":"offset"}" data-mp-glass="${s.pinned?"pinned":"free"}">`+
    plate(v.lower,v.older,"#e3c39e",false)+plate(v.upper,v.newer,"#7caca4",true)+"</g>"+clips+
   controls.map(([key,x,y,w,z,label,d])=>g(key,p(`M${x} ${y+3}h${w}v${z-7}h-${w}Z`,"#5d5044","#3b312d",3)+p(d,"none","#c1a787",2.6))).join("")+
   g("note",p("M321 295l69-6 7 104-38 16-41-7Z","#a89172","#503a35",3)+p("M331 316l45-5m-45 18 49-4m-48 17 40-4m-39 17 45-4m-45 19 37-5","none","#6c5645",2)+c(353,302,3.5,"#674535"));
  const hot=(s.pinned?"":controls.map(([key,x,y,w,z,label])=>h(fn,key,x,y,w,z,label)).join(""))+
   h(fn,"note",312,286,87,126,"Read the observation note")+h(fn,"next",978,184,153,332,"Go to the roof telescope");
  return {art,hot};
 }
 function scope(s,fn,passive){
  const x=668,y=331,r=143,v=e();
  const stars=Array.from({length:31},(_,i)=>{const t=i*2.3989,l=r*Math.sqrt((i+1)/35);return c(x+Math.cos(t)*l,y+Math.sin(t)*l,i%8===0?1.5:.75,i%3?"#a3bcc4":"#d2cfab");}).join("");
  const barrel=p("M557 236q79-111 223-68l56 57q51 88-38 172l-51 26-17-61Z","url(#mp-brass)","#272527",6)+
   p("M571 219q133-84 213-48m15 15q53 37 59 89m-96 111 42-23","none","#b5a481",3)+p("M756 182l36-9 39 36-42 15Z","#4d443a","#39302b",3);
  const stand=p("M589 341h148l50 87H548Z","#575149","#302d2b",6)+
   p("M610 438l-89 173m215-173 86 174m-145-170v157","none","#3c302f",20)+
   p("M610 438l-89 173m215-173 86 174m-145-170v157","none","#786754",12)+
   p("M493 604h47l-5 10h-46Zm303 0h49l13 9h-62Zm-140-7h44l4 13h-51Z","#463831","#2a2526",2);
  const rings=Settings.get("quality")==="low"?"":`<path fill-rule="evenodd" opacity=".56" fill="url(#mp-metal)" d="M${x-r-15} ${y}a${r+15} ${r+15} 0 1 0 ${2*(r+15)} 0a${r+15} ${r+15} 0 1 0 -${2*(r+15)} 0Zm9 0a${r+6} ${r+6} 0 1 1 ${2*(r+6)} 0a${r+6} ${r+6} 0 1 1 -${2*(r+6)} 0Z"/>`;
  const glass='<ellipse cx="670" cy="616" rx="204" ry="32" fill="#18171a" opacity=".56"/>'+stand+barrel+
   c(x,y,r+17,"#53483e","#2a282a",7)+rings+c(x,y,r+7,"#27282b","#a98a6b",3)+c(x,y,r,"#182933","#607a80",2.2)+
   stars+p("M557 383q60 69 157 65m-133-222q128-65 214 34","none","#a2b1af",1.5);
  const choices=[0,1,2,3].map(i=>g("aim-"+i,c(524+i*92,560,27,s.spot===i?"#9c7b59":"#605447","#3b342e",4)+starGlyph(i,524+i*92,560,"#dbc0a0"))).join("");
  const project=xy=>M.position(xy,s);
  const observations=s.pinned?v.newer.map((a,i)=>{const [u,n]=project(a);return starGlyph(i,x+u*19,y-n*19,"#b5c4b9");}).join(""):"";
  const xy=s.spot===null?null:project(v.newer[s.spot]);
  const marked=xy?c(x+xy[0]*19,y-xy[1]*19,13,"none","#e8c089",2):"";
  const casing=s.opened?door("out",968,passive?null:niche):
   `<g data-wall-frame="968,183,154,333">${RoomArt.threshold("mp-out",{x:978,y:193,width:134,height:323},{arch:false,leaf:false,stone:"#776759"})}`+
   p("M993 222h103v288H993Z","#3d3c3c","#262527",3)+p("M1003 228v275m18-275v275m54-275v275m-69 0h67","none","#7e7060",4)+"</g>";
  return {art:casing+glass+observations+marked+p("M477 539h362l24 49H456Z","#4f443c","#2c2425",5)+p("M479 582h356m-291 5v17m225-17v17","none","#8d745a",2.6)+choices,
   hot:(s.pinned&&!s.opened?[0,1,2,3].map(i=>h(fn,"aim-"+i,494+i*92,528,60,65,"Sight the "+lips[i].toLowerCase()+" point")).join(""):"")+
    (s.opened?h(fn,"out",970,187,156,326,"Step through the opened observation niche"):"")};
 }
 function shelf(s,fn){
  const base=FurnitureArt.table("mp-niche",{x:414,y:433,w:414,depth:72,splay:27,apron:16,floor:626,material:"oak",style:"workshop"});
  const caseArt=p("M494 352h256v135H494Z","#4e4742","#2a2423",5)+p("M510 367h223v91H510Z","#282b2c","#927b65",3)+
   p("M568 388q73-40 101 37-37 32-108 15Z","#56676e","#7b8d8f",3)+p("M601 402l51 20","none","#bda384",2);
  const letter=g("proof",p("M545 482l49-40 119 10-37 49Z",s.filed?"#867967":"#c6a786","#5e4b3d",3)+
   p("M583 476l24-22 81 10m-96 10 73 10","none","#735d4d",2),`data-mp-proof="${s.filed}"`);
  return {art:base+caseArt+letter,hot:h(fn,"proof",531,426,191,85,s.filed?"Read Mara’s sky note again":"Read the note left beside the eyepiece")};
 }
 function scene(fn,r=here(),passive=false){
  const s=get(),spot=passive?()=>"":fn,q=Settings.get("quality");
  const from=r===studio?home:r===telescope?studio:telescope,thing=r===studio?glass(s,spot,passive):r===telescope?scope(s,spot,passive):shelf(s,spot);
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-moving-point="${r}" data-door-wall="91,71,1189,516">
   <defs>
   ${q==="low"?"":`<pattern id="mp-metal" patternUnits="userSpaceOnUse" width="${q==="high"?174:114}" height="${q==="high"?174:114}"><image href="art/reel-cabinet/cast-iron-${q==="high"?"high":"medium"}.webp" width="${q==="high"?174:114}" height="${q==="high"?174:114}"/></pattern>`}
   <linearGradient id="mp-brass" x2="26%" y2="91%"><stop stop-color="#ad9670"/><stop offset=".49" stop-color="#655749"/><stop offset="1" stop-color="#2b292b"/></linearGradient>
   <linearGradient id="mp-wall" x2="4%" y2="100%"><stop stop-color="${r===telescope?"#4c5755":"#67594e"}"/><stop offset="1" stop-color="#343035"/></linearGradient>
   <linearGradient id="mp-floor" x2="0%" y2="100%"><stop stop-color="#51453f"/><stop offset="1" stop-color="#282429"/></linearGradient></defs>
   <g id="layer-back"><rect width="1280" height="720" fill="#24252a"/>
   ${p("M91 71h1098v445H91Z","url(#mp-wall)")}${q==="low"?"":DoorwayView.wall({x:91,y:71,width:1098,height:445},"mp-damp",q)}
   ${p("M91 516h1098l91 204H0Z","url(#mp-floor)")}${p("M91 509h1098m-1098 9h1098M58 586h1165M25 656h1230m-941-138-84 202m285-202-25 202m291-202 32 202m175-202 89 202","none","#312b2a",3)}
   ${FixtureLight.hang("mp-hood",r===studio?652:600,133,{roof:39,wide:.83,enamel:"#5f5a44",spill:[647,463,352]})}</g>
   <g id="layer-mid">${door("back",152,passive?null:from)}${thing.art}</g><g id="layer-front"></g>
   <g id="hotspots">${h(spot,"back",150,180,157,338,r===studio?"Climb back to the Attic":r===telescope?"Return to the plate room":"Return to the roof telescope")}${thing.hot}</g>
   </svg>`;
 }
 function act(op,n){
  if(!ready())return;
  const old=get();
  if(here()===niche&&op==="file"&&old.filed){read("MARA’S SKY NOTE",proof,"proof");return;}
  const {s,result}=M.act(e(),old,here(),op,n);
  if(!result)return;
  const focus=document.activeElement?.dataset?.hs;
  const next=result==="fixed"?"mp-next":result==="followed"?"mp-out":focus;
  State.setFlag(M.key,s);RoomFeedback.clear();Rooms.render();Game.refreshHUD();
  if(next)document.querySelector(`#scene-holder > svg #hotspots [data-hs="${next}"]`)?.focus({preventScroll:true});
  if(result==="drift")RoomFeedback.show("The three fixed marks still don’t meet.");
  else if(result==="fixed-star")RoomFeedback.show("That point stayed in both views.");
  if(result==="found"){AudioM.discover();State.logEvent("survey","Compared the two roof exposures and kept Mara’s note");read("MARA’S SKY NOTE",proof,"proof");}
  else if(result==="followed")AudioM.unlock();
  else AudioM.woodCatch();
 }
 const slide=(dx,dy)=>{const s=get(),limit=n=>Math.max(-1,Math.min(1,n));act("slide",[limit(s.dx+dx),limit(s.dy+dy)]);};
 const actions={"mp-entry":()=>go(studio),"mp-next":()=>go(telescope),"mp-out":()=>go(niche),
  "mp-back":()=>go(here()===studio?home:here()===telescope?studio:telescope),
  "mp-roll":()=>act("roll"),"mp-left":()=>slide(-1,0),"mp-right":()=>slide(1,0),"mp-up":()=>slide(0,1),"mp-down":()=>slide(0,-1),
  "mp-pin":()=>act("pin"),"mp-note":()=>{if(ready())read("TWO NIGHTS",note,"observation");},"mp-proof":()=>act("file"),
  ...Object.fromEntries([0,1,2,3].map(i=>["mp-aim-"+i,()=>act("sight",i)]))};
 const objective=()=>M.owner(here())&&!get().filed?(here()===studio?"Align the two glasses":here()===telescope?"Follow the point that moved":"Read the note beside the eyepiece"):null;
 return {actions,open,entryArt,entrySpill,entryHit,scene,linked,owns:M.owner,objective,hints,listed:()=>open()?[studio,telescope,niche]:[]};
})(MovingPoint);
