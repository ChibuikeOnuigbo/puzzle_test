"use strict";
const BrassReader=(()=>{
/* Fictional sealed reader; no use on matching keyed doors. */
"use strict";
const tools=["shoe","lug"],sources=["clock","service","scar"];
const wrap=(v,m)=>((v%m)+m)%m;
const fixed=[8,1,7];
function edition(seed,clock=fixed){
 const n=Number.isSafeInteger(seed)?seed:0, ticks=clock.map(x=>wrap(x,10));
 const detent=wrap(Math.floor(n/3),4),hand=wrap(n,2)?-1:1;
 const codePhase=wrap(ticks[0]+2*ticks[1]+3*ticks[2],4);
 const notch=wrap(detent+hand*codePhase,4);
 // A step on the moving sled shifts each of the three rails a different
 // measured amount. Direct key numbers never appear in this instrument.
 const tracks=ticks.map((d,i)=>({tooth:wrap(d + n*(i+1) + (i+1)**2,5),rise:1+wrap(n+i,3)}));
 const path=tracks.map(x=>wrap(x.tooth+x.rise*notch,5));
 return {detent,hand,ticks,notch,tracks,path};
}
function fresh(){return {seen:[],taken:[],mounted:[],sled:0,pins:[null,null,null],fault:0,held:false,proved:false};}
function clean(old={}){
 if(!old||typeof old!=="object")old={};
 const s=fresh();
 s.seen=sources.filter(p=>Array.isArray(old.seen)&&old.seen.includes(p));
 s.taken=tools.filter(p=>Array.isArray(old.taken)&&old.taken.includes(p));
 s.mounted=s.taken.filter(p=>Array.isArray(old.mounted)&&old.mounted.includes(p));
 s.sled=Number.isSafeInteger(old.sled)?wrap(old.sled,4):0;
 s.pins=s.pins.map((_,i)=>Number.isSafeInteger(old.pins?.[i])?wrap(old.pins[i],5):null);
 s.fault=Number.isSafeInteger(old.fault)?Math.min(3,Math.max(0,old.fault)):0;
 s.held=s.fault===3;s.proved=old.proved===true;return s;
}
function apply(e,raw,act,arg){
 const s=clean(raw),answer=n=>({state:s,notice:n});
 if(s.proved)return answer("accepted");
 if(act==="look"&&sources.includes(arg)){if(!s.seen.includes(arg))s.seen.push(arg);return answer("noted");}
 if(act==="release"&&s.held){s.held=false;s.fault=0;return answer("released");}
 if(s.held)return answer("held");
 if(act==="take"&&tools.includes(arg)){if(!s.taken.includes(arg))s.taken.push(arg);return answer("taken");}
 if(act==="mount"&&s.taken.includes(arg)){if(!s.mounted.includes(arg))s.mounted.push(arg);return answer("mounted");}
 if(act==="stop"&&Number.isInteger(arg)&&arg>=0&&arg<4){s.sled=arg;return answer("set");}
 if(act==="advance"&&Number.isSafeInteger(arg)){s.sled=wrap(s.sled+arg,4);return answer("set");}
 if(act==="pin"&&Number.isInteger(arg?.rail)&&arg.rail>=0&&arg.rail<3&&Number.isSafeInteger(arg?.tooth)){s.pins[arg.rail]=wrap(arg.tooth,5);return answer("set");}
 if(act==="read"){
  if(s.seen.length!==3||s.mounted.length!==2||s.pins.includes(null))return answer("incomplete");
  if(s.sled===e.notch&&s.pins.every((v,i)=>v===e.path[i])){s.proved=true;return answer("accepted");}
  s.held=++s.fault===3;return answer(s.held?"held":"no-contact");
 }
 return answer("idle");
}
return {edition,fresh,clean,apply,tools,sources};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BrassReader;
