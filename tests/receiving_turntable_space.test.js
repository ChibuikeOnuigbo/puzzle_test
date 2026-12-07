"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),T=require("../src/engine/ReceivingTurntable"),
 S=require("../src/engine/ReceivingTurntableSpace");
test("a real winding path reaches the right physical dock in all orientations and returns",()=>{
 for(let n=0;n<6;n++){
  const e=T.pattern(n),s=T.fresh(),v={x:0,z:-2.46};
  a.ok(S.sweep(v));a.ok(T.radius>=Math.hypot(S.lim+.022,S.halfDeck));
  a.ok(-S.gallery.z1>=T.radius+T.margin);a.equal(S.floor(e,s,0,-.95),false);
  const push=(x,z)=>{for(let i=0;i<42;i++)S.advance(e,s,v,(x-v.x)*.22,(z-v.z)*.22);};
  push(0,-.86);a.equal(s.room,T.service);a.ok(v.z<-2.43);
  const wrong=(e.trueStop+1)%3;s.stop=wrong;
  T.act(e,s,"select",e.sockets[wrong].rim,v);T.act(e,s,"dock",null,v);
  push(0,0);a.equal(s.room,T.cradle);
  const bad=S.rotate(T.stops[wrong],0,2.39);push(...bad);
  a.equal(s.room,T.cradle);a.ok(!S.stand(e,s,...bad));
  push(0,0);push(0,-2.50);a.equal(s.room,T.service);
  a.equal(T.act(e,s,"undock",null,v),"free");
  while(s.stop!==e.trueStop){
   T.act(e,s,"turn",1,v);a.equal(S.floor(e,s,0,-.82),false);
   while(s.resume)T.step(s,.105);
  }
  T.act(e,s,"select",e.trueRim,v);T.act(e,s,"dock",null,v);
  push(0,0);push(...S.rotate(T.stops[e.trueStop],0,2.83));
  a.equal(s.room,T.alcove);a.equal(T.act(e,s,"note"),"recovered");
  push(0,0);push(0,-2.50);a.equal(s.room,T.service);
  a.ok(T.linked(e,s,T.service,T.home));
 }
});
