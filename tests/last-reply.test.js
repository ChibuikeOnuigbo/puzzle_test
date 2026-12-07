"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),L=require("../src/engine/LastReply");
test("only the responsive tube goes quiet when capped in every edition",()=>{
 const shapes=new Set();
 for(let n=0;n<1000;n++){
   const e=L.edition(n),ids=[0,1,2];
   a.deepEqual(ids.filter(i=>L.trace(e,i,true).length===0),[e.live]);
   a.deepEqual(L.trace(e,e.live,false),L.trace(e,e.repeat,false));
   a.deepEqual(L.trace(e,e.repeat,false),L.trace(e,e.repeat,true));
   a.notDeepEqual(L.trace(e,ids.find(i=>i!==e.live&&i!==e.repeat),false),e.reply);
   shapes.add(e.live+"/"+e.repeat);
 }
 a.equal(shapes.size,6);
});
test("a silent mouth cannot be filed before a controlled comparison and open press",()=>{
 const e=L.edition(659),s=L.fresh(),r=L.room;
 const act=(kind,id)=>L.act(s,e,r,kind,id);
 a.equal(L.act(s,e,"turnedplace","line",e.live),"ignore");
 a.equal(act("take"),"ignore");
 act("line",e.repeat);act("hear");act("pad");act("hear");
 a.equal(act("press"),"capped");
 act("pad");a.equal(act("press"),"paper");a.equal(s.press,false);
 act("line",e.live);a.equal(act("press"),"untested");
 act("hear");act("pad");act("hear");
 a.equal(act("press"),"capped");a.deepEqual(L.restore(s,e),s);
 a.equal(L.restore({...s,press:true,filed:true},e).filed,false);
 act("pad");a.equal(act("press"),"pressed");a.deepEqual(L.restore(s,e),s);
 a.equal(act("take"),"filed");a.deepEqual(L.restore(s,e),s);
 a.equal(act("take"),"ignore");
 a.equal(L.restore({line:e.live,heard:-1,press:true,filed:true},e).filed,false);
});
