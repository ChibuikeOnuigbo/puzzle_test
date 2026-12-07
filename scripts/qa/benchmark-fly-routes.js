"use strict";
// Warm route searches only. Rendering, input latency and playtime are not measured.
const vm=require("node:vm"),path=require("node:path"),crypto=require("node:crypto"),
 {execFileSync}=require("node:child_process"),{createRequire}=require("node:module");
const reference=process.argv[2]||"HEAD^";
if(!/^(HEAD\^|[a-f0-9]{7,40})$/.test(reference))throw Error("Use HEAD^ or a commit hash.");
const root=path.resolve(__dirname,"../.."),item="src/engine/FlyLoftRoute.js";
const filename=path.join(root,item),current=require(filename),before={exports:{}};
const source=execFileSync("git",["show",reference+":"+item],{cwd:root,encoding:"utf8"});
vm.runInNewContext(source,{module:before,require:createRequire(filename)});
const samples=Array.from({length:100},(_,i)=>{
 const a=current.ground[i%9],b=current.upper[(i*17)%6],v=((i*7)%11-5)*.008,
  x={x:a.x+v,y:a.y,z:a.z},y={x:b.x,y:b.y,z:b.z+v*.64};
 return i%3?[x,y]:[y,x];
});
const shape={r:.172,h:1.7},digest=v=>crypto.createHash("sha256").update(JSON.stringify(v)).digest("hex");
function run(api){
 const t=performance.now(),paths=samples.map(([a,b])=>api.search(a,b,shape)),ms=performance.now()-t;
 return {ms,digest:digest(paths)};
}
run(current);const base=[],next=[];
for(let i=0;i<4;i++){
 if(i%2){next.push(run(current));base.push(run(before.exports));}
 else{base.push(run(before.exports));next.push(run(current));}
}
if(base.some((v,i)=>v.digest!==next[i].digest))throw Error("The ordered route answers changed.");
const median=x=>{const s=x.map(r=>r.ms).sort((a,b)=>a-b);return +(s[1]*.5+s[2]*.5).toFixed(3);};
console.log(JSON.stringify({routesPerBatch:samples.length,recordedBatches:4,reference,originalMs:median(base),newMs:median(next),
 sameExactRouteHash:base[0].digest,scope:"warm Node route-search only; no rendering, browser FPS or human timing"},null,2));
