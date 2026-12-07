/* A punched hole survives only when every folded layer is open at the same point. */
"use strict";
const PinPocket=(()=>{
 const home="levelbench",vest="pinvest",wall="pinwall",desk="pindesk",rooms=Object.freeze([vest,wall,desk]);
 const first=(holes,axis)=>Array.from({length:32},(_,n)=>{
    const x=n%4,y=Math.floor(n/4);
    return axis===0?holes[y*8+x]&&holes[y*8+(7-x)]:holes[x*8+y]&&holes[(7-x)*8+y];
 });
 function rotate(holeMap,turn){
   const n=turn&3;return Array.from({length:16},(_,i)=>{
     const x=i%4,y=Math.floor(i/4);
     return holeMap[n===0?i:n===1?(3-x)*4+y:n===2?15-i:x*4+3-y];
   });
 }
 function folded(holes,axis,turn){
   const sheet=first(holes,axis);
   return rotate(Array.from({length:16},(_,n)=>{
     const x=n%4,y=Math.floor(n/4);return sheet[y*4+x]&&sheet[(7-y)*4+x];
   }),turn);
 }
 const key=a=>a.map(Boolean).map(Number).join("");
 function editions(){
   const found=[],used=new Set();
   for(let seed=1;found.length<48&&seed<48000;seed++){
     let rand=(seed*7919+341)>>>0;
     const holes=Array.from({length:64},()=>{rand=(Math.imul(1664525,rand)+1013904223)>>>0;return rand/4294967296<.61;});
     const maps=Array.from({length:8},(_,k)=>folded(holes,k>=4?1:0,k%4));
     // A useful sheet has visible punched sites after either fold. The correct
     // plate is asymmetric, unshared and cannot be pressed on the first face.
     if(maps[0].filter(Boolean).length<2||maps[4].filter(Boolean).length<2)continue;
     const candidates=maps.map((m,i)=>({m,i,code:key(m)}))
       .filter(x=>x.i%4!==0&&x.m.filter(Boolean).length>=3&&x.m.filter(Boolean).length<=5
          &&maps.filter(y=>key(y)===x.code).length===1&&!used.has(x.code));
     if(!candidates.length)continue;
     const ans=candidates[seed%candidates.length];used.add(ans.code);
     found.push(Object.freeze({holes:Object.freeze(holes),witness:Object.freeze(ans.m)}));
   }
   return Object.freeze(found);
 }
 const table=editions(),edition=n=>table[(Number(n)>>>0)%table.length];
 function init(e,raw){
   const source=raw?.source===true,seen=raw?.seen===true,axis=source&&[0,1].includes(raw?.axis)?raw.axis:-1;
   const closed=axis>=0&&raw?.closed===true,turn=closed&&Number.isInteger(raw?.turn)?raw.turn&3:0;
   const held=closed&&seen&&raw?.held===true&&key(folded(e.holes,axis,turn))===key(e.witness);
   return {source,seen,axis,closed,turn,held,done:held&&raw?.done===true};
 }
 const link=(a,b)=>(a===vest&&[home,wall,desk].includes(b))||(b===vest&&[home,wall,desk].includes(a));
 function visit(s,r){if(r!==wall||s.seen)return false;s.seen=true;return true;}
 function act(s,e,r,id,n){
   if(s.done)return null;
   if(id==="take"&&r===vest&&!s.source){s.source=true;return "take";}
   if(r!==desk)return null;
   if(id==="record"&&s.held){s.done=true;return "record";}
   if(!s.source)return "needs-paper";
   if(id==="open"){s.held=false;s.axis=-1;s.closed=false;s.turn=0;return "open";}
   if(s.held)return null;
   if(id==="fold"&&[0,1].includes(n)){s.axis=n;s.closed=false;s.turn=0;return "fold";}
   if(id==="close"&&s.axis>=0&&!s.closed){s.closed=true;return "close";}
   if(id==="rotate"&&s.closed){s.turn=(s.turn+1)&3;return "rotate";}
   if(id!=="press")return null;
   if(!s.closed)return "unfolded";
   if(!s.seen)return "no-reference";
   if(key(folded(e.holes,s.axis,s.turn))!==key(e.witness))return "miss";
   s.held=true;return "press";
 }
 return {home,vest,wall,desk,rooms,table,first,rotate,folded,edition,init,link,visit,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=PinPocket;
