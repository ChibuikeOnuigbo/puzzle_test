/* Two portable boards, six physical supports. A board remains where it was
 * laid until someone can reach one of its ends. The return line never moves. */
"use strict";
const OrchardRunoff=(()=>{
 const names=Object.freeze(["shore","low stone","high stone","fork","iron mooring","gauge"]);
 const coords=Object.freeze([[0,0],[.87,.19],[1.56,-.12],[2.04,.59],[3.02,.89],[4.46,.81]].map(Object.freeze));
 const base=Object.freeze([[0,1],[0,2],[1,3],[2,3],[3,4],[4,5]].map(Object.freeze));
 const band=Object.freeze([[.71,1.095],[1.115,1.72]].map(Object.freeze));
 const boards=Object.freeze(["short","long"]),key="orchard-runoff-v1";
 const num=x=>Number.isInteger(x),valid=n=>num(n)&&n>=0&&n<coords.length;
 const other=(pair,n)=>n===pair[0]?pair[1]:n===pair[1]?pair[0]:null;
 function edition(seed){
   const n=(Number(seed)>>>0)%12,mirror=n%2?-1:1,stretch=.96+(n%3)*.035;
   const blocked=n%4<2?2:3;
   const nodes=coords.map(([x,z])=>[x*stretch,mirror*z]);
   const spans=base.map(([a,b],id)=>{
     const [x,z]=nodes[a],[x1,z1]=nodes[b],length=Math.hypot(x-x1,z-z1);
     return {id,pair:[a,b],length,bad:id===blocked,prints:id===blocked?"split":"solid"};
   });
   return {nodes,spans};
 }
 function matches(e,slot,edge){
   const p=e.spans[edge],bound=band[slot];
   return !!p&&!!bound&&!p.bad&&p.length>=bound[0]&&p.length<=bound[1];
 }
 function session(seed,raw={}){
   const e=edition(seed);
   const on=boards.map((_,i)=>num(raw?.on?.[i])&&matches(e,i,raw.on[i])?raw.on[i]:null);
   // A prepared board that is not mounted really is in the tote; there
   // is no inventory slot outside this activity to lose it into.
   const n=valid(raw?.n)?raw.n:0;
   const s={n,on,filed:raw?.filed===true&&raw?.witnessed===true,witnessed:raw?.witnessed===true,
     hidden:raw?.hidden===true&&hasCover(n)};
   return {e,s,heat:0,face:0};
 }
 function hasCover(n){return [0,1,2,3,4].includes(n);}
 function endpoints(t){
   return t.s.on.flatMap(id=>id===null?[]:[other(t.e.spans[id].pair,t.s.n)]).filter(n=>n!==null);
 }
 function retreat(t){
   t.s.n=0;t.s.hidden=false;t.heat=0;t.face=0;
   return "ashore";
 }
 function act(t,id,n){
   const {e,s}=t;
   if(id==="retreat")return retreat(t);
   if(id==="reel"){
     if(s.n!==0)return "far";
     if(s.on.every(i=>i===null))return null;
     // The loose straps belong to the dock. They can draw a board
     // back only when the player is safely on the bank.
     s.on.fill(null);
     return "reeled";
   }
   if(id==="hide"){
     if(!hasCover(s.n))return "exposed";
     s.hidden=!s.hidden;
     return s.hidden?"hidden":"up";
   }
   if(id==="listen"){return hasCover(s.n)?"reeds":"drip";}
   if(id==="keep"){
     if(s.n!==5||s.filed)return null;
     s.witnessed=true;s.filed=true;
     return "filed";
   }
   if(id==="cross"){
     if(!valid(n)||!endpoints(t).includes(n))return "missing";
     s.n=n;s.hidden=false;
     return "crossed";
   }
   if(id==="remove"){
     if(n!==0&&n!==1)return null;
     const edge=e.spans[s.on[n]];
     if(!edge||other(edge.pair,s.n)===null)return "far";
     s.on[n]=null;
     return "lifted";
   }
   if(id!=="lay"||!Array.isArray(n)||n.length!==2)return null;
   const [slot,edge]=n,p=e.spans[edge];
   if(!p||other(p.pair,s.n)===null)return "far";
   if(slot!==0&&slot!==1||s.on[slot]!==null)return "carried";
   if(!matches(e,slot,edge))return p.bad?"split":"length";
   s.on[slot]=edge;
   return "set";
 }
 function tick(t,dt,seen){
   if(!Number.isFinite(dt)||dt<=0)return null;
   const step=Math.min(.13,dt),safe=t.s.n===0||t.s.hidden&&hasCover(t.s.n);
   if(safe){t.heat=Math.max(0,t.heat-step*3);t.face=Math.max(0,t.face-step*4);return null;}
   if(seen===true){t.face=0;return null;}
   t.face+=step;t.heat+=step*(t.face<2 ? .23 : .82);
   if(t.heat>=3.5){retreat(t);return "retreat";}
   return t.face>=2?"closing":null;
 }
 return Object.freeze({key,names,boards,edition,matches,session,act,tick,endpoints,hasCover});
})();
if(typeof module==="object"&&module.exports)module.exports=OrchardRunoff;
