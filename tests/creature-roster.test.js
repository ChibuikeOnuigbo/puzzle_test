"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const file=name=>fs.readFileSync(path.join(root,name),"utf8");
const text=file("docs/CREATURE_ROSTER.md");
const groups=text.split(/^## /m);
const rows=part=>part.split("\n").filter(line=>/^\|\s*[^|\s-][^|]*\|/.test(line)&&!/^\| (Role|Forge archetype) /.test(line));
test("every tracked threat has one unique roster row and references a loaded game file",()=>{
 const roster=rows(groups[0]);
 const label=/\*\*(\d+) tracked playable threat roles\*\*/.exec(groups[0]);
 assert.ok(label);
 assert.equal(roster.length,Number(label[1]));
 const loaded=new Set(["index.html","src/preview/index.html"].flatMap(fileName=>
   [...file(fileName).matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>path.posix.join(path.posix.dirname(fileName),m[1]))));
 const names=new Set();
 for(const entry of roster){
   const [,name,source]=/^\|\s*(.*?)\s*\|\s*\[[^\]]+\]\(\.\.\/([^()]+)\)/.exec(entry)||[];
   assert.ok(name&&source,entry);
   assert.ok(!names.has(name),name);names.add(name);
   assert.ok(fs.existsSync(path.join(root,source)),source);
   assert.ok(loaded.has(source),source+" is not loaded by a production entry");
 }
});
test("the separate Monster Forge inventory covers each original slot once",()=>{
 const forge=groups.find(part=>part.startsWith("Monster Forge input"));
 const table=rows(forge);
 const totals=/\*\*(\d+) archetypes\*\* and produces \*\*(\d+) deterministic forms\*\*/.exec(forge);
 assert.ok(totals);
 assert.equal(table.length,Number(totals[1]));
 const indexes=table.flatMap(row=>row.split("|")[2].trim().split(",").map(Number)).sort((a,b)=>a-b);
 assert.deepEqual(indexes,Array.from({length:Number(totals[2])},(_,i)=>i+1));
 assert.match(groups[1],/rats are non-hostile/i);
});
