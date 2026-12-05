"use strict";
const MarginRoom=(()=>{
 const M=MarginOfError,K="margin-of-error",HOME="dispatchcage";
 const ids={vestibule:"movest",handoff:"mohandoff",foil:"mofoil",bench:"mobench",recess:"morecess",proof:"moproof"};
 const lookup=Object.fromEntries(Object.entries(ids).map(([local,global])=>[global,local]));
 const here=()=>lookup[State.get().room],owns=id=>Object.hasOwn(lookup,id);
 const enabled=()=>State.flag("fullSurvey")===true&&State.flag("marginRoomEnabled")===true&&DispatchCage.done();
 const state=(room=here())=>({...M.fresh(),...State.flag(K),room:room||"vestibule"});
 const edition=()=>M.edition(State.get().counts.code);
 const done=()=>State.flag(K)?.filed===true;
 const linked=(from,to)=>enabled() && (
   from===HOME&&to===ids.vestibule || to===HOME&&from===ids.vestibule ||
   owns(from)&&owns(to)&&M.linked(state(lookup[from]),lookup[to])
 );
 const listed=()=>enabled()?Object.values(ids).filter(id=>id!=="moproof"||state().opened):[];
 const note="Mara stamped the person as present and voided the copied impression. The fifth stamp erased the distinction, not the witness.";
 const hints=["Look at what each drawer did to its paper, not what the stamps resemble.",
  "Bring the clamp from the hold tray and the foil from the transfer bay. Match the foil’s cut to the fixed lip.",
  "A held original stays, a copy can move, and the empty echo has nowhere to go. Release the pin behind the soundproof curtain if it catches."];
 const objective=()=>here()&&!done()?"Follow the three marks on the intake plates":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Margin of Error</h3><p>'+note+'</p></section>':"";
 const labels={home:"Dispatch Cage",vestibule:"Receiving passage",handoff:"Hold tray",foil:"Transfer bay",bench:"Routing table",recess:"Felt recess",proof:"Original record"};
 const shape={"split-hook":"M-14-11v18q0 9 9 9h10m-9-24 12 7-12 7","paired-fork":"M-14-10v20m28-20v20m-31-15 9 5-9 5m34-10-9 5 9 5","bent-ridge":"M-16 10h10l4-15h13l5-8"};
 const icon=(mark,x,y)=>'<path d="'+shape[mark]+'" transform="translate('+x+' '+y+')" fill="none" stroke="#514039" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
 const panel=(title,bodyEl)=>Popups.open({title,bodyEl,className:"work-panel quiet-puzzle",...Game.puzzleGuide({title:"The Margin of Error",hints})});
 const markLabel={"split-hook":"Split hook","paired-fork":"Paired fork","bent-ridge":"Bent ridge"};
 const texture='art/printmaker-survey/plaster.webp';
 function passage(x,y,w,h,id,open=true,options={}){
  return RoomArt.threshold(id,{x,y,width:w,height:h},{arch:true,open,...options});
 }
 function homeArt(){return enabled()?passage(22,221,111,235,"mo-enter",true,{leaf:false}):"";}
 function homeSpot(hs){return enabled()?hs("mo-enter",24,222,111,235,"Walk through the service arch","v_mo-enter"):"";}
 function go(room){
  const dst=room==="home"?HOME:ids[room];
  if(Popups.count()||Rooms.transitioning()||!linked(State.get().room,dst))return;
  Rooms.goto(dst);
 }
 function save(s){State.setFlag(K,s);}
 function update(){Rooms.render();Game.refreshHUD();}
 function record(kind){
  if(Popups.count()||Rooms.transitioning()||here()!==kind)return;
  const s=state();if(!M.observe(s,kind))return;
  M.take(s,kind==="handoff"?"pliers":"foil");save(s);update();
  const hold=kind==="handoff",ret=edition(),mark=hold?ret.hold:ret.relay;
  const description=hold?"The stamped original is in the same shallow cradle before and after the turn.":"The pale duplicate moved through the side chute. Its corner cut reveals the face that belongs against the lip.";
  const b=document.createElement("div");
  b.innerHTML='<svg viewBox="0 0 360 152" role="img" aria-label="'+description+'"><rect width="360" height="152" fill="#78654e"/><path d="M15 44h117v74H15zm213 0h117v74H228z" fill="#302e2f" stroke="#ab9271" stroke-width="4"/>'+
   '<path d="M34 62h81v42H34Z" fill="'+(hold?"#d3b78d":"#c6bc9a")+'"/>'+
   (hold?'<path d="M252 62h69v42h-69z" fill="#d3b78d"/>':'<path d="M273 97h64v27h-64z" fill="#c7bf9e"/><path d="M307 56l-4 23 10-5z" fill="#9d7c65"/>')+
   '<path d="M146 77h60m-8-8 8 8-8 8" fill="none" stroke="#e8d9a9" stroke-width="4"/>'+icon(mark,185,119)+'</svg>'+
   '<details><summary>Inspect the marks</summary><p>'+description+' Stamp: '+markLabel[mark]+'.'+(hold?"":" The cut is on the "+(ret.flipped?"left":"right")+" lip.")+'</p></details>';
  panel(hold?"A paper stayed":"A paper moved",b);
 }
 function recess(){
  const s=state();if(M.rest(s)){save(s);update();AudioM.woodCatch();RoomFeedback.show("The treadle rises.");}
 }
 function file(){
  const s=state();if(!M.file(s))return;
  save(s);update();AudioM.discover();State.setCheckpoint(note);RoomFeedback.show("Original entry kept.");
 }
 function bench(){
  if(Popups.count()||here()!=="bench"||Rooms.transitioning())return;
  const s=state(),b=document.createElement("div");
  b.dataset.marginBench="";
  const cap={hold:"Hold original",relay:"Relay duplicate",quench:"Stop echo"};
  const button=(id,label)=>'<button class="btn small" data-mo-action="'+id+'" type="button">'+label+'</button>';
  const opts='<option value="">Choose a stamp</option>'+M.marks.map(m=>'<option value="'+m+'">'+markLabel[m]+'</option>').join("");
  b.innerHTML='<svg viewBox="0 0 360 112" role="img" aria-label="Two hinged sheets on the routing table"><path d="M0 0h360v112H0Z" fill="#312932"/><g data-mo-leaves style="transform-box:fill-box;transform-origin:center"><path d="M66 29h105v55H66Z" fill="#b2a17e"/><path d="M191 29h105v55H191Z" fill="#947e64"/></g><path d="M179 18v76" stroke="#b49b5f" stroke-width="6"/><path data-mo-edge d="M78 34v33" stroke="#f0c481" stroke-width="6"/></svg>'+
   '<div class="work-options">'+button("join","Join clamp and foil")+button("turn","Turn foil")+'</div>'+
   '<div class="work-options" data-mo-routes>'+M.options.map(op=>'<label>'+cap[op]+' <select name="'+op+'">'+opts+'</select></label>').join("")+'</div>'+
   '<div class="work-options">'+button("test","Pull the treadle")+'</div><p role="status"></p>';
  const status=b.querySelector("[role=status]");
  const say=msg=>{status.textContent=msg;};
  const refresh=()=>{
   b.querySelector('[data-mo-action="join"]').hidden=s.joined;
   b.querySelector('[data-mo-action="turn"]').hidden=!s.joined;
   b.querySelector('[data-mo-action="turn"]').setAttribute("aria-pressed",String(s.positive));
   b.querySelector('[data-mo-routes]').hidden=!s.joined;
   const edge=b.querySelector("[data-mo-edge]");
   edge.setAttribute("transform",s.positive?"translate(182 0)":"");
   edge.parentNode.setAttribute("aria-label","The foil cut sits on the "+(s.positive?"right":"left")+" lip");
   for(const op of M.options)b.querySelector('select[name="'+op+'"]').value=s.routes[op]||"";
  };
  b.addEventListener("change",event=>{
   const el=event.target;
   if(el.matches("select")){if(M.dispatch(s,el.name,el.value))save(s);refresh();}
  });
  b.addEventListener("click",event=>{
   const action=event.target.closest("[data-mo-action]")?.dataset.moAction;
   if(action==="join"){
    if(!M.join(s))return say("The clamp and separate foil have to be on the table.");
    save(s);refresh();
   }else if(action==="turn"){
    if(M.turn(s)){
      save(s);refresh();AudioM.woodCatch();
      const leaves=b.querySelector("[data-mo-leaves]");
      if(!Settings.get("reducedMotion")&&Settings.get("quality")!=="low"&&leaves?.animate){
       leaves.getAnimations().forEach(animation=>animation.cancel());
       leaves.animate([{transform:"scaleX(.99)"},{transform:"scaleX(.79)"},{transform:"scaleX(1)"}],
        {duration:260,easing:"ease-out"});
      }
    }
   }else if(action==="test"){
    const result=M.attempt(s,State.get().counts.code);
    if(result==="opened"){save(s);RoomArt.trigger("margin-proof");Popups.close(handle);update();AudioM.creakDoor();return;}
    if(result==="unready")return say("Read both original drawers and set all three routes.");
    if(result==="slipped"){save(s);update();AudioM.error();say("A footstep. The treadle slipped ("+s.mistakes+"/3).");}
    if(result==="jammed"){save(s);update();AudioM.error();say("The treadle is caught. Pull its pin behind the felt curtain.");}
   }
  });
  refresh();const handle=panel("The routing table",b);
 }
 const workTable={x:397,y:409,w:414,depth:70,splay:36,apron:20,floor:610,material:"walnut",style:"workshop"};
 function workSurface(room,s){
  const {point}=FurnitureArt.tabletop(workTable);
  const on=(u,v,rise=0)=>{const [x,y]=point(u,v);return x+","+(y-rise);};
  const quad=(u0,v0,u1,v1,rise=0)=>[on(u0,v0,rise),on(u1,v0,rise),on(u1,v1,rise),on(u0,v1,rise)].join(" ");
  const face=(u0,u1,v,rise)=>[on(u0,v,rise),on(u1,v,rise),on(u1,v),on(u0,v)].join(" ");
  const line=(u0,v0,u1,v1,rise)=>"M"+on(u0,v0,rise)+"L"+on(u1,v1,rise);
  const fastener=(u,v)=>{const [x,y]=point(u,v);return '<ellipse cx="'+x+'" cy="'+(y-8)+'" rx="3" ry="1.6" fill="#cab081" stroke="#4b3628"/>';};
  const low=Settings.get("quality")==="low",high=Settings.get("quality")==="high";
  const plate=room==="proof"?"#c4ad80":"#a68b62";
  return '<g id="v-mo-fixture">'+FurnitureArt.table("margin-routing-top",workTable)+
   '<g data-mo-deck pointer-events="none"><polygon points="'+quad(.23,.20,.75,.78)+'" fill="#211a18" opacity=".52"/>'+
   '<polygon data-mo-platen points="'+quad(.245,.20,.735,.74,8)+'" fill="#615b52" stroke="#2d2925" stroke-width="2"/>'+
   '<polygon data-mo-platen-front points="'+face(.245,.735,.74,8)+'" fill="#3f3731" stroke="#2b2522" stroke-width="1.5"/>'+
   '<polygon points="'+quad(.28,.30,.471,.65,9)+'" fill="'+plate+'" stroke="#4d3f36" stroke-width="1.4"/>'+
   '<polygon points="'+quad(.509,.30,.699,.65,9)+'" fill="'+(s.positive?"#b4a584":"#77695a")+'" stroke="#4d3f36" stroke-width="1.4"/>'+
   '<path d="'+line(.49,.235,.49,.704,10)+'" stroke="#b69360" stroke-width="4" stroke-linecap="round"/>'+
   (low?"":fastener(.263,.252)+fastener(.715,.252)+fastener(.263,.692)+fastener(.715,.692))+
   (high?'<path d="'+line(.30,.41,.446,.41,9)+line(.30,.49,.446,.49,9)+line(.53,.47,.677,.47,9)+'" stroke="#554a40" stroke-width="1" opacity=".75"/>':"")+
   '</g></g>';
 }
 function scene(hs){
  const room=here(),s=state(),doors={
   vestibule:[["home",45],["handoff",309],["foil",632],["bench",975]],
   handoff:[["vestibule",74]],foil:[["vestibule",946]],
   bench:[["vestibule",63],["recess",906],["proof",1096]],recess:[["bench",983]],proof:[["bench",69]]
  }[room]||[];
  const target=room==="bench"?"work":room==="proof"?"file":room==="recess"?"reset":room;
  const canUse=target!=="vestibule"&&(target!=="file"||!s.filed);
  const props=canUse? workSurface(room,s):"";
  const fixtures={
   vestibule:'<path d="M475 226h137v249H475Z" fill="#3e3436" stroke="#634c41" stroke-width="7"/><path d="M484 276h119m-119 55h119m-119 59h119" stroke="#896754" stroke-width="5"/><path d="M512 246h32v17h-32zm47 50h29v26h-29zm-59 60h55v24h-55z" fill="#a58c6d"/>',
   handoff:'<path d="M937 197h226v330H937Z" fill="#362d30" stroke="#785a49" stroke-width="7"/><path d="M953 245h194m-194 91h194m-194 92h194" stroke="#9f7b61" stroke-width="7"/><path d="M976 218h48v19h-48zm66 68h71v30h-71zm-76 99h48v28h-48z" fill="#a1896d"/>',
   foil:'<path d="M54 186h231v330H54Z" fill="#363036" stroke="#6a584f" stroke-width="8"/><path d="M91 230h158v135H91Z" fill="#221d26"/><path d="M99 274h119l44 50-79 44-82-38Z" fill="#6c5a53" stroke="#987b65" stroke-width="4"/><path d="M177 330h43v12h-43Z" fill="#c19f78"/>',
   bench:'<path d="M389 133 876 132v19l-487 5Z" fill="#554849" stroke="#77665b" stroke-width="3"/><path d="M421 154v220m112-220v221m118-221v229m123-229v222" stroke="#44373a" stroke-width="12"/><path d="M421 154v97l113 49m117-141v94l126 39" fill="none" stroke="#8a6b4e" stroke-width="3"/>'+FixtureLight.hang("margin-pendant",599,140,{wide:1.12,enamel:"#5f4532"})+'',
   recess:'<path d="M324 124q248-44 530 6v365l-62-15-53 24-66-16-64 18-70-19-79 19-63-25-67 15z" fill="#302932" stroke="#5d4b49" stroke-width="6"/><path d="M362 138v339m86-349v347m96-357v355m99-353v359m102-348v344m69-337v347" opacity=".68" stroke="#695354" stroke-width="6"/>',
   proof:'<path d="M920 181h241v367H920Z" fill="#483937" stroke="#8d7159" stroke-width="6"/><path d="M940 210h199v308H940Z" fill="#30282d"/><path d="M960 248h155v37H960zm0 63h155v36H960zm0 63h155v36H960zm0 63h155v36H960z" fill="#665042"/><path d="M1025 266h22m-22 66h22m-22 61h22m-22 65h22" stroke="#ba9672" stroke-width="6"/>',
  }[room]||"";
  const threat=room==="bench"?Math.min(3,s.mistakes):0;
  const near=[null,[780,486,.86],[839,523,1.13],[900,577,1.45]][threat];
  const shadow=near?'<g data-margin-watcher="'+threat+'" transform="translate('+near[0]+' '+near[1]+') scale('+near[2]+')">'+
   '<ellipse cx="-4" cy="-2" rx="67" ry="11" fill="#191319" opacity=".91"/>'+
   '<path d="M-33-65-37-7-30-2-11-2-11-12-20-13-12-64m19 0 1 44 7 15h23v-7l-13-6 1-52Z" fill="#211a20" stroke="#3b2a30" stroke-width="3"/>'+
   '<path d="M-29-140-50-132-59-86-52-49-47-58-45-87-31-113l-10 94 29-4 15-44 5 43 31 4-10-94 17 34 10 17 6-8-10-28-19-38-28-12Z" fill="#29212a" stroke="#4a3440" stroke-width="3"/>'+
   '<path d="M-16-132q-17-12-18-30 3-25 23-26 28 2 24 24-1 21-10 33l-2 10-16-1Z" fill="#70605b"/>'+
   '<path d="M-29-158q8-5 14-2m4 1q7-4 17-3M-20-141l19 1" stroke="#1b171e" stroke-width="4"/>'+
   '<path d="M-23-146q12 9 25 1l-5 13-12 2Z" fill="#493139"/>'+
   '<path d="M-12-112l-7 18 19 18 9-14-11-19m-17 41 5 16m40-59 11 17" fill="none" stroke="#6f594e" stroke-width="3"/>'+
   '<path d="M-53-56l-8 15m10-12-4 17m7-17-1 14M54-66l6 16m-4-14 9 9" stroke="#79645d" stroke-width="2" stroke-linecap="round"/></g>':"";

  const rendered=doors.map(([r,x],i)=>passage(x,r==="proof"?195:173,r==="proof"?145:152,r==="proof"?326:348,"mo-"+r,r!=="proof"||s.opened,{
   hinge:i%2?"right":"left",wood:r==="proof"?"#594741":"#5e473b",swing:r==="proof"?.21:.24,
   moving:r==="proof"&&RoomArt.consume("margin-proof"),
  })).join("");
  const clicks=doors.filter(([r])=>linked(State.get().room,r==="home"?HOME:ids[r])).map(([r,x])=>hs("mo-go-"+r,x,178,r==="proof"?120:150,343,labels[r],"v_mo-"+r)).join("");
  const caption={work:"Examine the routing table",file:"Read the sealed original",reset:"Pull the treadle pin","handoff":"Inspect the held paper and clamp",foil:"Inspect the diverted copy and foil"}[target];
  const nums=Array.from({length:94},(_,i)=>{const x=(i*137+17)%1280,y=90+(i*61)%398;return '<path d="M'+x+' '+y+'l'+(5+(i%22))+' 1" stroke="'+(i%2?"#322b2d":"#6c5b51")+'" opacity=".35"/>';}).join("");
  return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="mo-depth"><stop stop-color="#110f15"/><stop offset="1" stop-color="#2b2228"/></linearGradient><linearGradient id="mo-top" x2=".4" y2="1"><stop stop-color="#806951"/><stop offset="1" stop-color="#4a3a34"/></linearGradient><radialGradient id="mo-pool"><stop stop-color="#a67048" stop-opacity=".54"/><stop offset="1" stop-color="#3a3025" stop-opacity="0"/></radialGradient></defs>'+
    '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#251f26"/><image href="'+texture+'" x="0" y="18" width="1280" height="541" preserveAspectRatio="xMidYMid slice" opacity=".21"/>'+
    '<path d="M0 510h1280v210H0Z" fill="#362c31"/><path d="M0 540h1280M0 590h1280M0 653h1280M452 512 225 720M665 512 650 720M876 512l244 208" stroke="#251f25" stroke-width="7"/>'+nums+
    '<ellipse cx="609" cy="369" rx="659" ry="358" fill="url(#mo-pool)"/></g><g id="layer-mid">'+fixtures+rendered+shadow+props+'</g><g id="layer-front"></g>'+
    '<g id="hotspots">'+clicks+(canUse?hs("mo-"+target,359,400,492,104,caption,"v-mo-fixture"):"")+'</g></svg>';
 }
 const actions={"mo-enter":()=>go("vestibule"),"mo-work":bench,"mo-handoff":()=>record("handoff"),"mo-foil":()=>record("foil"),"mo-reset":recess,"mo-file":file,
  ...Object.fromEntries(["home",...Object.keys(ids)].map(r=>["mo-go-"+r,()=>go(r)]))};
 return {enabled,owns,linked,listed,objective,hints,journal,done,homeArt,homeSpot,actions,scene};
})();
