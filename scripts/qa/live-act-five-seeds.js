"use strict";
const a=require("node:assert/strict");
const Blind=require("../../src/engine/BlindLanding");
const Nell=require("../../src/engine/NellPassage")(require("../../src/engine/HouseDirector"));
const Lintel=require("../../src/engine/LintelSurvey");
const roundtrip=v=>JSON.parse(JSON.stringify(v));
const steps=(limit,fn)=>{for(let i=0;i<limit;i++)if(fn())return true;return false;};

function blind(seed){
  let s=Blind.fresh();
  const do_=(room,id,value)=>Blind.apply(s,seed,room,id,value);
  const {correct,missing}=Blind.edition(seed),safe=missing==="left"?"right":"left";
  a.equal(do_("landing","shift"),"unready");
  const take=r=>do_(r,r==="left"?"plate":"anchor");
  for(const room of (seed&1?["left","right"]:["right","left"]))take(room);
  a.equal(do_("landing","fit"),"fitted");
  a.equal(do_("landing","turn",(correct+1)%3),"turned");
  a.equal(do_("landing","shift"),"misaligned");
  a.equal(do_("landing","turn",correct),"turned");
  a.equal(do_("landing","look",[missing+"-arch"]),"observed");
  a.equal(do_("landing","shift"),"still-observed");
  a.equal(Blind.graph({...s,selected:true},seed,missing),null);
  a.equal(Blind.graph({...s,selected:true},seed,"landing",{plate:missing}),null);
  s=roundtrip(s);
  a.equal(do_("landing","look",[]),"observed");
  a.equal(do_("landing","shift"),"shifted");
  a.deepEqual(Blind.tells(s,seed,missing),{draft:false,localShadow:false});
  a.deepEqual(Blind.tells(s,seed,safe),{draft:true,localShadow:true});
  a.equal(do_("landing","walk",missing),"missing");
  a.equal(do_(missing,"receipt"),"ignored");
  a.equal(do_(safe,"receipt"),"filed");
  a.ok(Blind.graph(s,seed,safe).reachable(safe).has("stair"));
}

function nell(seed,tallies){
  const {home,hub,work,shelter}=Nell,{real,copy}=Nell.edition(seed);
  let s=Nell.fresh(),at=home;
  const go=r=>{a.ok(Nell.linked(at,r,s),at+" → "+r);at=r;Nell.observe(s,at);};
  const use=id=>{
    const result=Nell.act(s,at,id,seed);
    Nell.observe(s,at);
    return result;
  };
  go(hub);
  for(const room of (seed&2?[work,shelter]:[shelter,work])){
    go(room);a.equal(use(room===work?"film":"frame"),"taken");go(hub);
  }
  go(work);a.equal(use("mount"),"mounted");
  if(s.reverse){a.equal(s.marks&1,0);a.equal(use("turn"),"turned");}
  a.equal(s.marks&1,1);go(hub);
  for(const r of seed&4?[real,copy]:[copy,real]){go(r);go(hub);}
  go(real);a.equal(use("speak"),"met");a.equal(use("screen"),"covered");a.equal(use("escort"),"wait");go(hub);
  a.equal(use("board"),"looked");a.equal(use("select-"+real),"selected");
  for(const expected of ["caught","caught","jammed"])a.equal(use("fold"),expected);
  s=Nell.restore(roundtrip(s),seed);
  a.equal(use("select-"+copy),"selected");a.equal(use("fold"),"held");
  go(shelter);a.equal(use("cover"),"hidden");go(hub);
  a.equal(use("fold"),"folded");
  a.ok(!Nell.linked(hub,copy,s));a.ok(Nell.linked(hub,home,s));
  const before=roundtrip(s.shade);
  if(seed&8){
    go(work);
    a.equal(Nell.tick(s,work,18,false),false,"pause must not reopen the copy");
    a.equal(Nell.tick(s,work,16.9,true),false);
    s=Nell.restore(roundtrip(s),seed);
    a.equal(Nell.tick(s,work,.2,true),true);go(hub);
    tallies.timedReturns++;
  }else{a.equal(use("restore"),"restored");tallies.leverReturns++;}
  a.deepEqual(s.shade,before);
  a.equal(use("board"),"looked");a.equal(use("fold"),"folded");
  go(real);a.equal(use("escort"),"escorted");go(hub);go(work);
  a.equal(use("file"),"filed");go(hub);go(home);
  a.equal(Nell.restore(roundtrip(s),seed).filed,true);
}

