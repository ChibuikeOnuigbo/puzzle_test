/* Original workshop art. Character checks are shown in the wired pane, not on exits. */
"use strict";
const RepairWing=(()=>{
  const M=RepairRoom, key="repair-joinery-v1",home=M.home;
  const rooms=["repairbench","repairrack","repairwall","repairscreen","repairletter"];
  const available=()=>State.flag("fullSurvey")===true&&LouverRoom.done();
  const owns=room=>rooms.includes(room);
  const current=()=>State.get().room;
  const read=()=>M.restore(State.flag(key));
  const token=()=>State.get().counts.code;
  const story="Mara planed the door from inside. The clean register says the lodger never found a way out. This letter tells where she held the panel for him, behind the counterweight.";
  const hints=["Bring both panels and the felt from the salvage rack.",
    "Look at the outside cuts and the upper stops on the wall. Turn the two panels so their cuts match the outer traces and upper stops.",
    "The press needs its felt jaw. If something stops at the wired glass, get behind the hanging apron until it passes."];
  const linked=(a,b)=>available()&&M.linked(a,b,read());
  const listed=()=>available()?rooms.filter(r=>r!=="repairletter"||read().opened):[];
  const journal=()=>read().filed?'<section class="investigation-journal"><h3>The Repair Room</h3><p>'+story+'</p></section>':"";
  function go(to){
    if(Popups.count()||Rooms.transitioning()||!linked(current(),to))return;
    AudioM.creakDoor();Rooms.goto(to);
  }
  function use(id) {
    if(!available()||!owns(current())||Rooms.transitioning())return "ignored";
    const s=read(),result=M.act(s,current(),id,token());
    if(["ignored","unready","listening"].includes(result))return result;
    State.setFlag(key,s);
    if(result==="noise")AudioM.footsteps(s.strikes);
    else if(result==="passed")AudioM.footsteps(2);
    else if(result==="filed"||result==="opened")AudioM.discover();
    else AudioM.woodCatch();
    if(result==="filed"){
      State.logEvent("survey","Mara’s repair letter was kept");
      State.setCheckpoint("Mara’s letter · the panel returns to the counterweight.");
    }
    return result;
  }
  let slideOpening=false;
  const top={x:422,y:400,w:289,depth:43,splay:21,floor:530,style:"workshop",material:"oak"};
  const fromTop=(side,v)=>side===3?100-v:v;
  const edge=(side,v)=>[[v,0],[100,v],[100-v,100],[0,100-v]][side];
  const inset=(side,v)=>[[v,27],[73,v],[100-v,73],[27,100-v]][side];
  const engraved=(piece,x,y,angle)=>{
    const branches=[0,1,2,3].map(side=>{
      const v=M.port(piece,side,0),p=edge(side,v),q=inset(side,v);
      return '<path d="M'+p.join(" ")+'Q'+q.join(" ")+' 50 50" fill="none" stroke="'+(side===0?"#684d30":"#4e3829")+'" stroke-width="3" stroke-linecap="round"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.3" fill="#edcd9e"/>';
    }).join("");
    return '<g transform="translate('+x+' '+y+')"><g class="repair-cheek" style="transform:rotate('+angle*90+'deg)"><rect width="100" height="100" rx="3" fill="url(#repair-wood-'+piece+')" stroke="#362a24" stroke-width="3"/>'+
      '<path d="M8 13q36 -11 53 1t31 1M9 37q27 7 48 -2t35 -1M8 68q44 -7 83 -1M7 83q18 -7 40 -1t43 0" fill="none" stroke="#9c7750" opacity=".75" stroke-width="1.5"/>'+branches+
      '<path d="M7 4h19l-3 4H9Z" fill="#d8b88a"/><circle cx="50" cy="50" r="6" fill="none" stroke="#ccac7d" stroke-width="2"/></g></g>';
  };
  const mark=(x,y,cls)=>'<circle class="'+cls+'" cx="'+x+'" cy="'+y+'" r="3.4" fill="#f0d6a6" stroke="#49362c" stroke-width="1"/>';
  function plate(kind,s){
    const e=M.edition(token()),outer=kind==="imprint",inner=kind==="lip";
    const surface='<defs><linearGradient id="repair-wood-0" x2="1" y2="1"><stop stop-color="#d3ad77"/><stop offset="1" stop-color="#99704c"/></linearGradient><linearGradient id="repair-wood-1" x2="1" y2="1"><stop stop-color="#bb8a60"/><stop offset="1" stop-color="#7e5d46"/></linearGradient></defs>';
    const label=outer?'Outside trace: left at '+(100-e.outerA)+' and right at '+e.outerB+' from the top.':
      kind==="compare"?'Tracing of both panels. Outside left '+fromTop(3,e.outerA)+', left upper stop '+e.crownA+', right upper stop '+e.crownB+', outside right '+e.outerB+'.':inner?'Upper stops: left at '+e.crownA+' and right at '+e.crownB+' from each panel’s left edge.':
      'Left panel outside cut '+(100-M.port(0,3,s.a))+' and upper cut '+M.port(0,0,s.a)+'. Right panel upper cut '+M.port(1,0,s.b)+' and outside cut '+M.port(1,1,s.b)+'.';
    return '<svg class="repair-plate" data-repair-plate="'+kind+'" viewBox="0 0 288 140" role="img" aria-label="'+label+'">'+(kind==="fit"?surface:"")+
      '<rect x="1" y="1" width="286" height="138" rx="7" fill="#272420" stroke="#6f5843" stroke-width="2"/>'+
      '<path d="M40 20h100v100H40zM148 20h100v100H148z" fill="#4b3e33" stroke="#ac8b6c" stroke-width="2" stroke-dasharray="5 4"/>'+
      (kind==="compare"?mark(40,20+fromTop(3,e.outerA),"repair-cut")+mark(248,20+fromTop(1,e.outerB),"repair-cut")+mark(40+e.crownA,20,"repair-cut")+mark(148+e.crownB,20,"repair-cut"):outer?mark(40,20+fromTop(3,e.outerA),"repair-cut")+mark(248,20+fromTop(1,e.outerB),"repair-cut"):
       inner?'<path d="M34 11h220v13H34Z" fill="#8e6f50" stroke="#c4a47a" stroke-width="2"/>'+mark(40+e.crownA,20,"repair-cut")+mark(148+e.crownB,20,"repair-cut"):
       engraved(0,40,20,s.a)+engraved(1,148,20,s.b)+(s.pad?'<path d="M27 10h232m-232 120h232" stroke="#b9b4a1" stroke-width="6" stroke-dasharray="2 2"/>':""))+'</svg>';
  }
  const show=(title,node)=>Popups.open({title,bodyEl:node,className:"work-panel quiet-puzzle repair-panel",...Game.puzzleGuide({title,hints})});
  function look(id){
    if(use(id)!=="seen")return;
    const node=document.createElement("div");
    node.innerHTML=plate(id,read())+'<p class="repair-caption">'+(id==="imprint"?"Trace the outside cuts.":"The upper stops fit into these cuts. Felt goes under the iron.")+'</p>';
    show(id==="imprint"?"Planer’s imprint":"The folded lip",node);
  }
  function bench(){
    const node=document.createElement("div");
    const controls=[["fit","Fit both panels"],["a","Turn left panel"],["b","Turn right panel"],["pad","Line the iron jaw"],["press","Pull the press"]];
    const s0=read(), traced=s0.imprint&&s0.lip;
    const steps={a:s0.a,b:s0.b};
    node.innerHTML='<div class="repair-comparison"><div data-repair-visual></div>'+
      (traced?'<details><summary>Compare both traces</summary>'+plate("compare",s0)+'</details>':"")+
      '</div><div class="repair-controls">'+controls.map(([id,label])=>'<button type="button" class="btn small" data-repair="'+id+'">'+label+'</button>').join("")+'</div><p class="work-response" role="status"></p>';
    let handle;
    function paint(turned){
      const s=read(),vis=node.querySelector("[data-repair-visual]"),existing=vis.firstElementChild;
      if(s.fitted){
        if(turned&&existing?.matches("svg")&&["a","b"].includes(turned)){
          const panel=existing.querySelectorAll(".repair-cheek")[turned==="a"?0:1];
          panel.style.transform="rotate("+(++steps[turned]*90)+"deg)";
          const updated=document.createElement("div");
          updated.innerHTML=plate("fit",s);
          existing.setAttribute("aria-label",updated.firstElementChild.getAttribute("aria-label"));
        }else if(!existing?.matches("svg")||turned==="pad"){
          steps.a=s.a;steps.b=s.b;
          vis.innerHTML=plate("fit",s);
        }
      }
      else if(!existing)vis.innerHTML='<div class="repair-empty" aria-label="Two empty recesses"><span></span><span></span></div>';
      for(const [id] of controls){
        const b=node.querySelector('[data-repair="'+id+'"]');
        b.hidden=id==="fit"?s.fitted:id==="pad"?s.pad||!s.fitted:!s.fitted;
        b.disabled=id==="press"&&s.strikes>=3;
      }
      if(s.strikes>=3)node.querySelector("[role=status]").textContent="Something is at the glass. Get behind the apron.";
    }
    node.addEventListener("click",event=>{
      const b=event.target.closest("[data-repair]");
      if(!b||b.disabled||b.hidden)return;
      const id=b.dataset.repair, result=use(id);
      const status=node.querySelector("[role=status]");
      if(result==="opened"){
        slideOpening=true;Popups.close(handle);Rooms.render();RoomFeedback.show("The timber panel slides open.");return;
      }
      if(result==="noise"){
        Popups.close(handle);Rooms.render();
        RoomFeedback.show(read().strikes===3?"The shadow stops at the glass.":"The iron rings. A footfall answers.");
        return;
      }
      status.textContent=result==="unready"?(id==="fit"?"Two loose panels, on the rack.":"Look at both traces on the wall."):
        result==="ignored"&&id==="pad"?"The jaw needs the felt from the rack.":"";
      paint(id);
      if(b.hidden)node.querySelector('[data-repair="a"]')?.focus({preventScroll:true});
    });
    paint();handle=show("The seam press",node);
  }
  const boxes={repairbench:[[home,85,147],[ "repairrack",295,119],["repairwall",925,130],["repairscreen",1110,118],["repairletter",746,123]],
    repairrack:[["repairbench",98,152]],repairwall:[["repairbench",95,142],["repairscreen",1024,143]],
    repairscreen:[["repairwall",92,142],["repairbench",1037,143]],repairletter:[["repairbench",94,142],[home,1039,146]]};
  const door=(id,x,w)=>RoomArt.threshold(id,{x,y:218,width:w,height:292},{leaf:false,arch:false,stone:"#645446",wood:"#4e3931"});
  const hit=(hs,id,x,w,to)=>RoomArt.doorHit(hs,id,{x,y:218,width:w,height:292},"Go to "+ROOM_CONFIG[to].name);
  function homeArt(){
    if(!available())return "";
    return door("rep-enter",291,136)+(read().filed?door("rep-return",823,134):"");
  }
  function homeSpots(hs){
    if(!available())return "";
    return hit(hs,"rep-enter",291,136,"repairbench")+(read().filed?hit(hs,"rep-return",823,134,"repairletter"):"");
  }
  const panelLeaf='<path d="M750 222h115v286H750Z" fill="#4d3c33" stroke="#2a211e" stroke-width="6"/><path d="M759 231h97v271H759Zm3 32h91m-91 192h91M782 268v181m24-181v181m24-181v181" stroke="#766052" fill="none" stroke-width="3"/><path d="M798 374h28v10h-28z" fill="#b69770" stroke="#49352a" stroke-width="2"/>';
  const walls={repairbench:["#262629","#605240","#46372e"],repairrack:["#2c2b27","#594a37","#473e32"],repairwall:["#2e302d","#545549","#393b32"],repairscreen:["#232521","#454841","#373a32"],repairletter:["#2b2529","#5c4f43","#534232"]};
  function weather(room){
    const q=Settings.get("quality"),count=q==="high"?66:q==="medium"?25:0;
    const plaster=Array.from({length:count},(_,i)=>{
      const x=28+(i*173+room.charCodeAt(7)*11)%1200,y=122+i*89%378;
      return '<path d="M'+x+' '+y+'l'+(7+i%28)+' '+(i%5-2)+' '+(6+i%13)+' '+(i%4-1)+'"/>';
    }).join("");
    const wainscot=room==="repairrack"?'<path d="M60 322h1160v177H60Z" fill="#3b352c" stroke="#6a5a47" stroke-width="7"/><path d="M218 325v171m203-171v171m175-171v171m181-171v171m183-171v171m171-171v171" stroke="#6c5e49" stroke-width="4"/>':
      room==="repairwall"?'<path d="M275 126h690v375H275Z" fill="#5b6155" opacity=".27"/><path d="M278 130l73 19 21-11 98 9 34-13 133 15 110-9 92 11 131-22m-697 352 65-6 70 9 59-7 89 1 142-8 95 14 149-6" fill="none" stroke="#999074" opacity=".35" stroke-width="3"/>':
      room==="repairscreen"?'<path d="M198 129h886v376H198Z" fill="#31362c" stroke="#514e41" stroke-width="7"/><path d="M213 331h847m-722-198v370m633-370v370" stroke="#565a4d" stroke-width="5"/>':
      room==="repairletter"?'<path d="M343 473V242Q643 109 942 242v231Z" fill="#3e3533" stroke="#816953" stroke-width="5"/><path d="M350 340h588m-489-115v246m397-247v247" fill="none" stroke="#67544b" opacity=".7" stroke-width="3"/>':
      '<path d="M0 447h1280m0 15H0" stroke="#9b8971" stroke-width="4" opacity=".13"/>';
    return wainscot+'<g fill="none" stroke="#c8afa0" stroke-width="1.5" opacity=".11">'+plaster+'</g>';
  }
  function scene(hs){
    const s=read(),r=current(),isBench=r==="repairbench";
    let mid="",spots="";
    function add(id,x,y,w,h,label,art){
      mid+='<g id="v_rep-'+id+'">'+art+'</g>';
      spots+=hs("rep-"+id,x,y,w,h,label,"v_rep-"+id);
    }
    for(const [to,x,w] of boxes[r]||[]){
      if(!linked(r,to))continue;
      const id="rep-go-"+to;
      mid+=door(id,x,w);
      spots+=hit(hs,id,x,w,to);
    }
    if(isBench){
      mid+='<g data-repair-shadow="'+s.strikes+'"><path d="M480 145h208v145H480Z" fill="#2b2d29" stroke="#746657" stroke-width="10"/>'+
        (s.strikes?'<path d="M'+(665-s.strikes*31)+' 283q-73-53 -29-89q2-27 27-27q37 9 23 56q28 19 45 60Z" fill="#100f14" opacity="'+(.39+s.strikes*.16)+'"/>':"")+
        '<path d="M482 149l207 137m-207-91 142 94m-75-140l140 94m0-94L481 289m207-93-145 93m79-140-140 94" stroke="#908a75" stroke-width="1.4" opacity=".58"/></g>';
      mid+=FurnitureArt.table("repair-workbench",top);
      if(!s.opened) add("bench",487,333,236,107,"Examine the seam press",'<path d="M492 433v-64l32-26h127l36 26v64h-12v-60l-28-19H527l-24 19v60Z" fill="#515653" stroke="#2a2926" stroke-width="4"/><path d="M517 424l153-1 8 12H506Z" fill="#83715c" stroke="#392e28" stroke-width="3"/><circle cx="594" cy="377" r="13" fill="#76644b" stroke="#352922" stroke-width="4"/><path d="M594 378l54-18" stroke="#a28257" stroke-width="7"/>');
      if(!s.opened||slideOpening)mid+='<defs><clipPath id="repair-leaf-clip"><rect x="744" y="216" width="129" height="294"/></clipPath></defs><g clip-path="url(#repair-leaf-clip)"><g class="'+(slideOpening?"repair-sliding-panel":"")+'">'+panelLeaf+'</g></g>';
      slideOpening=false;
    }else if(r==="repairrack"){
      mid+=FurnitureArt.table("repair-salvage",{...top,x:363,w:537,style:"workshop"});
      for(const [id,x,y,w,h,label,art] of [
        ["left",455,394,90,51,"Take the pale wooden panel",'<path d="M450 417h90l5 13h-99Z" fill="#bf986a" stroke="#49382b" stroke-width="3"/><path d="M457 422h75" stroke="#7c513c" stroke-width="3"/>'],
        ["right",590,392,94,53,"Take the dark wooden panel",'<path d="M585 415h92l5 14h-104Z" fill="#92705a" stroke="#48352c" stroke-width="3"/><path d="M596 421h71" stroke="#4a372e" stroke-width="3"/>'],
        ["jaw",742,388,92,54,"Take the felt jaw liner",'<path d="M747 417h67l12 12h-90Z" fill="#b4a894" stroke="#524c41" stroke-width="3" stroke-dasharray="2 1"/>'],
      ])if(!s[id])add(id,x,y,w,h,label,art);
    }else if(r==="repairwall"){
      add("imprint",383,225,198,187,"Examine the planer’s imprint",'<path d="M395 232h181v168H395Z" fill="#a4997f" stroke="#443628" stroke-width="10"/><path d="M417 252h63v119h-63Zm79 0h54v119h-54Z" stroke="#594938" stroke-width="3" fill="none"/><path d="M423 295h21m81 36h19" stroke="#4d3a2b" stroke-width="5"/>');
      add("lip",679,221,201,185,"Examine the stops on the folded lip",'<path d="M690 226h184v171H690Z" fill="#554c40" stroke="#302823" stroke-width="9"/><path d="M762 248h31v122h-31Z" fill="#ac8c61" stroke="#70563f" stroke-width="4"/><path d="M752 277h27m-2 45h27" stroke="#d4b591" stroke-width="4"/>');
    }else if(r==="repairscreen"){
      const drape='<path d="M477 182h336v344l-82-13-83 14-82-11-89 11Z" fill="#383732" stroke="#23221f" stroke-width="9"/><path d="M502 188v315m35-315v311m55-311v322m49-322v319m58-319v322m73-322v320" stroke="#5a5650" stroke-width="8"/><path d="M471 182h350" stroke="#9c8468" stroke-width="11"/>';
      if(s.strikes)add("cover",479,218,326,308,"Get behind the hanging apron",drape);
      else mid+='<g class="'+(s.screen?"repair-apron-passed":"")+'">'+drape+'</g>'+(s.screen?'<path d="M518 518q103 31 216-3" fill="none" stroke="#9b8873" opacity=".7" stroke-width="3"/>':"");
    }else if(r==="repairletter"){
      mid+=FurnitureArt.table("repair-post",{...top,x:427,w:389,depth:38,floor:530});
      if(!s.filed)add("file",548,360,152,90,"Keep Mara’s letter",'<path d="M550 413h140l-3 19H544Z" fill="#c4a17b" stroke="#6d4d3d" stroke-width="3"/><path d="M550 416l59 8 80-8" fill="none" stroke="#8c684f" stroke-width="2"/><circle cx="610" cy="426" r="4" fill="#713d38"/>');
    }
    const [shade,plaster,floor]=walls[r];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="rep-wall" x2="0" y2="1"><stop stop-color="'+shade+'"/><stop offset="1" stop-color="'+plaster+'"/></linearGradient></defs><g id="layer-back"><rect width="1280" height="720" fill="url(#rep-wall)"/><path d="M0 513h1280v207H0Z" fill="'+floor+'"/><path d="M0 513h1280m-1280 57h1280m-1280 65h1280m-1245 85 350-207m101 207 83-207m188 207-43-207m474 207-289-207" stroke="#2b2623" stroke-width="5"/><path d="M0 109h1280" stroke="#44382e" stroke-width="17"/>'+weather(r)+
      FixtureLight.hang("repair-lamp",isBench?611:661,153,{enamel:"#504844",wide:.74,roof:71,spill:[641,543,205]})+'</g><g id="layer-mid">'+mid+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
  }
  function misc(id){
    const result=use(id);
    if(!["taken","passed","filed"].includes(result))return;
    Rooms.render();
    if(result==="passed")RoomFeedback.show("The footsteps pass the other side of the apron.");
    if(result==="filed")Dialogue.say(story);
  }
  const actions={...Object.fromEntries([home,...rooms].map(r=>["rep-go-"+r,()=>go(r)])),
    "rep-bench":bench,"rep-imprint":()=>look("imprint"),"rep-lip":()=>look("lip"),
    ...Object.fromEntries(["left","right","jaw","cover","file"].map(id=>["rep-"+id,()=>misc(id)]))};
  const fromHome={"rep-enter":()=>go("repairbench"),"rep-return":()=>go("repairletter")};
  return {owns,linked,listed,homeArt,homeSpots,actions,fromHome,scene,journal};
})();
