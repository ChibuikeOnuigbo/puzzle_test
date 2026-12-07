"use strict";
const test = require("node:test");
const a = require("node:assert/strict");
const H = require("../src/engine/HouseDirector");

const arrow=(id,from,to,requires=[])=>({id,from,to,requires,oneWay:true});
const ribbon=["entry","walk","ledge","pocket","bypass","exit"];
const base=[arrow("walk","entry","walk"),arrow("leave","walk","exit"),
  arrow("step","walk","ledge"),arrow("reach","ledge","pocket"),arrow("return","pocket","walk")];
const make=(extra=[],edges=base)=>new H({rooms:ribbon,edges:[...edges,...extra],start:"entry",exit:"exit"});

test("a shift cannot leave an enterable one-way branch with no way back",()=>{
  const h=make();
  const before=[...h.edges.keys()];
  const loss=h.tryShift({remove:["return"],trigger:"chime"},{playerRoom:"walk"});
  a.equal(loss.reason,"stranded-enterable-room");
  a.equal(h.revision,0);
  a.deepEqual([...h.edges.keys()],before);
  a.deepEqual(h.voidTells("return"),[]);
  a.equal(h.reachable("pocket").has("exit"),true);
  a.equal(h.tryShift({remove:["step","return"],trigger:"chime"},{playerRoom:"walk"}).ok,true,
          "disconnecting the entrance as well does not invite a false route");
});

test("currently open returns cannot silently become key-gated; safe rebases still work",()=>{
  const closed=()=>[arrow("bolted","pocket","bypass",["bolt"]),arrow("after","bypass","exit")];
  const h=make(closed());
  a.equal(h.tryShift({remove:["return"],trigger:"blink"},{playerRoom:"walk",solved:[]}).reason,
          "stranded-enterable-room");
  a.equal(h.revision,0);
  a.equal(h.tryShift({remove:["return"],trigger:"blink"},{playerRoom:"walk",solved:["bolt"]}).ok,true);
  a.equal(h.reachable("pocket",["bolt"]).has("exit"),true);
  const j=make();
  a.equal(j.tryShift({remove:["return"],add:[arrow("to-exit","pocket","exit")]}).ok,true,
          "a safe onward exit is as good as turning back");
});

test("a new entry into an unrecoverable pocket is denied without retconning an unrelated authored ending",()=>{
  const h=make([],base.filter(e=>e.id!=="reach"&&e.id!=="return"));
  a.equal(h.tryShift({add:[arrow("new","ledge","pocket")]}).reason,"stranded-enterable-room");
  a.equal(h.tryShift({add:[arrow("new","ledge","pocket"),arrow("out","pocket","entry")]}).ok,true);
  const j=make([],base.filter(e=>e.id!=="return"));
  a.equal(j.tryShift({add:[arrow("broad","entry","exit")]}).ok,true,
          "an existing authored terminal is not an unrelated shift regression");
});

test("1,000 seeded directed layouts preserve retreat, locked returns, and atomic denial",()=>{
  let s=0x883a84e7;
  const rand=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s%n;};
  for(let trial=0;trial<1000;trial++){
    const rooms=Array.from({length:6+rand(12)},(_,i)=>"r"+i),start=rooms[0],exit=rooms[1];
    const pocket=rooms.at(-1),approach=rooms.at(-2),hub=rooms[2+rand(rooms.length-4)];
    const edges=[arrow("hub",start,hub),arrow("exit",hub,exit),arrow("led",hub,approach),
      arrow("in",approach,pocket),arrow("out",pocket,hub)];
    for(const [i,r] of rooms.slice(2,-2).entries())if(r!==hub){
      const join=i%2?exit:hub;
      edges.push(arrow("side"+i,hub,r),arrow("back"+i,r,join));
    }
    const alternate=Boolean(rand(7)&1), requires=rand(3)?["wedge"]:[], solved=rand(2)?["wedge"]:[];
    if(alternate)edges.push(arrow("alternate",pocket,exit,requires));
    const expected=alternate&&requires.every(f=>solved.includes(f));
    const h=new H({rooms,edges,start,exit});
    const result=h.tryShift({remove:["out"],trigger:["blink","chime","lookAway"][rand(3)]},
      {playerRoom:hub,solved});
    a.equal(result.ok,expected,`layout ${trial}`);
    if(expected){
      a.ok(h.reachable(pocket,solved).has(exit));
    }else{
      a.equal(result.reason,"stranded-enterable-room");
      a.equal(h.revision,0);
      a.ok(h.edges.has("out"));
    }
  }
});
