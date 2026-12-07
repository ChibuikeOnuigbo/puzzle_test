/* Two equal views only differ when a real thing moves in the stairwell. */
"use strict";
const HandoffArt=(()=>{
  const M=WitnessHandoff;
  const railNames=["Top groove","Middle groove","Bottom groove"];
  const markNames=["down slope","upright","up slope"];
  const describe=p=>p.map(v=>markNames[v-1]).join(", ");
  const opts={arch:false,leaf:false,stone:"#756455"};
  const entrance={x:295,y:266,width:119,height:247};
  const boxes={
    whjunction:{wqrecord:[71,204,133],whshop:[245,243,116],whwest:[871,236,120],wheast:[1053,232,135],whcover:[742,261,111]},
    whshop:{whjunction:[86,236,137]}, whwest:{whjunction:[1018,218,147]},
    wheast:{whjunction:[1018,218,147]}, whcover:{whjunction:[94,213,136]}
  };
  function imprint(x,y,profile,depth=null,scale=1,surface="metal"){
    const g=surface==="paper"?["#bcb091","#473e34","#342e2d"]:["#51453f","#a28e70","#c6b799"];
    return '<g data-handoff-profile="'+profile.join(",")+'" transform="translate('+x+' '+y+') scale('+scale+')">'+
      '<path d="M-13-8H134l9 11v72H-13Z" fill="'+g[0]+'" stroke="'+g[1]+'" stroke-width="3"/>'+
      (depth===null?"":'<path d="M-11 '+(13+depth*17)+'h20" stroke="'+g[2]+'" stroke-width="6"/>')+
      profile.map((v,i)=>{
        const b=25+41*i;
        return '<path d="M'+(b-(v===3?9:v===1?-9:0))+' 60L'+(b+(v===3?9:v===1?-9:0))+' 23" stroke="'+g[2]+'" stroke-width="6" stroke-linecap="round"/>';
      }).join("")+'</g>';
  }
  function lamp(i,x){
    return FixtureLight.hang("wh-hang-"+i,x,152,{roof:71,wide:.72,enamel:"#626251",spill:[x,464,190]});
  }
  function cart(x,y,size,loaded=false){
    return '<g data-handoff-cart="" transform="translate('+x+' '+y+') scale('+size+')">'+
      '<ellipse cx="99" cy="8" rx="113" ry="15" fill="#211d21" opacity=".65"/>'+
      '<path d="M-8-94h18l6 76h160l27-60m-18 53v17H17l-10-38" fill="none" stroke="#896d55" stroke-width="8" stroke-linecap="round"/>'+
      '<path d="M7-40h185l-16 30H18Z" fill="#4f4c41" stroke="#302721" stroke-width="5"/><path d="M19-32h159" stroke="#8e8170" stroke-width="3"/>'+
      (loaded?'<path d="M43-58l100-13 18 26H41Z" fill="#a49878" stroke="#4f4339" stroke-width="4"/><path d="M57-58l88-8m-93 14 101-7" fill="none" stroke="#746754" stroke-width="3"/>':"")+
      [47,143].map(v=>'<circle cx="'+v+'" cy="-1" r="12" fill="#373235" stroke="#977e69" stroke-width="3"/><circle cx="'+v+'" cy="-1" r="3" fill="#a59a7e"/>').join("")+'</g>';
  }
  // The near wheel rim and the running surface share the same floor pixel.
  // The car is in side view: both visible wheels belong to the near rail.
  function railBed(x,y,w){
    return '<g data-handoff-running-rail="" transform="translate('+x+' '+y+')">'+
      Array.from({length:7},(_,i)=>{const at=i*w/6;return '<path d="M'+at+' -21l-21 25 9 6 22-25Z" fill="#453930" stroke="#352c2c" stroke-width="2"/>';}).join("")+
      '<path d="M0-18h'+w+'m-19 18h'+w+'" stroke="#8a7c64" stroke-width="5"/><path d="M0-15h'+w+'m-19 18h'+w+'" stroke="#4c423d" stroke-width="3"/>'+
      '<path d="M-19-2h'+w+'" stroke="#9c8969" stroke-width="1.5"/></g>';
  }
  function windowView(i,x,s,e){
    const live=i===e.live, active=live&&s.vane===1;
    const depth=live?e.depth:(e.depth+1)%3;
    return '<g data-handoff-pane="'+i+'" transform="translate('+x+' 225)">'+
      '<defs><clipPath id="wh-view-'+i+'"><path d="M12 14h142v159H12Z"/></clipPath></defs>'+
      '<path d="M0 0h167l-2 190H0Z" fill="#453e38" stroke="#87775c" stroke-width="7"/>'+
      '<g clip-path="url(#wh-view-'+i+')"><path d="M12 14h142v158H12Z" fill="#323735"/><path d="M13 121h143v53H12Z" fill="#524b41"/>'+
      '<path d="M28 122h47v13H28m19-25h47v13H47m19-25h47v13H66m19-25h47v13H85" fill="#706455" stroke="#3e382e" stroke-width="3"/>'+
      '<path d="M36 116l73-48m-67 46v-10m26-4V82m23 9V71m14 12V66" fill="none" stroke="#948066" stroke-width="4"/>'+
      '<path d="M110 19l-10 21 11 6-7 13" fill="none" stroke="#b3a27d" stroke-width="2.5"/>'+
      '<g data-handoff-vane="'+(active?1:0)+'" transform="rotate('+(active?-90:0)+' 45 47)"><path d="M39 41h13v45H39Z" fill="#9c795c" stroke="#57443a" stroke-width="3"/><circle cx="45" cy="47" r="3" fill="#c5ac7c"/></g>'+
      (s.calibrated?imprint(83,104,live?e.code:e.mark,null,.43,"paper"):"")+
      (s.calibrated?'<path d="M27 150h105m-102 8h93m-90 8h87" stroke="#857960" stroke-width="2"/><path data-handoff-groove="'+depth+'" d="M29 '+(150+8*depth)+'h41" stroke="#c1a279" stroke-width="5"/>':"")+
      '<path d="M14 24l134 102M26 17l107 76" stroke="#bfb7a4" opacity=".13" stroke-width="2"/></g>'+
      '<path d="M12 14h142v159H12Z" fill="none" stroke="#282529" stroke-width="4"/>'+
      '<path d="M12 173h142l13 17H0Z" fill="#746353" stroke="#2a2627" stroke-width="3"/></g>';
  }
  function legs(x,y){
    return '<g transform="translate('+x+' '+y+')" data-handoff-porter=""><ellipse cy="0" rx="36" ry="7" fill="#201c20" opacity=".75"/>'+
      '<path d="M-25-100q20-18 44-4l13 48-18 11-47-4-8-11Z" fill="#463b3b" stroke="#251f23" stroke-width="4"/>'+
      '<path d="M-20-56l-6 48-9 8h22L-4-47 7-46l14 46h18l-9-8-9-51Z" fill="#2e292c"/>'+
      '<path d="M-14-113q-14-24 5-37 18-13 29 5l3 19-13 13Z" fill="#625251" stroke="#2d2529" stroke-width="4"/>'+
      '<path d="M-15-128h31m-33 7h25m-29 27l-17 28 9 12m55-40 17 28-8 16" fill="none" stroke="#75645b" stroke-width="4"/></g>';
  }
  function scene(hs,r,s,e){
    let mid="",spots="";
    const add=(id,x,y,w,h,label,html)=>{
      mid+='<g id="v_wh-'+id+'">'+html+'</g>';
      spots+=hs("wh-"+id,x,y,w,h,label,"v_wh-"+id);
    };
    const q=Settings.get("quality"),high=q==="high";
    for(const [to,[x,y,w]] of Object.entries(boxes[r])){
      const b={x,y,width:w,height:500-y},id="wh-go-"+to;
      mid+=RoomArt.threshold(id,b,opts);
      spots+=RoomArt.doorHit(hs,id,b,"Go to "+ROOM_CONFIG[to].name);
    }
    if(r===M.crossing){
      mid+='<path d="M371 315h308v117H371Zm0-115h308" fill="#45403e" stroke="#51463f" stroke-width="5"/>';
      [0,1].forEach((i)=>{
        const x=382+i*170, live=i===e.live;
        const movement=live&&s.vane?"lying across":"hanging down";
        const output=s.calibrated?"; groove wear: "+railNames[live?e.depth:(e.depth+1)%3].toLowerCase()+"; wheel print: "+describe(live?e.code:e.mark):"";
        add("pane"+i,x,224,166,187,(i===0?"Left":"Right")+" stair glass. Test vane "+movement+output,windowView(i,x,s,e));
      });
      if(s.alarm)mid+=legs(1007-s.alarm*12,492);
      mid+=railBed(434,574,276);
      if(!s.sent)mid+=cart(433,563,1.0);
      add("test",289,540,125,107,"Move the test vane in the stairwell",'<path d="M317 575h77v65h-77Z" fill="#605244" stroke="#302a26" stroke-width="4"/><path d="M348 602l'+(s.vane?"34 6":"6-37")+'" stroke="#c0a575" stroke-width="7" stroke-linecap="round"/>');
      if(s.joined&&!s.sent)[0,1].forEach(i=>{
        const x=418+i*169;
        add("print"+i,x,426,113,75,"Lift the wheel print from "+(i===0?"left":"right")+" glass",'<path d="M'+x+' 439h105v51h-105Z" fill="'+(s.source===i?"#8a7358":"#665849")+'" stroke="#362e2b" stroke-width="5"/><path d="M'+(x+18)+' 451h66v24h-66Z" fill="#beab84" stroke="#41382e" stroke-width="3"/>');
      });
      if(!s.sent){
        mid+='<path d="M728 551l35-30h378l31 34-8 28H742Z" fill="#3e3534" stroke="#6d5949" stroke-width="4"/><path d="M750 578v36m399-40v36" stroke="#4b4039" stroke-width="9"/>'+
          '<path d="M931 621h196l10 49H917Z" fill="#403733" stroke="#6e5949" stroke-width="4"/>';
        for(let i=0;i<2;i++){
          const x=746+138*i,b=M.tracks[i];
          add("fork-"+b,x,537,116,78,"Aim the fork toward the "+(i?"east":"west")+" rail",'<path d="M'+x+' 544h106l9 52H'+(x-7)+'Z" fill="'+(s.selected===b?"#8a7356":"#534740")+'" stroke="#302826" stroke-width="4"/><path d="M'+(x+18)+' 577h69m-30 0 18-10 13-11" fill="none" stroke="#baa379" stroke-width="5"/>');
        }
        for(let i=0;i<3;i++){
          const x=939+i*63;
          add("shoe-"+i,x,618,57,70,"Set roller shoe at "+railNames[i].toLowerCase(),'<path d="M'+x+' 594h52v43h-52Z" fill="'+(s.stop===i?"#967855":"#564d41")+'" stroke="#2a2423" stroke-width="3"/><path d="M'+(x+8)+' '+(636+i*9)+'h35" stroke="#c4ab7d" stroke-width="4"/>');
        }
        add("send",1033,504,136,69,"Release the record trolley"+(s.alarm?", "+s.alarm+" warnings":""),'<path d="M1036 513h117l10 47h-130Z" fill="#513e35" stroke="#a88f70" stroke-width="4"/><path d="M1068 542l46-25" stroke="#b69363" stroke-width="7" stroke-linecap="round"/>'+
          [0,1,2].map(i=>'<circle cx="'+(1125+i*10)+'" cy="546" r="3" fill="'+(s.alarm>i?"#c88670":"#806750")+'"/>').join(""));
      }
    }else if(r===M.shop){
      mid+=FurnitureArt.table("wh-shop",{x:398,y:378,w:504,depth:59,splay:21,floor:555,style:"workshop",material:"oak"});
      if(!s.paper)add("paper",577,358,143,105,"Take the wheel-contact paper",'<path d="M586 392l108-24 21 24-106 31Z" fill="#bfad87" stroke="#493831" stroke-width="4"/><path d="M603 398l90-20m-83 29 88-20" stroke="#8e795c" stroke-width="3"/>');
      if(s.paper&&s.jaw&&!s.joined)add("join",558,350,188,118,"Fit the paper into the hinged roller jaw",'<path d="M579 363h134v77H579Z" fill="#675a4e" stroke="#393035" stroke-width="6"/><path d="M592 372h107v54H592Zm-4 52h119" fill="#a48b65" stroke="#523f34" stroke-width="5"/>');
      if(s.source!==null){
        const face=s.source===e.live?e.code:e.mark,profile=s.flipped?M.flip(face):face;
        add("flip",587,339,171,102,"Turn the contact over. "+(s.flipped?"Track face: ":"Glass face: ")+describe(profile),imprint(612,350,profile,null,.9,"paper"));
      }
    }else if(r===M.refuge){
      mid+=FurnitureArt.table("wh-refuge",{x:464,y:407,w:430,depth:39,splay:16,floor:539,style:"workshop",material:"oak"});
      const blanket='<path d="M516 443h330l-31 88-66-9-82 8-98-13-63 10Z" fill="#534e46" stroke="#302b29" stroke-width="5"/><path d="M538 452l-12 61m71-62-7 64m66-66 7 64m63-68 10 68m68-65-8 64" stroke="#8b7a67" stroke-width="4" opacity=".68"/>';
      if(s.alarm)add("hide",522,446,324,100,"Hide below the blanket-covered bench",blanket);
      else mid+=blanket;
      if(!s.jaw)add("jaw",503,351,147,82,"Take the hinged roller jaw",'<path d="M516 407v-44h81v46Zm10-31h65v18h-65Z" fill="#8e7760" fill-rule="evenodd" stroke="#4e3b31" stroke-width="5"/><circle cx="598" cy="401" r="5" fill="#d2b083"/>');
    }else{
      const i=M.tracks.indexOf(r),profile=e.imprints[i];
      mid+=railBed(332,596,654);
      mid+='<path d="M378 455h162v81H378Z" fill="#463c37" stroke="#332c2e" stroke-width="5"/><path d="M388 531v26m140-26v26" stroke="#6f604e" stroke-width="8"/><ellipse cx="461" cy="558" rx="99" ry="9" fill="#282326" opacity=".57"/>';
      add("sill",368,444,178,108,"Examine wheel scratches: "+describe(profile),imprint(393,459,profile,null,.92));
      if(s.sent===r){
        mid+=cart(629,583,1.14,true);
        if(!s.filed)add("file",670,457,150,79,"Keep the trolley’s original handoff slip",'<path d="M687 505l102-19 11 27-102 17Z" fill="#b29d76" stroke="#564335" stroke-width="4"/><path d="M702 513l77-15m-71 22 78-14" stroke="#725541" stroke-width="3"/>');
      }
    }
    const noise=high?49:q==="medium"?20:0;
    const grain=Array.from({length:noise},(_,i)=>'<path d="M'+(43+i*153%1191)+' '+(103+i*67%588)+'l'+(5+i*7%19)+' '+(i%5-1)+'"/>').join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-handoff-room="'+r+'"><defs>'+
     '<linearGradient id="wh-wall" x2="0" y2="1"><stop stop-color="#312e30"/><stop offset="1" stop-color="#54504b"/></linearGradient>'+
     (noise?'<pattern id="wh-grain" width="341" height="341" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="341" height="341"/></pattern>':"")+'</defs>'+
     '<g id="layer-back"><rect width="1280" height="720" fill="url(#wh-wall)"/><path d="M0 496h1280v224H0Z" fill="#413b39"/>'+
     (noise?'<path d="M0 71h1280v427H0Z" fill="url(#wh-grain)" style="mix-blend-mode:multiply" opacity=".32"/>':"")+
     '<path d="M0 195h1280M0 488h1280M0 508h1280M0 580h1280M0 648h1280M90 720l378-211m33 211 124-211m192 211-73-211m409 211-295-211" stroke="#342c31" stroke-width="5" fill="none"/><g stroke="#a9927b" opacity=".23">'+grain+'</g>'+
     lamp(0,r===M.crossing?530:652)+'</g><g id="layer-mid">'+mid+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
  }
  return {scene,describe,entrance,opts,railNames};
})();
