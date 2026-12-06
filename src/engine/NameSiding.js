/* Numbered test bodies are anonymous until the player reads the brass witness plates. */
"use strict";
const NameSiding=(()=>{
 const capacity=Object.freeze([3,2,2,3]),throat=3,goal=0;
 const glyphs=Object.freeze(["latch","lamp","reed","eye","cup","hook"]);
 const people=Object.freeze(["Ada","Nell","Etta","Mara","Ivo","Ruth"]);
 const dirs=Object.freeze(["clock","bell","rail","candle","buckle","door"]);
 const order=Object.freeze([0,2,1]); // left slots from the nearest to the farthest stool.
 const absent=()=>({swatches:0,brass:0,tracks:null,carried:false,filed:false});
 const cap=i=>capacity[i];
 const key=b=>b.map(x=>x.join("")).join("|");
 const copy=t=>t.map(l=>l.slice());
 function valid(b){
   return Array.isArray(b)&&b.length===4&&b.every((l,i)=>Array.isArray(l)&&l.length<=cap(i))
    &&b.flat().length===6&&new Set(b.flat()).size===6&&b.flat().every(v=>Number.isInteger(v)&&v>=0&&v<6);
 }
 function move(board,from,to,count=1){
   if(!valid(board)||!Number.isInteger(from)||!Number.isInteger(to)||!board[from]||!board[to]
      ||from===to||(from!==throat&&to!==throat)||!Number.isInteger(count)||count<1||count>2
      ||(count===2&&(from===1||to===1))||board[from].length<count||board[to].length+count>cap(to))return null;
   const next=copy(board);
   const picked=next[from].splice(next[from].length-count,count);
   // Arrays run from wall to fan on a siding. The pull line is the opposite
   // orientation, so the same coupled pair arrives in the opposite slot order.
   next[to].push(...picked.reverse());
   return next;
 }
 const solved=(goalCards,b)=>valid(b)&&b[goal].length===3&&b[throat].length===0&&b[goal].every((v,i)=>v===goalCards[i]);
 function routes(board){
   const out=[];
   for(let r=0;r<3;r++)for(const count of [1,2])for(const [from,to] of [[throat,r],[r,throat]]){
     const positions=move(board,from,to,count);
     if(positions)out.push({from,to,count,positions});
   }
   return out;
 }
 function makeMap(cards){
   const d=new Map(),q=[];
   for(const tail of [[3,4,5],[3,5,4],[4,3,5],[4,5,3],[5,3,4],[5,4,3]])for(const n of [1,2]){
     const final=[cards,tail.slice(0,n),tail.slice(n),[]],k=key(final);
     q.push(final);d.set(k,0);
   }
   for(let i=0;i<q.length;i++)for(const row of routes(q[i])){
     const k=key(row.positions);
     if(!d.has(k)){q.push(row.positions);d.set(k,d.get(key(q[i]))+1);}
   }
   return {d,q};
 }
 const maps=makeMap([0,1,2]);
 const tiers=[10,11,12,13,14,15].map(min=>maps.q.filter(layout=>
    maps.d.get(key(layout))===min&&layout[throat].length===0&&layout[goal][0]!==0));
 const sheets=tiers.flatMap(bucket=>bucket.filter((_,i)=>i%Math.max(1,Math.floor(bucket.length/20))===0).slice(0,20));

 function rotate(values,n){return values.map((_,i)=>values[(i+n)%values.length]);}
 const number=n=>Number(n)>>>0;
 function edition(seed){
   const n=number(seed),flip=!!(n%2),offset=Math.floor(n/2)%6;
   const inverse=rotate(flip?[5,4,3,2,1,0]:[0,1,2,3,4,5],offset);
   const before=sheets[Math.floor(n/12)%sheets.length];
   const start=before.map(l=>l.map(v=>inverse[v]));
   const result=[inverse[0],inverse[1],inverse[2]];
   // Story order hangs in alcove pairs while the mapping is stamped on
   // the brass shoes. Unlike the board, either may be read in any order.
   const cues=rotate(people,offset).map((person,i)=>({person,glyph:glyphs[i],notch:dirs[(i+offset)%6]}));
   const stools=order.map(i=>cues[result[i]].person);
   return {start,result,cues,stools,distance:maps.d.get(key(before)),inverse};
 }
 function restore(data,e){
   const swatches=Number.isInteger(data?.swatches)?data.swatches&15:0,brass=Number.isInteger(data?.brass)?data.brass&63:0;
   const tracks=valid(data?.tracks)?copy(data.tracks):copy(e.start);
   const carried=swatches===15&&brass===63&&solved(e.result,tracks)&&data?.carried===true;
   return {swatches,brass,tracks,carried,filed:carried&&data?.filed===true};
 }
 function act(s,e,type,param){
   if(s.filed)return "finished";
   if(type==="wall"&&Number.isInteger(param)&&param>=0&&param<4){
     s.swatches|=1<<param;return "wall";
   }
   if(type==="brass"&&Number.isInteger(param)&&param>=0&&param<6){
     s.brass|=1<<param;return "brass";
   }
   if(!s.carried&&type==="reset"){s.tracks=copy(e.start);return "reset";}
   if(!s.carried&&type==="move"&&param){
     const next=move(s.tracks,param.from,param.to,param.count);
     if(!next)return "blocked";
     s.tracks=next;return "moved";
   }
   if(type==="lift"&&!s.carried){
      if(s.swatches!==15||s.brass!==63)return "evidence";
      if(!solved(e.result,s.tracks))return "mismatch";
      s.carried=true;return "lifted";
   }
   if(type==="send"&&s.carried){s.filed=true;return "filed";}
   return "ignore";
 }
 function path(e,board=e.start){
   if(!valid(board))return null;
   const plain=b=>b.map(l=>l.map(x=>e.inverse.indexOf(x)));
   let cur=copy(board),cost=maps.d.get(key(plain(cur))),out=[];
   if(!Number.isInteger(cost))return null;
   while(cost>0){
     const step=routes(cur).find(row=>maps.d.get(key(plain(row.positions)))===cost-1);
     if(!step)return null;
     out.push({from:step.from,to:step.to,count:step.count});cur=step.positions;cost--;
   }
   return out;
 }
 return Object.freeze({capacity,throat,goal,glyphs,people,dirs,order,edition,restore,act,move,path,solved,valid,absent});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=NameSiding;
