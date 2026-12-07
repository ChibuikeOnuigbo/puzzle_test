"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const get=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
const cfg=get("js/config.js").split("/* Per-room presentation config")[0];
const {chapters,wings}=vm.runInNewContext(cfg+"\n({chapters:CHAPTER_TIMINGS,wings:WING_TIMING_NAMES});");
test("each runtime chapter label is recognized by save load and end export",()=>{
 const values=Array.from(chapters);
 assert.equal(new Set(values).size,values.length,"no duplicate export rows");
 const body=get("js/core.js").split("  function chapter() {")[1].split("\n  function ")[0];
 const labels=[...body.matchAll(/return ([^;]*);/g)].flatMap(r=>[...r[1].matchAll(/"([^"]+)"/g)].map(m=>m[1]));
 assert.ok(labels.length>50,"this check covers actual named chapter resolver branches");
 for(const name of [...labels,...Object.values(wings)])assert.ok(values.includes(name),"missing save/export label: "+name);
 assert.notEqual(wings.annex,wings.returning);
 assert.notEqual(wings.dream,wings.ward);
});
