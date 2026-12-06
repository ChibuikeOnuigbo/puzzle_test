/* A reversible glass tray, copper feet,
 * and a gravity-fed proof. No timer is necessary to uncover either pane. */
"use strict";
const ColdGlass=(()=>{
 const key="cold-glass-v1";
 const slots=Object.freeze([0,1,2,3]);
 const pieces=Object.freeze([[0,2,4],[0,1,4],[0,1,2,4],[0,1,3]].map(Object.freeze));
 const shape=(piece,offset,flip)=>piece.map(x=>offset+(flip?4-x:x)).sort((a,b)=>a-b);
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const flipMap=Object.freeze([7,6,5,4,3,2,1,0]);
 function edition(seed){
  const n=Math.abs(Math.trunc(Number(seed))||0),which=n%pieces.length,offset=(n>>2)%4,flip=(n>>4)%2===1;
  const guide=shape(pieces[which],offset,flip),feed=(n>>5)%2;
  // An original mark is protected below whichever foot sits over the drain-side
  // cut. Both reference feet and the direction mark remain visible separately.
  const dry=feed===0?guide.at(-1):guide[0];
  return {guide,feed,dry,marks:pieces};
 }
 function fresh(){
   return {piece:null,offset:0,flip:false,view:0,seen:0,seated:false,wet:null,clear:0,cloth:false,filed:false};
 }
 const valid=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 const fit=(e,s)=>valid(s.piece,0,3)&&same(shape(pieces[s.piece],s.offset,s.flip),e.guide);
 function fogMask(s){
   if(!s.seated||s.wet===null)return null;
   const covered=new Set(shape(pieces[s.piece],s.offset,s.flip));
   const d=s.wet===0?Math.max(...covered):Math.min(...covered);
   return Array.from({length:8},(_,i)=>i===d?"protected":(i<=d&&s.wet===0||i>=d&&s.wet===1)?"wet":"dry");
 }
 const ridge=(s,global)=>s.view===0?global:flipMap[global];
 function restore(e,v){
   const s=fresh();
   if(!v||typeof v!=="object")return s;
   s.piece=valid(v.piece,0,3)?v.piece:null;
   s.offset=s.piece===null?0:valid(v.offset,0,3)?v.offset:0;
   s.flip=s.piece!==null&&v.flip===true;
   s.view=v.view===1?1:0;
   s.seen=valid(v.seen,0,3)?v.seen:0;
   s.seated=v.seated===true&&fit(e,s);
   s.wet=s.seated&&valid(v.wet,0,1)?v.wet:null;
   s.clear=s.wet===e.feed&&s.seen===3&&valid(v.clear,0,3)?v.clear:0;
   s.cloth=v.cloth===true;
   if(!s.cloth)s.clear=0;
   s.filed=v.filed===true&&s.clear===3;return s;
 }
 function act(e,s,kind,n){
   if(kind==="side"&&valid(n,0,1)){s.view=n;s.seen|=1<<n;return "side";}
   if(s.filed)return "filed";
   if(kind==="cloth"){if(s.cloth)return "unchanged";s.cloth=true;return "cloth";}
   if(kind==="remove"){s.seated=false;s.wet=null;s.clear=0;return "removed";}
   if(s.seated){
     if(kind==="feed"&&valid(n,0,1)){s.wet=n;s.clear=0;return "fogged";}
     if(kind==="wipe"&&valid(n,0,7)){
       if(s.wet===null)return "dry";
       if(!s.cloth)return "no-cloth";
       if(s.seen!==3)return "other-side";
       if(s.wet!==e.feed)return "flow";
       if(ridge(s,n)!==e.dry)return "smudged";
       s.clear|=1<<s.view;return "marked";
     }
     if(kind==="keep"&&s.clear===3){s.filed=true;return "filed";}
     return "unchanged";
   }
   if(kind==="piece"&&valid(n,0,3)){s.piece=n;return "piece";}
   if(kind==="offset"&&slots.includes(n)){s.offset=n;return "slid";}
   if(kind==="flip"&&s.piece!==null){s.flip=!s.flip;return "flipped";}
   if(kind==="seat"){
     if(!fit(e,s))return "catches";
     s.seated=true;return "seated";
   }
   return "unchanged";
 }
 return Object.freeze({key,pieces,shape,edition,fresh,fit,fogMask,ridge,restore,act});
})();
if(typeof module==="object"&&module.exports)module.exports=ColdGlass;
