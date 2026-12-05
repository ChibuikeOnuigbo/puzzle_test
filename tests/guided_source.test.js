"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const git=require("node:child_process").execFileSync;
const {createGuidedSource,readSource}=require("../scripts/qa/guided-source");
const base="http://127.0.0.1:3333/game/";
const response=(name,bytes,type=name.endsWith(".js")?"script":"document")=>({
  url:()=>base+name,request:()=>({resourceType:()=>type}),status:()=>200,ok:()=>true,body:async()=>Buffer.from(bytes),
});
function fixture(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"house-guided-source-"));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const cmd=(...args)=>git("git",args,{cwd:root,stdio:"ignore"});
  cmd("init","-q");cmd("config","user.name","QA");cmd("config","user.email","qa@example.invalid");
  fs.mkdirSync(path.join(root,"js"));
  fs.writeFileSync(path.join(root,"index.html"),"<html>game</html>");
  fs.writeFileSync(path.join(root,"js","main.js"),"'use strict';");
  cmd("add","-A");cmd("commit","-qm","fixture");
  return {root,cmd};
}
const serveGood=guard=>{guard.observe(response("","<html>game</html>"));guard.observe(response("js/main.js","'use strict';"));};
test("verified responses attest a stable tracked checkout",async t=>{
  const {root}=fixture(t),g=createGuidedSource(root,base);
  serveGood(g);
  const result=await g.finish();
  assert.deepEqual({commit:result.commit,tree:result.tree},readSource(root));
  assert.match(result.sourceCheck.sha256,/^[a-f\d]{64}$/);assert.equal(result.sourceCheck.verifiedResponses,2);
});
test("mismatched deployed JS and unknown files cannot receive a receipt",async t=>{
  const {root}=fixture(t),g=createGuidedSource(root,base);
  serveGood(g);
  g.observe(response("js/main.js","old bundle"));g.observe(response("js/obsolete.js","old legacy file"));
  await assert.rejects(g.finish(),/js\/main.js: response bytes do not match/);
});
test("changes to HEAD or on-disk runtime cannot be mislabeled",async t=>{
  const {root,cmd}=fixture(t),g=createGuidedSource(root,base);
  serveGood(g);
  fs.writeFileSync(path.join(root,"note.txt"),"new commit");
  cmd("add","-A");cmd("commit","-qm","after");
  await assert.rejects(g.finish(),/Repository changed/);
  const second=createGuidedSource(root,base);serveGood(second);
  fs.writeFileSync(path.join(root,"js","main.js"),"new edit");
  await assert.rejects(second.finish(),/committed runtime files/);
  cmd("checkout","--","js/main.js");
  fs.writeFileSync(path.join(root,"js","extra.js"),"untracked");
  assert.throws(()=>createGuidedSource(root,base),/committed runtime files/);
});
test("transient server edits do not match a pinned Git blob",async t=>{
  const {root}=fixture(t),g=createGuidedSource(root,base);
  fs.writeFileSync(path.join(root,"js","main.js"),"modified mid-run");
  g.observe(response("","<html>game</html>"));
  g.observe(response("js/main.js","modified mid-run"));
  await new Promise(resolve=>setImmediate(resolve));
  fs.writeFileSync(path.join(root,"js","main.js"),"'use strict';");
  await assert.rejects(g.finish(),/response bytes do not match/);
});
