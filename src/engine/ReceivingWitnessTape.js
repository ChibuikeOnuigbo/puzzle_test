/* Original receiving-office evidence experiment, not yet in the campaign.
 * Shared relay also has an always-visible flag: sound is optional. */
"use strict";
const ReceivingWitnessTape=(()=>{
 const key="receiving-witness-tape-v1",feeds=Object.freeze(["rail","alcove","stair"]);
 const frames=12,chimeTick=2,deadTick=5,liveTick=7;
 const finiteCycle=(n,m)=>Number.isFinite(n)?((Math.trunc(n)%m)+m)%m:0;
 const isFeed=i=>Number.isInteger(i)&&i>=0&&i<feeds.length;
 const ordinal=i=>Number.isInteger(i)&&i>=0&&i<frames;
 const scrubSteps=opticalUnits=>!Number.isFinite(opticalUnits)?0:(Math.max(-(frames-1),Math.min(frames-1,Math.trunc(opticalUnits/39)))||0);
 function edition(seed){
   const n=finiteCycle(Number(seed),81),falseFeed=n%3;
   // Positions represent native reel origins, not hidden magic answers.
   const lag=[Math.floor(n/3)%3-1,Math.floor(n/9)%3-1,Math.floor(n/27)%3-1];
   const culprit=1+Math.floor(n/3)%2;
   return Object.freeze({falseFeed,lag:Object.freeze(lag),culprit});
 }
 function frame(e,feed,local){
   if(!isFeed(feed)||!ordinal(local))return null;
   const t=finiteCycle(local-e.lag[feed],frames),fraud=feed===e.falseFeed;
   const swap=fraud?deadTick:liveTick,relay=t>=liveTick;
   return {
     feed:feeds[feed],local,needle:t===chimeTick,relay,
     door:t<swap?"original":"moved",
     serial:t<swap?0:fraud?e.culprit:0,
     // A drifting cord and steam routinely move in *all* views, not evidence.
     cord:(t+feed*2)%4,steam:t>1&&t<6
   };
 }
 const fresh=()=>({local:[0,0,0],aligned:[null,null,null],strips:[null,null,null],plate:false,filed:false,recovered:false});
 function sync(s,e,i){
   if(!isFeed(i)||s.filed)return "unavailable";
   if(!frame(e,i,s.local[i]).needle)return "not-the-common-chime";
   s.aligned[i]=s.local[i];s.strips[i]=null;
   return "synced";
 }
 function mark(s,e,i){
   if(!isFeed(i)||s.filed||s.aligned[i]===null)return "sync-first";
   // Bookmarks are the current exact frame, not an arbitrary puzzle code.
   const f=frame(e,i,s.local[i]);if(f.needle)return "pick-the-door-frame";
   s.strips[i]=s.local[i];return "marked";
 }
 function tick(s,i){
   return s.aligned[i]===null||s.strips[i]===null?null:finiteCycle(s.strips[i]-s.aligned[i]+chimeTick,frames);
 }
 function query(e,s,i,j){
   if(!isFeed(i)||!isFeed(j)||i===j)return "use-a-second-view";
   if(!s.plate)return "compare-the-real-jaw";
   const t=tick(s,i),u=tick(s,j);
   if(t===null||u===null)return "sync-both-reels";
   if(t!==u)return "same-moment-first";
   const a=frame(e,i,s.strips[i]),b=frame(e,j,s.strips[j]);
   if(a.relay||b.relay)return "both-relays-released";
   if(a.door!=="moved"||b.door!=="original")return "recheck-the-door";
   if(!a.serial||a.serial!==e.culprit)return "compare-the-real-jaw";
   return "found";
 }
 function act(e,s,k,i,j){
   if(k==="retreat")return "open";
   if(k==="take"&&s.filed&&!s.recovered){s.recovered=true;return "kept";}
   if(s.filed)return "unavailable";
   if(k==="plate"){s.plate=true;return "seen";}
   if(k==="seek"&&isFeed(i)&&ordinal(j)){s.local[i]=j;return "frame";}
   if(k==="sync")return sync(s,e,i);
   if(k==="mark")return mark(s,e,i);
   if(k==="file"){const r=query(e,s,i,j);if(r==="found")s.filed=true;return r;}
   return "unavailable";
 }
 function restore(e,old){
   const s=fresh();if(!old||typeof old!=="object")return s;
   s.plate=old.plate===true;
   for(const i of [0,1,2]){
     if(ordinal(old.local?.[i]))s.local[i]=old.local[i];
     if(ordinal(old.aligned?.[i])&&frame(e,i,old.aligned[i]).needle)s.aligned[i]=old.aligned[i];
     if(s.aligned[i]!==null&&ordinal(old.strips?.[i])&&!frame(e,i,old.strips[i]).needle)s.strips[i]=old.strips[i];
   }
   const possible=[0,1,2].some(i=>[0,1,2].some(j=>query(e,s,i,j)==="found"));
   s.filed=old.filed===true&&possible;s.recovered=s.filed&&old.recovered===true;
   return s;
 }
 return Object.freeze({edition,feeds,frames,frame,fresh,act,tick,query,restore,scrubSteps,key});
})();
if(typeof module==="object"&&module.exports)module.exports=ReceivingWitnessTape;
