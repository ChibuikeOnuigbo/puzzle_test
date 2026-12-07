"use strict";
const test=require("node:test"),a=require("assert/strict");
const Director=require("../src/engine/HouseDirector.js");
const M=require("../src/engine/NellPassage.js")(Director);
const {hub,work,shelter,home}=M;
const use=(s,room,id,k)=>M.act(s,room,id,k);
function prepare(k){
  const s=M.fresh(),e=M.edition(k);
  a.equal(use(s,hub,"fold",k),"unready");
  use(s,work,"film",k);use(s,shelter,"frame",k);use(s,work,"mount",k);
  if(s.reverse)use(s,work,"turn",k);
  M.observe(s,work);
  M.bays.forEach(r=>M.observe(s,r));
  use(s,e.real,"speak",k);use(s,e.real,"screen",k);
  use(s,hub,"board",k);
  return {s,e};
}
test("every lift, copy and pressure state remains reversible",()=>{
  const all=new Set();
  for(let k=0;k<1080;k++){
    const {s,e}=prepare(k);const copy=e.copy;
    all.add(JSON.stringify(e));
    a.notDeepEqual(e.trace,e.wrong);a.notDeepEqual(e.trace,e.rear);
    a.equal(use(s,e.real,"escort",k),"wait");
    use(s,hub,"select-"+e.real,k);
    a.equal(use(s,hub,"fold",k),"caught");
    a.equal(use(s,hub,"fold",k),"caught");
    a.equal(use(s,hub,"fold",k),"jammed");
    const at=s.alarm;
    for(let i=0;i<13;i++){M.observe(s,work);M.observe(s,e.real);}
    a.equal(s.alarm,at);
    use(s,hub,"select-"+copy,k);
    a.equal(use(s,hub,"fold",k),"held");
    a.ok(M.linked(hub,shelter,s));a.ok(M.linked(hub,home,s));
    use(s,shelter,"cover",k);
    const shadow={...s.shade};
    use(s,hub,"board",k);
    a.equal(use(s,hub,"fold",k),"observed");a.equal(s.alarm,0);
    use(s,hub,"board",k);
    a.equal(use(s,hub,"fold",k),"folded");
    a.ok(!M.linked(copy,hub,s));a.ok(!M.linked(hub,copy,s));
    for(const protectedRoom of [home,work,shelter,e.real])a.ok(M.linked(hub,protectedRoom,s));
    a.equal(M.tick(s,work,20,false),false);
    a.equal(M.tick(s,hub,20,true),false);
    a.equal(M.tick(s,work,16.9,true),false);
    a.equal(M.restore(JSON.parse(JSON.stringify(s)),k).seconds,16.9);
    a.equal(M.tick(s,work,.2,true),true);
    a.deepEqual(s.shade,shadow);
    a.ok(M.linked(hub,copy,s));a.equal(use(s,e.real,"escort",k),"wait");
    use(s,hub,"board",k);
    a.equal(use(s,hub,"fold",k),"folded");
    a.equal(use(s,hub,"restore",k),"restored");
    a.deepEqual(s.shade,shadow);
    use(s,hub,"board",k);use(s,hub,"fold",k);
    a.equal(use(s,e.real,"escort",k),"escorted");
    M.tick(s,work,25,true);
    a.equal(use(s,work,"file",k),"filed");
    a.equal(use(s,work,"file",k),"ignored");
    a.equal(M.restore(JSON.parse(JSON.stringify(s)),k).filed,true);
  }
  a.equal(all.size,24);
});
test("serialized missing state cannot remove the real witness or orphan legacy saves",()=>{
 const s=M.restore({missing:"nellwest",mounted:true,marks:7,nell:3,filed:true,seconds:-200},0);
 a.equal(s.missing,null);a.equal(s.filed,false);a.equal(s.seconds,0);
 const good=prepare(0);use(good.s,hub,"select-"+good.e.copy,0);use(good.s,hub,"fold",0);
 const v=M.restore({...good.s,missing:good.e.real,seconds:600},0);
 a.equal(v.missing,null);a.equal(v.seconds,0);a.equal(v.nell,2);
});
test("the visible film and sill supply observations without invisible click targets",()=>{
 const k=12,s=M.fresh(),e=M.edition(k);
 a.equal(M.observe(s,work),false);
 use(s,work,"film",k);use(s,shelter,"frame",k);use(s,work,"mount",k);
 a.equal(s.reverse,true);a.equal(M.observe(s,work),false);
 a.equal(use(s,work,"trace",k),"ignored");a.equal(use(s,e.real,"sill",k),"ignored");
 a.equal(s.marks,0);
 use(s,work,"turn",k);
 a.equal(M.observe(s,work),true);a.equal(M.observe(s,work),false);
 a.equal(M.observe(s,e.real),true);
 use(s,hub,"board",k);use(s,hub,"select-"+e.copy,k);
 a.equal(use(s,hub,"fold",k),"unready");
 a.equal(M.observe(s,e.copy),true);
 a.equal(use(s,hub,"fold",k),"folded");
 a.equal(M.observe(s,e.copy),false);
 a.equal(s.marks,7);
});
