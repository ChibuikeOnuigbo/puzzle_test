"use strict";
const a=require("node:assert/strict");
const Held=require("../../src/engine/HeldStool"),Soft=require("../../src/engine/SoftLanding");
const Foot=require("../../src/engine/FootstepWitness"),Cold=require("../../src/engine/ColdStroke"),Star=require("../../src/engine/MovingPoint");
const copy=s=>JSON.parse(JSON.stringify(s));
const pairs=(...ops)=>ops.map(x=>Array.isArray(x)?x:[x,null]);
const clamp=v=>Math.max(-1,Math.min(1,v));
function nodes(name,rooms,home,seed,model,link,moves,act,done,travel=(_from,_to,s)=>s){
 return {name,rooms,home,initial:model(),load:raw=>model(copy(raw)),link,
  moves,act:(r,s,op,v)=>act(r,s,op,v,seed),done,travel};
}
function specs(seed){
 const e=Star.edition(seed),R=Cold.room;
 return [
  nodes("HeldStool",[Held.home,Held.bay,Held.landing],Held.home,seed,Held.restore,
   (a,b,s,available)=>Held.links(a,b,{available,s}),
   r=>r===Held.bay?pairs(["move",0],["move",1],"clip","turn","cross"):r===Held.landing?pairs("help"):[],
   (_r,s,op,arg)=>Held.act(s,op,arg,seed),s=>s.helped,
   (from,to,s)=>from===Held.bay&&to===Held.home?Held.act(s,"leave",null,seed).s:s),
  nodes("SoftLanding",[Soft.home,Soft.bay,Soft.store],Soft.home,seed,Soft.restore,
   (a,b,s,available)=>Soft.links(a,b,available,s),
   r=>r===Soft.bay?pairs("turn",["catch",0],["catch",1],"take","unroll","cross"):r===Soft.store?pairs("file"):[],
   (r,s,op,arg)=>Soft.act(s,op,arg,seed,r),s=>s.filed),
  nodes("FootstepWitness",[Foot.home,Foot.floor,Foot.window,Foot.store],Foot.home,seed,Foot.restore,
   (a,b,s,available)=>Foot.links(a,b,available,s),
   r=>r===Foot.floor?pairs(["step",0],["step",1],"hold"):r===Foot.window?pairs("release"):r===Foot.store?pairs("file"):[],
   (r,s,op,arg)=>Foot.act(s,r,op,arg,seed),s=>s.filed),
  nodes("ColdStroke",Object.values(R),R.home,seed,Cold.restore,
   (a,b,s,available)=>Cold.links(a,b,available,s),
   r=>r===R.gallery?pairs("clip"):r===R.bench?pairs(["mode","jacket"],["mode","separate"],["hose",0],["hose",1],"cycle"):r===R.shed?pairs("proof"):[],
   (r,s,op,arg)=>Cold.act(s,r,op,arg,seed),s=>s.proof),
  nodes("MovingPoint",[Star.home,Star.studio,Star.telescope,Star.niche],Star.home,seed,raw=>Star.restore(e,raw),
   (a,b,s,available)=>Star.routes(a,b,available,s),
   (r,s)=>r===Star.studio?pairs("roll","pin",...[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>
    ["slide",[clamp(s.dx+x),clamp(s.dy+y)]])):r===Star.telescope?pairs(...[0,1,2,3].map(n=>["sight",n])):r===Star.niche?pairs("file"):[],
   (r,s,op,arg)=>Star.act(e,s,r,op,arg),s=>s.filed),
 ];
}
function reverse(nodes,success){
 const q=[];for(const [id,r] of nodes)if(success(r))q.push(id);
 const seen=new Set(q);
 for(const id of q)for(const before of nodes.get(id).from)
  if(!seen.has(before)){seen.add(before);q.push(before);}
 return seen;
}
function shortestProof(map,start,proof){
 const max=map.size;
 const score=new Map([[start,0]]),buckets=Array.from({length:max+1},()=>[]);
 buckets[0].push(start);
 for(let cost=0;cost<=max;cost++)for(const id of buckets[cost]){
  if(score.get(id)!==cost)continue;
  const node=map.get(id);
  if(proof(node.s))return cost;
  for(const [to,action] of node.to){
   const next=cost+action;
   if(next>max||(score.get(to)??Infinity)<=next)continue;
   score.set(to,next);buckets[next].push(to);
  }
 }
 return Infinity;
}
function inspect(chapter){
 const map=new Map(),q=[],key=(r,s)=>JSON.stringify([r,s]);
 const put=(r,value)=>{
  // Treat each legal transition as if the player could quit and reload here.
  const s=chapter.load(value),id=key(r,s);
  if(map.has(id))return id;
  a.ok(q.length<2048,"state graph exceeds this finite test's scope");
  a.equal(key(r,chapter.load(s)),id,"non-idempotent save");
  map.set(id,{r,s,from:new Set(),to:[]});q.push(id);return id;
 };
 const start=put(chapter.home,chapter.initial);
 let failures=new Set();
 for(const id of q){
  const {r,s,to:out}=map.get(id),add=(to,v,action)=>{
   const result=put(to,v);map.get(result).from.add(id);out.push([result,action]);
  };
  for(const to of chapter.rooms)
   if(chapter.link(r,to,s,true))add(to,chapter.travel(r,to,s),0);
  for(const [op,arg] of chapter.moves(r,s)){
   const n=chapter.act(r,s,op,arg),why=n.result??n.why;
   if(!why)continue;
   if(["empty","unstable","untested","missed","high","slides","unset","rattle","scrape","cold-cylinder","ghost-return","drift","fixed-star"].includes(why))
    failures.add(why);
   add(r,n.s,1);
  }
 }
 a.ok(failures.size>0,"no early or wrong actions exercised");
 const exit=reverse(map,x=>x.r===chapter.home),proof=reverse(map,x=>chapter.done(x.s));
 a.equal(exit.size,q.length,"a legal state loses the ordinary route back");
 a.equal(proof.size,q.length,"a legal state loses the original evidence");
 a.ok(chapter.rooms.every(r=>q.some(id=>map.get(id).r===r)),"contains unexercised room");
 a.ok(chapter.rooms.filter(r=>r!==chapter.home).every(r=>!chapter.link(chapter.home,r,chapter.initial,false)),"bypasses Full Survey entry");
 const minimumActions=shortestProof(map,start,chapter.done);
 a.ok(Number.isFinite(minimumActions)&&minimumActions>=3,"evidence can be filed in fewer than three puzzle actions");
 return {states:q.length,minimumActions,failureKinds:[...failures]};
}
function run(seeds,seedStart){
 const names=specs(seedStart).map(m=>m.name);
 const output=names.map(name=>({implementation:"src/engine/"+name+".js",seeds,seedStart,passed:0,failed:0,browserTrials:0,humanTrials:0,
  stateVisits:0,smallestGraph:null,largestGraph:0,minimumActions:null,failureKinds:[],failureExamples:[]}));
 for(let ordinal=0;ordinal<seeds;ordinal++){
  const seed=seedStart+ordinal;
  for(const [i,chapter] of specs(seed).entries()){
   const row=output[i];
   try{
    const check=inspect(chapter);row.passed++;row.stateVisits+=check.states;
    row.smallestGraph=Math.min(row.smallestGraph??Infinity,check.states);
    row.largestGraph=Math.max(row.largestGraph,check.states);
    row.minimumActions=Math.min(row.minimumActions??Infinity,check.minimumActions);
    row.failureKinds=[...new Set([...row.failureKinds,...check.failureKinds])].sort();
   }catch(err){row.failed++;if(row.failureExamples.length<5)row.failureExamples.push({seed,message:err.message});}
  }
 }
 return output;
}
if(require.main===module){
 const args=Object.fromEntries(process.argv.slice(2).map(x=>x.split("="))),seeds=Number(args.seeds??1000),start=Number(args.seedStart??0);
 if(!Number.isSafeInteger(seeds)||seeds<1||seeds>10000||!Number.isSafeInteger(start)||start<0||start+seeds>0x3fffffff)
  throw Error("Unsupported seed interval");
 const rows=run(seeds,start);console.log(JSON.stringify(rows));
 if(rows.some(r=>r.failed))process.exitCode=1;
}
module.exports={specs,inspect,run};
