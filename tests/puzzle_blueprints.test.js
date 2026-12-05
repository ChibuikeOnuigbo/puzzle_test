"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const dir=path.join(__dirname,"../docs/puzzles");
const compact=s=>s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const used=new Set(),chainKeys=new Set();
test("all 16 written blueprint batches carry distinct named 3–5-step designs",()=>{
 for(const [label,max,letter] of [["core",300,"C"],["bonus",100,"B"]]){
  const names=fs.readdirSync(dir).filter(f=>f.startsWith(label+"-")&&f.endsWith(".md")).sort();
  a.equal(names.length,max/25);
  const ids=[];
  for(const file of names){
   const markdown=fs.readFileSync(path.join(dir,file),"utf8");
   const heads=[...markdown.matchAll(/^## ([CB]\d{3}) · (.+)$/gm)];
   a.equal(heads.length,25,file);
   for(const [i,head] of heads.entries()){
    const [,id,title]=head;ids.push(id);
    a.ok(!used.has(compact(title)),id+" has a repeated title");used.add(compact(title));
    const text=markdown.slice(head.index,heads[i+1]?.index??markdown.length);
    for(const name of ["Location","Setup / description","Clues needed","Reward"]){
      const row=text.split("\n").find(line=>line.startsWith("- **"+name+":** "));
      a.ok(row&&row.length>name.length+9,id+" is missing "+name);
    }
    a.ok(text.includes("- **Step-by-step solution:**"),id+" has no solution section");
    const items=[...text.matchAll(/^  ([1-9])\. (.{12,})$/gm)];
    a.ok(items.length>=3&&items.length<=5,id+" needs 3–5 written actions");
    a.deepEqual(items.map((m)=>Number(m[1])),items.map((m,i)=>i+1),id+" action sequence");
    const chain=items.map(r=>compact(r[2])).join(" | ");
    a.ok(!chainKeys.has(chain),id+" duplicates another whole solution");chainKeys.add(chain);
   }
  }
  a.deepEqual(ids,Array.from({length:max},(_,i)=>letter+String(i+1).padStart(3,"0")));
 }
});
