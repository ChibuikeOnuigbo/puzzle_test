/* Exact finite-state audit plus a seeded resume/return exercise. No timing claim. */
"use strict";
const D=require("../../src/engine/DressersDouble");
const assert=require("node:assert/strict");
const inputs=[["high",1],["high",-1],["low",1],["low",-1],["reverse"],["feed"],["clear"],["take"]];
const rooms=[D.home,...D.rooms],id=({room,s})=>[room,s.high,s.low,Number(s.reverse),s.seen,s.tray,Number(s.filed)].join("/");
const boot=()=>({room:D.home,s:D.fresh()});
function next(n,e,impl=D){
 const out=[];
 for(const room of rooms){
   const s={...n.s};
   if(impl.visit(s,n.room,room,true))out.push({room,s,verb:"walk"});
 }
 for(const [verb,delta] of inputs){
   const s={...n.s},outcome=impl.act(s,e,n.room,verb,delta);
   if(outcome!=="ignore"&&outcome!=="look")out.push({room:n.room,s,verb,outcome});
 }
 return out;
}
function reverseSearch(nodes,arcs,predicate){
 const seen=new Set(nodes.filter(predicate).map(id)),stack=[...seen];
 while(stack.length)for(const from of arcs.get(stack.pop())||[])if(!seen.has(from)){seen.add(from);stack.push(from);}
 return seen;
}
function assess(seed,impl=D){
 const e=D.edition(seed),root=boot(),nodes=[root],seen=new Set([id(root)]),parents=new Map(),travel=new Map();
 let edges=0,saveFaults=0;
 const trayInputs={};
 for(let i=0;i<nodes.length;i++){
   const n=nodes[i],before=id(n);
   if(id({...n,s:impl.restore(n.s,e)})!==before)saveFaults++;
   for(const v of next(n,e,impl)){
     const key=id(v);
     if(!seen.has(key)){seen.add(key);nodes.push(v);}
     if(!parents.has(key))parents.set(key,[]);
     parents.get(key).push(before);edges++;
     if(v.verb==="walk"){
       if(!travel.has(key))travel.set(key,[]);
       travel.get(key).push(before);
     }
     if(v.verb==="feed")trayInputs[v.outcome]=(trayInputs[v.outcome]||0)+1;
   }
 }
 const exit=reverseSearch(nodes,travel,n=>n.room===D.home),proof=reverseSearch(nodes,parents,n=>n.s.filed);
 return {states:nodes.length,edges,notWalkable:nodes.length-exit.size,
   cannotFile:nodes.length-proof.size,saveFaults,trayInputs};
}
function stochastic(seeds,steps,impl=D){
 const counts={seeds,steps,actions:0,walks:0,saveRestores:0,misfeeds:0,misfeedClears:0,proofs:0};
 for(let seed=0;seed<seeds;seed++){
   const e=D.edition(seed);
   let state=boot(),v=seed+0x892476d0;
   const rng=()=>v=(Math.imul(v,1664525)+1013904223)>>>0;
   for(let j=0;j<steps;j++){
     const choices=next(state,e,impl);
     assert.ok(choices.length,"at least one ordinary travel path remains");
     const dice=rng(),n=choices[Math.floor(dice/0x100000000*choices.length)];
     if(n.verb==="walk")counts.walks++;
     else counts.actions++;
     if(n.verb==="feed"&&D.failed.includes(n.outcome))counts.misfeeds++;
     if(n.verb==="clear")counts.misfeedClears++;
     if(n.outcome==="filed")counts.proofs++;
     state=n;
     if(dice%5===0){
       const restored=impl.restore(JSON.parse(JSON.stringify(state.s)),e);
       assert.equal(id({...state,s:restored}),id(state));
       state={...state,s:restored};counts.saveRestores++;
     }
   }
 }
 return counts;
}
function audit(){
 const editions=Array.from({length:36},(_,seed)=>assess(seed)),total=editions.reduce((s,e)=>{
   for(const k of ["states","edges","notWalkable","cannotFile","saveFaults"])s[k]=(s[k]||0)+e[k];
   return s;
 },{});
 assert.equal(total.notWalkable,0,"ordinary exits do not require any additional puzzle acts");
 assert.equal(total.cannotFile,0,"every reachable state can still file the original");
 assert.equal(total.saveFaults,0,"each state survives reloading");
 assert.ok(editions.every(e=>D.failed.every(type=>e.trayInputs[type]>0)),"all three wrong outcomes must be reachable");
 const exercise=stochastic(1000,160);
 return {scope:"The Dresser’s Double after the upstream receipt; three rooms and the Unheard landing",
    editions:editions.length,finite:total,random:exercise,
    notes:"Each edition is exhaustive over the branch reducer and its exits. These are not first-time playtimes, campaign-wide soft-lock evidence, or measured human play."};
}
if(require.main===module)process.stdout.write(JSON.stringify(audit(),null,2)+"\n");
module.exports={assess,stochastic,audit};
