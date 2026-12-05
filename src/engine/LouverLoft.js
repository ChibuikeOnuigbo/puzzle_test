/* Two lantern exposures on the same shutter setting. No timer while observing. */
"use strict";
const LouverLoft=(()=>{
  const rooms=["entry","rack","catwalk","witness","bench","recess","proof"];
  const passages={entry:["rack","catwalk","witness","recess"],rack:["entry"],catwalk:["entry"],witness:["entry","bench"],bench:["witness","recess","proof"],recess:["entry","bench"],proof:["bench"]};
  const socketX=[-4,0,4],detents=[-2,0,2];
  const patterns=[[-3,-1,2],[-4,-1,3],[-4,0,1],[-2,0,3],[-5,-1,2],[-4,-2,3]];
  const parts={casing:"rack",shutter:"catwalk"};
  const valid=(i,list)=>Number.isInteger(i)&&i>=0&&i<list.length;
  const slits=(pattern,face,rack)=>pattern.map(x=>(face?-x:x)+detents[rack]).sort((a,b)=>a-b);
  // Shutter is halfway from the lamp to the plaster. Equal spacing on the
  // drawing and in the rule means tracing a light ray predicts the result.
  const cast=(pattern,face,rack,socket)=>slits(pattern,face,rack).map(x=>2*x-socketX[socket]);
  const pairs=socketX.flatMap((_,i)=>socketX.map((_,j)=>[i,j]).filter(([,j])=>i!==j));
  const candidates=pattern=>[0,1].flatMap(face=>detents.flatMap((_,rack)=>pairs.map(([i,j])=>({
    face,rack,sockets:[i,j],exposures:[cast(pattern,face,rack,i),cast(pattern,face,rack,j)]
  }))));
  const pulsesMatch=(row,[first,second])=>row.exposures[0].includes(first)&&row.exposures[1].includes(second);
  const matches=(row,marks)=>pulsesMatch(row,marks)&&row.exposures.every(p=>!p.includes(marks[2]));
  function variants(pattern){
    const rows=candidates(pattern),ticks=[...new Set(rows.flatMap(row=>row.exposures.flat()))].sort((a,b)=>a-b),out=[];
    for(const first of ticks)for(const second of ticks){
      if(first===second)continue;
      const partial=rows.filter(row=>pulsesMatch(row,[first,second]));
      if(partial.length<2)continue;
      for(const guard of ticks){
        if(guard===first||guard===second)continue;
        const solved=partial.filter(row=>matches(row,[first,second,guard]));
        if(solved.length!==1)continue;
        const reversed={exposures:[solved[0].exposures[1],solved[0].exposures[0]]};
        if(!pulsesMatch(reversed,[first,second]))out.push({marks:[first,second,guard],ticks,solution:solved[0],partial:partial.length});
      }
    }
    return out;
  }
  const tables=patterns.map(variants);
  function edition(token){
    const value=Math.abs(Math.trunc(Number(token)||0)),p=value%patterns.length;
    const {ticks,marks,solution,partial}=tables[p][Math.floor(value/patterns.length)%tables[p].length];
    return {pattern:[...patterns[p]],ticks:[...ticks],marks:[...marks],solution:JSON.parse(JSON.stringify(solution)),partial};
  }
  const fresh=()=>({room:"entry",items:{...parts},read:false,joined:false,attempts:0,jammed:false,face:0,rack:1,socket:1,stamps:[],open:false,filed:false});
  const canGo=(from,to,open=false)=>Object.hasOwn(passages,from)&&passages[from].includes(to)&&(to!=="proof"||open===true);
  function go(s,to){
    if(!canGo(s.room,to,s.open))return false;
    s.room=to;return true;
  }
  function take(s,part){
    if(!Object.hasOwn(parts,part)||s.room!==parts[part]||s.items[part]!==s.room)return false;
    s.items[part]="held";return true;
  }
  function read(s){
    if(s.room!=="witness")return false;
    s.read=true;return true;
  }
  const ready=s=>s.room==="bench"&&s.joined&&!s.jammed&&!s.open;
  function join(s){
    if(s.room!=="bench"||s.joined||!Object.keys(parts).every(k=>s.items[k]==="held"))return false;
    s.joined=true;s.items={casing:"fitted",shutter:"fitted"};return true;
  }
  function adjust(s,key,value){
    if(!ready(s)||!Object.hasOwn({face:1,rack:1,socket:1},key)||!valid(value,key==="face"?[0,1]:socketX))return false;
    if(s[key]===value)return true;
    s[key]=value;
    if(key!=="socket")s.stamps=[]; // both pulls must use one fixed plate setting
    return true;
  }
  function exposure(s,token){return cast(edition(token).pattern,s.face,s.rack,s.socket);}
  function stamp(s){
    if(!ready(s)||!s.read||s.stamps.length>1||s.stamps.includes(s.socket))return false;
    s.stamps.push(s.socket);return true;
  }
  function clear(s){
    if(!ready(s))return false;
    s.stamps=[];return true;
  }
  function commit(s,token){
    if(!ready(s)||!s.read||s.stamps.length!==2)return "unready";
    const e=edition(token),exposures=s.stamps.map(i=>cast(e.pattern,s.face,s.rack,i));
    if(matches({exposures},e.marks)){s.open=true;return "open";}
    s.stamps=[];s.jammed=++s.attempts>=3;return s.jammed?"jammed":"echo";
  }
  function release(s){
    if(s.room!=="recess")return false;
    s.attempts=0;s.jammed=false;s.stamps=[];return true;
  }
  function collect(s){
    if(s.room!=="proof"||!s.open||s.filed)return false;
    s.filed=true;return true;
  }
  return {rooms,passages,socketX,detents,slits,cast,candidates,pulsesMatch,matches,edition,fresh,canGo,go,take,read,join,adjust,exposure,stamp,clear,commit,release,collect};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=LouverLoft;
