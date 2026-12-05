"use strict";
const LouverRoom=(()=>{
  const M=LouverLoft,home="gallery",key="louver-loft-v1";
  const ids={entry:"loventry",rack:"lovrack",catwalk:"lovcatwalk",witness:"lovwitness",bench:"lovbench",recess:"lovrecess",proof:"lovproof"};
  const names={home:"Back Landing",entry:"Loft threshold",rack:"Lamp rack",catwalk:"Shutter catwalk",witness:"Witness plaster",bench:"Semaphore bench",recess:"Covered counterweight",proof:"Ledger niche"};
  const by=Object.fromEntries(Object.entries(ids).map(([a,b])=>[b,a]));
  const available=()=>State.flag("fullSurvey")===true&&State.flag("portraitSorted")===true;
  const owns=room=>Object.hasOwn(by,room);
  const here=()=>by[State.get().room];
  const readState=()=>({...M.fresh(),...JSON.parse(JSON.stringify(State.flag(key)||{})),room:here()||"entry"});
  const save=s=>State.setFlag(key,s);
  const token=()=>State.get().counts.code;
  const outcome="The relief clerk walked out between the two lantern strokes. Mara saved the register margin where both strokes and the deliberate blank survived. The training copy lit the gutter and swallowed the name.";
  const done=()=>State.flag(key)?.filed===true;
  const linked=(from,to)=>available()&&(from===home&&to===ids.entry||from===ids.entry&&to===home||owns(from)&&owns(to)&&M.canGo(by[from],by[to],readState().open));
  const listed=()=>available()?Object.values(ids).filter(r=>r!==ids.proof||readState().open):[];
  const journal=()=>done()?'<section class="investigation-journal"><h3>Lantern Semaphore</h3><p>'+outcome+'</p></section>':"";
  const hints=["Find the lamp casing on the rack and the perforated shutter on the catwalk.",
    "Read the plaster. The ring is the first stroke, the diamond is the second, and neither may touch the crossed gutter.",
    "On the bench, turn or slide the mounted shutter. Set the lamp at two different sockets. Make two pulls without moving the shutter between them.",
    "After three bad commitments the bench jams. Go under the cover and pull the counterweight to clear it without losing either piece."];
  const door=(id,x,y,w,h)=>RoomArt.threshold(id,{x,y,width:w,height:h},{arch:true,leaf:false,stone:"#5b665f",wood:"#514439"});
  const homeArt=()=>available()?'<g id="v_louver-loft"><path d="M612 318h103v177H612Z" fill="#292724" stroke="#554b3e" stroke-width="8"/><path d="M623 326h81v147h-81Z" fill="#1d2221"/><path d="M625 340h78m-78 13h78m-78 13h78m-78 13h78" stroke="#786851" stroke-width="5"/><circle cx="694" cy="435" r="6" fill="#ae8b60"/><path d="M614 496h102l19 22H596Z" fill="#48392f"/></g>':"";
  const homeSpot=hs=>available()?hs("lov-enter",607,312,109,200,"Climb through the louvered service hatch","v_louver-loft"):"";
  function walk(place){
    const target=place==="home"?home:ids[place];
    if(!target||Popups.count()||Rooms.transitioning()||!linked(State.get().room,target))return;
    AudioM.creakDoor(); Rooms.goto(target);
  }
  function show(title,node){
    return Popups.open({title,bodyEl:node,className:"work-panel quiet-puzzle",...Game.puzzleGuide({title,hints})});
  }
  const pos=v=>160+5.7*v;
  const ticks=(q,y)=>q.ticks.map(v=>'<path d="M'+pos(v)+' '+(y-4)+'v8" stroke="#826d57" stroke-width="1"/><text x="'+pos(v)+'" y="'+(y+17)+'" text-anchor="middle" fill="#c7b393" font-size="8">'+v+'</text>').join("");
  const marks=(e,y)=>e.marks.map((v,i)=>{
    const glyph=['<circle r="5" fill="none"/>','<path d="M0-6 6 0 0 6-6 0Z" fill="none"/>','<path d="M-5-5 5 5M5-5-5 5"/>'][i];
    return '<g transform="translate('+pos(v)+','+(y-11)+')" stroke="'+(i===2?"#e19683":"#f1d1a0")+'" stroke-width="2">'+glyph+'</g>';
  }).join("");
  const caption=e=>"Ring at "+e.marks[0]+": first pull. Diamond at "+e.marks[1]+": second pull. Crossed gutter at "+e.marks[2]+": neither pull may touch it.";
  const castArt=(e,s)=>{
    const hits=M.exposure(s,token()),shutters=M.slits(e.pattern,s.face,s.rack),lamp=pos(M.socketX[s.socket]);
    return '<svg viewBox="0 0 320 212" role="img" aria-label="Light from the stand through the shutter reaches '+hits.join(", ")+'"><rect width="320" height="212" rx="4" fill="#242422"/><path d="M16 30h288M16 188h288" stroke="#524837" stroke-width="2"/>'+
      marks(e,30)+ticks(e,30)+hits.map((v,i)=>'<path d="M'+lamp+' 188 '+pos(shutters[i])+' 109 '+pos(v)+' 30" fill="none" stroke="#e5ba6b" stroke-width="1.5" opacity=".74"/><circle cx="'+pos(v)+'" cy="30" r="3.1" fill="#ffe2a2"/>').join("")+
      '<path d="M18 109h284" stroke="#8f755b" stroke-width="7"/>'+shutters.map(v=>'<circle cx="'+pos(v)+'" cy="109" r="3" fill="#f6d99e"/>').join("")+
      M.socketX.map((x,i)=>'<circle cx="'+pos(x)+'" cy="188" r="9" fill="'+(i===s.socket?"#f1b768":"#544a3b")+'" stroke="#191a1a" stroke-width="2"/>').join("")+'</svg>';
  };
  function witness(){
    const s=readState();if(!M.read(s))return;save(s);
    const e=M.edition(token()),node=document.createElement("div");
    node.innerHTML='<svg viewBox="0 0 320 100" role="img" aria-label="'+caption(e)+'"><rect width="320" height="100" rx="4" fill="#3a3029"/><path d="M16 55h288" stroke="#7a5d45"/>'+marks(e,55)+ticks(e,55)+'</svg>'+
      '<p>'+caption(e)+'</p><p>The blank gutter is intentional. A copy with a third glint is the training exposure.</p>';
    show("Rivets in the witness plaster",node);
  }
  const socketNames=["Left stand","Middle stand","Right stand"],rackNames=["Left detent","Middle detent","Right detent"];
  function bench(){
    let s=readState(),handle;
    if(s.room!=="bench")return;
    const e=M.edition(token()),node=document.createElement("div");
    node.dataset.louverBench="";
    const btn=(action,label)=>'<button type="button" class="btn small" data-louver="'+action+'">'+label+'</button>';
    node.innerHTML='<div data-louver-cast></div><p class="small-note">'+(s.read?caption(e):"Read the plaster across the landing before taking the two impressions.")+'</p>'+
      '<div class="work-options">'+btn("join","Fit casing and shutter")+btn("flip","Turn shutter")+'</div>'+
      '<div class="work-options" role="group" aria-label="Shutter position">'+rackNames.map((n,i)=>btn("rack-"+i,n)).join("")+'</div>'+
      '<div class="work-options" role="group" aria-label="Lamp stand">'+socketNames.map((n,i)=>btn("socket-"+i,n)).join("")+'</div>'+
      '<div class="work-options">'+btn("stamp","Take impression")+btn("clear","Clear impressions")+btn("commit","Send the two strokes")+'</div>'+
      '<p class="small-note" data-louver-stamps aria-live="polite"></p><p class="work-response" role="status"></p>';
    const output=node.querySelector("[role=status]");
    function paint(){
      node.querySelector("[data-louver-cast]").innerHTML=s.joined?castArt(e,s):'<p>The loose lamp is missing both its casing and perforated shutter.</p>';
      node.querySelector("[data-louver-stamps]").textContent="Impressions: "+(s.stamps.map(n=>socketNames[n]).join(" → ")||"none");
      for(const b of node.querySelectorAll("[data-louver]")){
        const id=b.dataset.louver;
        if(id==="join"){b.hidden=s.joined;continue;}
        b.disabled=!s.joined||s.jammed||s.open;
        if(id.startsWith("rack-"))b.setAttribute("aria-pressed",String(s.rack===+id.slice(5)));
        if(id.startsWith("socket-"))b.setAttribute("aria-pressed",String(s.socket===+id.slice(7)));
        if(id==="flip")b.setAttribute("aria-pressed",String(!!s.face));
      }
      if(s.jammed)output.textContent="The gutter drum seized. Pull the covered counterweight.";
      if(s.open)output.textContent="The ledger niche is open.";
    }
    node.addEventListener("click",event=>{
      const b=event.target.closest("[data-louver]");
      if(!b||b.disabled)return;
      const id=b.dataset.louver;
      output.textContent="";
      if(id==="join"){
        if(!M.join(s))output.textContent="The casing is at the rack; the perforated shutter is on the catwalk.";
      }else if(id==="flip")M.adjust(s,"face",1-s.face);
      else if(id.startsWith("rack-"))M.adjust(s,"rack",+id.slice(5));
      else if(id.startsWith("socket-"))M.adjust(s,"socket",+id.slice(7));
      else if(id==="clear")M.clear(s);
      else if(id==="stamp"){
        if(!M.stamp(s))output.textContent="Read the witness first and pull at two different stands.";
        else AudioM.click();
      }else if(id==="commit"){
        const result=M.commit(s,token());
        if(result==="open"){
          save(s);Popups.close(handle);AudioM.click();Rooms.render();RoomFeedback.show("A panel opens beyond the beam.");return;
        }
        if(result==="echo")output.textContent="The training drum heard those strokes. Try another pair ("+s.attempts+"/3).";
        else if(result==="unready")output.textContent="Take two impressions under one fixed shutter setting.";
      }
      save(s);paint();
    });
    paint();handle=show("The semaphore bench",node);
  }
  const layouts={entry:[["home",63],["rack",292],["recess",536],["catwalk",816],["witness",1063]],rack:[["entry",63]],catwalk:[["entry",63]],witness:[["entry",63],["bench",1063]],bench:[["witness",63],["recess",1063],["proof",821]],recess:[["entry",63],["bench",1063]],proof:[["bench",63]]};
  const partArt={
    casing:'<path d="M569 312h104v108H569Z" fill="#4e5651" stroke="#332b23" stroke-width="8"/><circle cx="646" cy="363" r="31" fill="#151d1c" stroke="#b38858" stroke-width="8"/><path d="M575 322q17-66 60-8" fill="none" stroke="#887b5f" stroke-width="8"/>',
    shutter:'<path d="M520 331l187-31 15 96-180 27Z" fill="#62513c" stroke="#342a25" stroke-width="8"/><path d="M589 342v36m27-49v35m47-51v34" stroke="#232724" stroke-width="9"/>',
    witness:'<path d="M492 223h252v197H492Z" fill="#665746" stroke="#40352b" stroke-width="8"/><path d="M529 290h174m-174 37h174" stroke="#968774" stroke-width="7"/><circle cx="548" cy="288" r="13" fill="none" stroke="#cbaa72" stroke-width="4"/><path d="M623 306l15 15-15 15-15-15Zm58 8 16 16m0-16-16 16" fill="none" stroke="#cbaa72" stroke-width="5"/>',
    bench:'<path d="M448 414h368l-34-113H483Z" fill="#5c513e" stroke="#322b22" stroke-width="10"/><path d="M477 413v95m305-95v95m-202-150h75" stroke="#332923" stroke-width="15"/><circle cx="622" cy="370" r="24" fill="#312f25" stroke="#ad7c4c" stroke-width="5"/>',
    reset:'<path d="M529 261h187v206H529Z" fill="#393729" stroke="#594d37" stroke-width="9"/><path d="M566 299h109l-36 81h-52Z" fill="#685d43" stroke="#8e7650" stroke-width="8"/><path d="M634 380v68" stroke="#bb9f74" stroke-width="8"/>',
    proof:'<path d="M520 251h231v189H520Z" fill="#42423a" stroke="#77614a" stroke-width="12"/><path d="M568 334l132-20-12 66-123 17Z" fill="#b7a782" stroke="#5d4937" stroke-width="5"/><path d="M584 355l68-12m-61 24 85-14" stroke="#6f5440" stroke-width="4"/>'
  };
  function scene(hs){
    const r=here(),s=readState();let mid="",spots="";
    for(const [dest,x] of layouts[r]||[]){
      const id="lov-go-"+dest,y=213,w=139,h=318;
      const allowed=linked(State.get().room,dest==="home"?home:ids[dest]);
      mid+=allowed?door(id,x,y,w,h):RoomArt.door(id,{x,y,width:w,height:h},{label:"LEDGER",color:"#544c3e"});
      if(allowed)spots+=RoomArt.doorHit(hs,id,{x,y,width:w,height:h},"Go to "+names[dest]);
    }
    if(r==="recess"){mid+=RepairWing.homeArt();spots+=RepairWing.homeSpots(hs);}
    const item=r==="rack"&&s.items.casing==="rack"?"casing":r==="catwalk"&&s.items.shutter==="catwalk"?"shutter":r==="witness"?"witness":r==="bench"?"bench":r==="recess"?"reset":r==="proof"&&!s.filed?"proof":"";
    if(item){
      const label={casing:"Pick up the lamp casing",shutter:"Pick up the perforated shutter",witness:"Read the scored witness plaster",bench:"Work on the semaphore bench",reset:"Pull the covered counterweight",proof:"File the relief clerk's ledger margin"}[item];
      mid+='<g id="v_lov-'+item+'">'+partArt[item]+'</g>';
      spots+=hs("lov-"+item,448,218,365,274,label,"v_lov-"+item);
    }
    return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="lov-wall" x2="0" y2="1"><stop stop-color="#242e2a"/><stop offset="1" stop-color="#5b5542"/></linearGradient></defs>'+
      '<g id="layer-back"><rect width="1280" height="720" fill="url(#lov-wall)"/><path d="M0 532h1280v188H0Z" fill="#453e30"/>'+
      '<path d="M0 584h1280M0 639h1280M0 699h1280M224 720l167-188m124 188 67-188m235 188-71-188m412 188-204-188" stroke="#2b2923" stroke-width="5"/>'+
      '<path d="M0 90h1280M0 121h1280m-835 21h390" stroke="#5c5340" stroke-width="17"/><path d="M447 165h389m-389 23h389" stroke="#827257" stroke-width="4"/>'+
      FixtureLight.hang("louver-loft-lamp",649,136,{wide:.83,roof:58,lit:true,enamel:"#675942",spill:[649,583,255]})+'</g>'+
      '<g id="layer-mid">'+mid+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
  }
  function take(part){
    const s=readState();if(!M.take(s,part))return;
    save(s);Rooms.render();RoomFeedback.show(part==="casing"?"The lamp casing is still warm.":"Three holes survive the rust.");
  }
  function rest(){
    const s=readState();if(!M.release(s))return;
    save(s);AudioM.click();RoomFeedback.show("The gutter drum drops out of gear.");
  }
  function file(){
    const s=readState();if(!M.collect(s))return;
    save(s);Rooms.render();Dialogue.say(outcome);
  }
  const actions={...Object.fromEntries(["home",...Object.keys(ids)].map(k=>["lov-go-"+k,()=>walk(k)])),
    "lov-casing":()=>take("casing"),"lov-shutter":()=>take("shutter"),"lov-witness":witness,
    "lov-bench":bench,"lov-reset":rest,"lov-proof":file};
  return {owns,available,linked,listed,homeArt,homeSpot,actions,scene,journal,done,hints,enter:()=>walk("entry")};
})();
