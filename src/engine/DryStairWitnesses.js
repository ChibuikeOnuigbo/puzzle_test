/* Two independent physical readings of a single stair. The first one
 * recovered writes the account; the other can corroborate it later. */
"use strict";
const DryStairWitnesses=(()=>{
 const key="dry-stair-accounts-v1";
 const stops=Object.freeze([445,517,589,661,733]);
 const profiles=Object.freeze([[30,130],[-30,130]].map(Object.freeze));
 const glyphs=Object.freeze(["notch","grain","loop","dent"]);
 const sides=Object.freeze(["rail","shutter"]);
 const index=(n,k)=>Number.isInteger(n)&&n>=0&&n<k;
 function edition(code){
  const id=(Number(code)>>>0)%32;
  const stop=id%5,face=(id>>1)%2;
  const front=id%4,back=(front+1+((id>>2)%3))%4;
  const cards=Object.freeze(Array.from({length:4},(_,j)=>[j&1?front:(front+2)%4,j&2?back:(back+2)%4].map(n=>glyphs[n])).map(Object.freeze));
  const roll=(id>>3)%4,shift=cards.map((_,i)=>cards[(i+roll)%4]);
  return Object.freeze({id,targets:contacts(stop,face),pair:[glyphs[front],glyphs[back]],cards:Object.freeze(shift)});
 }
 function contacts(stop,face){return index(stop,5)&&index(face,2)?profiles[face].map((delta,i)=>[stops[stop]+delta, i?39:12]):[];}
 const equals=(a,b)=>a.length===b.length&&a.every((p,i)=>Array.isArray(p)?p[0]===b[i][0]&&p[1]===b[i][1]:p===b[i]);
 const railOk=(e,s)=>equals(contacts(s.stop,s.face),e.targets);
 const shutterOk=(e,s)=>s.seen===3&&index(s.card,4)&&equals(e.cards[s.card],e.pair);
 function restore(e,raw={}){
  const r={stop:index(raw?.stop,5)?raw.stop:2,face:raw?.face===1?1:0,seat:false,rail:raw?.rail===true,
   side:raw?.side===1?1:0,seen:index(raw?.seen,4)?raw.seen:0,card:index(raw?.card,4)?raw.card:null,fit:false,
   shutter:raw?.shutter===true,first:sides.includes(raw?.first)?raw.first:null};
  r.seat=raw?.seat===true&&railOk(e,r);r.fit=raw?.fit===true&&shutterOk(e,r);
  r.rail=r.rail&&r.seat;r.shutter=r.shutter&&r.fit;
  if(!r[r.first])r.first=r.rail?"rail":r.shutter?"shutter":null;
  return r;
 }
 function act(e,s,op,n){
  if(op==="stop"&&index(n,5)&&!s.rail){s.stop=n;s.seat=false;return "slid";}
  if(op==="flip"&&!s.rail){s.face^=1;s.seat=false;return "turned";}
  if(op==="seat"&&!s.rail){s.seat=railOk(e,s);return s.seat?"flush":"catches";}
  if(op==="read-rail"&&s.seat&&!s.rail&&railOk(e,s)){s.rail=true;s.first??="rail";return "filed";}
  if(op==="side"&&index(n,2)){s.side=n;return "shifted";}
  if(op==="observe"){s.seen|=1<<s.side;return "seen";}
  if(op==="card"&&index(n,4)&&!s.shutter){s.card=n;s.fit=false;return "overlaid";}
  if(op==="lift"&&!s.shutter){
   if(s.seen!==3)return "one-view";
   s.fit=shutterOk(e,s);return s.fit?"clear":"painted";
  }
  if(op==="read-shutter"&&s.fit&&!s.shutter&&shutterOk(e,s)){s.shutter=true;s.first??="shutter";return "filed";}
  return "no";
 }
 return Object.freeze({key,stops,glyphs,edition,contacts,restore,act,railOk,shutterOk});
})();
if(typeof module==="object"&&module.exports)module.exports=DryStairWitnesses;
