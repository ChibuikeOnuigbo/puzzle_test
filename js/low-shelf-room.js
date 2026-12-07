"use strict";
const LowShelfRoom=(C=>{
 const here=()=>State.get().room,edition=()=>C.edition(State.get().counts.code);
 const open=()=>State.flag("fullSurvey")===true&&(DocketRoom.done()||C.own(here()));
 const linked=(a,b)=>C.linked(a,b,open());
 const read=()=>C.restore(State.flag(C.key));
 const ready=()=>!Popups.count()&&!Rooms.transitioning();
 const note=["They watched the swinging shelf from above. They couldn't see the floor under the strip of wool.","I laid low and slid the request out for the girl upstairs. By morning they'd marked the girl as absent, but they'd stopped counting feet altogether. — Mara"];
 const path=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const quiet=t=>t==="low";
 function door(id,x,dest,passive){
   const bounds={x:x+13,y:220,width:125,height:302};
   return `<g id="v_${id}" data-wall-frame="${x},205,151,318"><defs><clipPath id="cut-${id}"><rect x="${bounds.x}" y="220" width="125" height="302"/></clipPath></defs>`+
     path(`M${x} 522V205h151v317Z`,"url(#shelf-oak)","#24201e",5)+path(`M${bounds.x} 521V220h125v301Z`,"#292825","#a18b6a",2)+
     (passive?path(`M${bounds.x} 220l21 41v220l-21 40m125-301-28 41v220l28 40`,"#554438"):
       DoorwayView.slot(dest,bounds,{cut:"cut-"+id}))+
     path(`M${x+11} 522h129`,"none","#ad926d",3)+"</g>";
 }
 const homeArt=()=>open()?'<defs><linearGradient id="shelf-oak"><stop stop-color="#715841"/><stop offset=".45" stop-color="#80624a"/><stop offset="1" stop-color="#40362e"/></linearGradient></defs>'+door("ls-enter",1038,C.loft,false):"";
 const homeSpot=hs=>open()?hs("ls-enter",1038,205,151,318,"Step into the clerk’s watch loft","v_ls-enter"):"";
 function go(to){if(ready()&&linked(here(),to)){AudioM.creakDoor();Rooms.goto(to);}}
 function letter(){
   const body=document.createElement("div");
   for(const row of note){const p=document.createElement("p");p.textContent=row;body.append(p);}
   body.append(FieldNotebook.excerptButton("low-shelf:request","The request under the wool",note));
   document.querySelector('svg #hotspots [data-hs="ls-reach"]')?.focus({preventScroll:true});
   Popups.open({title:"THE REQUEST UNDER THE WOOL",bodyEl:body});
 }
 function update(action,i){
   if(!ready()||here()!==C.shelf)return;
   const s=read(),e=edition(),focus=document.activeElement?.dataset?.hs;
   if(action==="reach"&&s.kept){letter();return;}
   const result=C.act(s,e,action,i);
   if(!result)return;
   if(result==="seen"||result==="blocked"){
     AudioM.woodCatch();
     const edge=document.querySelector(result==="seen"?"[data-shelf-glass]":"[data-shelf-hem]");
     if(edge&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
       edge.animate(result==="seen"?[{filter:"brightness(1.85)"},{filter:"none"}]:[{transform:"translateY(2.5px)"},{transform:"translateY(0)"}],{duration:370,easing:"ease-out"});
     }
     RoomFeedback.show(result==="seen"?"A fingernail taps the glass upstairs. I pull back.":"The hem meets my arm. I can reach beneath it from the floor.");
     return;
   }
   State.setFlag(C.key,s);RoomFeedback.clear();
   if(result==="clear")State.logEvent("survey","Recovered Mara’s unwatched request below the Wire Stair");
   Rooms.render();Game.refreshHUD();
   if(focus)document.querySelector(`#scene-holder [data-hs="${focus}"]`)?.focus({preventScroll:true});
   if(result==="clear"){AudioM.discover();letter();}else AudioM.woodCatch();
 }
 const sideY=z=>530-z*142;
 function emblem(i,x,y){
   return `<g transform="translate(${x} ${y})">`+path("M-20-18h40v36h-40Z","url(#shelf-metal)","#45352a",3)+
      path(["M-12 8 0-9 12 8Z","M-11-9h22v18h-22Z","M-12 0 0-11 12 0 0 11Z"][i],"none","#e8ca91",2.8)+"</g>";
 }
 function loft(e){
   // The silhouette of the real observer is shown here, not at the working
   // bench. Each set of carved stations is attached to a real slit.
   const active=[18,50,82].indexOf(e.clerk);
   return path("M302 141h680v287H302Z","url(#shelf-oak)","#211d1b",7)+
     [369,586,803].map((x,i)=>{
       const symbol=(i+e.order)%3;
       return `<g role="img" aria-label="${["Triangle","Square","Diamond"][symbol]} grille: ${i===active?"a clerk is silhouetted in the slit":"empty slit"}">
       <rect x="${x}" y="186" width="121" height="178" fill="#221f20" stroke="#a0805e" stroke-width="5"/>
       <rect x="${x+8}" y="195" width="105" height="160" fill="${i===active?"#948164":"#393a36"}"/>
       ${i===active?`<path d="M${x+25} 351q3-50 32-60c-36-30-13-80 10-77 31 3 37 46 18 68q28 21 26 69Z" fill="#312522"/>
       <path d="M${x+67} 264h16m-9-8 14 4" fill="none" stroke="#d6ae82" opacity=".57" stroke-width="2"/>`:path(`M${x+12} 328h101l-22-15-61 5Z`,"#282926")}
       <path d="M${x+41} 196v159m35-159v159" stroke="#373332" stroke-width="3" opacity=".45"/>
       ${emblem(symbol,x+60,394)}</g>`;
     }).join("")+
     path("M304 486h674v12H304Z","url(#shelf-metal)","#24211f",3)+path("M319 493v49m114-49v47m212-47v45m207-45v48m115-48v41","none","#423b33",6);
 }
 function bench(s,e,hs){
   const positions=[464,640,816],loc=s.rail===null?754:positions[s.rail];
   const names=["Triangle","Square","Diamond"];
   const slit='<g data-shelf-glass>'+path("M358 181h566v31H358Z","url(#shelf-oak)","#302821",5)+path("M370 203h541m-518 9v9m219-9v9m269-9v9","none","#a08968",3)+"</g>";
   const rail=positions.map((x,i)=>`<g id="v_ls-rail-${i}">`+emblem((i+e.order)%3,x,255)+
     path(`M${x-21} 224h42m-17 59h-7`,"none","#b69a72",3)+"</g>").join("");
   const z=sideY(1.06)+44;
   const felt=s.rail===null?
     path("M744 283q11-16 25 0v104h-24Z","url(#shelf-wool)","#3b2d2e",3):
     path(`M${loc-51} 218h102v${Math.round(z-221)}q-23 11-48 1t-54 1Z`,"url(#shelf-wool)","#3c2a28",4)+
     [-33,-14,15,35].map((dx,i)=>path(`M${loc+dx} 226q${i%2?6:-4} 73 -4 ${Math.round(z-226)}`,"none",i%2?"#856253":"#342b2c",i%2?2:2.6)).join("");
   // This side profile uses the same actual intersection coordinates as
   // the puzzle. Upper tall approach touches the cloth, the low approach
   // passes under its hem, and the parcel stays at the same shelf depth.
   const reach=C.sample(e.clerk,s.low?.5:1.95),clearance=sideY(reach.z)+44;
   const cue=path(`M914 334v134m-12-95h22m-22 51h22`,"none","#524434",5)+
     path(`M904 ${clearance}h20`,"none",s.low?"#91a99d":"#b49772",5)+
     path("M881 422h28","none","#a98f68",2);
   const casework=path("M355 309v137m568-137v137","none","#3b312b",11)+
     path("M356 312v128m566-128v128","none","#8b6d54",2)+
     path("M355 441h568v34H355Z","url(#shelf-oak)","#2d251f",4)+
     path("M384 475v36m502-36v36","none","#403127",9);
   const parcel=`<g id="v_ls-reach">`+path("M551 430l32-26h125l27 26v22H551Z","url(#shelf-oak)","#342b26",5)+
     path("M562 446h165m-79-7h30","none","#a2845d",3)+
     (s.kept?path("M607 403l17-23 70 5-7 22Z","#b5a17b","#40352a",2):path("M604 413h101","none","#352820",3))+
     "</g>";
   const posture=`<g id="v_ls-crouch">`+
     path("M331 481l27-34h116l25 34v21H332Z","url(#shelf-oak)","#342a23",4)+
     path(s.low?"M350 483q59-34 127-2l-4 12H351Z":"M351 483h123v10H351Z","#8f7561","none")+ "</g>";
   return {art:casework+slit+rail+'<g data-shelf-hem>'+felt+"</g>"+cue+posture+parcel,
   hot:positions.map((x,i)=>hs("ls-rail-"+i,x-36,221,72,61,`${names[(i+e.order)%3]} rail${s.rail===i?", screen here":""}; slide the wool`,"v_ls-rail-"+i)).join("")+
    hs("ls-crouch",318,447,188,63,s.low?"Stand up from the floor":"Kneel beside the shelf","v_ls-crouch")+
    hs("ls-reach",546,389,190,68,s.kept?"Read the recovered request":"Reach for the shelf handle","v_ls-reach")};
 }
 function scene(hs,room=here(),passive=false){
   const s=read(),e=edition(),q=Settings.get("quality"),work=room===C.shelf;
   const hot=passive?()=>"":hs, props=work?bench(s,e,hot):{art:loft(e),hot:""};
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-low-shelf="${room}" data-door-wall="105,65,1175,520">
   <defs>
    <linearGradient id="shelf-oak" x2="10%" y2="100%"><stop stop-color="#957555"/><stop offset=".4" stop-color="#6e5742"/><stop offset="1" stop-color="#43362e"/></linearGradient>
    <linearGradient id="shelf-wool"><stop stop-color="#493837"/><stop offset=".4" stop-color="#746051"/><stop offset="1" stop-color="#4a3732"/></linearGradient>
    <linearGradient id="shelf-metal" x2="20%" y2="100%"><stop stop-color="#a28362"/><stop offset="1" stop-color="#51463a"/></linearGradient>
    <radialGradient id="shelf-room"><stop stop-color="#56534a"/><stop offset="1" stop-color="#2d3030"/></radialGradient>
   </defs>
   <g id="layer-back"><rect width="1280" height="720" fill="#252627"/><path d="M105 65h1070v455H105Z" fill="url(#shelf-room)"/>
   ${quiet(q)?"":DoorwayView.wall({x:105,y:65,width:1070,height:455},"gallery-wall",q)}
   <path d="M105 520h1070l105 200H0Z" fill="#433931"/><path d="M105 518h1070M62 602h1156M25 675h1230M385 520l-74 200m329-200v200m256-200 75 200" fill="none" stroke="#2b2522" stroke-width="3"/>
   ${FixtureLight.hang(work?"shelf-lamp":"shelf-loft-lamp",636,133,{roof:42,wide:.88,enamel:"#57594d",spill:[636,519,377]})}
   </g><g id="layer-mid">${door("ls-back",133,work?C.loft:C.home,passive)}${work?"":door("ls-next",985,C.shelf,passive)}${props.art}</g>
   <g id="layer-front"></g><g id="hotspots">${hot("ls-back",133,205,151,318,work?"Return to the watch loft":"Return to the docket shelf","v_ls-back")}
   ${work?"":hot("ls-next",985,205,151,318,"Step down to the low shelf","v_ls-next")}${props.hot}</g></svg>`;
 }
 const objective=()=>C.own(here())&&!read().kept?"Reach the request without being seen":null;
 const hints=["From the loft, note which carved grille the clerk watches through.","Slide the wool onto the matching rail. It needs to cover the higher sightline.","Reach under the hem while kneeling. The return stays open at every step."];
 const journal=()=>read().kept?'<section class="investigation-journal"><h3>The Low Shelf</h3><p>Mara sent help through a gap the clerk could not see.</p></section>':"";
 const actions={"ls-enter":()=>go(C.loft),"ls-back":()=>go(here()===C.loft?C.home:C.loft),"ls-next":()=>go(C.shelf),"ls-crouch":()=>update("crouch"),"ls-reach":()=>update("reach")};
 C.rails.forEach((_,i)=>actions["ls-rail-"+i]=()=>update("rail",i));
 return {own:C.own,homeArt,homeSpot,linked,actions,scene,listed:()=>open()?[C.loft,C.shelf]:[],objective,hints,journal,preview:id=>()=>scene(()=>"",id,true)};
})(LowShelf);
