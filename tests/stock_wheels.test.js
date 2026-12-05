"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),{wrap,wheelValue,markup}=require("../js/stock-wheels");
test("Detents rotate forward/backward and reliably wrap",()=>{
 for(let n=0;n<10;n++){
  a.equal(wheelValue(n,-16),n);
  a.equal(wheelValue(n,16),n);
  a.equal(wheelValue(n,-17),wrap(n+1));
  a.equal(wheelValue(n,34),wrap(n-2));
  a.equal(wheelValue(n,-170),n);
 }
});
test("Stock lock presents four independent controls and a physical latch",()=>{
 const html=markup(4);
 a.equal((html.match(/role="spinbutton"/g)||[]).length,4);
 a.match(html,/stock-latch/);
 a.match(html,/Type code/);
});
