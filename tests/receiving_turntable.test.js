"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),T=require("../src/engine/ReceivingTurntable");
const stand={x:0,z:-2.46},onDeck={x:.2,z:.1};
function rotate(e,s,sign){a.equal(T.act(e,s,"turn",sign,stand),"turning");let count=0;
 while(s.resume&&count++<20)T.step(s,.043);
 a.ok(!s.resume&&count<20);
}
test("two visible physical observations select one matching dock per edition",()=>{
 for(let n=0;n<999;n++){
   const e=T.pattern(n),s=T.fresh();
   a.equal(e.sockets.filter(b=>b.footprint==="split-wear").length,2);
   a.equal(e.sockets.filter(b=>b.rim===e.trueRim).length,2);
   a.equal(e.sockets.filter(b=>b.rim===e.trueRim&&b.footprint==="split-wear").length,1);
   for(let i=0;i<e.trueStop;i++)rotate(e,s,1);
   a.equal(T.act(e,s,"select",e.trueRim,stand),"picked");
   a.equal(T.act(e,s,"dock",null,stand),"seated");
   a.equal(T.act(e,s,"walk",T.cradle),"walked");
   a.equal(T.act(e,s,"walk",T.alcove),"walked");
   a.equal(T.act(e,s,"note"),"recovered");
   a.equal(T.act(e,s,"walk",T.cradle),"walked");
   a.equal(T.act(e,s,"walk",T.service),"walked");
   a.ok(T.linked(e,s,T.service,T.home));
 }
});
test("a wrong dock or aborted motion preserves ordinary return and can be retried",()=>{
 for(let n=0;n<18;n++){
   const e=T.pattern(n),s=T.fresh();
   for(let i=0;i<=e.trueStop;i++)rotate(e,s,1);
   T.act(e,s,"select",e.sockets[s.stop].rim,stand);
   T.act(e,s,"dock",null,stand);
   a.equal(T.act(e,s,"walk",T.cradle),"walked");
   a.equal(T.act(e,s,"walk",T.alcove),"clear-the-cradle");
   a.equal(T.act(e,s,"undock",null,stand),"clear-the-cradle");
   a.equal(T.act(e,s,"walk",T.service),"walked");
   a.equal(T.act(e,s,"undock",null,onDeck),"out-of-the-sweep");
   a.equal(T.act(e,s,"undock",null,stand),"free");
   const old=T.pose(s);
   a.equal(T.act(e,s,"turn",-1,stand),"turning");
   T.step(s,.12);a.notEqual(T.pose(s),old);
   const again=T.restore(e,s);
   a.equal(T.pose(again),old);
   a.ok(T.linked(e,again,T.service,T.home));
   a.equal(T.restore(e,{room:T.alcove,stop:4,docked:true,spare:"fake"}).room,T.service);
   a.equal(T.act(e,s,"walk",T.home),"walked");
 }
});
test("1,000 randomized recoveries never lose the permanent path",()=>{
 for(let n=0;n<1000;n++){
  let rnd=n+1;const choose=k=>{rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;return (rnd>>>14)%k;};
  const e=T.pattern(n);let s=T.fresh();
  for(let i=0;i<42;i++){
   switch(choose(9)){
    case 0:T.act(e,s,"select",T.rims[choose(3)],stand);break;
    case 1:T.act(e,s,"turn",choose(2)?1:-1,choose(3)?stand:onDeck);break;
    case 2:T.step(s,choose(300)/1000);break;
    case 3:T.act(e,s,"dock",null,stand);break;
    case 4:T.act(e,s,"undock",null,onDeck);break;
    case 5:T.act(e,s,"undock",null,stand);break;
    case 6:T.act(e,s,"walk",T.edges[choose(T.edges.length)]);break;
    case 7:s=T.restore(e,JSON.parse(JSON.stringify(s)));break;
    case 8:T.act(e,s,"note");break;
   }
   a.ok(T.linked(e,s,T.service,T.home));
   if(s.room===T.cradle)a.ok(T.linked(e,s,T.cradle,T.service));
   if(s.room===T.alcove)a.ok(T.linked(e,s,T.alcove,T.cradle));
   if(s.resume)a.ok(!s.chock&&!s.docked&&!T.linked(e,s,T.service,T.cradle));
  }
  s=T.restore(e,s);
  if(s.room===T.alcove)T.act(e,s,"walk",T.cradle);
  if(s.room===T.cradle||s.room===T.home)T.act(e,s,"walk",T.service);
  a.equal(s.room,T.service);
  T.act(e,s,"undock",null,stand);
  for(let i=0;s.stop!==e.trueStop&&i<3;i++)rotate(e,s,1);
  a.equal(s.stop,e.trueStop);
  a.equal(T.act(e,s,"select",e.trueRim,stand),"picked");
  a.equal(T.act(e,s,"dock",null,stand),"seated");
  a.equal(T.act(e,s,"walk",T.cradle),"walked");
  a.equal(T.act(e,s,"walk",T.alcove),"walked");
  T.act(e,s,"note");
  a.ok(s.proof);
 }
});
