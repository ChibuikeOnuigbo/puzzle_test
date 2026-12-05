"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/BlindLanding");
test("1,000 editions protect unresolved clues and allow an actual change only out of view",()=>{
 for(let k=0;k<1000;k++){
  const s=m.fresh(),d=m.edition(k),play=(r,id,v)=>m.apply(s,k,r,id,v);
  const safe=["left","right"].find(x=>x!==d.missing);
  a.deepEqual([0,1,2].filter(x=>m.footprint(k,x).overlap),[d.correct]);
  a.equal(m.graph({...s,selected:true},k),null);
  a.equal(play("landing","shift"),"unready");
  a.equal(play("left","plate"),"plate");
  a.equal(play("right","anchor"),"anchor");
  a.equal(play("landing","fit"),"fitted");
  a.equal(play("landing","turn",(d.correct+1)%3),"turned");
  a.equal(play("landing","shift"),"misaligned");
  a.equal(play("landing","turn",d.correct),"turned");
  a.equal(play("landing","look",[d.missing+"-arch"]),"observed");
  a.equal(play("landing","shift"),"still-observed");
  a.equal(m.graph({...s,selected:true},k,d.missing),null);
  a.equal(m.graph({...s,selected:true},k,"landing",{plate:d.missing}),null);
  a.equal(play("landing","look",[safe+"-arch"]),"observed");
  a.equal(play("landing","shift"),"shifted");
  const reloaded=JSON.parse(JSON.stringify(s));
  a.equal(m.graph(reloaded,k).reachable(safe).has("stair"),true);
  a.deepEqual(m.tells(reloaded,k,d.missing),{draft:false,localShadow:false});
  a.deepEqual(m.tells(reloaded,k,safe),{draft:true,localShadow:true});
  a.equal(play("landing","walk",d.missing),"missing");
  a.equal(play("landing","walk",safe),safe);
  a.equal(play(d.missing,"receipt"),"ignored");
  a.equal(play(safe,"receipt"),"filed");
 }
});
test("the rendered false arch omits the physical shadow independently of its hanging ribbon",()=>{
  const {arch,marks}=require("../js/blind-landing-art");
  for(let k=0;k<24;k++){
    const d=m.edition(k),s={...m.fresh(),plate:true,anchor:true,fitted:true,selected:true};
    const real=arch(s,k,d.missing==="left"?"right":"left"), eye=arch(s,k,d.missing);
    a.match(real,/data-contact-shadow/);
    a.match(real,/data-ribbon="drawn"/);
    a.doesNotMatch(eye,/data-contact-shadow/);
    a.match(eye,/data-ribbon="still"/);
    a.match(marks(k,d.correct),/Physical pin alignment/);
  }
});
