/* Witness rail, five scene positions and a keeper moving on the same links. */
"use strict";
const QuietCircuit=(()=>{
 const home="basement",throat="quietthroat",bend="quietbend",press="quietpress",key="quiet-circuit";
 const marks=Object.freeze(["fork","flat","bevel"]), names=Object.freeze(["Elin Vale","Tomas Reed","Ida Moss"]);
 const positions=Object.freeze({near:throat,blind:throat,bend,cover:bend,relay:bend,table:press,bay:press,hall:home});
 const graph=Object.freeze(Object.fromEntries(Object.entries({
   hall:["near"],near:["hall","blind","bend"],bend:["near","relay","cover"],blind:["near"],cover:["bend"],
   relay:["bend","table","cover"],table:["relay","bay"],bay:["table"]
 }).map(([k,v])=>[k,Object.freeze(v)])));
 const safe=new Set(["cover","hall","blind"]), edges=(a,b)=>a==="relay"&&b==="table"||a==="table"&&b==="relay";
 const own=(v,id)=>Object.prototype.hasOwnProperty.call(v,id);
 function edition(seed){
   const n=(Number(seed)>>>0)%27,side=n%3,mark=marks[Math.floor(n/3)%3],decoys=marks.filter(v=>v!==mark);
   return {side,mark,name:names[Math.floor(n/9)%3],entry:n%2?"bay":"table",slots:marks.map((_,i)=>i===side?mark:decoys.shift())};
 }
 function session(seed,raw,room){
   const e=edition(seed),saw=raw?.saw===true,heard=raw?.heard===true,
     pin=Number.isInteger(raw?.pin)&&raw.pin>=0&&raw.pin<3?raw.pin:null;
   const balanced=raw?.balanced===true&&saw&&heard&&pin===e.side;
   const at=room===throat?"near":room===bend?"bend":room===press?"table":"hall";
   const s={saw,heard,pin,balanced,tag:balanced&&raw?.tag===true,recorded:false};
   s.recorded=s.tag&&raw?.recorded===true;
   return {e,s,at,watch:e.entry,exposed:0,travel:0,lure:0,aim:false,grace:1.2,contact:0};
 }
 function adjacent(t,forKeeper,at){
   return graph[at].filter(b=>{
     if(forKeeper&&(safe.has(at)||safe.has(b)))return false;
     return !edges(at,b)||t.s.balanced;
   });
 }
 function next(t,from,goal){
   if(from===goal)return from;
   const choices=adjacent(t,true,from).map(a=>({at:a,first:a})),seen=new Set([from]);
   for(let i=0;i<choices.length;i++){
     const c=choices[i];if(seen.has(c.at))continue;
     if(c.at===goal)return c.first;
     seen.add(c.at);
     for(const a of adjacent(t,true,c.at))if(!seen.has(a))choices.push({at:a,first:c.first});
   }
   return from;
 }
 function walk(t,id){
   if(!own(graph,id)||!adjacent(t,false,t.at).includes(id))return false;
   t.at=id;t.aim=false;t.grace=.9;t.contact=0;return true;
 }
 function linked(a,b,enabled,t){
   if(a===throat&&b===home||a===bend&&b===throat||a===press&&b===bend)return true;
   if(a===home&&b===throat)return enabled===true;
   if(a===throat&&b===bend)return true;
   return a===bend&&b===press&&t.s.balanced;
 }
 const visible=t=>!safe.has(t.at)&&t.at===t.watch;
 function act(t,id,arg){
   const s=t.s;
   if(id!=="aim")t.aim=false;
   if(id==="plan"&&t.at==="near"){if(s.saw)return "";s.saw=true;return "plan";}
   if(id==="wheel"&&t.at==="blind"){if(s.heard)return "";s.heard=true;return "wheel";}
   if(id==="distract"&&(t.at==="bend"||t.at==="relay")&&t.lure<9){t.lure=13;return "distract";}
   if(id==="pin"&&t.at==="relay"&&Number.isInteger(arg)&&arg>=0&&arg<3&&!s.balanced){s.pin=arg;return "pin";}
   if(id==="balance"&&t.at==="relay"&&!s.balanced){
     if(!s.saw||!s.heard)return "missing";
     if(s.pin!==t.e.side)return "jam";
     s.balanced=true;return "balance";
   }
   if(id==="aim"&&visible(t)){t.aim=!t.aim;return "aim";}
   if(id==="tag"&&t.at==="table"&&s.balanced&&!s.tag){s.tag=true;return "tag";}
   if(id==="file"&&t.at==="relay"&&s.tag&&!s.recorded){s.recorded=true;return "file";}
   return "";
 }
 function tick(t,seconds,policy={}){
   if(!(seconds>0)||!Number.isFinite(seconds)||t.s.recorded)return "";
   const dt=Math.min(.12,seconds);
   t.lure=Math.max(0,t.lure-dt);t.grace=Math.max(0,t.grace-dt);
   if(!t.s.balanced)return "";
   if(t.aim&&visible(t)&&policy.lamp!==false){t.exposed=0;t.travel=0;return "";}
   t.contact=Math.max(0,t.contact-dt);
   if(t.at==="cover"||t.at==="blind"||t.at==="hall"){
     t.exposed=0;t.travel+=dt*.70;
   }else{
     t.exposed+=dt;t.travel+=dt*(t.exposed<2?.66:1.43);
   }
   if(t.travel<1.23)return "";
   t.travel-=1.23;
   const target=t.lure||safe.has(t.at)?"bay":t.at,where=next(t,t.watch,target);
   const changed=t.watch!==where;t.watch=where;
   if(changed&&t.watch===t.at)t.contact=1.55;
   if(t.watch!==t.at||t.lure||t.grace||t.contact||safe.has(t.at))return changed?"step":"";
   t.at="cover";t.watch=t.e.entry;t.exposed=0;t.travel=0;t.aim=false;t.grace=1.15;t.contact=0;
   return "retreat";
 }
 return {home,throat,bend,press,key,marks,positions,edition,session,walk,linked,visible,act,tick};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=QuietCircuit;
