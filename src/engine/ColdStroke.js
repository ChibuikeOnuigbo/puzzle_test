/* Fictional House 17 desk model, not engineering specs.
 * Scale-free values only describe puzzle graphics and progression. */
"use strict";

const ColdStroke=(()=>{
const key="cold-stroke";
const room=Object.freeze({home:"hoistledger",gallery:"engineplates",bench:"enginecold",shed:"enginebay"});
const show=(seed,row)=>((Number(seed)>>>0)^(row===1?1:0))&1;
function restore(raw){
 const mode=raw?.mode==="jacket"||raw?.mode==="separate"?raw.mode:null;
 const hose=raw?.hose===0||raw?.hose===1?raw.hose:null;
 const pinned=raw?.pinned===true;
 const runs=Number.isInteger(raw?.runs)&&raw.runs>=0&&raw.runs<=2?raw.runs:0;
 const open=runs===2&&raw?.open===true;
 return {mode,hose,pinned,runs,open,proof:open&&raw?.proof===true};
}
function links(a,b,available,record){
 const s=restore(record);
 if(a===room.gallery&&b===room.home||a===room.bench&&b===room.gallery||a===room.shed&&b===room.bench)return true;
 if(a===room.home&&b===room.gallery)return available===true;
 if(a===room.gallery&&b===room.bench)return true;
 return a===room.bench&&b===room.shed&&s.open;
}
function act(raw,r,op,arg,seed){
 const s=restore(raw);
 if(r===room.shed&&op==="proof"&&s.open){s.proof=true;return {s,why:"read"};}
 if(r===room.gallery&&op==="clip"&&!s.open){s.pinned=!s.pinned;return {s,why:"catch"};}
 if(r!==room.bench||s.open)return {s,why:""};
 if(op==="mode"&&(arg==="jacket"||arg==="separate")){s.mode=arg;return {s,why:"valve"};}
 if(op==="hose"&&(arg===0||arg===1)){s.hose=arg;return {s,why:"hose"};}
 if(op!=="cycle")return {s,why:""};
 // The animation expresses the consequence of each swing, not a time gate.
 if(!s.pinned)return {s,why:"scrape"};
 if(!s.mode||s.hose===null)return {s,why:"empty"};
 if(s.mode!=="separate"){s.runs=0;return {s,why:"cold-cylinder"};}
 if(s.hose!==show(seed,s.runs)){s.runs=0;return {s,why:"ghost-return"};}
 s.runs++;
 if(s.runs===2){s.open=true;return {s,why:"lift"};}
 return {s,why:"first-stroke"};
}
return {key,room,show,restore,links,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ColdStroke;
