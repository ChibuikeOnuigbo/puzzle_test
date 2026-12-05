/* The copied feeder makes plenty of noise; the real return moves its own tether. */
const BreathRoom=(()=>{
  const M=BreathRegister,key="breath-register";
  const ids={home:"hoistledger",floor:"breathhall",ward:"breathward",register:"breathregister",quietward:"quietward"};
  const rooms=Object.fromEntries(Object.entries(ids).map(([k,v])=>[v,k]));
  const here=()=>rooms[State.get().room];
  const state=()=>State.flag(key)||{...M.fresh(),view:null};
  const seed=()=>State.get().counts.code;
  const enabled=()=>State.flag("fullSurvey")===true&&HoistRoom.done();
  const owns=r=>r!==ids.home&&Object.hasOwn(rooms,r);
  const linked=(from,to)=>enabled()&&Boolean(rooms[from]&&rooms[to]&&M.exits(state(),rooms[from]).includes(rooms[to]));
  const listed=()=>enabled()?[ids.floor,ids.ward,ids.register,...(state().sealed?[ids.quietward]:[])]:[];
  const done=()=>state().filed;
  const pending=()=>enabled()&&State.flag("breathRegisterRequired")===true&&!done()&&!State.flag("finalOpen");
  const objective=()=>owns(State.get().room)&&!done()?(state().sealed?"Take the folded witness leaf":state().faults===3?"Open the bleed cock at the fitting bay":"Trace the return through the near tether"):null;
  const story="A folded leaf bears two different witness impressions. The second belongs to the child who turned the vent from the inside. The porter’s official record never named that person.";
  const receipt=()=>done()?"<p>"+story+"</p>":"";
  const journal=()=>done()?'<section class="investigation-journal"><h3>The Return Tether</h3>'+receipt()+"</section>":"";
  const hints=[
    "Fit the mouthpiece and sprung reed at the bay. Compare the worn feeder and the folded return trace in the next ward.",
    "Turn the sleeve until a feeder stays still on at least one port. The near tether must move after the pulse, not with it. Match that lasting impression to the ward’s carved shape.",
    "Firing pulses does not advance the search. Sealing a false return does. The fitting bay bleed remains reachable even after three wrong seals.",
  ];
  const lines={mouth:"Loose mouthpiece.",reed:"Sprung reed lifted.",coupled:"The reed sits in the mouthpiece.",
    feeder:"The return should not shake this feeder.",turned:"The sleeve seats on the next rail.",
    unready:"Fit the mouthpiece and check both surfaces.",unheard:"Pulse a port before sealing.",
    "false-return":"An answering step in the copied ward.",held:"Open the bleed cock at the bay.",
    released:"The copy goes quiet.",sealed:"The quiet ward is open.",filed:"The second witness is recorded."};
  function apply(id,value){
    if(!enabled()||!here()||here()==="home")return;
    const s=state(), result=M.operate(s,here(),id,value,seed());
    if(result==="ignored")return;
    if(result==="turned")s.view=null;
    if(result&&typeof result==="object")s.view={port:value};
    if(result==="filed"){
      State.setCheckpoint("The near tether was real; Mara guided a second witness past the porter.");
      State.logEvent("survey","A second witness impression was kept");
    }
    State.setFlag(key,s);
    const aim=document.activeElement?.dataset?.hs;
    Rooms.render();Game.refreshHUD();
    if(aim)(document.querySelector('#scene-holder .hotspot[data-hs="'+aim+'"]')||document.getElementById("stage")).focus({preventScroll:true});
    if(result==="traced"){
      const name=M.layout(seed()).witness;
      Popups.open({title:"FOLDED WARD TRACE",className:"work-panel quiet-puzzle",
        bodyHTML:'<svg viewBox="0 0 120 62" width="100%" height="88" role="img" aria-label="Return shaped like a '+name+'"><title>Return shaped like a '+
        name+'</title><path d="M5 3h108l-5 48-20 8H5Z" fill="#9d8564"/><path d="'+BreathSignal.glyph[name]+'" transform="translate(23 7) scale(1.45)" fill="none" stroke="#49392f" stroke-width="2.4"/></svg>'});
    } else if(result&&typeof result==="object"){
      AudioM.woodCatch();
    } else {
      if(lines[result])RoomFeedback.show(lines[result]);
      if(result==="false-return"||result==="held")AudioM.footsteps(2);
      if(result==="filed"||result==="sealed")AudioM.discover();
    }
  }
  const go=r=>{if(linked(State.get().room,ids[r]))Rooms.goto(ids[r]);};
  function doorway(id,x,y){return '<g id="v_br-'+id+'" transform="translate('+x+' '+y+')">'+
      '<path d="M0 235V22L27 0h143l24 22v213Z" fill="#211d23" stroke="#7c675b" stroke-width="7"/>'+
      '<path d="M9 228l32-60h113l32 60Z" fill="#473935"/><path d="M36 181h128m-138 17h147m-161 19h172" stroke="#847062" stroke-width="4"/></g>';}
  const homeArt=()=>enabled()?doorway("entry",83,255):"";
  const homeSpot=hs=>enabled()?hs("br-entry",82,251,200,237,"Take the open fitting bay stair","v_br-entry"):"";
  function scene(hs){
    const s=state(),r=here(),d=M.layout(seed());
    let art="",spots="";
    const add=(id,x,y,w,h,label,draw)=>{
      art+='<g id="v_br-'+id+'">'+draw+'</g>';
      spots+=hs("br-"+id,x,y,w,h,label,"v_br-"+id);
    };
    const door=(id,x,y,label)=>{
      art+=doorway(id,x,y);spots+=hs("br-"+id,x,y,191,231,label,"v_br-"+id);
    };
    if(r==="floor"){
      door("home",108,232,"Return to the porter’s ledger");
      door("ward",927,232,"Enter the folded ward");
      door("register",573,192,"Enter the register chamber");
      if(!(s.parts&1)) add("mouth",315,477,154,91,"Lift the hollow mouthpiece",
        '<path d="M337 526l109-26 3 17-105 25-20-6Z" fill="#9e7951" stroke="#503a33" stroke-width="6"/>');
      add("feeder",391,207,124,143,"Inspect the worn feeder",
        '<path d="M411 223h86v81l-24 24h-63Z" fill="#66655b" stroke="#383238" stroke-width="5"/>'+
        '<path d="M424 255h65m-62 21h44" stroke="#9f8871" stroke-width="4"/>');
      add("join",426,440,358,137,"Fit the sprung reed into the mouthpiece",
        '<path d="M431 487l45-48h247l49 50v58H431Z" fill="#6b5140" stroke="#342831" stroke-width="7"/>'+
        '<path d="M452 485h296m-231-18 129-1" stroke="#9f846a" stroke-width="7"/>'+
        (s.coupled?'<path d="M530 468h99l12-17h23" fill="none" stroke="#bd9e6e" stroke-width="8"/>':''));
      if(s.faults) add("bleed",860,492,118,100,"Open the bleed cock",
        '<path d="M896 516v52h42v-52Z" fill="#5f4840" stroke="#332831" stroke-width="5"/><path d="M902 517l36-9" stroke="#b27c56" stroke-width="10"/>');
    } else if(r==="ward"){
      door("floor",108,232,"Return to the fitting bay");
      if(!(s.parts&2)) add("reed",940,435,142,130,"Take the sprung reed",
        '<path d="M960 516l45-57 44 36-20 20-27-22-28 36Z" fill="#a6855a" stroke="#44332e" stroke-width="5"/>');
      add("trace",449,257,284,210,"Unfold the carved ward trace",
        '<path d="M462 274h250l-23 157-173 37-58-29Z" fill="#8e7660" stroke="#372d2d" stroke-width="8"/>'+
        '<path d="M478 429q74-41 214-32" stroke="#7b6557" stroke-width="4" fill="none"/>'+
        (s.rubbing?'<path d="'+BreathSignal.glyph[d.witness]+'" transform="translate(550 324) scale(2)" stroke="#463b31" stroke-width="4" fill="none"/>':''));
    } else if(r==="register"){
      door("floor",80,222,"Return to the fitting bay");
      if(s.sealed)door("quietward",1004,217,"Cross to the quiet ward");
      else {
        if(s.faults){
          const x=[0,1123,1087,1040][s.faults], y=[0,290,241,194][s.faults];
          art+='<g aria-hidden="true" data-copy-pressure="'+s.faults+'" transform="translate('+x+' '+y+')">'+
            '<path d="M0 124V48Q-2 17 23 16l4-15 25 3v17q27 11 30 44l7 56Z" fill="#201c23"/>'+
            '<path d="M24 39l11 3m14-2 13-3" stroke="#795850" stroke-width="3"/></g>';
        }
        // The plate stays visible until another pulse or a sleeve change.
        if(s.view&&Number.isInteger(s.view.port)&&s.view.port>=0&&s.view.port<4){
          const trace=M.signal(d,s.sleeve,s.view.port);
          art+='<svg role="img" x="497" y="110" width="286" height="169" viewBox="0 0 240 152">'+BreathSignal.frame(trace)
            .replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"")+'</svg>';
          const tilt=trace.tether==="none"?0:trace.tether==="after"?44:65;
          art+='<g data-return-tether="'+trace.tether+'" aria-hidden="true"><path d="M837 171q-4 56 '+tilt+' 101" stroke="#d5b38d" stroke-width="6" fill="none"/>'+
            '<path d="M821 159h32v18h-32Z" fill="#64564b" stroke="#282530" stroke-width="4"/></g>'+
            (trace.feeder==="beats"?'<path d="M386 183l-24 24 27-4-12 19" fill="none" stroke="#ba936a" stroke-width="4"/>':'');
        }
        for(let i=0;i<4;i++){
          const x=366+i*139;
          add("pulse-"+i,x,303,111,97,"Pulse port "+(i+1),
            '<path d="M'+x+' 311l93-2 12 12v57h-105Z" fill="url(#breath-iron)" stroke="#30272b" stroke-width="6"/>'+
            '<path d="M'+(x+8)+' 317h81m-81 49h91" stroke="#aca08a" stroke-width="2" opacity=".35"/>'+
            '<circle cx="'+(x+51)+'" cy="341" r="25" fill="#33282a" stroke="#433637" stroke-width="5"/>'+
            '<circle cx="'+(x+51)+'" cy="341" r="20" fill="#2b2428" stroke="url(#breath-brass)" stroke-width="7"/>'+
            '<path d="M'+(x+10)+' 324h4m75 0h4m-83 41h4m75 0h4" stroke="#c18e70" stroke-width="4"/>');
        }
        for(const i of [0,1]){
          const x=442+i*111;
          add("turn-"+i,x,453,90,104,"Fit sleeve on the "+(i?"raised":"recessed")+" rail",
            '<path d="M'+x+' 462h81v73h-83Z" fill="'+(s.sleeve===i?"#8f7454":"#675449")+'" stroke="#443336" stroke-width="6"/>'+
            '<path d="M'+(x+17)+' 514h48m-24 0v-'+(i?31:17)+'" stroke="#c5a67c" stroke-width="7"/>');
        }
        if(s.view) add("seal",748,454,132,111,"Seal the just-tested return",
          '<path d="M775 486l61 11v41h-61Z" fill="#674d43" stroke="#352b2d" stroke-width="7"/><path d="M805 501v-37" stroke="#bd9068" stroke-width="9"/>');
      }
    } else {
      door("register",978,232,"Return to the register");
      art+=BlindRoom.homeArt();spots+=BlindRoom.homeSpot(hs);
      if(!s.filed) add("proof",463,300,265,179,"Take the folded witness leaf",
        '<path d="M472 431h250v39H472Z" fill="#54423e" stroke="#33282e" stroke-width="5"/><path d="M515 334l128 3 55 65-154 21Z" fill="#a68764" stroke="#593b34" stroke-width="4"/>');
    }
    const bricks=Array.from({length:4},(_,row)=>Array.from({length:10},(_,col)=>{
      const x=82+col*119-(row%2)*49,y=121+row*89;
      const c=["#7c6860","#9b8974","#6c5e5a","#635354","#a39078"][(col*3+row*7)%5];
      return '<path d="M'+x+' '+y+'h115v84h-114Z" fill="'+c+'" stroke="#27232a" stroke-width="3"/>';
    }).join("")).join("");
    const floorScratches=Array.from({length:62},(_,i)=>'<path d="M'+(77+i*137%1119)+' '+(512+i*29%204)+'l'+(3+i%17)+' -'+(i%6)+'"/>').join("");
    return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-breath-room="'+r+'">'+
      '<defs><radialGradient id="breath-pool"><stop stop-color="#db9c64" stop-opacity=".41"/><stop offset="1" stop-color="#ae8361" stop-opacity="0"/></radialGradient>'+
      '<linearGradient id="breath-iron" x2="0" y2="1"><stop stop-color="#786b61"/><stop offset=".42" stop-color="#5b5453"/><stop offset=".72" stop-color="#463c40"/><stop offset="1" stop-color="#383036"/></linearGradient>'+
      '<linearGradient id="breath-brass" x2=".8" y2="1"><stop stop-color="#a77556"/><stop offset=".29" stop-color="#d4ac77"/><stop offset=".67" stop-color="#745446"/><stop offset="1" stop-color="#543628"/></linearGradient>'+
      '<radialGradient id="breath-shade"><stop offset=".46" stop-color="#16121c" stop-opacity="0"/><stop offset="1" stop-color="#17131c" stop-opacity=".73"/></radialGradient>'+
      '<clipPath id="breath-wall-clip"><path d="M73 120h1134v365H73Z"/></clipPath>'+
      '<pattern id="breath-raster" width="216" height="216" patternUnits="userSpaceOnUse"><image width="216" height="216" href="art/breath-register/ceramic-grit.webp" style="image-rendering:pixelated"/></pattern></defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#292730"/><path d="M72 119h1134v365H72Z" fill="#48413c"/>'+
      '<g clip-path="url(#breath-wall-clip)" opacity=".26">'+bricks+'</g>'+
      '<path d="M75 121h1128v360H75Z" fill="url(#breath-raster)" opacity=".82" style="mix-blend-mode:soft-light"/>'+
      '<path d="M0 720 72 484h1134l74 236Z" fill="#3d3339"/><ellipse cx="650" cy="307" rx="543" ry="225" fill="url(#breath-pool)"/>'+
      '<path d="M88 190h1106m-1118 122h1123M61 563h1156m-1180 85h1204" stroke="#332b30" stroke-width="6"/>'+
      '<path d="M88 139h132q29 0 29-31V76h684v47q0 41 35 41h218" fill="none" stroke="#29262a" stroke-width="15"/>'+
      '<path d="M88 134h130q24 0 25-27V74h696v48q1 36 31 37h216" fill="none" stroke="#7c695d" opacity=".62" stroke-width="4"/>'+
      '<g stroke="#b8957a" fill="none" opacity=".24">'+floorScratches+'</g></g>'+
      '<g id="layer-mid">'+art+'</g><g id="layer-front"><path d="M0 0h1280v720H0Z" fill="url(#breath-shade)" opacity=".48" pointer-events="none"/></g><g id="hotspots">'+spots+'</g></svg>';
  }
  const actions={
    "br-home":()=>go("home"),"br-floor":()=>go("floor"),"br-register":()=>go("register"),
    "br-ward":()=>go("ward"),"br-quietward":()=>go("quietward"),
    ...Object.fromEntries(["mouth","feeder","join","bleed","reed","trace","proof"].map(id=>["br-"+id,()=>apply(id)])),
    ...Object.fromEntries([0,1].map(i=>["br-turn-"+i,()=>apply("turn",i)])),
    ...Object.fromEntries([0,1,2,3].map(i=>["br-pulse-"+i,()=>apply("pulse",i)])),
    "br-seal":()=>apply("seal",state().view?.port),
  };
  return {ids,enabled,owns,linked,listed,done,pending,objective,receipt,journal,hints,homeArt,homeSpot,enter:()=>go("floor"),scene,actions};
})();
