/* The cart is shelter, not a lock; the clerk's state lives in the current save. */
"use strict";
const ReliefWing=(()=>{
  const M=ReliefClerk,home="linenroom",key="relief-clerk-v1";
  const rooms=Object.keys(M.plan).filter(r=>r!==home);
  const read=()=>M.restore(State.flag(key));
  const current=()=>State.get().room;
  const code=()=>State.get().counts.code;
  const available=()=>State.flag("fullSurvey")===true&&State.flag("portraitSorted")===true;
  const owns=r=>rooms.includes(r);
  const letter=()=>RepairRoom.restore(State.flag("repair-joinery-v1")).filed;
  const linked=(a,b)=>available()&&M.linked(a,b,read());
  const listed=()=>available()?rooms.filter(r=>r!=="reliefexit"||read().clerk===2):[];
  const labels=["Left rail","Middle rail","Right rail"];
  const place=["First bay","Far bay"];
  const captions={
    introduced:"“I can leave my name here. I don’t want to leave my body.”",
    remembered:"“Mara held the panel. I thought she’d left me to the register.”",
    taken:"Taken.", assembled:"The cloth holds on both clips.",
    unready:"Bring the clips and cloth. Read the stitching from the other side.",
    spotted:"A heel stops on the rail. The clerk ducks back.",
    halted:"The inspector is at the gap. Use the side shelter.",
    passed:"The footsteps pass the shelter.",
    crossed:"The clerk reaches the next pocket.",
    across:"The clerk is across.",
    rescued:"There is a name on the pass. The clerk is gone."
  };
  const hints=["Take the cloth and the clips from the stock table.", "The stitching faces the watcher. At the cart, mirror each mark left to right.",
    "Hang the cloth at the mirrored mark. Wait for the next sweep away from the two shoeprints, then signal. Use the shelter if the inspector stops at the gap."];
  let crossing=0;
  function go(to){
    if(Popups.count()||Rooms.transitioning()||!linked(current(),to))return;
    AudioM.creakDoor();Rooms.goto(to);
  }
  const opts={arch:false,leaf:false,stone:"#68645c",wood:"#544840"};
  const homeBox={x:354,y:217,width:154,height:244};
  const entrance=()=>available()?RoomArt.threshold("rel-enter",homeBox,opts):"";
  const entranceSpots=()=>available()?[["rel-enter",354,217,154,244,"Go behind the Linen Room shelves"]]:[];
  const journal=()=>{
    const s=read();if(!s.rescued)return "";
    const line=s.letter?"The relief clerk recognized Mara’s hand and signed the night pass with his own name.":"The relief clerk left his signed night pass in the gap between the recorded rounds.";
    return '<section class="investigation-journal"><h3>The Relief Clerk</h3><p>'+line+'</p></section>';
  };
  function dispatch(id,rerender=true){
    if(!available()||!owns(current())||Rooms.transitioning())return "blocked";
    const s=read(),result=M.act(s,current(),id,code(),letter());
    if(result==="blocked")return result;
    if(result!=="unready"&&result!=="halted")State.setFlag(key,s);
    if(result==="crossed"||result==="across"){crossing=s.clerk;AudioM.footsteps(1);}
    else if(result==="spotted")AudioM.footsteps(s.alarm);
    else if(result==="passed")AudioM.footsteps(2);
    else if(result==="mounted"||result==="assembled")AudioM.woodCatch();
    if(result==="rescued"){
      State.logEvent("survey","The relief clerk left the register under his own name");
      State.setCheckpoint("The Relief Clerk · the signed night pass");
      AudioM.discover();
    }
    if(rerender){
      const id=document.activeElement?.dataset?.hs;
      Rooms.render();
      if(id)document.querySelector('#hotspots [data-hs="'+id+'"]')?.focus({preventScroll:true});
    }
    if(captions[result])RoomFeedback.show(captions[result]);
    return result;
  }
  function rub(){
    if(dispatch("rub",false)!=="read")return;
    const e=M.edition(code()),label=e.bays.map((v,i)=>place[i]+": "+labels[M.reverse(v)]+" when facing into the cart.").join(" ");
    const view='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 158" role="img" aria-label="'+label+'"><rect x="8" y="8" width="334" height="142" rx="6" fill="#80725c" stroke="#ccb794" stroke-width="4"/>'+
      '<path d="M22 79h306" stroke="#413e35" stroke-dasharray="4 4"/>'+
      e.bays.map((v,i)=>'<path d="M42 '+(47+61*i)+'h266" fill="none" stroke="#ab9274" stroke-width="4"/>'+
        [0,1,2].map(a=>'<circle cx="'+(86+89*a)+'" cy="'+(47+61*i)+'" r="10" fill="'+(a===M.reverse(v)?"#251f24":"none")+'" stroke="#433831" stroke-width="2"/>').join("")+
        '<path d="M'+(25+i*3)+' '+(30+61*i)+'v33" stroke="#3f372d" stroke-width="3"/>').join("")+'</svg>';
    Popups.open({title:"Rear stitching",bodyHTML:view+'<p>These marks face the watcher. Read them from the other side at the cart.</p>',className:"quiet-puzzle",...Game.puzzleGuide({title:"Rear stitching",hints})});
  }
  const doors={
    reliefentry:[[home,75,137],["reliefstock",290,133],["reliefrub",865,129],["reliefwalk",1058,144]],
    reliefstock:[["reliefentry",94,149]], reliefrub:[["reliefentry",92,149]],
    reliefwalk:[["reliefentry",72,132],["reliefshelter",1058,137],["reliefexit",892,114]],
    reliefshelter:[["reliefwalk",96,145]], reliefexit:[["reliefwalk",75,143],[home,1051,145]]
  };
  const rail=[478,619,759];
  function clerk(x,y,scale,travelling=false){
    return '<g transform="translate('+x+' '+y+') scale('+scale+')" data-relief-clerk=""><ellipse cy="1" rx="35" ry="7" fill="#161317" opacity=".54"/>'+
      '<g class="'+(travelling?"relief-steps":"")+'"><path d="M-14-61l-5 55h-9l6 7h13L0-50 12-7v7h19l-4-7-11-59Z" fill="#2d272c"/>'+
      '<path d="M-23-117q20-11 40 1l10 47-8 19-39 1-8-23Z" fill="#3d453d" stroke="#221f25" stroke-width="3"/>'+
      '<path d="M-19-110q5 30 4 36l7 11m25-50l11 29-7 13" fill="none" stroke="#737160" stroke-width="5"/>'+
      '<path d="M-11-125q-8-18 3-27l21 2 6 13-5 15-15 5Z" fill="#a48c76" stroke="#433731" stroke-width="3"/>'+
      '<path d="M-16-143q4-21 29-16l9 10-1 9-28-7Z" fill="#40362e"/><path d="M16-136h6" stroke="#362c2d" stroke-width="2"/>'+
      '<path d="M-8-109l7 20 10-21M-4-83h7m-7 10h7" fill="none" stroke="#a8967e" stroke-width="2"/>'+
      '<path d="M12 -135q6 3 8 7l-6 1m-11 1 7 3M-1 -139q4-3 8 0" fill="none" stroke="#674c45" stroke-width="2"/>'+
      '<path d="M2 -107v47m-17 -3l5-3m14-2q7 2 13-2" fill="none" stroke="#232c2a" stroke-width="2"/>'+
      '<path d="M-21-67l5 7 6-4-4-6m29-6 7 1 5-6-6-3" fill="#916f5f"/>'+
      '<path d="M-22-8q-8 4-11 8h23l2-6m25-1q7 1 14 7H11" fill="#272227" stroke="#5e514c" stroke-width="2"/>'+
      '</g></g>';
  }
  const finishArt='<path d="M544 381h111v72H544Z" fill="#ab9470" stroke="#514335" stroke-width="4"/><path d="M554 399h82m-79 12h73m-73 16 21-7 19 11 29-8" fill="none" stroke="#60493d" stroke-width="3"/>';
  function scene(hs){
    const s=read(),r=current();
    let mid="",spots="";
    const add=(id,x,y,w,h,label,art)=>{
      mid+='<g id="v_rel-'+id+'">'+art+'</g>';
      spots+=hs("rel-"+id,x,y,w,h,label,"v_rel-"+id);
    };
    for(const [to,x,width] of (doors[r]||[])){
      if(!linked(r,to))continue;
      const id="rel-go-"+to,box={x,y:213,width,height:287};
      mid+=RoomArt.threshold(id,box,opts);
      spots+=RoomArt.doorHit(hs,id,box,"Go to "+ROOM_CONFIG[to].name);
    }
    if(r==="reliefentry"){
      if(!s.rescued)add("meet",534,265,148,248,"Speak to the relief clerk",clerk(604,505,1.33));
      if(letter()&&!s.letter&&!s.rescued)add("letter",720,336,96,123,"Show Mara’s letter",'<path d="M737 369h61v46h-61Z" fill="#bfa281" stroke="#503e35" stroke-width="4"/><path d="M739 371l31 22 27-22" fill="none" stroke="#7c594a" stroke-width="3"/>');
    }else if(r==="reliefstock"){
      mid+=FurnitureArt.table("relief-stock",{x:397,y:389,w:454,depth:42,splay:20,floor:538,style:"workshop",material:"oak"});
      if(!s.cloth)add("cloth",478,367,132,72,"Take the folded linen",'<path d="M482 410l119-10 8 23-128 2Z" fill="#a39381" stroke="#564740" stroke-width="4"/><path d="M493 413l106-7" stroke="#807061" stroke-width="3"/>');
      if(!s.clips)add("clips",682,370,113,67,"Take the two brass clips",'<path d="M697 414h25l11-12m14 10h25l11-12" fill="none" stroke="#be985f" stroke-width="7" stroke-linecap="round"/>');
    }else if(r==="reliefrub"){
      add("rub",455,214,359,283,"Read the rear stitching",'<path d="M454 245h360v205l-73 12-83-16-63 13-76-14-65 10Z" fill="#78685c" stroke="#a38d74" stroke-width="7"/><path d="M469 306h326m-331 81h324" stroke="#b49982" stroke-width="4" stroke-dasharray="7 6"/>');
    }else if(r==="reliefwalk"){
      const watch=M.current(s,code());
      const e=M.edition(code());
      mid+='<path d="M403 222h419v214H403Z" fill="#2c302d" stroke="#726655" stroke-width="9"/><path d="M413 267h400m-400 43h400m-400 43h400m-400 43h400M438 223v210m89-210v210m94-210v210m88-210v210m83-210v210" stroke="#574e44" stroke-width="5"/>';
      if(s.clerk<2){
        if(s.mount>=0){
          const x=rail[M.beside(s.mount)];
          mid+='<g data-relief-crossing-rail="'+M.beside(s.mount)+'" fill="#baa287" opacity=".57"><ellipse cx="'+(x-10)+'" cy="514" rx="7.5" ry="3.3" transform="rotate(-14 '+(x-10)+' 514)"/><ellipse cx="'+(x+7)+'" cy="530" rx="7" ry="3" transform="rotate(15 '+(x+7)+' 530)"/><ellipse cx="'+(x-6)+'" cy="546" rx="8" ry="3.6" transform="rotate(-14 '+(x-6)+' 546)"/></g>';
        }
        mid+='<g data-relief-beams="">'+rail.map((x,i)=>((watch.seen>>i)&1)?'<path d="M'+(x-24)+' 305h48l27 247h-102Z" fill="'+(s.mount===i?"#9c724b":"#d6bc80")+'" opacity="'+(s.mount===i?".12":".33")+'"/>':"").join("")+'</g>';
        if(s.alarm){
          const inspector=885-s.alarm*84;
          mid+='<g data-relief-alert="'+s.alarm+'" transform="translate('+inspector+' 406)"><path d="M-34 0q3-114 22-125q-17-45 14-58q39 4 36 26l-9 32q35 10 38 125Z" fill="#211c23" opacity="'+(.46+s.alarm*.15)+'"/><path d="M-34-106h90m-86 43h93m-89 43h92" stroke="#6c6254" stroke-width="4" opacity=".7"/></g>';
        }
        const actorX=s.clerk===0?363:842;
        mid+=clerk(actorX,517,.90,crossing>0);crossing=0;
        mid+='<g data-relief-marker=""><path d="M419 456h411" stroke="#b3976e" stroke-width="9"/><path d="M431 456v57m380-57v57" stroke="#795846" stroke-width="11"/><path d="M434 511l41-54m330 54-36-54" stroke="#62473d" stroke-width="5"/><circle cx="431" cy="517" r="10" fill="#312a2b" stroke="#837061" stroke-width="3"/><circle cx="809" cy="517" r="10" fill="#312a2b" stroke="#837061" stroke-width="3"/></g>';
        if(!s.assembled)add("assemble",520,453,187,77,"Clip the linen to the cart",'<path d="M522 464h181v48H522Z" fill="#745d43" stroke="#514036" stroke-width="6"/><circle cx="551" cy="519" r="9" fill="#352d2d"/><circle cx="677" cy="519" r="9" fill="#352d2d"/>');
        else rail.forEach((x,i)=>{
          const cloth=s.mount===i?'<path d="M'+(x-45)+' 338h90v110l-24 8-21-6-22 6-23-8Z" fill="#8c7c70" stroke="#b59a87" stroke-width="3"/><path d="M'+(x-25)+' 342v99m24-99v102m29-102v99" stroke="#6d605a" stroke-width="4"/>':"";
          add("mount-"+i,x-59,324,118,132,"Hang linen at "+labels[i].toLowerCase(),'<path d="M'+(x-51)+' 330h102" stroke="#c09e71" stroke-width="7"/>'+cloth);
        });
        const watchText=rail.map((_,i)=>((watch.seen>>i)&1)?labels[i]:"").filter(Boolean).join(" and ");
        add("observe",548,140,129,141,"Watch next sweep. Now: "+watchText+(s.alarm?"; alert "+s.alarm+" of 3":""),'<path d="M552 163h129v96H552Z" fill="#353531" stroke="#8d7c5c" stroke-width="5"/><path d="M582 209l34-26 34 26-34 25Z" fill="#776753" stroke="#a89576" stroke-width="2"/><circle cx="'+(588+19*watch.phase)+'" cy="209" r="9" fill="#100e13" stroke="#dfc899" stroke-width="2"/>');
        add("signal",775,546,147,69,"Signal for "+place[Math.min(s.clerk,1)]+(s.mount>=0?"; footprints on "+labels[M.beside(s.mount)]: ""),'<path d="M805 561h71l12 36h-99Z" fill="#7c5e43" stroke="#4f3a32" stroke-width="5"/><circle cx="839" cy="578" r="11" fill="#c99e68"/>');
        if(s.rub){
          const mark=M.reverse(e.bays[s.clerk]);
          mid+='<g data-relief-rear-mark="'+mark+'"><path d="M272 550v28m89-28v28" stroke="#473734" stroke-width="6"/><path d="M266 523h105v39H266Z" fill="#766457" stroke="#ad9680" stroke-width="3"/>'+
            [0,1,2].map(i=>'<circle cx="'+(290+28*i)+'" cy="543" r="6" fill="'+(i===mark?"#2b2024":"none")+'" stroke="#403539" stroke-width="2"/>').join("")+'</g>';
          spots+=hs("rel-trace",266,523,105,39,"Rear tracing, "+place[s.clerk]+": "+labels[mark]+" as seen from behind","");
        }
      }else {mid+=clerk(949,514,.88,crossing===2);crossing=0;}
    }else if(r==="reliefshelter"){
      const drape='<path d="M468 214h328v275l-82-11-78 13-90-12-78 13Z" fill="#4e4642" stroke="#867163" stroke-width="6"/><path d="M510 220v254m61-254v254m61-254v258m65-258v252m61-252v259" stroke="#6b5a51" stroke-width="8"/>';
      if(s.alarm)add("hide",470,236,327,244,"Hide behind the hanging blankets",drape);
      else mid+=drape;
    }else if(r==="reliefexit"){
      mid+=FurnitureArt.table("relief-out",{x:443,y:411,w:359,depth:41,splay:14,floor:543,style:"workshop",material:"oak"});
      if(!s.rescued)add("file",540,372,127,86,"Keep the signed night pass",finishArt);
    }
    const quality=Settings.get("quality"),noise=quality==="high"?44:quality==="medium"?20:0;
    const grain=Array.from({length:noise},(_,i)=>'<path d="M'+(30+i*179%1220)+' '+(130+i*43%363)+'l'+(5+i%18)+' '+(i%6-1)+'"/>').join("");
    const finish=r==="reliefwalk"?'<path d="M346 167v315m510-315v315M350 177h495" stroke="#9e8269" stroke-width="5" opacity=".45"/><path d="M112 182h95m866 0h95" stroke="#5e504b" stroke-width="5"/>':
      r==="reliefrub"||r==="reliefshelter"?'<path d="M289 169h700v310H289Z" stroke="#6b5c55" stroke-width="8" fill="#3a383b"/><path d="M300 183h680m-680 279h680" stroke="#53494a" stroke-width="3"/>':
      '<path d="M272 146h760v340H272Z" fill="#4c4944" opacity=".49"/><path d="M272 155h760m-750 292h740" stroke="#776961" stroke-width="5" opacity=".38"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="relief-wall" x2="0" y2="1"><stop stop-color="#292b2e"/><stop offset="1" stop-color="#565349"/></linearGradient></defs>'+
      '<g id="layer-back"><rect width="1280" height="720" fill="url(#relief-wall)"/><path d="M0 500h1280v220H0Z" fill="#453a39"/><path d="M0 104h1280M0 500h1280M0 566h1280M0 633h1280M151 720l371-220m-80 220 115-220m222 220-78-220m363 220L764 500" fill="none" stroke="#342c2e" stroke-width="5"/>'+finish+'<g stroke="#bca383" opacity=".17">'+grain+'</g>'+
      FixtureLight.hang("relief-lamp",636,140,{enamel:"#51514a",wide:.81,roof:66,spill:[639,525,223]})+'</g><g id="layer-mid">'+mid+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
  }
  const actions={...Object.fromEntries([home,...rooms].map(r=>["rel-go-"+r,()=>go(r)])),
    ...Object.fromEntries(["meet","letter","cloth","clips","assemble","mount-0","mount-1","mount-2","observe","signal","hide","file"].map(id=>["rel-"+id,()=>dispatch(id)])),
    "rel-rub":rub,"rel-trace":rub};
  return {owns,linked,listed,scene,actions,entrance,entranceSpots,journal,enter:()=>go("reliefentry")};
})();
