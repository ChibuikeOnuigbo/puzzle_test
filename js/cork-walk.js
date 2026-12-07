const CorkRoom=(function CorkRoomFactory(){
  const M=CorkWalk, key="cork-walk", room=()=>State.get().room, state=()=>State.flag(key)||M.fresh();
  const enabled=()=>State.flag("corkWalkRequired")===true&&State.flag("fullSurvey")===true&&
    State.flag("report-impression")===true&&State.flag("signalReturnComplete")===true;
  const owns=r=>r===M.BENCH||r===M.RUN;
  const linked=(a,b)=>enabled()&&M.linked(a,b);
  const done=()=>state().filed;
  const pending=()=>enabled()&&!done()&&!State.flag("finalOpen");
  const active=()=>enabled()&&owns(room());
  const seed=()=>State.get().counts.code;
  const evidence=()=>M.layout(seed());
  const verdict="The quiet route ledger logs a second set of footsteps after the copied patrol had turned for the bell. Mara carried the witness through the cork passage, out of the recorder’s hearing.";
  const receipt=()=>done()?`<p>${verdict}</p>`:"";
  const journal=()=>done()?`<section class="investigation-journal"><h3>The quiet route</h3>${receipt()}</section>`:"";
  const lead=()=>state().stage===2?"Take the ledger across the Cork Walk":
    state().cover?"Let the footsteps pass the alcove":state().alert===3?"Get behind the low crates":
    !state().parts?"Find the shoe and cork linings":!state().fit?"Fit the cork into the shoe":
    !state().print?"Press the shoe into Mara’s old footprint guides":"Cross without putting iron under a damp mark";
  const objective=()=>pending()&&active()?lead():null;
  const hints=[
    "Lift the shoe by the Study stair. Pick up its cork lining on the near side of the walk. Put them together at the bench.",
    "Press the lined shoe into both footprint guides. On each tread bank, use the one board that has no brass studs beneath the damp marks. The treads are numbered I then II.",
    "A bad footfall brings the Hound closer. Hide behind the low crates and let it check the spot you just crossed before standing up. The main Study stairs stay open."
  ];
  const status={
    shoe:"The empty shoe is light.",cork:"Cork lining lifted.",fitted:"The cork takes the shape of the shoe.",
    marked:"Two damp impressions.",unready:"Make both impressions at the bench first.",
    quiet:"The cork takes the weight silently.",noise:"The tread knocks. Look at the arch.",
    held:"The Hound blocks the far edge. Get behind the crates.",checking:"It checks the tread you left.",
    passed:"The footsteps are moving away.",out:"Back at the edge of the walk.",
    across:"Both treads held. The ledger is just past the grate.",filed:"Mara’s quiet route kept."
  };
  function drawSlots(mask,x,y,glow,width=28){
    return Array.from({length:4},(_,i)=>{
      const on=(mask&(1<<i))!==0;
      return `<rect x="${x+i*width}" y="${y}" width="${width-4}" height="17" rx="3" fill="${on?glow:"#281f24"}" stroke="${on?"#d0a87f":"#765e55"}" stroke-width="1.3"/>${on?`<path d="M${x+i*width+4} ${y+13}l${width-12} -8" stroke="#cfa789" stroke-width="1.2" opacity=".75"/>`:""}`;
    }).join("");
  }
  const slots=mask=>[0,1,2,3].filter(i=>mask&(1<<i)).map(i=>i+1).join(" and ");
  function paint(line){
    const aim=document.activeElement?.dataset?.hs;
    Rooms.render();Game.refreshHUD();
    if(aim)(document.querySelector(`#scene-holder .hotspot[data-hs="${aim}"]`)||document.getElementById("stage")).focus({preventScroll:true});
    if(line)RoomFeedback.show(line);
  }
  function apply(id,value,render=true){
    if(!active())return "ignored";
    const s=state(),root=document.querySelector("#scene-holder [data-cork-hound]");
    const before=HoundArt.current(root)||HoundGait.roomPose(s),result=M.use(s,room(),id,value,seed());
    if(["ignored","covered"].includes(result))return result;
    if(result!=="unready")State.setFlag(key,s);
    if(["noise","held","checking"].includes(result))AudioM.footsteps(result==="held"?3:2);
    else if(["filed","across"].includes(result))AudioM.discover();
    else if(result!=="unready")AudioM.woodCatch();
    if(result==="filed"){
      State.setCheckpoint("Mara’s quiet route · the House never heard the other crossing.");
      State.logEvent("survey","The quiet route ledger was kept");
    }
    if(render){
      paint(status[result]);
      if(room()===M.RUN&&["noise","held","passed","out"].includes(result)&&
        !Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
        const next=document.querySelector("#scene-holder [data-cork-hound]");
        HoundArt.settle(next,before,HoundGait.roomPose(s),
          ()=>room()===M.RUN&&!document.hidden&&!Rooms.transitioning()&&!Popups.count());
      }
    }
    return result;
  }
  function go(to){if(linked(room(),to))Rooms.goto(to);}
  function pressGuide(){
    if(!state().fit){RoomFeedback.show("Fit the lining before pressing into the guides.");return;}
    apply("imprint");
  }
  function pressurePlate(row,x,y,scale,pressed,live=false){
    const mask=pressed?evidence()[row].marked:0,marks=pressed?slots(mask):"",ribs=row===0?"M23 10v23":"M18 10v23m10-23v23";
    return `<g transform="translate(${x} ${y}) scale(${scale})" ${pressed?'data-cork-wet="'+mask+'"':""}
      role="img" aria-label="${pressed?"Guide "+(row+1)+": damp marks at positions "+marks+", from left to right.":"Unpressed cork guide "+(row+1)}">
      <path d="M4 4h192l8 43H-2Z" fill="#282629" opacity=".66"/>
      <path d="M0 0h192l5 43H-7Z" fill="#7d6050" stroke="#302528" stroke-width="4"/>
      <path d="${ribs}" stroke="#d2ac81" stroke-width="2.4"/>
      <path d="M42 8h143v27H37Z" fill="#443232" stroke="#332829" stroke-width="2"/>
      ${[0,1,2,3].map(i=>{
         const u=57+i*35,warm=(mask&1<<i)!==0,v=20;
         return `<ellipse cx="${u}" cy="${v+3}" rx="12" ry="9" fill="${warm?"#793d38":"#4c3d3b"}" stroke="#312829" stroke-width="1.4"/>
          ${warm?`<path d="M${u-7} ${v+4}q5-14 13-9m-11 13q4-9 11-7m-10 11q6-6 10-4" fill="none" stroke="#d9a591" stroke-width="1.45"/>
           <path d="M${u-11} ${v-2}q1-5 5-6" fill="none" stroke="#b68e77" stroke-width=".85"/>`:
          `<path d="M${u-7} ${v+2}h14" stroke="#775b51" stroke-width=".8" opacity=".63"/>`}`;
      }).join("")}
      ${live?'<path d="M99 42l-8 22h23l-9-22" fill="#594233" stroke="#382d29" stroke-width="3"/>':""}
    </g>`;
  }
  function fit(){
    if(state().fit)return pressGuide();
    if(state().parts!==3){RoomFeedback.show("The shoe needs its loose cork lining.");return;}
    apply("fit");
  }
  function arch(id,x,y,w,h){
    return `<g id="v_${id}" transform="translate(${x} ${y})"><path d="M0 ${h}V${w/2}A${w/2} ${w/2} 0 0 1 ${w} ${w/2}V${h}Z" fill="#211d25" stroke="#866957" stroke-width="8"/>
      <path d="M9 ${h}l39 -60h${w-96}l39 60Z" fill="#483a36"/><path d="M13 ${h-6}h${w-26}m-${w-48} -20h${w-70}" stroke="#a1856e" stroke-width="3" opacity=".63"/></g>`;
  }
  const homeArt=()=>enabled()?`<g id="v_cork-entry"><path d="M181 563h127l47 70H145Z" fill="#44342e" stroke="#977a62" stroke-width="5"/>
    <path d="M191 571h108l33 54H165Z" fill="#211c23"/><path d="M184 593h123m-131 13h140m-147 12h155" stroke="#8a6d56" stroke-width="4"/></g>`:"";
  const homeSpots=hs=>enabled()?hs("cork-entry",145,555,215,85,"Take the open Cork Walk stair","v_cork-entry"):"";
  const homeEnter=()=>{if(room()===M.HOME)go(M.BENCH);};
  function scene(hs){
    const s=state(), run=room()===M.RUN, option=evidence()[s.stage];
    const noise=Array.from({length:54},(_,i)=>`<path d="M${105+i*143%1055} ${90+i*71%412}l${4+i%14} ${i%5-2}"/>`).join("");
    const backId=run?"cork-back":"cork-home";
    const quality=Settings.get("quality"),dog=run?HoundArt.figure(HoundGait.roomPose(s),Number(seed())%2,quality):"";
    const tracks=option?.routes.map((m,i)=>{
      const x=373+i*180;
      return `<g id="v_cork-tread-${i}" transform="translate(${x} 511)" data-cork-studs="${m}">
        <path d="M-19 114 7 6h125l31 108Z" fill="#725d4e" stroke="#33292c" stroke-width="6"/>
        <path d="M-8 102h158m-151-17h144m-141-13h133" stroke="#9d8267" stroke-width="2" opacity=".68"/>
        <path d="M22 19h95v37H22Z" fill="#453638" stroke="#9a7558" stroke-width="3"/>
        ${drawSlots(m,27,29,"#b78d62",21)}</g>`;
    }).join("")||"";
    const props=run?`
      <g id="v_cork-cover"><path d="M1022 259l176 17v263l-179 37Z" fill="#493c3b" stroke="#31282c" stroke-width="9"/><path d="M1036 281l145 8m-144 28 145 3m-146 32 146-1m-146 28 146-3m-146 35 146-5m-146 39 146-9m-145 46 147-14m-149 43 149-18" stroke="#78604e" stroke-width="7"/></g>
      <path d="M365 471h582l80 170H316Z" fill="#493b3b" stroke="#292329" stroke-width="7"/>
      ${tracks}
      ${s.stage<2?pressurePlate(s.stage,462,408,1.04,s.print,true):""}
      ${!s.filed&&s.stage===2?`<g id="v_cork-proof"><path d="M751 336h200v143H751Z" fill="#574239" stroke="#251e24" stroke-width="8"/><path d="M808 374h83v48h-83Z" fill="#be9c74"/><path d="M818 385h59m-59 10h45m-45 9h54" stroke="#73604d" stroke-width="2"/></g>`:""}
      ${!(s.parts&2)?`<g id="v_cork-lining"><ellipse cx="336" cy="449" rx="49" ry="19" fill="#957459" stroke="#382b2e" stroke-width="6"/><path d="M302 447h66m-49 9h31" stroke="#b3906b" stroke-width="4"/></g>`:""}
      <path d="M706 296h246v167H706Z" fill="#241d22" stroke="#70584c" stroke-width="8"/>
      <g clip-path="url(#cork-grate-view)" data-cork-live-grate>
        <path d="M706 463l51-53h145l50 53Z" fill="#322923"/>
        <path d="M713 454h230m-215-12h200m-184-12h168m-144 32 29-49m110 49-31-49" fill="none" stroke="#59473e" stroke-width="2" opacity=".72"/>
        ${dog}
      </g>
      ${s.stage<2?'<g data-cork-front-bars>'+[0,1,2,3,4].map(i=>`<path d="M${716+i*55} 299v165" stroke="#2b2928" stroke-width="8"/><path d="M${714+i*55} 304v155" stroke="#756558" stroke-width="2.4"/>`).join("")+'</g>':`<path d="M715 304h233v23H715Z" fill="#51413f"/><path d="M724 312v14m51-14v14m51-14v14m51-14v14m51-14v14" stroke="#7f6459" stroke-width="5"/>`}
      ${s.alert?`<path d="${Array.from({length:s.alert},(_,i)=>`M${986+i*14} 444l-8 27`).join("")}" stroke="#dc9e76" stroke-width="3"/>`:""}
      ${s.cover?`<path d="M956 275q119 9 291 74v371H880l56-387Z" fill="#32282d" opacity=".86"/><path d="M944 416l251 8m-281 48 280 9m-301 62 306 22" stroke="#7b5e4d" stroke-width="6" opacity=".61"/>`:""}`:
      `${arch("cork-run",873,213,210,276)}
      <g id="v_cork-fit"><path d="M426 438 478 350h236l49 88v120H426Z" fill="#684d3e" stroke="#33282a" stroke-width="8"/>
      <path d="M453 430h281m-256 19h228" stroke="#a17d5f" stroke-width="6"/>
      <path d="M527 387q19-24 63-5l14 22h-92Z" fill="${s.fit?"#a98764":"#654b40"}" stroke="#c59f77" stroke-width="3"/></g>
      <g id="v_cork-guide"><path d="M408 179h320v153H408Z" fill="#574438" stroke="#31262a" stroke-width="8"/>
      <path d="M416 192h303M416 318h303" stroke="#a58261" stroke-width="2.5" opacity=".7"/>
      ${pressurePlate(0,448,202,1.22,s.print)}
      ${pressurePlate(1,448,264,1.22,s.print)}
      </g>
      ${!(s.parts&1)?`<g id="v_cork-shoe"><path d="M296 523q26-24 68-3l12 23h-101Z" fill="#a88462" stroke="#372c2e" stroke-width="6"/></g>`:""}`;
    const spots=hs(backId,109,206,196,277,run?"Return to the fitting bench":"Return to the Study","v_"+backId)+(run?
      ((!s.cover&&!(s.parts&2))?hs("cork-lining",277,420,120,59,"Pick up the cork lining","v_cork-lining"):"")+
      (s.cover?hs(s.cover==="checking"?"cork-yield":"cork-stand",1025,293,165,253,s.cover==="checking"?"Stay still behind the crates":"Leave cover","v_cork-cover"):
        s.alert>0?hs("cork-hide",1020,250,188,314,"Get behind the low crates","v_cork-cover"):"")+
      (!s.cover&&!s.filed&&s.stage<2&&s.alert<3?option.routes.map((m,i)=>hs("cork-tread-"+i,343+i*180,505,168,125,`Tread ${i+1}: brass studs at positions ${slots(m)}`,"v_cork-tread-"+i)).join(""):"")+
      (!s.cover&&!s.filed&&s.stage===2?hs("cork-proof",746,327,216,160,"Take Mara’s quiet route ledger","v_cork-proof"):""):
      hs("cork-run",868,204,223,293,"Enter the Cork Walk","v_cork-run")+
      (!(s.parts&1)?hs("cork-shoe",268,500,119,72,"Lift the iron shoe","v_cork-shoe"):"")+
      (s.fit?(s.print?"":hs("cork-guide",408,179,320,153,"Press the lined shoe into both cork guides","v_cork-guide")):
      hs("cork-fit",417,342,351,204,"Fit the cork lining into the shoe","v_cork-fit")));
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-cork-room="${room()}" data-cork-stage="${s.stage}" data-cork-cover="${s.cover}">
      <defs>${run?HoundArt.paint(quality):""}<clipPath id="cork-grate-view"><rect x="707" y="298" width="244" height="165"/></clipPath><linearGradient id="cork-wall" x2="0%" y2="100%"><stop stop-color="#29252d"/><stop offset=".55" stop-color="#675242"/><stop offset="1" stop-color="#403338"/></linearGradient>
      <radialGradient id="cork-lamp"><stop stop-color="#dfa875" stop-opacity=".27"/><stop offset="1" stop-color="#a17858" stop-opacity="0"/></radialGradient></defs>
      <g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#342a31"/>
      <path d="M95 53h1084v423H95Z" fill="url(#cork-wall)" stroke="#3c3235" stroke-width="12"/>
      <path d="M0 720 95 476h1084l101 244Z" fill="#453838"/>
      <path d="M94 328h1082m-1080 11h1080m-1080 110h1080M56 568h1170M34 642h1210m-936-166-120 244m403-244-7 244m253-244 124 244" stroke="#392e33" stroke-width="5"/>
      <g stroke="#c79873" opacity=".19" fill="none">${noise}</g>
      <ellipse cx="594" cy="251" rx="549" ry="275" fill="url(#cork-lamp)"/>
      <path d="M580 0v95m-43 23 21-38h56l21 38Z" fill="#8e6952" stroke="#33272d" stroke-width="6"/>
      <path d="M546 113h79" stroke="#d6ac7f" stroke-width="5"/></g>
      <g id="layer-mid">${arch(backId,116,209,183,267)}${props}</g>
      <g id="layer-front"></g><g id="hotspots">${spots}</g>
    </svg>`;
  }
  const benchActions={"cork-home":()=>go(M.HOME),"cork-run":()=>go(M.RUN),"cork-shoe":()=>apply("shoe"),"cork-fit":fit,"cork-guide":pressGuide};
  const runActions={"cork-back":()=>go(M.BENCH),"cork-lining":()=>apply("cork"),"cork-hide":()=>apply("hide"),
    "cork-yield":()=>apply("yield"),"cork-stand":()=>apply("stand"),"cork-proof":()=>apply("proof"),
    ...Object.fromEntries([0,1,2].map(i=>["cork-tread-"+i,()=>apply("tread",i)]))};
  function mountWet(holder,id){
    if(id!==M.RUN||Settings.get("quality")==="low"||Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    HoundArt.wet(holder.querySelector(":scope>svg [data-cork-hound]"),HoundGait.roomPose(state()),
       ()=>room()===M.RUN&&!document.hidden&&!Rooms.transitioning()&&!Popups.count());
  }
  return {owns,linked,enabled,active,scene,homeSpots,homeArt,homeEnter,benchActions,runActions,mountWet,
    listed:()=>enabled()?[M.BENCH,M.RUN]:[],done,pending,objective,lead,journal,receipt,hints};
})();
