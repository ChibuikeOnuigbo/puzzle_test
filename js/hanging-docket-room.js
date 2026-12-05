"use strict";
const DocketRoom=(()=>{
 const E=HangingDocket(HouseDirector,EntityAI),key="hanging-docket",home="basement";
 const ids={entry:"hdentry",under:"hdunder",landing:"hdlanding",press:"hdpress",recess:"hdrecess",proof:"hdproof"};
 const by=Object.fromEntries(Object.entries(ids).map(([a,b])=>[b,a]));
 const here=()=>by[State.get().room],owns=id=>Object.hasOwn(by,id);
 const enabled=()=>State.flag("fullSurvey")===true&&State.flag("hangingDocketRequired")===true&&SluiceEscape.done();
 const done=()=>State.flag(key)?.filed===true,pending=()=>enabled()&&!done();
 const edition=()=>State.get().counts.code;
 const note="The relief crew held the real receiver cable under tension while a dummy register took the old call. Mara kept the hanging docket so both lines couldn’t be filed as one.";
 const hints=["Look under the beam to see which two contacts carried tension.",
  "The upper rim traces each lower contact to a different treadle. Turn your view to account for those crossings.",
  "Fit the jaw and cord, then load the two matching treadles. If the beam rattles, light the upper door or retreat behind the felt."];
 const objective=()=>pending()&&(here()||State.get().room==="basement")?"Recover the hanging wire docket":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Hanging Docket</h3><p>'+note+'</p></section>':"";
 const listed=()=>enabled()?Object.values(ids).filter(r=>r!==ids.proof||State.flag(key)?.safe):[];
 const copy=value=>JSON.parse(JSON.stringify(value));
 const state=(r=here())=>({...E.fresh(),...copy(State.flag(key)||{}),room:r||"entry"});
 const linked=(from,to)=>enabled()&&(from===home&&to===ids.entry||to===home&&from===ids.entry||
   owns(from)&&owns(to)&&E.travel(state(by[from]),by[to]));
 const homeArt=()=>enabled()?RoomArt.threshold("hd-entry",
   {x:222,y:455,width:129,height:229},{arch:true,leaf:false,stone:"#595549"}):"";
 const homeSpot=hs=>enabled()?hs("hd-enter",222,455,129,229,"Take the lower wire stair","v_hd-entry"):"";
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
   node.querySelector("[data-docket-arm]").setAttribute("transform","rotate("+(pace*5).toFixed(2)+" -12 -111)");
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
 const tags=["Circle","Twin groove","Notch"];
 const glyphs=['<circle r="12" fill="none"/>','<path d="M-11-13v26m22-26v26"/>','<path d="M-12 12v-20h22v7H2v13Z"/>'];
 const glyph=(i,x,y)=>'<g transform="translate('+x+' '+y+')" fill="none" stroke="#d0aa73" stroke-width="4">'+glyphs[i]+'</g>';
 function observe(r){
  if(!data||here()!==r||Popups.count())return;
  E.read(data,r);E.take(data,r==="under"?"jaw":"cord");save();
  const rules=E.edition(edition()),b=document.createElement("div");
  if(r==="under"){
   b.innerHTML='<svg viewBox="0 0 320 134" role="img" aria-label="Beam underside with two dark contact rings"><path d="M0 0h320v134H0Z" fill="#372d2b"/><path d="M24 24h272v80H24Z" fill="#645142"/>'+
      tags.map((tag,i)=>glyph(i,65+i*95,64)+(rules.low.includes(i)?'<path d="M'+(47+i*95)+' 83h37l-5 15h-27Z" fill="#201c22"/>':"")).join("")+'</svg>'+
      '<details><summary>Check the contact dents</summary><p>The beam pressed down at '+rules.low.map(i=>tags[i]).join(" and ")+'. Two feet held the weight.</p></details>';
  }else{
   b.innerHTML='<svg viewBox="0 0 320 155" role="img" aria-label="Upper cords cross between the carved beam and the treadle slots"><path d="M0 0h320v155H0Z" fill="#332b2a"/>'+
     tags.map((tag,i)=>glyph(i,65+i*95,32)+'<path d="M'+(65+i*95)+' 49Q'+(65+i*95)+' 74 '+(65+rules.map[i]*95)+' 117" stroke="#b9a58b" stroke-width="3" fill="none"/>').join("")+
     [0,1,2].map(i=>'<path d="M'+(48+i*95)+' 120h34v16h-34Z" fill="#ba8060"/>').join("")+'</svg>'+
     '<details><summary>Follow each upper cord</summary><p>'+tags.map((tag,i)=>tag+' feeds the '+["left","middle","right"][rules.map[i]]+' treadle').join(". ")+'.</p></details>';
  }
  popup(r==="under"?"Under the loaded beam":"Behind the upper pulley",b);
 }
 function bench(){
  if(!data||here()!=="press"||Popups.count()||data.safe)return;
  const b=document.createElement("div");b.dataset.hdBench="";
  b.innerHTML='<div class="work-options"><button type="button" class="btn small" data-hd-join>Fit jaw and cord</button></div>'+
   '<div class="work-options">'+["Left","Middle","Right"].map((name,i)=>'<button type="button" class="btn small" data-hd-load="'+i+'" aria-pressed="false">'+name+'</button>').join("")+'</div>'+
   '<button type="button" class="btn primary" data-hd-pull>Set the load</button><p role="status"></p>';
  const picked=new Set(),status=b.querySelector("[role=status]");
  b.addEventListener("click",event=>{
   const btn=event.target.closest("button");if(!btn)return;
   if(btn.hasAttribute("data-hd-join")){
    if(E.join(data)){save();btn.hidden=true;}else status.textContent="The loose jaw and the upper cord fit here.";
   }else if(btn.hasAttribute("data-hd-load")){
    const i=Number(btn.dataset.hdLoad);
    if(picked.has(i))picked.delete(i);else if(picked.size<2)picked.add(i);
    btn.setAttribute("aria-pressed",String(picked.has(i)));
   }else{
    const result=E.press(data,[...picked],edition());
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
 const figure='<g data-hd-actor visibility="hidden" pointer-events="none"><ellipse cx="0" cy="1" rx="55" ry="8" fill="#17151b"/>'+
   '<path d="M-31-49l-18 46h20l24-37m29-9 10 46h23L37-61" fill="#211b23"/><path d="M-45-123q42-30 75 0l20 81-31 21-58-6-17-42Z" fill="#3f3438" stroke="#211a21" stroke-width="5"/>'+
   '<path d="M-43-124l-30 26-29 64 13 9 36-55 40-33" fill="#574744" stroke="#2a232c" stroke-width="6" data-docket-arm="1"/>'+
   '<path d="M28-119l30 26 21 56-13 8-25-40-39-43" fill="#493b3b" stroke="#241d24" stroke-width="6"/>'+
   '<path d="M-24-132v-34q20-22 49 2l7 17-14 20Z" fill="#7f6d5d" stroke="#2c2230" stroke-width="5"/>'+
   '<path d="M-22-151q13-9 44 0m-31 11 25-4" fill="none" stroke="#2a2227" stroke-width="6"/></g>';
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
  const fixture=(x,y)=>'<path d="M'+x+' '+y+'h300l55 51H'+(x-43)+'Z" fill="#665446" stroke="#3c3233" stroke-width="6"/><path d="M'+(x-20)+' '+(y+51)+'v131m333-131v131" stroke="#382b2c" stroke-width="17"/>';
  if(r==="under"||r==="landing")target(r,442,295,385,207,r==="under"?"Inspect the lower dents and brass jaw":"Trace the upper ropes and lift the cord",
   fixture(480,390)+'<path d="M494 328h279v67H494Z" fill="#4f4243" stroke="#967b60" stroke-width="6"/><path d="M526 342v42m97-42v42m103-42v42" stroke="#b19572" stroke-width="5"/>');
  if(r==="press"){
   if(!data.safe)target("work",459,346,378,156,"Use the two-sided treadle",fixture(492,408)+'<path d="M536 395h202v34H536Z" fill="#917352" stroke="#44322d" stroke-width="6"/>');
   target("light",858,157,83,95,light?"Turn the beam off":"Light the upper door",
    '<path d="M884 132v60m-15 10 13-15h21l19 15Z" fill="#66534a" stroke="#917150" stroke-width="5"/>'+
    (light?'<path d="M872 205h40l101 272H759Z" fill="#d4af69" opacity=".13"/>':""));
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
