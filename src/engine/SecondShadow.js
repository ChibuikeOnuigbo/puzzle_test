/* Both readings are projections of one physical plate. All positions are in
   world order, starting at the sheet's notched edge, never screen order. */
"use strict";
const SecondShadow=(()=>{
 const home="nameoffice",front="shadowlanding",side="shadowoblique",bench="shadowbench";
 const rooms=Object.freeze([front,side,bench]),width=5,lengths=Object.freeze([2,1,3,2]);
 const stops=i=>Array.from({length:width-lengths[i]+1},(_,n)=>n);
 const edges=Object.freeze([[home,front],[front,side],[front,bench]].map(Object.freeze));
 function profiles(positions){
   const columns=Array(width).fill(0),diagonal=Array(width+lengths.length-1).fill(0);
   positions.forEach((start,row)=>{
     for(let j=start;j<start+lengths[row];j++){columns[j]++;diagonal[row+j]++;}
   });
   return [columns,diagonal];
 }
 const key=n=>n.join(""),all=[];
 for(const a of stops(0))for(const b of stops(1))for(const c of stops(2))for(const d of stops(3)){
   const pattern=[a,b,c,d],p=profiles(pattern);
   all.push({pattern,p,left:key(p[0]),right:key(p[1]),both:key(p[0])+":"+key(p[1])});
 }
 const freq=label=>{const h=new Map();for(const t of all)h.set(t[label],(h.get(t[label])||0)+1);return h;};
 const a=freq("left"),b=freq("right"),c=freq("both");
 const rolls=all.filter(t=>a.get(t.left)>1&&b.get(t.right)>1&&c.get(t.both)===1);
 const edition=seed=>{
   const k=(Number(seed)>>>0)%rolls.length,x=rolls[k],sideFlip=k%2===1;
   return {seed:k,reference:x.p.map(p=>p.slice()),sideFlip};
 };
 const linked=(x,y)=> edges.some(([a,b])=>(a===x&&b===y)||(b===x&&a===y));
 const same=(x,y)=>x.length===y.length&&x.every((n,i)=>n===y[i]);
 const fitted=(s,e,mode)=>same(profiles(s.positions)[mode],e.reference[mode]);
 function init(e,raw){
   const positions=lengths.map((_,i)=>stops(i).includes(raw?.positions?.[i])?raw.positions[i]:0);
   const s={positions,mode:raw?.mode===1?1:0,seen:0,lens:raw?.lens===true,set:false,read:0,heat:0,jammed:false,done:false};
   s.set=s.lens&&raw?.set===true;
   s.seen=Number.isInteger(raw?.seen)?raw.seen&3:0;
   s.heat=s.set&&Number.isInteger(raw?.heat)?Math.max(0,Math.min(raw.heat,2)):0;
   s.jammed=s.heat===2&&raw?.jammed===true;
   if(s.set&&s.seen===3&&Number.isInteger(raw?.read)){
     for(const f of [0,1])if((raw.read&(1<<f))&&fitted(s,e,f))s.read|=1<<f;
   }
   s.done=s.read===3&&raw?.done===true;
   return s;
 }
 function visit(s,room){
   if(room!==front&&room!==side)return false;
   const next=s.seen|(room===front?1:2);
   if(next===s.seen)return false;
   s.seen=next;return true;
 }
 function act(s,e,room,id,row,stop){
   if(id==="take"&&room===side&&!s.lens){s.lens=true;return "lens";}
   if(room!==bench||s.done)return "";
   if(id==="lift"){
     if(s.read!==3)return "not-held";
     s.done=true;return "filed";
   }
   if(id==="fit"){
     if(!s.lens)return "no-lens";
     if(s.set)return "";
     s.set=true;return "set";
   }
   if(id==="dark"){
     if(!s.jammed&&!s.heat)return "";
     s.jammed=false;s.heat=0;return "cooled";
   }
   if(id==="axis"){
     if(!s.set)return "no-lens";
     s.mode=1-s.mode;return "axis";
   }
   if(id==="slide"&&Number.isInteger(row)&&lengths[row]&&stops(row).includes(stop)){
     if(s.positions[row]===stop)return "";
     s.positions[row]=stop;s.read=0;return "slide";
   }
   if(id!=="expose")return "";
   if(!s.set)return "no-lens";
   if(s.seen!==3)return "unseen";
   if(s.jammed)return "hot";
   if(!fitted(s,e,s.mode)){s.heat++;s.jammed=s.heat===2;return s.jammed?"jammed":"wrong";}
   s.heat=0;
   const earlier=s.read;s.read|=1<<s.mode;
   return earlier===s.read?"held":s.read===3?"whole":"exposed";
 }
 function viewed(e,mode){const a=e.reference[mode].slice();return mode===1&&e.sideFlip?a.reverse():a;}
 return {home,front,side,bench,rooms,width,lengths,stops,profiles,edition,count:rolls.length,init,visit,act,linked,viewed};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SecondShadow;
