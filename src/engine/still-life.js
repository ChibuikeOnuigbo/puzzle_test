"use strict";
const StillLifeModel=(()=>{
const props=["jug","pear","tin-dish","pruning-glove"];
const parts=["collar","wedge"];
const marks=["scar","paper"];
const wrap=(n,m)=>((n%m)+m)%m;
function turn(scene,removed,dir){
 const free=scene.map((_,i)=>i).filter(i=>i!==removed);
 const next=[...scene];for(const [n,i] of free.entries())next[free[wrap(n+dir,free.length)]]=scene[i];
 return next;
}
function edition(seed){
 const n=Number.isSafeInteger(seed)?seed:0,dir=wrap(n,2)===0?1:-1;
 const start=props.map((_,i)=>props[wrap(i+Math.floor(n/2),4)]);
 const p=wrap(Math.floor(n/8),4);
 const possibilities=start.map((_,i)=>turn(start,i,dir));
 const possibilitiesAt=(cells)=>possibilities.filter(a=>cells.every(i=>a[i]===possibilities[p][i])).length;
 const pairs=start.flatMap((_,i)=>start.map((_,j)=>[i,j]).filter(([i,j])=>j>i));
 const [a,b]=pairs.find(([i,j])=>possibilitiesAt([i])>1&&possibilitiesAt([j])>1&&possibilitiesAt([i,j])===1);
 return {start,dir,anchor:start[p],free:turn(start,-1,dir),target:possibilities[p],
  clues:{scar:{slot:a,prop:possibilities[p][a]},paper:{slot:b,prop:possibilities[p][b]}}};
}
function fresh(e){return {scene:[...e.start],position:"workshop",parts:[],joined:false,seen:[],demo:false,
  anchor:"",trial:false,left:false,strikes:0,jammed:false,proved:false};}
function apply(e,raw,action,value){
 const s={...raw,parts:[...raw.parts],seen:[...raw.seen],scene:[...raw.scene]};
 const answer=notice=>({state:s,notice});
 if(action==="travel"){
  if(value==="corridor"&&s.position==="workshop"){
   s.position="corridor";
   if(!s.jammed&&!s.proved){
    s.left=true;
    s.scene=turn(e.start,e.start.indexOf(s.anchor),e.dir);
    if(s.anchor)s.trial=true;
   }
  }else if(value==="workshop"&&s.position==="corridor"){s.position="workshop";if(s.left&&!s.anchor&&!s.jammed)s.demo=true;}
  return answer("travel");
 }
 if(s.proved)return answer("kept");
 if(action==="inspect"&&marks.includes(value)){
  if(!s.seen.includes(value))s.seen.push(value);return answer("look");
 }
 if(action==="take"&&parts.includes(value)){
  if(!s.parts.includes(value))s.parts.push(value);return answer("taken");
 }
 if(s.position!=="workshop")return answer("not-here");
 if(action==="release"&&s.jammed){s.jammed=false;s.strikes=0;s.trial=false;return answer("released");}
 if(s.jammed)return answer("jammed");
 if(action==="join"&&s.parts.length===2){s.joined=true;return answer("fitted");}
 if(action==="pin"&&s.joined&&s.demo&&props.includes(value)){s.anchor=value;s.scene=[...e.start];s.trial=false;return answer("pinned");}
 if(action==="impress"){
  if(!s.joined||!s.trial||s.seen.length!==2)return answer("incomplete");
  if(marks.every(k=>s.scene[e.clues[k].slot]===e.clues[k].prop)){s.proved=true;return answer("filed");}
  s.trial=false;s.jammed=++s.strikes===3;return answer(s.jammed?"jammed":"wrong");
 }
 return answer("idle");
}
function clean(e,raw,position){
 if(!raw||typeof raw!=="object")return {...fresh(e),position};
 const list=(choices,seen)=>choices.filter(x=>Array.isArray(seen)&&seen.includes(x));
 const held=list(parts,raw.parts),seen=list(marks,raw.seen);
 const strikes=Number.isInteger(raw.strikes)?Math.max(0,Math.min(3,raw.strikes)):0;
 const scene=list(props,raw.scene).length===4&&raw.scene.length===4?[...raw.scene]:[...e.start];
 const joined=raw.joined===true&&held.length===parts.length,demo=raw.demo===true;
 const left=raw.left===true;
 const anchor=joined&&demo&&props.includes(raw.anchor)?raw.anchor:"";
 const proved=joined&&seen.length===marks.length&&raw.proved===true;
 return {scene,position,parts:held,joined,seen,demo,left,anchor,trial:!!anchor&&raw.trial===true,
  strikes,jammed:!proved&&strikes===3,proved};
}
return Object.freeze({props:Object.freeze(props),parts:Object.freeze(parts),marks:Object.freeze(marks),
 turn,edition,fresh,apply,clean});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=StillLifeModel;
