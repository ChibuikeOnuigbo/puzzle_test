"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/SurveyUnderprint");
const options=[0,1,2],finish=t=>{let result="";for(let i=0;i<20&&t.flow;i++)result=F.tick(t,.064);return result;};
test("all 24 underprints have one continuous route and safe recovery from all cylinder configurations",()=>{
  const patterns=new Set();
  for(let seed=0;seed<24;seed++){
    const t=F.session(seed),e=t.e,hits=[];
    patterns.add(JSON.stringify([e.start,e.proof]));
    for(const a0 of options)for(const a1 of options)for(const a2 of options){
      const positions=[a0,a1,a2],v=F.session(seed,{positions});
      const {path,miss}=F.read(v);
      a.equal(F.act(v,"take"),"");
      a.equal(F.act(v,"trace"),"flow");
      a.equal(F.act(v,"1"),"");
      const done=finish(v);
      if(miss<0){
        hits.push(positions);a.equal(done,"opened");a.equal(F.act(v,"take"),"filed");
        a.equal(F.session(seed,v.s).s.filed,true);
      }else{
        a.equal(done,"miss");a.equal(v.mark.progress,miss+1);a.deepEqual(v.mark.path,path);
        a.deepEqual(v.s.positions,positions);
        a.equal(F.session(seed,{positions,opened:true,filed:true}).s.filed,false);
        for(let i=0;i<3;i++){
          for(let n=0;n<3&&F.read(v).path[i+1]!==e.proof[i];n++)F.act(v,String(i));
          a.equal(F.read(v).path[i+1],e.proof[i]);
        }
        a.equal(F.act(v,"trace"),"flow");a.equal(finish(v),"opened");
      }
    }
    a.equal(hits.length,1);a.ok(hits[0].every(Boolean));
  }
  a.equal(patterns.size,24);
});
test("ordinary return survives a missing prerequisite, interrupted trace and corrupt save",()=>{
  a.equal(F.linked(F.home,F.room,false),false);
  a.ok(F.linked(F.home,F.room,true));a.ok(F.linked(F.room,F.home,false));
  const t=F.session(100,{"positions":[null,9,"1"],filed:true});
  a.deepEqual(t.s.positions,[0,0,0]);
  F.act(t,"trace");F.tick(t,.02);
  a.equal(F.session(100,t.s).mark,null);
  a.deepEqual(F.session(100,t.s).s,t.s);
});
