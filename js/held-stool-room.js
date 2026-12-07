"use strict";
const HeldStoolRoom=(C=>{
  const {home,bay,landing}=C,here=()=>State.get().room,seed=()=>State.get().counts.code;
  const available=()=>Refuge.available()&&Refuge.has("filed");
  const read=()=>C.restore(State.flag(C.key));
  const linked=(a,b)=>C.links(a,b,{available:available(),s:read()});
  const p=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const passage=[
    "The floor was gone on the office print, so we had to get out through the loft. Mara chained the stool first, then lifted me up.",
    "I left my red sock on their side. The man with the register asked where the other child was. Mara told him to count his own feet. — Nell"
  ];
  const hints=["One set of stool feet has rubbed through the finish. The copy has no marks beneath its feet.",
    "Slide the real stool under the raised ledge. Use the tether on the iron wall ring.",
    "Turn toward the lantern and back. Step up only once you’ve seen which stool stayed."];
  const safe=()=>!Popups.count()&&!Rooms.transitioning();
  function go(to){
    if(safe()&&linked(here(),to)){AudioM.creakDoor();Rooms.goto(to);}
  }
  function hatch(){
    return `<g id="v_hs-enter" data-floor-hatch="held-stool">`+
      p("M871 527h93l37 37-149 4Z","#28221e","#665039",5)+
      p("M879 530h79l26 26-124 6Z","#765c43","#302822",3)+
      p("M874 549l103-3m-35-14 14 24m-58-25-7 28","none","#ac8561",1.5)+
      p("M916 537l9-3 8 4-1 5-15 1Z","none","#d3ac75",3)+
      "</g>";
  }
  const homeArt=()=>available()?hatch():"";
  const homeSpot=hs=>available()?hs("hs-enter",851,516,149,63,"Descend through the hatch beside the hammock","v_hs-enter"):"";
  function note(){
    const body=document.createElement("div");
    for(const line of passage){const e=document.createElement("p");e.textContent=line;body.append(e);}
    body.append(FieldNotebook.excerptButton("held-stool:nell","The red sock",passage));
    Popups.open({title:"THE RED SOCK",bodyEl:body});
  }
  function update(action,i){
    if(!safe()||here()!==(action==="help"?landing:bay))return;
    if(action==="help"&&read().helped){note();return;}
    const {s,result}=C.act(read(),action,i,seed());
    if(!result)return;
    if(result==="unstable"||result==="untested"||result==="empty"){
      AudioM.woodCatch();
      RoomFeedback.show({empty:"The tether can reach beneath the ledge.",unstable:"The step shifts under my hand.",untested:"The hook’s in. Will it stay if I look away?"}[result]);return;
    }
    State.setFlag(C.key,s);
    if(result==="crossed"){go(landing);return;}
    RoomFeedback.clear();
    const focus=document.activeElement?.dataset?.hs;
    Rooms.render();Game.refreshHUD();
    if(result==="helped"){
      State.logEvent("survey","Helped Nell onto the ledge beneath the Refuge Loft");
      AudioM.discover();
      document.querySelector('#scene-holder > svg #hotspots [data-hs="hs-help"]')?.focus({preventScroll:true});
      note();return;
    }
    if(focus){
      const buttons=document.querySelector("#scene-holder > svg #hotspots");
      (buttons?.querySelector(`[data-hs="${focus}"]`)??buttons?.querySelector('[data-hs="hs-clip"]'))?.focus({preventScroll:true});
    }
    if(result==="moved"&&s.stool!==null&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      document.getElementById("v_hs-stage")?.animate([{translate:(s.stool===0?-187:175)+"px -7px"},{translate:"0px 0px"}],
        {duration:300,easing:"cubic-bezier(.23,.67,.29,1)"});
    }
    if(result!=="front"&&result!=="away")AudioM.woodCatch();
  }
  function door(id,x,to){
    return `<g data-wall-frame="${x},203,151,319">`+RoomArt.threshold(id,{x:x+10,y:214,width:131,height:307},{leaf:false,stone:"#655244",receiving:to,apertureDetail:p("M20 249h91m-85-26h78m-72-26h65m-59-26h53","none","#9b8268",3)})+"</g>";
  }
  function stool(id,x,y,{worn=false,solid=false,position=false}){
    return `<g id="v_${id}" transform="translate(${x} ${y})" data-stool="${id}" data-step-position="${position?"ledge":"parked"}">`+
    (solid?p("M-58 6q54-18 129 2l-11 13q-64 9-121-2Z","#231c1c"):
      p("M-57 10h116","none","#59514b",1))+
    p("M-42-45l-9 51 12 4 11-48m57-5 14 50 14-3-12-51m-64-14-8 49 10 1 10-47","url(#held-oak)","#322824",3)+
    p("M-56-54l22-16h67l28 13-8 14-104 1Z","url(#held-oak)","#271f1d",4)+
    p("M-50-54h105m-83-8h48m-65 8 34-1 42 2m-69 56 8 2m68 2 7-1","none","#ae8a62",1.4)+
    p("M-32-31h69v8h-69Z","#675040","#3b2e27",2)+
    (worn?p("M-49 14l12 1 9-4m-10 10 17-5m57-4 16-1 13-3m-18 9 9-1","none","#c1a17b",2):"")+
    "</g>";
  }
  function lanternBack(spot){
    return {art:`<g id="v_hs-turn">`+FixtureLight.hang("held-facing",638,187,{roof:42,wide:1.32,enamel:"#535951",spill:[637,516,481]})+"</g>"+
      p("M397 257h481v201H397Z","#463a32","#231f20",5)+
      p("M416 278h442v157H416Z","#716457","#a18066",3)+
      p("M457 383h341m-303-2 5-42h80l6 42m14-2v-34h129v33m-150-22q36-86 95-49","none","#423630",5)+
      p("M667 303l21 3-13 16","none","#423630",5)+
      p("M378 472h525","none","#4a3e38",7),
      hot:spot("hs-turn",344,116,589,373,"Face the ledge again","v_hs-turn")};
  }
  function bayProps(s,spot){
    if(s.away)return lanternBack(spot);
    const real=C.real(seed()),xs=[461,823],base=558;
    const art=p("M387 265h556v123H387Z","#2b2625","#514234",6)+
      p("M391 365h548l-19 35H407Z","url(#held-oak)","#2c2322",4)+
      p("M416 375h505m-476 12h452","none","#967c60",2)+
      p("M408 401l6 145m503-145-9 145","none","#584637",13)+
      p("M561 584l54-46h67l48 46Z","#5b4b42","#685545",3)+
      p("M573 577h142","none","#a48a70",2)+
      p("M417 589c26-13 42-10 64-3m282 3c35-13 59-9 80-4","none","#221e1d",2);
    const stage=s.stool!==null?stool("hs-stage",648,550,{solid:s.stool===real,position:true}):"";
    const stands=xs.map((x,i)=>s.stool===i?
      `<g transform="translate(${x} ${base})">${i===real?p("M-49 14l12 1 9-4m-10 10 17-5m57-4 16-1 13-3m-18 9 9-1","none","#c1a17b",2):""}</g>`:
      stool("hs-move-"+i,x,base,{worn:i===real,solid:i===real})).join("");
    const hook=`<g id="v_hs-clip">`+p("M716 445h18v24h-18Z","#675649","#3d3028",3)+
      p("M725 449q-13 3-13 12t13 9q15-2 15-11t-15-10Z","none","#9f8869",4)+
      (s.hook?p("M731 463q-9 26-33 35l-49 12","none","#412f26",9)+p("M731 463q-9 26-33 35l-49 12","none","#ae9164",3):
       p("M731 463q23 21 20 52","none","#967555",4))+"</g>";
    const exit=`<g id="v_hs-step">`+p("M550 271h197v88H550Z","#322a27","#544437",2)+
      p("M551 348l26-57h145l24 57Z","#4c3b31")+p("M551 348h195","none","#9c8061",3)+"</g>";
    const turn=`<g id="v_hs-turn">`+p("M1053 217h116v259h-116Z","#362d2a","#563f34",4)+
      p("M1067 454h86V235h-86Z","#584b43","#2c2523",2)+p("M1091 359q10-17 9-54l22 2q4 36-6 49l25 10q-2 16-19 21l-28-7Z","#793d38","#4b312e",3)+
      p("M1094 316l25 3","none","#c58371",3)+p("M1086 425h43l-12-10m12 10-12 10","none","#aa8b69",3)+"</g>";
    return {art:art+exit+stands+stage+hook+turn,
      hot:spot("hs-turn",1043,219,136,257,"Turn toward the lantern wall","v_hs-turn")+
      (s.stood?"":xs.map((x,i)=>s.stool===i||s.hook?"":spot("hs-move-"+i,x-64,base-75,128,92,
        (i===0?"Left":"Right")+" stool. "+(i===real?"Scuffed floor and a contact shadow. ":"Unmarked floor. ")+"Slide toward the ledge","v_hs-move-"+i)).join("")+
        spot("hs-clip",707,443,54,78,s.hook?"Unclip the stool tether":"Use the wall tether","v_hs-clip"))+
      spot("hs-step",547,265,205,134,"Step up to the raised ledge","v_hs-step")};
  }
  function landingProps(s,spot){
    const id="v_hs-help",hair=p("M-21-103q-3-21 13-27 25-8 34 14l-1 23-8 1-17-9-18 8Z","#332924","#291f1e",2);
    const person=`<g transform="${s.helped?"translate(732 423)":"translate(662 496)"}" data-nell="${s.helped?"on-ledge":"below"}">`+
      p("M-12-42l-8 39 13 2 13-26 7 25 14-3-3-41Z","#554747","#322b2a",2)+
      p("M-34-33l8-43 22-10 30 8 15 48-18 4-9-24-32 3-7 16Z","#724941","#382c28",3)+
      p("M-16-108q4-19 32-7 11 10 3 27-10 12-22-1Z","#aa8775", "#4f3b33",2)+hair+
      p(s.helped?"M-29-67l-25 17m73-16 24 3":"M-29-73l-29-29m82 35 32-38","none","#9e7969",8)+"</g>";
    return {art:p("M319 329h633v93H319Z","#4c3a31","#655242",5)+p("M322 387h626l-11 32H332Z","url(#held-oak)","#392d28",4)+
      p("M372 419l-16 112m530-112 19 105","none","#564134",12)+
      p("M480 419h342v152H480Z","#2f2523","#584037",5)+`<g id="${id}">`+person+
      (s.helped?p("M555 399l25-11 53 8-15 11-57-1Z","#a28b6e","#5a453a",2)+
      p("M575 397h27m-19 3 31 2","none","#5b473b",1):"")+"</g>",
      hot:s.helped?spot("hs-help",543,370,100,50,"Read Nell’s letter",id):
       spot("hs-help",583,361,159,143,"Take Nell’s hand and help her onto the ledge",id)};
  }
  function scene(hs,room=here(),passive=false){
    const q=Settings.get("quality"),s=read(),far=room===landing;
    const spot=passive?()=>"":hs,props=far?landingProps(s,spot):bayProps(s,spot);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-held-stool="${room}" data-side="${far?"landing":s.away?"wall":"ledge"}" data-door-wall="105,79,1175,521">
      <defs><linearGradient id="held-oak" x2="8%" y2="100%"><stop stop-color="#a08363"/><stop offset=".44" stop-color="#77604a"/><stop offset="1" stop-color="#42332d"/></linearGradient><radialGradient id="held-wall"><stop stop-color="#584a43"/><stop offset="1" stop-color="#323030"/></radialGradient></defs>
      <g id="layer-back"><rect width="1280" height="720" fill="#272526"/><path d="M105 79h1070v442H105Z" fill="url(#held-wall)"/>
      ${q==="low"?"":DoorwayView.wall({x:105,y:79,width:1070,height:442},"gallery-wall",q)}
      <path d="M105 521h1070l105 199H0Z" fill="#423432"/>
      <path d="M105 521h1070M80 560h1120M52 616h1176M24 671h1232M351 521l-97 199m378-199v199m249-199 96 199" stroke="#2a2424" stroke-width="3" fill="none"/>
      ${!far&&s.away?"":FixtureLight.hang(far?"held-upper":"held-bay",639,144,{roof:42,wide:1,enamel:"#5f5146",spill:[638,520,436]})}
      </g><g id="layer-mid">${door("hs-back",157,passive?null:far?bay:home)}${props.art}</g>
      <g id="layer-front"></g><g id="hotspots">${spot("hs-back",157,203,151,318,far?"Go back down to the stool bay":"Return through the Refuge Loft hatch","v_hs-back")}${props.hot}</g></svg>`;
  }
  function onTravel(from,to){
    if(from===bay&&to===home)State.setFlag(C.key,C.act(read(),"leave",null,seed()).s);
  }
  const actions={"hs-enter":()=>go(bay),"hs-back":()=>go(here()===landing?bay:home),
    "hs-turn":()=>update("turn"),"hs-clip":()=>update("clip"),"hs-step":()=>update("cross"),
    "hs-move-0":()=>update("move",0),"hs-move-1":()=>update("move",1),"hs-help":()=>update("help")};
  const objective=()=>C.owns(here())&&!read().helped?(here()===bay?"Find a foothold that stays put":"Help Nell reach the ledge"):null;
  const journal=()=>read().helped?'<section class="investigation-journal"><h3>Held in Place</h3><p>One real foothold was enough to take Nell above the copied floor.</p></section>':"";
  return {owns:C.owns,linked,scene,actions,onTravel,homeArt,homeSpot,hints,objective,journal,listed:()=>available()?[bay,landing]:[]};
})(HeldStool);
