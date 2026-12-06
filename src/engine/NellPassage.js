/* The fixed passage holds the witness; only the empty copy may fold. */
"use strict";
const NellPassage=Director=>{
  const home="blindlanding", hub="nellstair", work="nellwork", left="nellwest", right="nelleast";
  const shelter="nellcover";
  const plan=Object.freeze({
    [home]:[hub], [hub]:[home,work,left,right,shelter], [work]:[hub],
    [left]:[hub], [right]:[hub], [shelter]:[hub],
  });
  Object.values(plan).forEach(Object.freeze);
  const bays=[left,right], door=side=>side===left?"west-gap":"east-gap";
  const edges=[
    {id:"return",from:hub,to:home},{id:"bench",from:hub,to:work},
    {id:door(left),from:hub,to:left},{id:door(right),from:hub,to:right},
    {id:"cover",from:hub,to:shelter},
  ];
  function edition(code){
    const k=Math.abs(Math.trunc(Number(code)||0))%24;
    const real=bays[k%2], copy=bays[1-k%2];
    const patterns=[[1,2,4],[1,4,2],[2,1,4],[2,4,1],[4,1,2],[4,2,1]];
    const trace=patterns[Math.floor(k/2)%6];
    return {real,copy,trace,wrong:[trace[1],trace[2],trace[0]],rear:trace.slice().reverse(),flip:k>=12};
  }
  const fresh=()=>({film:false,frame:false,mounted:false,reverse:false,marks:0,selected:null,
    down:false,alarm:0,missing:null,seconds:0,shade:{pose:0,x:1,target:home},
    nell:0,filed:false});
  const clip=(value,max)=>Number.isFinite(value)?Math.min(max,Math.max(0,value)):0;
  function restore(raw,code){
    const s=fresh(), e=edition(code);
    if(!raw||typeof raw!=="object")return s;
    s.film=raw.film===true;s.frame=raw.frame===true;
    s.mounted=raw.mounted===true&&s.film&&s.frame;s.reverse=s.mounted&&raw.reverse===true;
    s.marks=Math.floor(clip(raw.marks,7));s.selected=bays.includes(raw.selected)?raw.selected:null;
    s.alarm=Math.floor(clip(raw.alarm,3));s.down=raw.down===true;
    s.nell=s.mounted&&(s.marks===7)?Math.floor(clip(raw.nell,3)):0;
    s.filed=s.nell===3&&raw.filed===true;
    s.missing=raw.missing===e.copy&&s.mounted&&s.marks===7?e.copy:null;
    s.seconds=s.missing?clip(raw.seconds,17):0;
    s.shade={pose:Math.floor(clip(raw.shade?.pose,5)),x:clip(raw.shade?.x,1),target:home};
    return s;
  }
  function director(){
    // The held fabric never lies on the discarded floor, even before it is filed.
    return new Director({rooms:Object.keys(plan),edges,start:home,exit:shelter,critical:[{id:"hem",room:work}]});
  }
  function linked(a,b,s){
    return a!==s.missing&&b!==s.missing&&!!plan[a]?.includes(b);
  }
  function reopen(s){
    if(!s.missing)return false;
    s.missing=null;s.seconds=0;
    // The shadow was never stepped while absent; its exact saved pose still lives here.
    return true;
  }
  function tick(s,room,seconds,active){
    if(!active||!s.missing||room===hub||!Object.hasOwn(plan,room)||!Number.isFinite(seconds)||seconds<=0)return false;
    s.seconds=Math.min(17,s.seconds+seconds);
    return s.seconds>=17&&reopen(s);
  }
  function attempt(s){
    s.alarm=Math.min(3,s.alarm+1);
    if(!s.missing)s.shade={pose:s.alarm,x:Math.max(.19,1-s.alarm*.27),target:home};
    return s.alarm===3?"jammed":"caught";
  }
  // These clues are the visible floor and film, not invisible buttons.
  function observe(s,room){
    const before=s.marks;
    if(room===work&&s.mounted&&!s.reverse)s.marks|=1;
    if(bays.includes(room)&&room!==s.missing)s.marks|=room===left?2:4;
    return s.marks!==before;
  }
  function act(s,room,id,code){
    const e=edition(code);
    if(id==="film"&&room===work&&!s.film){s.film=true;return "taken";}
    if(id==="frame"&&room===shelter&&!s.frame){s.frame=true;return "taken";}
    if(id==="mount"&&room===work&&!s.mounted&&s.film&&s.frame){s.mounted=true;s.reverse=e.flip;return "mounted";}
    if(id==="turn"&&room===work&&s.mounted){s.reverse=!s.reverse;return "turned";}
    if(id==="board"&&room===hub&&!s.missing){s.down=!s.down;return "looked";}
    if(id==="restore"&&room===hub&&reopen(s)){s.down=false;return "restored";}
    if(id==="cover"&&room===shelter&&s.alarm){
      s.alarm=0;if(!s.missing)s.shade=fresh().shade;return "hidden";
    }
    if(id==="fold"&&room===hub){
      if(!s.selected||!s.mounted||s.marks!==7||s.missing||s.nell>=3)return "unready";
      if(!s.down)return "observed";
      if(s.alarm===3)return "held";
      // The target is the copy, not the floor indicated by the original coat.
      if(e.real===s.selected||s.reverse)return attempt(s);
      const shift=director().tryShift({deleteRooms:[s.selected],trigger:"lookAway"},{
        playerRoom:room,preservedRooms:[e.real,work],visibleDoors:s.down?[]:bays.map(door),
      });
      if(!shift.ok)return "observed";
      s.missing=s.selected;s.down=false;s.seconds=0;return "folded";
    }
    if(id.startsWith("select-")&&room===hub&&s.down&&!s.missing){
      const side=id.slice(7);
      if(bays.includes(side)){s.selected=side;return "selected";}
    }
    if(id==="speak"&&room===e.real&&s.nell===0){s.nell=1;return "met";}
    if(id==="screen"&&room===e.real&&s.nell===1){s.nell=2;return "covered";}
    if(id==="escort"&&room===e.real&&s.nell===2){
      if(!s.missing)return "wait";
      s.nell=3;return "escorted";
    }
    if(id==="file"&&room===work&&s.nell===3&&!s.filed){s.filed=true;return "filed";}
    return "ignored";
  }
  return {home,hub,work,left,right,shelter,plan,bays,edition,fresh,restore,linked,tick,observe,act};
};
if(typeof module!=="undefined"&&module.exports)module.exports=NellPassage;
