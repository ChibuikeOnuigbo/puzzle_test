/* The House’s miniature interlock uses scale-free authored shapes. */
"use strict";
const StoneStayed=(()=>{
const key="stone-stayed";
const room=Object.freeze({home:"chalkstore",cutaway:"stonecutaway",bench:"stonebond",refuge:"dryrefuge"});
const shapes=Object.freeze(["dovetail","round","square"]);
const integer=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
function edition(seed){
 const code=(Number(seed)>>>0)%24;
 const first=code%3,second=(first+1+Math.floor(code/3)%2)%3;
 const mirrored=!!(code&1),side=(code>>1)&1;
 const notches=[Number(mirrored),1-Number(mirrored)];
 const turnSlot=(code>>2)&1;
 const tiles=shapes.map((shape,id)=>{
   const slot=[first,second].indexOf(id);
   return {id,shape,notch:slot<0?Number(!mirrored):(notches[slot]^(slot===turnSlot?1:0))};
 });
 return Object.freeze({tiles:Object.freeze(tiles.map(Object.freeze)), pockets:Object.freeze([first,second]), notches:Object.freeze(notches),mirrored,side});
}
function fits(e,slot,id,flipped){
 return id===e.pockets[slot]&&(e.tiles[id].notch^Number(flipped))===e.notches[slot];
}
function restore(e,raw){
 const rotated=Array.from({length:3},(_,i)=>raw?.rotated?.[i]===true);
 const seated=e.pockets.map((piece,slot)=>raw?.seated?.[slot]===piece&&fits(e,slot,piece,rotated[piece])?piece:null);
 const selected=integer(raw?.selected,0,2)&&!seated.includes(raw.selected)?raw.selected:null;
 const pin=raw?.pin===true&&seated.every(i=>i!==null);
 const washed=pin&&raw?.washed===true,dry=washed&&raw?.dry===true;
 return {rotated,seated,selected,pin,washed,dry,proof:dry&&raw?.proof===true};
}
function routes(a,b,available,raw,e){
 const s=restore(e,raw);
 if(a===room.cutaway&&b===room.home||a===room.bench&&b===room.cutaway||a===room.refuge&&b===room.bench)return true;
 if(a===room.home&&b===room.cutaway)return available===true;
 if(a===room.cutaway&&b===room.bench)return true;
 return a===room.bench&&b===room.refuge&&s.dry;
}
function act(e,raw,at,verb,arg){
 const s=restore(e,raw),done=why=>({s,why});
 if(at===room.refuge&&verb==="evidence"&&s.dry){s.proof=true;return done("kept");}
 if(at!==room.bench||s.dry)return done("");
 if(verb==="panel")return done("view");
 if(verb==="choose"&&integer(arg,0,2)&&!s.pin&&!s.seated.includes(arg)){s.selected=arg;return done("lift");}
 if(verb==="flip"&&s.selected!==null&&!s.pin){s.rotated[s.selected]=!s.rotated[s.selected];return done("turn");}
 if(verb==="fit"&&integer(arg,0,1)&&!s.pin){
   if(s.seated[arg]!==null){s.selected=s.seated[arg];s.seated[arg]=null;return done("lift");}
   if(s.selected===null)return done("");
   if(!fits(e,arg,s.selected,s.rotated[s.selected]))return done("snag");
   s.seated[arg]=s.selected;s.selected=null;return done("seat");
 }
 if(verb==="pin"&&!s.washed){
   if(s.seated.some(i=>i===null))return done("misaligned");
   s.pin=!s.pin;s.selected=null;return done(s.pin?"locked":"unlatched");
 }
 if(verb==="water"&&s.pin){s.washed=true;return done("wet-line");}
 if(verb==="follow"&&s.washed&&integer(arg,0,1)){
   if(arg!==e.side)return done("drip");
   s.dry=true;return done("dry-way");
 }
 return done("");
}
return {key,room,shapes,edition,restore,routes,act};
})();
if(typeof module==="object"&&module.exports)module.exports=StoneStayed;
