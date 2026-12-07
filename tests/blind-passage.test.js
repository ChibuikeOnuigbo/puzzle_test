"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/BlindPassage");
test("the blind passage cannot be entered before the plan; the ordinary exit never traps an occupant",()=>{
 const s=D.safe();
 a.equal(D.act(s,"open",false),"");a.equal(D.link(D.source,D.room,s,false),false);
 a.equal(D.link(D.room,D.source,s,false),true);
 a.equal(D.act(s,"open",true),"panel");a.equal(D.link(D.source,D.room,s,true),true);
 a.equal(D.link(D.room,D.receiver,s,true),false);a.equal(D.act(s,"witness"),"");
 a.equal(D.act(s,"fold"),"swing");
 a.equal(D.link(D.room,D.receiver,s,true),true);a.equal(D.link(D.receiver,D.room,s,true),true);
 a.equal(D.act(s,"witness"),"witness");a.deepEqual(D.safe(s,true),s);
 a.equal(D.safe(s,false).witness,false);a.equal(D.act(s,"fold"),"");
});
