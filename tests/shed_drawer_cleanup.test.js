"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),H=require("../src/engine/HouseCleanup");
const D=H.drawer;
test("only a sustained active absence closes an actually open drawer",()=>{
 const e={crossed:true,proof:true},s={room:D.room,playMs:100,flags:{[D.ajar]:true,"mile-of-rain":e}};
 const go=to=>{H.travel(s,to);s.room=to;};
 s.playMs=99000;go(D.room);
 a.equal(s.flags[D.ajar],true);a.equal(s.flags[D.due],undefined);
 go("rainbasin");a.equal(s.flags[D.due],116000);
 s.playMs+=16999;go(D.room);a.equal(s.flags[D.ajar],true);a.equal(s.flags[D.due],undefined);
 s.playMs+=2000;go(D.room);a.equal(s.flags[D.ajar],true);
 go("rainbasin");s.playMs+=17000;go(D.room);
 a.equal(s.flags[D.ajar],false);a.equal(s.flags[D.closed],true);a.equal(s.flags[D.due],undefined);
 a.equal(s.flags["mile-of-rain"],e);
});
test("closed, missing, or idle furniture cannot start/restart the offscreen timer",()=>{
 const s={room:D.room,playMs:10,flags:{[D.ajar]:false}};
 H.travel(s,"rainbasin");a.equal(s.flags[D.due],undefined);
 s.flags[D.ajar]=true;s.playMs=NaN;H.travel(s,"rainbasin");a.equal(s.flags[D.due],undefined);
});
