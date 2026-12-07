/* Deterministic multi-path sound. Both audible knocks and visible foil
 * deflections are dispatched from the same physical response events. */
"use strict";
const PromptSignal=(()=>{
const ROLE=Object.freeze(["original","coupled","wrong","broken"]);
const mouth=Object.freeze([0,1,2,3]);
const grille=Object.freeze(["loft return","gallery return"]);
const n32=n=>Number(n)>>>0;
function shuffle(n){
 let a=[...ROLE];
 for(let i=a.length-1;i>0;i--){
  n=Math.imul(n^n>>>16,0x6541f713)>>>0;
  const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];
 }
 return Object.freeze(a);
}
function edition(seed){
 let n=n32(seed)^0x4b91511b;n=Math.imul(n^n>>>14,0x85ebca6b)>>>0;
 const layout=shuffle(n),dry=layout.indexOf("original"),fake=layout.indexOf("coupled"),felt=(n>>>16)&1;
 // Same reference family: two contacts with a fast space and a late return.
 // Delay quantization here is clue timing, not pretending to model room-scale
 // speed of sound. The slow mechanical diaphragm returns dominate seconds.
 const clock=410+((n>>>25)%5)*46,base=[0,clock,clock*2+198];
 const marks=Object.freeze(["triple score","little loop","broken arch","split rivet"]);
 return Object.freeze({seed:n32(seed),layout,dry,fake,felt,clock,base,marks});
}
const obstruction=Object.freeze({free:1,covered:.075}),phase=Math.PI/2;
const folded=(t,i)=>t.cover===i;
function rawFor(e,slot,cover){
 const role=e.layout[slot],b=e.base,closed=cover===e.felt;
 if(role==="original")return b.map((at,j)=>({at,amp:[.69,.79,.58][j],reflect:[1,1,1][j]}));
 if(role==="coupled")return b.map((at,j)=>({at,amp:[.72,.81,.59][j]*(j===1&&closed?obstruction.covered:obstruction.free),reflect:j===1?2:1}));
 if(role==="wrong")return [b[0],b[1]+282,b[2]].map((at,j)=>({at,amp:[.68,.82,.59][j],reflect:1}));
 return [{at:0,amp:.70,reflect:1},{at:b[2],amp:.60,reflect:1}];
}
const response=(e,slot,cover)=>mouth.includes(slot)?rawFor(e,slot,cover).filter(e=>e.amp>=.21):[];
const profile=events=>events.map(e=>e.at);
const matched=(e,trace)=>trace.length===3&&trace.every((n,k)=>Math.abs(n-e.base[k])<70);
function fresh(seed,raw){
 const e=edition(seed),usable=raw?.seed===e.seed;
 const seen=Array(4).fill(0);
 if(usable&&Array.isArray(raw.seen))for(const i of mouth)seen[i]=Math.max(0,Math.min(3,Number(raw.seen[i])>>>0));
 const done=usable&&raw.done===true&&seen[e.dry]===3;
 return {e,seen,covered:usable&&Number.isInteger(raw.covered)&&grille[raw.covered]?raw.covered:null,carrying:false,pulse:null,done,until:0};
}
function takeFelt(t){
 if(t.pulse||t.carrying)return false;
 t.carrying=true;t.covered=null;return true;
}
function blanket(t,index){
 if(t.pulse||!t.carrying||!grille[index])return false;
 t.covered=index;t.carrying=false;return true;
}
function strike(t,i){
 if(t.pulse||!mouth.includes(i))return false;
 t.pulse={i,events:response(t.e,i,t.covered),elapsed:0,index:0,cover:t.covered};
 return true;
}
function tick(t,ms){
 if(!t.pulse||!Number.isFinite(ms)||ms<0)return null;
 const p=t.pulse; p.elapsed+=Math.min(ms,150);
 const beat=[];
 while(p.index<p.events.length&&p.events[p.index].at<=p.elapsed)
  beat.push({...p.events[p.index],mouth:p.i,pulse:p.index++});
 const end=p.index===p.events.length&&p.elapsed>=p.events.at(-1).at+150;
 if(end){
  if(p.cover===null)t.seen[p.i]|=1;
  if(p.cover===t.e.felt)t.seen[p.i]|=2;
  t.pulse=null;
 }
 return {beat,end,needle:beat.map(b=>({start:b.at,end:b.at+135,mouth:b.mouth,strength:b.amp,bow:Math.sin(phase*b.amp)}))};
}
function file(t,i){
 if(t.pulse||t.done||!mouth.includes(i)||t.seen[i]!==3)return false;
 const dry=matched(t.e,profile(response(t.e,i,null)))&&matched(t.e,profile(response(t.e,i,t.e.felt)));
 if(!dry)return false;
 t.done=true;return true;
}
const save=t=>({seed:t.e.seed,covered:t.covered,seen:[...t.seen],done:t.done});
const remove=takeFelt;
return Object.freeze({edition,profile,matched,response,fresh,takeFelt,remove,blanket,strike,tick,file,save,mouth,grille});
})();
if(typeof module==="object"&&module.exports)module.exports=PromptSignal;
