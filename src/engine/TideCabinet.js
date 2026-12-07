/* Six physical deflectors send a porcelain witness through the tide cabinet. */
"use strict";
const TideCabinet=(()=>{
 const rows=6,lanes=5,start=2,end=2,limit=3;
 const route=tilt=>{
   let column=start;
   return tilt.map(d=>(column+=d));
 };
 const paths=Object.freeze(Array.from({length:1<<rows},(_,n)=>{
   const tilt=Object.freeze(Array.from({length:rows},(_,i)=>n&(1<<i)?1:-1));
   return Object.freeze({tilt,cells:Object.freeze(route(tilt))});
 }).filter(p=>p.cells.at(-1)===end&&p.cells.every(x=>x>=0&&x<lanes)));
 const allowed=(holes,cells,bank=-1)=>cells.every((v,i)=>(bank!==-1&&i%2!==bank)||!holes[i].includes(v));
 const candidates=(board,bank)=>paths.filter(p=>allowed(board,p.cells,bank));
 const seed32=n=>(Math.trunc(Number(n))>>>0)||17;
 const boards=new Map();
 function edition(seed){
   const id=seed32(seed);
   if(boards.has(id))return boards.get(id);
   let n=id;
   const draw=count=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)%count;};
   // A plate alone must still leave an ambiguity. Rows contain only
   // reachable parity columns, never a cosmetic trap that can't be hit.
   for(let attempt=0;attempt<2000;attempt++){
     const target=paths[draw(paths.length)];
     const holes=target.cells.map((v,i)=>{
       const other=Array.from(new Set(paths.map(p=>p.cells[i]))).filter(x=>x!==v);
       if(!other.length)return Object.freeze([]);
       return Object.freeze([other[draw(other.length)]]);
     });
     const a=candidates(holes,0),b=candidates(holes,1);
     if(a.length<2||b.length<2||candidates(holes).length!==1)continue;
     const value=Object.freeze({holes:Object.freeze(holes),target});
     if(boards.size>=128)boards.delete(boards.keys().next().value);
     boards.set(id,value);return value;
   }
   // Exhaustive reference board supplied by the same uniqueness audit.
   return fallback;
 }
 const fallbackHoles=Object.freeze([[3],[2],[3],[2],[3],[]].map(Object.freeze));
 const fallback=Object.freeze({holes:fallbackHoles,target:candidates(fallbackHoles)[0]});
 const resetTilt=()=>[1,1,1,-1,-1,-1];
 const fresh=()=>({cup:false,bead:false,seated:false,tilt:resetTilt(),misses:0,filed:false});
 function restore(raw,seed){
   const safe=fresh();
   safe.cup=raw?.cup===true;
   safe.bead=raw?.bead===true;
   safe.seated=safe.cup&&safe.bead&&raw?.seated===true;
   if(Array.isArray(raw?.tilt)&&raw.tilt.length===rows&&raw.tilt.every(v=>v===1||v===-1))safe.tilt=raw.tilt.slice();
   safe.misses=Math.max(0,Math.min(limit,Math.trunc(Number(raw?.misses)||0)));
   safe.filed=safe.seated&&raw?.filed===true&&testRun(edition(seed),safe.tilt).ok;
   return safe;
 }
 function testRun(board,tilt){
   if(!Array.isArray(tilt)||tilt.length!==rows||tilt.some(v=>v!==1&&v!==-1))return {cells:[],bad:0,ok:false};
   const cells=route(tilt);
   const bad=cells.findIndex((v,i)=>v<0||v>=lanes||board.holes[i].includes(v));
   if(bad!==-1)return {cells:cells.slice(0,bad+1),bad,ok:false};
   return cells.at(-1)===end?{cells,bad:-1,ok:true}:{cells,bad:rows,ok:false};
 }
 function act(s,seed,room,id,which){
   if(s.filed)return {type:"ignored"};
   if(room==="tidegallery"){
     if(id==="bead"&&!s.bead){s.bead=true;return {type:"bead"};}
     return {type:"ignored"};
   }
   if(room!=="tidecabinet")return {type:"ignored"};
   if(id==="cup"&&!s.cup){s.cup=true;return {type:"cup"};}
   if(id==="seat"&&s.cup&&s.bead&&!s.seated){s.seated=true;return {type:"seated"};}
   if(!s.seated)return {type:"ignored"};
   if(id==="flip"&&Number.isInteger(which)&&which>=0&&which<rows){
     s.tilt[which]*=-1;return {type:"flip"};
   }
   if(id==="clear"&&s.misses===limit){s.misses=0;return {type:"clear"};}
   if(id!=="release"||s.misses===limit)return {type:"ignored"};
   const roll=testRun(edition(seed),s.tilt);
   if(roll.ok)s.filed=true;
   else s.misses=Math.min(limit,s.misses+1);
   return {type:roll.ok?"filed":s.misses===limit?"jam":"miss",...roll};
 }
 return Object.freeze({rows,lanes,start,end,limit,edition,paths,candidates,fallback,fresh,restore,testRun,act});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=TideCabinet;
