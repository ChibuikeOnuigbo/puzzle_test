"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/MileOfRain");
test("both weather directions and all supported tread heights always offer recovery and a return",()=>{
 for(let seed=0;seed<1000;seed++){
  const s=m.fresh(),p=(k,v)=>m.action(s,k,v,seed),ed=m.edition(seed);
  const fake=ed.correct==="west"?"east":"west", correct={side:ed.correct,height:ed.height};
  a.equal(p("route",correct),"unready");
  p("move","workshop");p("scoop");p("move","gallery");p("move","gutter");p("float");p("crest");p("move","gallery");
  p("move","west");p("drop");p("move","gallery");p("move","workshop");p("fit");p("move","gallery");
  a.equal(p("route",{side:fake,height:ed.height}),"splashed");
  a.equal(p("route",correct),"drain-first");
  p("move","workshop");a.equal(p("drain"),"cover-first");p("cover");a.equal(p("drain"),"drained");p("move","gallery");
  a.equal(p("route",correct),"crossing");
  p("move",fake);a.equal(p("move","basin"),"closed");p("move","gallery");p("move",ed.correct);
  a.equal(p("move","basin"),"arrived");a.equal(p("move","archive"),"arrived");a.equal(p("proof"),"filed");
  p("move","basin");p("move",ed.correct);p("move","gallery");p("move","workshop");p("drain");
  a.equal(p("move","basin"),"arrived");a.equal(p("move","workshop"),"arrived");a.equal(p("move","gallery"),"arrived");
  p("move","gutter");a.equal(p("watermark"),"saved");
 }
});
