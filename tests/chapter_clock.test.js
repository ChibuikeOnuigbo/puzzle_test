"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),{runInNewContext}=require("node:vm");
const path=require("node:path");
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
test("every active chapter has a visible, safe save and receipt label",()=>{
 const config=read("js/config.js");
 const block=read("js/core.js").match(/function chapter\(\) \{([\s\S]+?)\n  \}/);
 a.ok(block);
 const runtime=[...block[1].matchAll(/"([A-Z][^"]*)"/g)].map(s=>s[1]);
 a.ok(runtime.length>40);
 const timings=runInNewContext(config+"\nCHAPTER_TIMINGS;");
 a.equal(new Set(timings).size,timings.length);
 for(const name of runtime)a.ok(timings.includes(name),"not preserved: "+name);
});
