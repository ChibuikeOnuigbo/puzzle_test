/* Seeded adversarial audit of two actual room reducers, not a campaign-duration model. */
"use strict";
const a=require("node:assert/strict"),B=require("../../src/engine/BorrowedMinute"),
      W=require("../../src/engine/BorrowedMinuteWalk"),E=require("../../src/engine/EmptyShift");
const rng=seed=>{let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);};
const actsB=["record","play","reset","seal","witness","takefoil"];
const actsE=["left","right","sound","take"];
const positions=Object.keys(B.links);
const choose=(r,arr)=>arr[Math.floor(r()*arr.length)];
const lane=i=>i<0?"l":"r",lever=i=>i<0?"left":"right";
function runAudit(trials=1000){
 if(!Number.isInteger(trials)||trials<1||trials>20000)throw new RangeError("seed count must be 1–20000");
 const r={trials,modeledRooms:2,randomActions:0,continued:0,simulatedSuspensions:0,missedEchoes:0,
   porterCatches:0,borrowedRecovered:0,emptyRecovered:0,nativeCollisionSamples:0,maxPorterRecoveryCasts:0};
 for(let seed=1;seed<=trials;seed++){
   const roll=rng(seed*15919),b=B.session(seed);
   const e=E.session(seed);
   const dt=()=>.012+roll()*.072;
   function advance(f,s,time){
     for(let t=0;t<time;){const h=Math.min(dt(),time-t);f(s,h);t+=h;}
   }
   function walkB(s,target){
     a.ok(B.go(s,target),"fail route "+seed+" "+target);
     for(let i=0;i<4000&&s.legs.length;i++)B.tick(s,dt());
     a.equal(s.at,target,"never reached "+seed+" "+target);
     a.equal(s.legs.length,0);
   }
   for(let x=0;x<112;x++){
     r.randomActions+=2;
     if(roll()<.42)B.go(b,choose(roll,positions));else B.action(b,choose(roll,actsB));
     if(roll()<.38)E.move(e,choose(roll,["home","l","r"]));else E.act(e,choose(roll,actsE));
     const old=e.counts,phase=b.phase,opened=b.open;
     if(roll()<.13){
       const p=[b.time,e.time];B.tick(b,NaN);E.tick(e,0);
       a.deepEqual([b.time,e.time],p);r.simulatedSuspensions++;
     }else{
       B.tick(b,dt());E.tick(e,dt());
     }
     r.porterCatches+=e.counts-old;
     if(phase==="playing"&&b.phase==="ready"&&!opened)r.missedEchoes++;
     a.equal(B.linked(B.room,B.home,false),true);a.equal(E.linked(E.room,E.home,false),true);
     a.ok(Number.isFinite(e.watch.position.x)&&Number.isFinite(e.watch.position.z));
     a.ok(e.watch.position.z>=1.27,"the porter reached the fixed shelter");
     a.ok(Math.abs(e.watch.position.x)>=.62||e.watch.position.z>=3.41,"the porter crossed the solid partition");
   }
   const restoredFoil=B.session(seed,b.saved),restoredSheet=E.session(seed,{filed:e.filed});
   a.equal(restoredFoil.phase,"idle");a.equal(restoredFoil.saved.foil,b.saved.foil);
   a.equal(restoredSheet.where,"home");a.equal(restoredSheet.filed,e.filed);
   r.continued+=2;
   if(!b.saved.filed){
     if(!b.open){
       walkB(b,"desk");B.action(b,"reset");
       if(!b.saved.foil){walkB(b,"foil");a.equal(B.action(b,"takefoil"),"foil");walkB(b,"desk");}
       a.equal(B.action(b,"record"),"recording");
       walkB(b,b.e.echo);advance(B.tick,b,1.65+roll()*1.32);
       a.equal(B.action(b,"seal"),"sealed");walkB(b,"desk");
       // Check at least one intentionally emptied playback per trial; the foil stays ready.
       a.equal(B.action(b,"play"),"playing");
       advance(B.tick,b,B.limit+.4);a.equal(b.phase,"ready");r.missedEchoes++;
       a.equal(B.action(b,"play"),"playing");walkB(b,b.e.live);advance(B.tick,b,1.3);
       a.ok(b.open,"the recorded and live span did not release in seed "+seed);
     }
     walkB(b,"pocket");a.equal(B.action(b,"witness"),"witness");
   }
   r.borrowedRecovered++;
   a.ok(B.session(seed,b.saved).open);r.continued++;
   if(!e.filed){
     // Alternate causes receive half of the directed catch probes.
     if(seed%2===0){
       E.move(e,"home");advance(E.tick,e,3.40);E.act(e,lever(e.e));E.act(e,"sound");
       advance(E.tick,e,4.8);E.move(e,lane(e.e));const old=e.counts;advance(E.tick,e,3.05);
       r.porterCatches+=e.counts-old;
     }
     let casts=0;
     for(;casts<3&&!e.filed;casts++){
       E.move(e,"home");advance(E.tick,e,3.3);
       a.ok(E.cover(e)&&e.where==="home"&&!e.legs.length,"could not reach shelter in seed "+seed);
       a.equal(E.act(e,lever(-e.e)),"set");
       a.equal(E.act(e,"sound"),"sound");
       E.move(e,lane(e.e));
       for(let t=0;t<8.1&&!e.filed;t+=.11){
         advance(E.tick,e,.11);E.act(e,"take");
       }
     }
     r.maxPorterRecoveryCasts=Math.max(r.maxPorterRecoveryCasts,casts);
     a.ok(e.filed,"no bounded in-room retry in seed "+seed);
   }
   a.ok(E.session(seed,{filed:e.filed}).filed);r.emptyRecovered++;r.continued++;
   const v=W.entry(),native=B.session(seed);native.p={x:v.x,z:v.z};
   for(let m=0;m<39;m++){
     const previous={...v},h=dt();
     W.move(native,v,{forward:roll()*2-1,strafe:roll()*2-1,turn:(roll()-.5)*.7,pitch:(roll()-.5)*.4},h);
     a.ok(W.fit(v.x,v.z),"invalid native position at seed "+seed);
     a.ok(Math.hypot(v.x-previous.x,v.z-previous.z)<=B.speed*h+.01);
     B.tick(native,h,v);
     a.ok(Math.hypot(native.p.x-v.x,native.p.z-v.z)<1e-7);
     r.nativeCollisionSamples++;
   }
 }
 return r;
}
if(require.main===module)console.log(JSON.stringify(runAudit(process.argv[2]===undefined?1000:Number(process.argv[2])),null,2));
module.exports={runAudit};