function lintel(seed){
  let s=Lintel.fresh(),e=Lintel.agent();
  const use=(id,value)=>Lintel.action(s,e,id,value,seed);
  const go=room=>a.equal(use("travel",room),"entered");
  const detent=Lintel.edition(seed).setting;
  go("bay");a.equal(use("travel","hall"),"closed");
  a.equal(Lintel.sense(s,e,0).frozen,true);
  a.equal(use("cap"),"cap");a.equal(use("wear"),"wear");
  go("recess");a.equal(use("collar"),"collar");a.equal(use("mark"),"mark");
  a.equal(use("hide"),"hidden");a.equal(use("lure"),"muffled");
  a.ok(!Lintel.neighbors(s,"hall").some(q=>q.room==="bypass"));
  go("bay");a.equal(use("fit"),"fit");
  a.equal(use("lamp","dark"),"lamp");
  a.ok(steps(100,()=>Lintel.advance(s,e,.05).recovered),"an exposed player must return to the threshold");
  a.equal(s.room,"threshold");a.ok(s.cap&&s.collar&&s.wear&&s.mark&&s.fitted);
  go("bay");
  const throwKnock=()=>{go("recess");a.equal(use("hide"),"hidden");a.equal(use("lure"),"carried-knock");};
  throwKnock();
  // Pausing must not move the Attendant or finish the lure.
  const frozen=Lintel.store(e);
  for(let i=0;i<20;i++)a.equal(Lintel.advance(s,e,.05,{paused:true}).held,true);
  a.deepEqual(Lintel.store(e),frozen);
  a.ok(steps(100,()=>{Lintel.advance(s,e,.05);return e.room==="bypass";}));
  go("bay");
  for(const expected of ["wrong-angle","wrong-angle","jammed"])a.equal(use("seal",(detent+1)%4),expected);
  s=roundtrip(s);e=Lintel.agent(roundtrip(Lintel.store(e)));
  a.equal(use("seal",detent),"jammed");
  throwKnock();
  a.equal(s.misses,0);
  a.ok(steps(100,()=>{Lintel.advance(s,e,.05);return e.room==="bypass";}));
  go("bay");a.equal(use("seal",detent),"opened");
  go("hall");go("plate");a.equal(use("proof"),"filed");
  go("hall");go("bay");go("threshold");
  a.equal(s.proof,true);
}

function run(seeds,seedStart){
  const rows=[
    ["BlindLanding",blind],["NellPassage",nell],["LintelSurvey",lintel],
  ].map(([name,trial])=>({
    trial,implementation:"src/engine/"+name+".js",seeds,seedStart,passed:0,failed:0,
    browserTrials:0,humanTrials:0,examples:[],tallies:name==="NellPassage"?{timedReturns:0,leverReturns:0}:{},
  }));
  for(let i=0;i<seeds;i++){
    const seed=seedStart+i;
    // Both authored branches may follow Blind Landing in either order.
    for(const row of (seed&1?[rows[0],rows[2],rows[1]]:rows)){
      try{row.trial(seed,row.tallies);row.passed++;}
      catch(error){
        row.failed++;
        if(row.examples.length<5)row.examples.push({seed,message:String(error.message)});
      }
    }
  }
  return rows.map(({trial,...row})=>row);
}
if(require.main===module){
  const args=Object.fromEntries(process.argv.slice(2).map(s=>s.split("=")));
  const seeds=Number(args.seeds??1000),seedStart=Number(args.seedStart??0);
  if(!Number.isSafeInteger(seeds)||seeds<1||seeds>10000||!Number.isSafeInteger(seedStart)||seedStart<0||seedStart+seeds>0x3fffffff){
    console.error("seeds must be 1–10000 with a non-negative bounded seedStart");process.exitCode=2;
  }else{
    const rows=run(seeds,seedStart);console.log(JSON.stringify(rows));
    if(rows.some(x=>x.failed))process.exitCode=1;
  }
}
module.exports={run};
