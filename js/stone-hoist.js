/* The heavy figure changes the approach, not the position of the player's camera. */
const HoistRoom=(()=>{
  const M=StoneHoist, key="stone-hoist", here=()=>State.get().room;
  const state=()=>State.flag(key)||M.fresh(), seed=()=>State.get().counts.code;
  const enabled=()=>State.flag("fullSurvey")===true&&OfficeGallery.done();
  const owns=r=>[M.HUB,M.APRON,M.LEDGER].includes(r);
  const active=()=>enabled()&&owns(here());
  const linked=(from,to)=>enabled()&&M.leads(state(),from,to);
  const listed=()=>enabled()?[M.HUB,M.APRON,M.LEDGER]:[];
  const done=()=>state().filed===true;
  const pending=()=>State.flag("stoneHoistRequired")===true&&enabled()&&!done()&&!State.flag("finalOpen");
  const verdict="The builders signed out a stone counterweight, not a second clerk. Mara recorded the door clearance while the porter was still locked against the wrong wall.";
  const receipt=()=>done()?"<p>"+verdict+"</p>":"";
  const journal=()=>done()?'<section class="investigation-journal"><h3>The porter’s ledger</h3>'+receipt()+"</section>":"";
  const hints=[
    "Take the brass fork at the bench and the hanging plumb bob on the right apron. Fit them together on the socket block.",
    "Read the level mark at the left threshold and the overhead cuts on the underside of the right apron. Match the short leg to the floor line; the long arm must rise as high as the clearance mark.",
    "Two faces fail for different reasons. If stone catches or the floor stops short, pull the side relief and try a different face. Cross the left opening only after the porter moves."
  ];
  const objective=()=>active()&&!done()?(state().moved?"Cross to the porter’s ledger":state().jam?"Pull the relief lever":"Read both faces of the hoist"):null;
  const messages={gauge:"Brass fork.",bob:"Plumb bob.",assembled:"The fork holds the plumb line.",unready:"Check both faces and fit the gauge.",
    floor:"The deck catches below the sill.",shoulder:"Stone catches on the top rail.",released:"The load drops back onto its stop.",
    held:"The relief lever is still down.",shifted:"The left landing is clear.",filed:"The porter’s ledger is filed."};
  function paint(aim,msg){
    Rooms.render();Game.refreshHUD();
    if(aim) (document.querySelector('#scene-holder .hotspot[data-hs="'+aim+'"]')||document.getElementById("stage")).focus({preventScroll:true});
    if(msg)RoomFeedback.show(msg);
  }
  function apply(action,value){
    if(!active())return;
    const s=state(), result=M.action(s,here(),action,value,seed());
    if(result==="ignored")return;
    const aim=document.activeElement?.dataset?.hs;
    State.setFlag(key,s);
    if(result==="filed"){
      State.setCheckpoint("The porter’s ledger records Mara on both sides of the wall.");
      State.logEvent("survey","The porter’s clearance ledger was kept");
    }
    if(["shifted","filed"].includes(result))AudioM.discover();
    else if(["floor","shoulder","released"].includes(result))AudioM.woodCatch();
    paint(aim,messages[result]);
    if(result==="shifted"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      const porter=document.querySelector("[data-hoist-porter]");
      porter?.animate?.([{transform:"translate(81px,58px)"},{transform:"translate(950px,58px)"}],{duration:620,easing:"cubic-bezier(.25,.05,.6,1)"});
    }
    if(result==="seam"||result==="underside"){
      const d=M.layout(seed()), near=result==="seam", num=near?d.datum:d.shoulder;
      const view=hoistMarks(num,26,26,28,5);
      Popups.open({title:near?"THRESHOLD":"UNDERSIDE",className:"work-panel quiet-puzzle",
        bodyHTML:'<svg data-hoist-reading="'+num+'" viewBox="0 0 205 78" width="100%" height="88" role="img" aria-label="'+num+
        (near?' raised cuts on the threshold':' inset cuts under the rail')+'"><title>'+num+
        (near?' raised cuts on the threshold':' inset cuts under the rail')+'</title><path d="M5 8H200V72H5Z" fill="#3f3430" stroke="#8f7761" stroke-width="2"/>'+view+'</svg>'});
    }
  }
  const go=room=>{if(linked(here(),room))Rooms.goto(room);};
  const enter=()=>go(M.HUB);
  const homeArt=()=>!enabled()?"":'<g id="v_hoist-entry"><path d="M718 547h148l22 117H671Z" fill="#3b312c" stroke="#8d7158" stroke-width="5"/><path d="M710 573h161m-178 30h184m-196 31h203" stroke="#7c685b" stroke-width="4"/><path d="M780 560l-8 11 7 8" fill="none" stroke="#bf9c65" stroke-width="3"/></g>';
  const homeSpot=hs=>enabled()?hs("hoist-entry",683,548,199,116,"Take the open construction stair","v_hoist-entry"):"";
  function hoistMarks(n,x,y,spacing=15,max=n){
    return Array.from({length:max},(_,i)=>'<path d="M'+(x+i*spacing)+' '+y+'l-7 23" stroke="'+(i<n?"#d4ad70":"#785d4e")+'" stroke-width="6"/>').join("");
  }
  const arch=(id,x,y,blocked)=>'<g id="v_'+id+'" transform="translate('+x+' '+y+')"><path d="M0 219V21L27 0H175l24 21v198Z" fill="'+(blocked?"#231f22":"#171a1d")+'" stroke="#695950" stroke-width="8"/><path d="M8 212L49 173h104l39 39Z" fill="#53433a"/><path d="M42 211h116M42 184h113" stroke="#816956" stroke-width="3"/></g>';
  function porter(x,y){
    return '<g transform="translate('+x+' '+y+')" data-hoist-porter aria-hidden="true">'+
      '<ellipse cx="118" cy="354" rx="125" ry="24" fill="#171419" opacity=".59"/>'+
      '<path d="M35 356l29-20 120 0 50 21-46 6H60Z" fill="#121014" opacity=".7"/>'+
      '<image href="art/stone-hoist/porter.webp" x="6" y="-1" width="235" height="353" style="image-rendering:pixelated"/>'+
      '</g>';
  }
  function scene(hs,r=here(),passive=false) {
    const s=state(), d=M.layout(seed()), hub=r===M.HUB, apron=r===M.APRON;
    let props="",spots="";
    if(hub){
      const railY=418-d.shoulder*13;
      props=arch("hoist-left",105,181,!s.moved)+arch("hoist-right",976,181,s.moved)+
        '<path d="M51 488L108 402h223l31 96 538 3 60-99h230l41 80-366 62H369Z" fill="#5b4a3e" stroke="#2d2a29" stroke-width="6"/>'+
        '<path d="M271 401H1002" stroke="#29252a" stroke-width="10"/>'+
        '<path d="M940 '+railY+'h218" stroke="#a38b75" stroke-width="5" opacity=".35"/>'+
        porter(s.moved?950:81,58)+
        '<g id="v_hoist-seam"><path d="M288 422l153 4 22 64H303Z" fill="#695140" stroke="#27252a" stroke-width="6"/>'+
        (s.datumSeen?hoistMarks(d.datum,325,440,20,3):"")+'</g>'+
        '<g id="v_hoist-assemble"><path d="M492 493l59-105h233l58 103v64H492Z" fill="#674b3c" stroke="#30282b" stroke-width="7"/>'+
        '<path d="M555 397h224M509 508h316" stroke="#97704f" stroke-width="4"/></g>'+
        arch("hoist-home",26,555,false);
      spots=hs("hoist-home",21,550,201,161,"Return to the Transfer Landing","v_hoist-home")+
        hs("hoist-seam",286,419,174,72,"Inspect the raised threshold mark","v_hoist-seam");
      if(s.moved)spots+=hs("hoist-left",105,181,192,220,"Cross the now-open left landing","v_hoist-left");
      else {
        spots+=hs("hoist-right",975,181,190,220,"Step onto the right apron","v_hoist-right");
        if(!(s.parts&1)){
          props+='<g id="v_hoist-gauge"><path d="M470 588l85-12m-77 10v-24m61 17v-34" stroke="#ba925d" stroke-width="12"/></g>';
          spots+=hs("hoist-gauge",459,541,106,64,"Lift the brass fork","v_hoist-gauge");
        }
        if(!s.assembled)spots+=hs("hoist-assemble",501,395,331,158,"Fit the fork and plumb bob","v_hoist-assemble");
        else d.options.forEach((o,i)=>{
          const x=520+i*101, y=472, selected=s.slot===i;
          props+='<g id="v_hoist-face-'+i+'" data-foot="'+o.foot+'" data-lip="'+o.lip+'"><rect x="'+x+'" y="411" width="82" height="88" rx="5" fill="'+
            (selected?"#81684b":"#3d3231")+'" stroke="'+(selected?"#c2a579":"#584a41")+'" stroke-width="3"/>'+
            '<path d="M'+(x+17)+' '+y+'h44m-42 0v-'+(o.foot*10)+'m40 '+(o.foot*10)+'v-'+(o.lip*10)+'" fill="none" stroke="#dcba82" stroke-width="6"/></g>';
          if(!s.jam)spots+=hs("hoist-face-"+i,x,407,79,96,"Fit shape "+(i+1)+": short foot "+o.foot+", long arm "+o.lip,"v_hoist-face-"+i);
        });
        if(s.jam){
          props+='<g data-hoist-contact="'+s.jam+'">'+(s.jam==="floor"?'<path d="M307 419v75l126-2" fill="none" stroke="#9d5645" stroke-width="7"/>':'<path d="M960 215l80-17m-67 4 23 18m5-39 26 25" stroke="#de9769" stroke-width="6"/>')+'</g>';
          props+='<g id="v_hoist-release"><path d="M884 466v90h27v-91Z" fill="#534032" stroke="#9b7354" stroke-width="5"/><path d="M892 493l39 17" stroke="#a66355" stroke-width="10"/></g>';
          spots+=hs("hoist-release",866,451,74,122,"Pull the load relief lever","v_hoist-release");
        }
        if(!s.jam){
          props+='<g id="v_hoist-transfer"><path d="M887 479v77h30v-77Z" fill="#57402f" stroke="#946c4d" stroke-width="5"/><path d="M900 480l36-21" stroke="#bb9569" stroke-width="9"/></g>';
          spots+=hs("hoist-transfer",867,449,78,119,"Pull the transfer lever","v_hoist-transfer");
        }
      }
    } else if(apron){
      props=arch("hoist-back",109,223,false)+
        '<path d="M382 96l787 53v267H405Z" fill="#3e3836" stroke="#675953" stroke-width="12"/><path d="M443 404h731v52H442Z" fill="#5d4c41" stroke="#2f2b2d" stroke-width="7"/>'+
        '<g id="v_hoist-underside"><path d="M514 260h333v108H514Z" fill="#55443c" stroke="#2f2528" stroke-width="6"/>'+
        (s.lipSeen?hoistMarks(d.shoulder,546,302,55,5):"")+'</g>';
      spots=hs("hoist-back",108,220,200,223,"Return through the crawl duct","v_hoist-back")+
        hs("hoist-underside",513,253,334,116,"Inspect the inset marks under the top rail","v_hoist-underside");
      if(!(s.parts&2)){
        props+='<g id="v_hoist-bob"><path d="M985 269v124" stroke="#98826a" stroke-width="4"/><path d="M967 394h37v18l-19 26-18-26Z" fill="#a07e5b" stroke="#352b2b" stroke-width="5"/></g>';
        spots+=hs("hoist-bob",938,378,95,82,"Take the hanging plumb bob","v_hoist-bob");
      }
    } else {
      props=arch("hoist-back",953,219,false)+(passive?"":BreathRoom.homeArt()+ColdStrokeRoom.homeArt())+
        '<g id="v_hoist-proof"><path d="M420 289h276l63 106v114H391V396Z" fill="#634737" stroke="#2c2225" stroke-width="9"/>'+
        (!s.filed?'<path d="M487 343l150 1 34 50H459Z" fill="#b8996c" stroke="#5b4034" stroke-width="3"/><path d="M496 356h117m-128 12h140m-149 13h162" stroke="#6f5140" stroke-width="3"/>':'')+'</g>';
      spots=hs("hoist-back",950,219,204,220,"Return across the landing","v_hoist-back")+BreathRoom.homeSpot(hs)+ColdStrokeRoom.homeSpot(hs)+
        (!s.filed?hs("hoist-proof",389,282,367,231,"Take the porter’s clearance ledger","v_hoist-proof"):"");
    }
    const bricks=Array.from({length:5},(_,row)=>Array.from({length:11},(_,col)=>{
      const x=84+col*105+(row%2)*-44,y=91+row*76;
      const tone=["#92826c","#7c7060","#b0a18c","#332d2d","#a7856c"][(row*7+col*17)%5];
      return '<path d="M'+x+' '+y+'h99v71h-100Z" fill="'+tone+'" stroke="#181717" stroke-width="4"/>';
    }).join("")).join("");
    const grain=Array.from({length:90},(_,i)=>'<path d="M'+(35+i*173%1204)+' '+(83+i*79%564)+'l'+(4+i%18)+' '+(i%7-3)+'"/>').join("");
    return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-hoist-room="'+r+'" data-hoist-shifted="'+s.moved+'">'+
      '<defs><linearGradient id="hoist-wall" x2="0" y2="1"><stop stop-color="#27272d"/><stop offset=".6" stop-color="#50483f"/><stop offset="1" stop-color="#342d30"/></linearGradient>'+
      '<clipPath id="hoist-wall-mask"><path d="M82 87h1116v387H82Z"/></clipPath>'+
      '<filter id="hoist-surface" x="0" y="0" width="100%" height="100%"><feTurbulence baseFrequency=".39" numOctaves="2" seed="24" stitchTiles="stitch" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter>'+
      '<radialGradient id="hoist-pool"><stop stop-color="#d9a66c" stop-opacity=".44"/><stop offset="1" stop-color="#d9a66c" stop-opacity="0"/></radialGradient></defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#2b242a"/><path d="M82 86h1116v391H82Z" fill="url(#hoist-wall)"/>'+
      '<g clip-path="url(#hoist-wall-mask)" opacity=".16">'+bricks+'</g>'+
      '<path d="M0 720l82-245h1116l82 245Z" fill="#393033"/><path d="M125 101V473m1032-374v374M84 303h1111M52 586h1172m-1202 80h1235" stroke="#302a2d" stroke-width="6"/>'+
      '<ellipse cx="643" cy="259" rx="603" ry="274" fill="url(#hoist-pool)"/><path d="M645 0v96m-38 34 18-33h41l16 33Z" fill="#775e48" stroke="#2d2727" stroke-width="5"/>'+
      '<g opacity=".19" fill="none" stroke="#ceb18f">'+grain+'</g></g><g id="layer-mid">'+props+'</g><g id="layer-front"><path d="M0 0h1280v720H0Z" filter="url(#hoist-surface)" opacity=".11" style="mix-blend-mode:soft-light;pointer-events:none"/></g><g id="hotspots">'+spots+'</g></svg>';
  }
  const hubActions={"hoist-home":()=>go(M.HOME),"hoist-left":()=>go(M.LEDGER),"hoist-right":()=>go(M.APRON),
    "hoist-gauge":()=>apply("gauge"),"hoist-seam":()=>apply("seam"),"hoist-assemble":()=>apply("assemble"),
    "hoist-transfer":()=>apply("transfer"),"hoist-release":()=>apply("release"),
    ...Object.fromEntries([0,1,2].map(i=>["hoist-face-"+i,()=>apply("select",i)]))};
  const apronActions={"hoist-back":()=>go(M.HUB),"hoist-bob":()=>apply("bob"),"hoist-underside":()=>apply("underside")};
  const ledgerActions={"hoist-back":()=>go(M.HUB),"hoist-proof":()=>apply("proof")};
  return {enabled,owns,active,linked,listed,done,pending,receipt,journal,hints,objective,homeArt,homeSpot,enter,scene,hubActions,apronActions,ledgerActions};
})();
