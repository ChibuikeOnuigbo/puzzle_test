"use strict";
/* Exercises the production rule module, not a browser or a complete run. */
const a=require("node:assert/strict"),Chime=require("../../src/engine/ServiceChime");
function audit({seeds=1000,seedStart=0}={}){
 a.ok(Number.isSafeInteger(seeds)&&seeds>0&&seeds<=100000);
 a.ok(Number.isSafeInteger(seedStart)&&seedStart>=0);
 const out={scope:"Act I service chime's live JavaScript rules only",implementation:"src/engine/ServiceChime.js",
   seeds,seedStart,passed:0,failed:0,zeroPardon:0,voidRecovered:0,timeoutRecovered:0,safeRoutes:0,retreatReloads:0,
   browserTrials:0,humanTrials:0,syntheticTimingUsedOnlyToExerciseRules:true};
 for(let i=seedStart;i<seedStart+seeds;i++){
  const key=(Math.imul(i+17,1103515245)+12345)>>>0;
  const live=i%3,low=i%4===0,pardon=low?0:20+key%81;
  if(low)out.zeroPardon++;
  try{
   let door=Chime.start(live,pardon);
   const oldClock=door.get().remaining;
   // Complete an actually inactive interval and round-trip its saved clock.
   door.time(60+(key%100),{paused:i%3===0,hidden:i%3===1,help:i%3===2});
   a.equal(door.get().remaining,oldClock);
   door.time(2+key%17);
   const saved=door.save();door=Chime.start(live,pardon,saved);
   a.equal(door.get().remaining,saved.remaining);
   const fake=[0,1,2].filter(slot=>slot!==live),open=[0,1,2].filter(slot=>!door.tells(slot).length);
   a.equal(open.length,1);
   for(const k of fake){
    const marks=new Set(door.tells(k).map(t=>t.channel));
    a.ok(marks.has("light")&&marks.has("motion"));
   }
   const chosen=open[0];
   a.equal(door.choose(chosen,false).reason,"clue-not-filed");
   if(i%11===0){
    a.equal(door.time(door.get().remaining+.4).status,"retry");
    door=Chime.start((live+1)%3,door.pardon());
    out.timeoutRecovered++;
   }else if(i%7===0){
    a.equal(door.choose(fake[key%2],true).reason,"deleted-void");
    door=Chime.start((live+2)%3,door.pardon());out.voidRecovered++;
   }
   const [correct]=[0,1,2].filter(slot=>!door.tells(slot).length);
   a.equal(door.choose(correct,true).status,"retreat");
   a.equal(door.takeCover().status,"retreat");
   a.equal(door.closeLatch(),true);
   if(i%3===0){
    const savedRetreat=door.save();
    door=Chime.start(correct,door.pardon(),savedRetreat);
    a.equal(door.get().remaining,savedRetreat.remaining);a.equal(door.closed(),true);
    out.retreatReloads++;
   }
   a.equal(door.takeCover().status,"escaped");
   out.safeRoutes++;out.passed++;
  }catch(e){
    out.failed++;
    if(!out.firstFailure)out.firstFailure={seed:i,message:e.message};
  }
 }
 return out;
}
if(require.main===module){
 try{
  const args=Object.fromEntries(process.argv.slice(2).map(x=>x.split("=",2)));
  const out=audit({seeds:Number(args.seeds||1000),seedStart:Number(args.seedStart||0)});
  console.log(JSON.stringify(out,null,2));process.exitCode=out.failed?1:0;
 }catch(e){console.error(e.message);process.exitCode=2;}
}
module.exports={audit};
