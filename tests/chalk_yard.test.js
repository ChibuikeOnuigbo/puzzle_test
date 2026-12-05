"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const {layout,safe}=require("../js/chalk-yard");
test("each edition has exactly one crossing with two intact bearings",()=>{
  for(let id=-500;id<500;id++){
    const bits=layout(id),valid=bits.map((_,i)=>safe(bits,i));
    a.equal(valid.filter(Boolean).length,1);
    a.equal(bits.filter(p=>p.nearOK&&!p.farOK).length,1);
    a.equal(bits.filter(p=>!p.nearOK&&p.farOK).length,1);
    for(const v of [undefined,null,false,true,3,-1,1.3,"0",Infinity])a.equal(safe(bits,v),false);
  }
});
test("both kinds of broken support occur in each alternate arrangement",()=>{
  for(let i=0;i<3;i++)a.notDeepEqual(layout(i),layout(i+3));
});
