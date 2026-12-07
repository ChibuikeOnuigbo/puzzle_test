"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/DressersDouble");

test("all 1,000 editions allow exactly one intact transfer and never trap the player",()=>{
 for(let seed=0;seed<1000;seed++){
   const e=D.edition(seed),winners=[];
   for(let high=0;high<D.N;high++)for(let low=0;low<D.N;low++)for(const reverse of [false,true]){
     const s={...D.fresh(),high,low,reverse};
     a.equal(D.act(s,e,D.hub,"feed"),"look");
     a.equal(D.act(s,e,D.hub,"take"),"ignore");
     a.ok(D.visit(s,D.hub,D.upperRoom,true)&&D.visit(s,D.upperRoom,D.hub,true));
     a.equal(D.act(s,e,D.hub,"feed"),"look");
     a.ok(D.visit(s,D.hub,D.lowerRoom,true)&&D.visit(s,D.lowerRoom,D.hub,true));
     const result=D.act(s,e,D.hub,"feed");
     if(result==="intact"){
       winners.push({high,low,reverse});
       a.equal(D.act(s,e,D.hub,"take"),"filed");
       a.equal(D.restore(s,e).filed,true);
     }else{
       a.ok(D.failed.includes(result));
       a.equal(D.restore(s,e).tray,result);
       a.equal(D.act(s,e,D.hub,"take"),"ignore");
       a.equal(D.act(s,e,D.hub,"clear"),"cleared");
     }
     a.equal(D.linked(D.hub,D.home,false),true);
     a.equal(D.linked(D.home,D.hub,false),false);
   }
   a.deepEqual(winners,[D.relief(e)]);
 }
});
test("cam geometry and exact follower heights agree at all stops, front or reverse",()=>{
 for(const profile of [D.upper,D.lower])for(let stop=0;stop<D.N;stop++)
   for(let shift=0;shift<D.N;shift++)for(const reverse of [false,true]){
     const front=-D.angle(stop,shift,reverse)*D.N/(2*Math.PI);
     a.equal(D.profileAt(profile,Math.round(front),reverse),D.at(profile,stop,shift,reverse));
     a.equal(D.height(profile,stop,shift,reverse),D.at(profile,stop,shift,reverse));
   }
});
test("corrupt or partial saves cannot claim untouched proof; both observation orders work",()=>{
 const e=D.edition(7),s={...D.fresh(),...D.relief(e)};
 a.equal(D.restore({...s,seen:2,tray:"intact",filed:true},e).filed,false);
 a.equal(D.restore({...s,seen:3,reverse:!s.reverse,tray:"intact",filed:true},e).tray,"empty");
 D.visit(s,D.hub,D.lowerRoom,true);D.visit(s,D.hub,D.upperRoom,true);
 a.equal(D.act(s,e,D.hub,"feed"),"intact");
 a.equal(D.act(s,e,D.lowerRoom,"take"),"ignore");
});
