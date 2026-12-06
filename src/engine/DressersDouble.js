/* The indexed shaft, both followers and the paper tray share this reducer. */
"use strict";
const DressersDouble=(()=>{
 const N=6,rem=n=>((n%N)+N)%N;
 const home="unheardfloor",hub="dresserbench",upperRoom="dressershoe",lowerRoom="dressersorting";
 const rooms=Object.freeze([hub,upperRoom,lowerRoom]),owns=id=>rooms.includes(id);
 const upper=Object.freeze([0,1,2,1,0,1]),lower=Object.freeze([1,2,1,1,0,2]);
 const angle=(phase,shift,reverse=false)=>((reverse?-shift:shift)-phase)*Math.PI*2/N;
 const at=(profile,clock,shift,reverse=false)=>profile[rem((reverse?-clock:clock)-shift)];
 const profileAt=(profile,station,reverse=false)=>{
   const i=Math.floor(station),t=station-i,f=t*t*(3-2*t);
   const j=reverse?-i:i,k=reverse?j-1:j+1;
   return profile[rem(j)]*(1-f)+profile[rem(k)]*f;
 };
 const height=(profile,phase,shift,reverse=false)=>profileAt(profile,phase-(reverse?-shift:shift),reverse);
 function edition(seed){
   const n=Number(seed)>>>0,u=n%N;
   return Object.freeze({upperAt:u,lowerAt:rem(u+1+Math.floor(n/N)%3),back:Math.floor(n/18)%2===1});
 }
 const failed=Object.freeze(["crease-loft","crease-floor","catch-backs-out"]);
 const fresh=()=>({high:0,low:0,reverse:false,seen:0,tray:"empty",filed:false});
 function cycle(e,s){
   if(!Number.isInteger(s?.high)||!Number.isInteger(s?.low)||typeof s.reverse!=="boolean")return "unseated";
   if(at(upper,e.upperAt,s.high)<2)return "crease-loft";
   if(s.reverse!==e.back)return "catch-backs-out";
   return at(lower,e.lowerAt,s.low,s.reverse)===0?"intact":"crease-floor";
 }
 function relief(e){return {high:rem(e.upperAt-upper.indexOf(2)),low:rem((e.back?-e.lowerAt:e.lowerAt)-lower.indexOf(0)),reverse:e.back};}
 function restore(raw,e){
   const s=fresh();
   if(Number.isSafeInteger(raw?.high))s.high=rem(raw.high);
   if(Number.isSafeInteger(raw?.low))s.low=rem(raw.low);
   s.reverse=raw?.reverse===true;
   if(Number.isInteger(raw?.seen)&&raw.seen>=0&&raw.seen<4)s.seen=raw.seen;
   if(s.seen===3 && raw?.tray!=="empty" && raw?.tray===cycle(e,s))s.tray=raw.tray;
   s.filed=s.tray==="intact"&&raw?.filed===true;
   return s;
 }
 function linked(from,to,enabled){
   if(from===home&&to===hub)return enabled===true;
   if(from===hub&&to===home)return true;
   return from===hub&&owns(to)&&to!==hub||to===hub&&owns(from)&&from!==hub;
 }
 function visit(s,from,to,enabled){
   if(!linked(from,to,enabled))return false;
   if(to===upperRoom)s.seen|=1;
   if(to===lowerRoom)s.seen|=2;
   return true;
 }
 function act(s,e,room,id,delta=1){
   if(room!==hub||s.filed)return "ignore";
   if(id==="take"&&s.tray==="intact"){s.filed=true;return "filed";}
   if(s.tray!=="empty"){
     if(id==="clear"&&failed.includes(s.tray)){s.tray="empty";return "cleared";}
     return "ignore";
   }
   if(id==="high"||id==="low"){
     if(!Number.isInteger(delta)||delta===0||Math.abs(delta)>=N)return "ignore";
     s[id]=rem(s[id]+delta);return id;
   }
   if(id==="reverse"){s.reverse=!s.reverse;return id;}
   if(id!=="feed")return "ignore";
   if(s.seen!==3)return "look";
   s.tray=cycle(e,s);
   return s.tray;
 }
 return Object.freeze({N,rem,home,hub,upperRoom,lowerRoom,rooms,owns,upper,lower,angle,profileAt,at,height,edition,
   failed,relief,fresh,restore,cycle,linked,visit,act});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DressersDouble;
