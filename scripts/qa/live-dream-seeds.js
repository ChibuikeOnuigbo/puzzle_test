"use strict";

// Exercise the actual geometry and interaction models, without a browser.
// These outcomes do not describe all game soft-locks or first-play time.
const a=require("node:assert/strict");
const E=require("../../src/preview/etta-walk");
const W=require("../../src/preview/hand-ward");
const S=require("../../src/preview/spatial");
const args=Object.fromEntries(process.argv.slice(2).map(x=>x.split("=")));
const count=args.seeds===undefined?1000:Number(args.seeds);
const start=args.seedStart===undefined?0:Number(args.seedStart);
const eye=(x,z,y=1.54)=>({x,z,y});
const facing=(dir,on=true)=>({on,right:[0,0,-dir],up:[0,1,0],forward:[dir,0,0],focal:[1.05,1.55],origin:[.14,-.1,.2]});
const pseudo=n=>{
  let a=(n+1)|0;
  return ()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return (a>>>0)/4294967296;};
};

function route(ok,at,finish,offset,minX=0,maxX=64,minZ=0,maxZ=31){
  const [sx,sz]=at,stride=.22;
  const point=(x,z)=>[x*stride+.14,offset+z*stride];
  const nx=maxX-minX+1,nz=maxZ-minZ+1,cache=new Int8Array(nx*nz);
  const index=(x,z)=>(x-minX)*nz+z-minZ;
  const queue=[[sx,sz]];
  cache[index(sx,sz)]=1;
  for(let head=0;head<queue.length;head++){
    const [x,z]=queue[head],p=point(x,z);
    if(finish(...p))return true;
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const X=x+dx,Z=z+dz;
      if(X<minX||X>maxX||Z<minZ||Z>maxZ||cache[index(X,Z)])continue;
      const q=point(X,Z);
      if(!ok(...q)){cache[index(X,Z)]=-1;continue;}
      if(!ok((p[0]+q[0])/2,(p[1]+q[1])/2))continue;
      cache[index(X,Z)]=1;
      queue.push([X,Z]);
    }
  }
  return false;
}

function rail(seed){
  const next=pseudo(seed),p=new E.Passage();
  const fraction=.011+next()*.976,where=E.finish*fraction;
  p.rail=where;
  a.ok(E.railFits(p.rail),"a cart placement intersects fixed art");
  const wall=E.locate(where);
  a.equal(p.walkable(wall.x,wall.z),false,"a body fits into the tray");
  a.ok(route((x,z)=>p.walkable(x,z),[4,15],(x,z)=>x>12.07&&Math.abs(z)<1.8,-3.24),"no route past cart");
  a.equal(p.act("sill"),false,"a distant player received an impression");
  Object.assign(p.p,eye(11.10+next()*.27,.82+next()*.08));
  p.loaded=true;p.rail=E.finish;
  p.step(.049,facing(1));a.equal(p.open,false,"passage changed in view");
  p.step(.049,facing(-1));a.equal(p.open,true,"passage did not reveal while turned away");
  Object.assign(p.p,eye(.73,.13));
  a.ok(p.act("back"),"the safe return is gated by impression");
}
function ward(seed){
  const next=pseudo(seed+1000),p=new W.Passage({seed}),f=p.side;
  const hinge=W.shutters[f],x=hinge.x0+next()*(hinge.x1-hinge.x0),z=hinge.z0+next()*(hinge.z1-hinge.z0);
  a.equal(W.mayFold(f,[eye(x,z)],-1,-1),false,"fold clipped an actor");
  a.equal(W.mayFold(f,[],f,-1),false,"fold cut a protected clue");
  a.equal(W.mayFold(f,[],-1,f),false,"fold cut the last route");
  a.ok(route((x,z)=>W.available(x,z,f,S.actorRadius),[4,15],(x,z)=>x>11.37&&Math.abs(z)<1.5,-3.24),"no path when one lane is folded");
  Object.assign(p.p,eye(2.21,-2.39));a.ok(p.act("near-hand"));
  Object.assign(p.p,eye(11.08,2.43));a.ok(p.act("far-hand"));
  Object.assign(p.p,eye(12.02,.08));a.ok(p.act("frame"));
  const valid=[];
  for(const l of [-1,0,1])for(const r of [-1,0,1]){
    p.left=l;p.right=r;
    if(p.pressure.clear)valid.push([l,r]);
    else a.ok(!p.targets().some(x=>x.id==="note"),"a wrong angle exposed the note");
  }
  a.deepEqual(valid,[[p.pose[0],W.opposite(p.pose[1])]]);
  [p.left,p.right]=valid[0];
  Object.assign(p.p,eye(12.06,-1.02));a.ok(p.act("note"));
  p.step(.049,facing(1));
  a.equal(p.fold,f);
  a.ok(p.suspended);
  const held={...p.enemy};
  a.ok(p.walkable(held.x,held.z),"the suspended body still obstructed the floor");
  for(let j=0;j<340;j++)p.step(.049,facing(1));
  a.deepEqual(p.enemy,held,"enemy moved while its lane was suspended");
  Object.assign(p.p,eye(held.x-.25-next()*.23,held.z));
  for(let j=0;j<15;j++)p.step(.049,facing(1));
  a.ok(p.suspended,"the watcher returned inside its contact range");
  a.deepEqual(p.enemy,held);
  a.equal(p.caught,0,"restoration caught the player");
  Object.assign(p.p,eye(11.86,.08));p.step(.049,facing(1));
  a.equal(p.fold,-1);a.equal(p.suspended,false);a.ok(p.note);
  a.equal(p.walkable(held.x,held.z),false,"restored body permitted overlap");
  Object.assign(p.p,eye(1.00,0));a.ok(p.act("back"));
}

function run(implementation,trial){
  const result={implementation,seeds:count,seedStart:start,passed:0,failed:0,browserTrials:0,humanTrials:0,examples:[]};
  for(let i=0;i<count;i++){
    const seed=start+i;
    try{trial(seed);result.passed++;}
    catch(e){
      result.failed++;
      if(result.examples.length<5)result.examples.push({seed,error:String(e.message)});
    }
  }
  return result;
}
if(!Number.isSafeInteger(count)||count<1||count>10000||!Number.isSafeInteger(start)||start<0||start+count>0x3fffffff){
  console.error("seeds must be 1–10000 with a non-negative bounded seedStart");
  process.exitCode=2;
}else{
  const report=[run("src/preview/etta-walk.js",rail),run("src/preview/hand-ward.js",ward)];
  console.log(JSON.stringify(report));
  if(report.some(x=>x.failed))process.exitCode=1;
}
