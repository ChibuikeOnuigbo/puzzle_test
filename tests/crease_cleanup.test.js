"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),H=require("../src/engine/HouseCleanup"),C=require("../src/engine/CreasedAddress");
test("the press and stock rooms are only swept after an actual disturbance and 17 active seconds offscreen",()=>{
 const active=C.fresh();active.stock=2;active.reverse=true;active.folds=1;
 const st={room:"creasedstock",playMs:1000,flags:{[C.key]:active}};
 a.equal(H.travel(st,"creasedpress"),false);
 st.flags[H.key]=H.disturb(st.room,st.flags);
 a.equal(H.disturbed(st.room,st.flags),true);
 st.playMs=40000;a.equal(H.travel(st,"creasedstock"),false,"watching the tray never causes sweeping");
 a.equal(H.clean("creasedstock",st.flags),false);
 assertLeave("creasedpress");
 st.playMs+=16999;assertLeave("creasedstock");
 a.equal(H.disturbed("creasedstock",st.flags),true,"returning one active millisecond early does not sweep");
 assertLeave("creasedpress");st.playMs+=17000;assertLeave("creasedstock");
 a.equal(H.clean("creasedstock",st.flags),true);
 a.equal(H.disturbed("creasedstock",st.flags),false);
 a.equal(st.flags[C.key],active,"scraps never change paper, press or folder state");
 st.flags[H.key]=H.disturb(st.room,st.flags);
 a.equal(H.disturbed(st.room,st.flags),true,"the tray can be tipped again");
 function assertLeave(to){a.ok(H.travel(st,to));st.room=to;}
});
test("the old service rooms still sweep by arrival without the new tray interaction",()=>{
 const old={room:"rainarchive",playMs:0,flags:{}};
 a.equal(H.disturb(old.room,old.flags),null);
 a.equal(H.travel(old,"reelbooth"),true);old.room="reelbooth";old.playMs=17000;
 a.equal(H.travel(old,"rainarchive"),true);a.ok(H.clean("rainarchive",old.flags));
});
