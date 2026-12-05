"use strict";
const DocketRoom=(()=>{
 const E=HangingDocket(HouseDirector,EntityAI),key="hanging-docket",home="basement";
 const ids={entry:"hdentry",under:"hdunder",landing:"hdlanding",press:"hdpress",recess:"hdrecess",proof:"hdproof"};
 const by=Object.fromEntries(Object.entries(ids).map(([a,b])=>[b,a]));
 const here=()=>by[State.get().room],owns=id=>Object.hasOwn(by,id);
 const enabled=()=>State.flag("fullSurvey")===true&&State.flag("hangingDocketRequired")===true&&SluiceEscape.done();
 const done=()=>State.flag(key)?.filed===true,pending=()=>enabled()&&!done();
 const edition=()=>State.get().counts.code;
 const revision=()=>State.flag("hangingDocketLoadRevision")===2?2:1;
 const treadles=()=>revision()===2?["outer left","inner left","centre","inner right","outer right"]:["left","middle","right"];
 const note="The relief crew held the real receiver cable under tension while a dummy register took the old call. Mara kept the hanging docket so both lines couldn’t be filed as one.";
 const hints=["Look under the beam to see which two contacts carried tension.",
  "The upper rim traces each lower contact to a different treadle. Follow the crossings and check which dent the foot made first.",
  "Fit the jaw and cord, then load the matching treadles in order if the beam has run-up scratches. If it rattles, light the upper door or retreat behind the felt."];
 const objective=()=>pending()&&(here()||State.get().room==="basement")?"Recover the hanging wire docket":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Hanging Docket</h3><p>'+note+'</p></section>':"";
 const listed=()=>enabled()?Object.values(ids).filter(r=>r!==ids.proof||State.flag(key)?.safe):[];
 const copy=value=>JSON.parse(JSON.stringify(value));
 const state=(r=here())=>({...E.fresh(),...copy(State.flag(key)||{}),room:r||"entry"});
 const linked=(from,to)=>enabled()&&(from===home&&to===ids.entry||to===home&&from===ids.entry||
   owns(from)&&owns(to)&&E.travel(state(by[from]),by[to]));
 const homeArt=()=>enabled()?RoomArt.threshold("hd-entry",
   {x:910,y:262,width:86,height:238},{arch:true,leaf:false,stone:"#625d4f",apertureDetail:`<g>
     <path d="M0 0h86v238H0Z" fill="#171812"/>
     ${BasementArt.texture("wire-bore","masonry","M0 0h86v238H0Z",0,0,86,238,.42)}
     <path d="M6 238v-98l20-49v130Zm74 0v-98L59 91v130Z" fill="#655745" opacity=".65"/>
     <path d="M30 104h28v67H30Z" fill="#171711"/>
     ${[0,1,2,3,4,5].map(i=>`<path d="M${13-i} ${169+i*11}h${60+2*i}l2 6H${11-i}Z" fill="#5b5143"/>
       <path d="M${13-i} ${169+i*11}h${60+2*i}" stroke="#a38a62" opacity="${.4+i*.05}"/>`).join("")}
     <path d="M6 193l22-41m52 41-22-41" stroke="#806849" stroke-width="3"/>
     <path d="M62 102h9v15h-9Z" fill="#dda159" stroke="#3e3429"/>
   </g>`})+RoomArt.doorCaption("WIRE STAIR",953,242,{width:105}):"";
 const homeSpot=hs=>enabled()?hs("hd-enter",906,258,94,246,"Take the lower wire stair","v_hd-entry"):"";
 let data=null,frame=0,last=0,persist=0,controlled=null,transit=false,light=false;
 const save=()=>data&&State.setFlag(key,copy(data));
 const paint=()=>{Rooms.render();Game.refreshHUD();};
 function draw(){
  const node=document.querySelector("#scene-holder [data-hd-actor]");
  if(!node||!data)return;
  const show=here()===data.actor.room&&!data.atCover;
  node.setAttribute("visibility",show?"visible":"hidden");
  if(show){
   const p=data.actor.position,height=E.point(here()).y;
   const x=790+p.x*48+Math.sin(data.actor.time*1.8)*8,y=531-(p.y-height)*72;
   const pace=(Settings.get("reducedMotion")||data.actor.frozen)?0:Math.sin(data.actor.time*12);
   node.setAttribute("transform","translate("+x.toFixed(2)+" "+y.toFixed(2)+")");
   const moving=!(Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches||data.actor.frozen);
   const next=moving&&pace>.12?"1":"0";
   if(node.dataset.pose!==next){
    node.dataset.pose=next;
    for(const frame of node.querySelectorAll("[data-docket-frame]"))
      frame.setAttribute("visibility",frame.dataset.docketFrame===next?"inherit":"hidden");
   }
  }
 }
 function step(now){
  frame=0;
  if(!here()||!enabled()){data=null;return;}
  if(!data)data=state();
  const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
  const active=!document.hidden&&!transit&&!Rooms.transitioning()&&(!Popups.count()||Popups.top()===controlled);
  const old=data.actor.room, result=E.tick(data,dt,{active,light,facing:light});
  if(result==="retreat"){
   transit=true;save();if(controlled)Popups.close(controlled);AudioM.dread();Rooms.goto(ids.recess);
  }else if(old!==data.actor.room){AudioM.footsteps(1);draw();save();}
  else draw();
  if(active&&data.actor.aim&&now-persist>850){persist=now;save();}
  if(!frame)frame=requestAnimationFrame(step);
 }
 function start(){if(!frame){last=0;frame=requestAnimationFrame(step);}}
 function go(place){
  const target=place==="home"?home:ids[place];
  if(!target||Popups.count()||Rooms.transitioning()||!linked(State.get().room,target))return;
  if(!here()||!data)data=state();
  light=false;transit=true;save();
  Rooms.goto(target);
 }
 function popup(title,b){return Popups.open({title,bodyEl:b,className:"work-panel quiet-puzzle",...Game.puzzleGuide({title,hints})});}
 const tags=["Circle","Twin groove","Notch","Split diamond","Crossbar"];
 const glyphs=['<circle r="12" fill="none"/>','<path d="M-11-13v26m22-26v26"/>','<path d="M-12 12v-20h22v7H2v13Z"/>','<path d="M-11 0 0-11 11 0 0 11ZM0-11v22"/>','<path d="M-11-8h22M-11 8h22M0-8V8"/>'];
 const glyph=(i,x,y)=>'<g transform="translate('+x+' '+y+')" fill="none" stroke="#d0aa73" stroke-width="4">'+glyphs[i]+'</g>';
 function observe(r){
  if(!data||here()!==r||Popups.count())return;
  E.read(data,r);E.take(data,r==="under"?"jaw":"cord");save();
  const rules=E.edition(edition(),revision()),b=document.createElement("div"),
    marks=tags.slice(0,rules.map.length),names=treadles(),slot=i=>marks.length===5?51+i*54:65+i*95;
  if(r==="under"){
   b.innerHTML='<svg viewBox="0 0 320 134" role="img" aria-label="Beam underside with two contact dents; one is scarred by run-up scratches"><path d="M0 0h320v134H0Z" fill="#372d2b"/><path d="M24 24h272v80H24Z" fill="#645142"/>'+
      marks.map((tag,i)=>glyph(i,slot(i),64)+(rules.low.includes(i)?'<path d="M'+(slot(i)-18)+' 83h37l-5 15h-27Z" fill="#201c22"/>':"")+
       (rules.ordered&&rules.low[0]===i?'<path d="M'+(slot(i)-17)+' 101l7-7m2 7 7-7m1 7 7-7" stroke="#c4a477" stroke-width="2"/>':"")).join("")+'</svg>'+
      '<details><summary>Check the contact dents</summary><p>'+(rules.ordered?
        'The run-up scratches reach '+marks[rules.low[0]]+' first. The unscored stop is '+marks[rules.low[1]]+'.':
        'The beam pressed down at '+rules.low.map(i=>marks[i]).join(" and ")+'. Two feet held the weight.')+'</p></details>';
  }else{
   b.innerHTML='<svg viewBox="0 0 320 155" role="img" aria-label="Upper cords cross between the carved beam and the treadle slots"><path d="M0 0h320v155H0Z" fill="#332b2a"/>'+
     marks.map((tag,i)=>glyph(i,slot(i),32)+'<path d="M'+slot(i)+' 49C'+slot(i)+' '+(57+i*8)+' '+slot(rules.map[i])+' '+(100-i*6)+' '+slot(rules.map[i])+' 117" stroke="'+["#b9a58b","#857a68","#d0ab82","#9e8a75","#bab493"][i]+'" stroke-width="3" fill="none"/>').join("")+
     names.map((_,i)=>'<path d="M'+(slot(i)-17)+' 120h34v16h-34Z" fill="#ba8060"/>').join("")+'</svg>'+
     '<details><summary>Follow each upper cord</summary><p>'+marks.map((tag,i)=>tag+' feeds the '+names[rules.map[i]]+' treadle').join(". ")+'.</p></details>';
  }
  popup(r==="under"?"Under the loaded beam":"Behind the upper pulley",b);
 }
 function bench(){
  if(!data||here()!=="press"||Popups.count()||data.safe)return;
  const b=document.createElement("div");b.dataset.hdBench="";
  b.innerHTML='<div class="work-options"><button type="button" class="btn small" data-hd-join>Fit jaw and cord</button></div>'+
   '<div class="work-options">'+treadles().map((name,i)=>'<button type="button" class="btn small" data-hd-load="'+i+'" aria-pressed="false">'+name[0].toUpperCase()+name.slice(1)+'</button>').join("")+'</div>'+
   '<button type="button" class="btn primary" data-hd-pull>Set the load</button><p role="status"></p>';
  const picked=new Set(),status=b.querySelector("[role=status]");
  b.addEventListener("click",event=>{
   const btn=event.target.closest("button");if(!btn)return;
   if(btn.hasAttribute("data-hd-join")){
    if(E.join(data)){save();btn.hidden=true;}else status.textContent="The loose jaw and the upper cord fit here.";
   }else if(btn.hasAttribute("data-hd-load")){
    const i=Number(btn.dataset.hdLoad);
    if(picked.has(i))picked.delete(i);else if(picked.size<2)picked.add(i);
    for(const control of b.querySelectorAll("[data-hd-load]")){
     const index=Number(control.dataset.hdLoad),rank=[...picked].indexOf(index);
     control.setAttribute("aria-pressed",String(rank>=0));
     const label=treadles()[index];
     control.textContent=(revision()===2&&rank>=0?(rank+1)+". ":"")+label[0].toUpperCase()+label.slice(1);
    }
   }else{
    const result=E.press(data,[...picked],edition(),revision());
    if(result==="unready"){status.textContent=data.held?"Free the ratchet in the felt recess.":"Read both beam views and seat the jaw and cord.";return;}
    save();Popups.close(controlled);controlled=null;paint();
    if(result!=="crossing"){AudioM.woodCatch();RoomFeedback.show("Something takes the short climb.");}
   }
  });
  b.querySelector("[data-hd-join]").hidden=data.joined;
  controlled=popup("The upper treadle",b);
 }
 function act(mode){
  if(!data||Popups.count()||Rooms.transitioning())return;
  if(mode==="light"&&here()==="press"){light=!light;paint();AudioM.woodCatch();return;}
  if(mode==="cover"&&!E.cover(data))return;
  if(mode==="collect"&&!E.collect(data))return;
  if(mode==="collect"){State.setCheckpoint(note);AudioM.discover();}
  save();paint();
 }
 const links={entry:[["home",68],["under",316],["landing",713],["recess",1028]],under:[["entry",88]],
  landing:[["entry",68],["press",1011]],press:[["landing",90],["recess",315],["proof",1016]],recess:[["entry",70],["press",1025]],proof:[["press",96]]};
 const title={home:"Return to the receiver",entry:"Go to the wire stair",under:"Look below the loaded beam",landing:"Climb to the pulley landing",press:"Go to the treadle",recess:"Step into the felt recess",proof:"Reach the docket shelf"};
 const figure='<g data-hd-actor visibility="hidden" pointer-events="none"><ellipse cx="-4" cy="-1" rx="64" ry="9" fill="#17151b" opacity=".82"/>'+
   '<image x="-96" y="-188" width="192" height="188" href="art/hanging-docket/climber-0.webp" data-docket-frame="0" style="image-rendering:pixelated"/>'+
   '<image x="-96" y="-188" width="192" height="188" href="art/hanging-docket/climber-1.webp" data-docket-frame="1" visibility="hidden" style="image-rendering:pixelated"/></g>';
 function scene(hs){
  if(!data||transit){data=state();transit=false;}
  start();const r=here(),doors=links[r]||[];let art="",hot="";
  const target=(id,x,y,w,h,label,piece)=>{
   art+='<g id="v-hd-'+id+'">'+piece+'</g>';hot+=hs("hd-"+id,x,y,w,h,label,"v-hd-"+id);
  };
  for(const [p,x] of doors){
   const ok=linked(State.get().room,p==="home"?home:ids[p]);
   art+=RoomArt.threshold("docket-"+p,{x,y:204,width:151,height:317},{arch:true,leaf:!ok,open:false,wood:"#655045",stone:r==="press"?"#5c594e":"#6b5d54"});
   if(ok)hot+=hs("hd-go-"+p,x-2,201,155,323,title[p],"v_docket-"+p);
  }
  const fixture=(x,y)=>FurnitureArt.table("docket-treadle-"+r,{x,y,w:300,depth:51,splay:45,apron:19,floor:y+182,material:"oak",style:"workshop"});
  if(r==="under"||r==="landing")target(r,442,295,385,207,r==="under"?"Inspect the lower dents and brass jaw":"Trace the upper ropes and lift the cord",
   fixture(480,390)+'<path d="M494 328h279v67H494Z" fill="#4f4243" stroke="#967b60" stroke-width="6"/><path d="M526 342v42m97-42v42m103-42v42" stroke="#b19572" stroke-width="5"/>');
  if(r==="press"){
   if(!data.safe)target("work",459,346,378,156,"Use the two-sided treadle",fixture(492,408)+'<path d="M536 395h202v34H536Z" fill="#917352" stroke="#44322d" stroke-width="6"/>');
   target("light",858,157,83,95,light?"Turn the beam off":"Light the upper door",
    FixtureLight.hang("docket-controlled-lamp",890,207,{roof:132,lit:light,wide:.79,enamel:"#61503d",spill:[920,520,155]}));
  }
  if(r==="recess"&&!data.safe)target("cover",451,244,385,262,"Settle the ratchet behind the felt",
    '<path d="M455 266h382v271l-72-18-63 13-55-18-79 14-73-6-40 10Z" fill="#40383a" stroke="#716054" stroke-width="8"/><path d="M505 279v240m89-244v238m83-239v233m93-230v244" stroke="#6a5250" stroke-width="7"/>');
  if(r==="proof"&&!data.filed)target("collect",448,318,359,182,"File Mara’s hanging wire docket",fixture(480,430)+'<path d="M560 388l165-29 20 76-166 8Z" fill="#a48c66" stroke="#53423b" stroke-width="5"/>');
  return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="hd-pool"><stop stop-color="#ac8153" stop-opacity=".55"/><stop offset="1" stop-color="#3f333d" stop-opacity="0"/></radialGradient></defs>'+
   '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#29262d"/><image href="art/printmaker-survey/plaster.webp" width="1280" height="541" opacity=".35" preserveAspectRatio="xMidYMid slice"/><path d="M0 517h1280v203H0Z" fill="#403735"/><path d="M0 521h1280m-1280 66h1280m-1280 78h1280m-941 55 163-200m-15 0 167 200m199-200 229 200" stroke="#2b2427" stroke-width="7"/>'+
   '<ellipse cx="650" cy="364" rx="686" ry="392" fill="url(#hd-pool)"/><path d="M380 129h561v15H380zm13 18 74 278m508-275-44 243" fill="none" stroke="#73604e" stroke-width="8"/></g>'+
   '<g id="layer-mid">'+figure+art+'</g><g id="layer-front"></g><g id="hotspots">'+hot+'</g></svg>';
 }
 const actions={"hd-enter":()=>go("entry"),"hd-under":()=>observe("under"),"hd-landing":()=>observe("landing"),"hd-work":bench,
  ...Object.fromEntries(["light","cover","collect"].map(v=>["hd-"+v,()=>act(v)])),
  ...Object.fromEntries(["home",...Object.keys(ids)].map(v=>["hd-go-"+v,()=>go(v)]))};
 return {owns,linked,enabled,pending,done,listed,objective,hints,journal,homeArt,homeSpot,actions,scene};
})();
