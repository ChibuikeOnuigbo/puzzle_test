"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),H=require("../src/engine/HouseCleanup");
test("the damp print cannot be reset before 17 seconds of active time away",()=>{
 const f=H.shedProof;
 const s={room:f.room,flags:{[f.ajar]:true},playMs:100};
 a.equal(H.travel(s,f.room),false);
 H.travel(s,"rainbasin");s.room="rainbasin";
 a.equal(s.flags[f.due],17100);
 H.travel(s,f.room);s.room=f.room;
 a.equal(s.flags[f.ajar],true);
 a.equal(s.flags[f.closed],undefined);
 H.travel(s,"rainbasin");s.room="rainbasin";
 s.playMs=17099;
 a.equal(s.flags[f.closed],undefined);
 s.playMs=17100;
 H.travel(s,f.room);
 a.equal(s.flags[f.ajar],false);
 a.equal(s.flags[f.closed],true);
});
test("repairing a sheet leaves the original evidence and the other drawer alone",()=>{
 const f=H.shedProof,s={room:"rainbasin",flags:{[f.ajar]:true,[f.due]:17000,
  [H.drawer.ajar]:true,"mile-of-rain":{crossed:true,proof:true,watermark:true}},playMs:21000};
 H.travel(s,f.room);
 a.equal(s.flags[f.ajar],false);
 a.equal(s.flags[H.drawer.ajar],true);
 a.deepEqual(s.flags["mile-of-rain"],{crossed:true,proof:true,watermark:true});
});
test("weather and forensic set dressing degrade without referencing high weight from Low",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),code=fs.readFileSync(require("node:path").join(__dirname,"../js/shed-weather.js"),"utf8");
 const out=(suffix)=>vm.runInNewContext(code+"\n"+suffix);
 a.match(out('ShedWeather.wall("high",{rain:true})'),/dark-planks-high.*shed-glass-slide/s);
 a.match(out('ShedWeather.wall("medium",{rain:false})'),/dark-planks-medium/);
 a.doesNotMatch(out('ShedWeather.wall("low",{rain:false})'),/webp|class="shed-glass-slide"/);
 for(const q of ["low","medium","high"]){
  const closed=out('ShedWeather.rack("'+q+'",{raised:false})');
  const open=out('ShedWeather.rack("'+q+'",{raised:true})');
  a.match(closed,/data-shed-print-leaf transform="scale\(1 1\)"/);
  a.match(open,/data-shed-print-leaf transform="scale\(1 0\.24\)"/);
  const clips=/<g data-shed-print-fasteners>(.+)<\/g>/;
  a.equal(closed.match(clips)?.[1],open.match(clips)?.[1]);
 }
});
