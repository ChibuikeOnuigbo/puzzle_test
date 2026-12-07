"use strict";
const {execFileSync}=require("node:child_process");
const {createHash}=require("node:crypto");
const runtime=["index.html","css","js","src","assets","art"];
const digest=bytes=>createHash("sha256").update(bytes).digest("hex");
function git(root,...args){
  return execFileSync("git",args,{cwd:root,encoding:"utf8",maxBuffer:8*1024*1024});
}
function readSource(root){
  if(git(root,"status","--porcelain=v1","--untracked-files=all","--",...runtime))
    throw new Error("The guided replay requires committed runtime files; commit or stash edits before recording.");
  const [commit,tree]=git(root,"rev-parse","HEAD","HEAD^{tree}").trim().split("\n");
  return {commit,tree};
}
function createGuidedSource(root,base){
  const start=readSource(root),origin=new URL(base);
  const prefix=new URL(".",origin).pathname;
  const tracked=new Set(git(root,"ls-tree","--name-only","-r","-z",start.commit,"--",...runtime).split("\0").filter(Boolean));
  const pending=new Set(),verified=new Map(),faults=new Set(),expected=new Map();
  function observe(response){
    const type=response.request().resourceType(),url=new URL(response.url());
    if(!["document","script","stylesheet"].includes(type)||url.origin!==origin.origin)return;
    if(response.status()>=300&&response.status()<400)return;
    if(!url.pathname.startsWith(prefix)){faults.add("Unexpected runtime path: "+url.pathname);return;}
    let file;
    try{file=decodeURIComponent(url.pathname.slice(prefix.length));}
    catch{faults.add("Invalid runtime path: "+url.pathname);return;}
    if(!file||file.endsWith("/"))file+="index.html";
    if(!tracked.has(file)){
      faults.add("Served runtime file is not committed: "+file);return;
    }
    const task=(async()=>{
      try{
        if(!response.ok())throw Error("HTTP "+response.status());
        const server=digest(await response.body());
        if(!expected.has(file))expected.set(file,digest(execFileSync("git",["cat-file","blob",start.commit+":"+file],{cwd:root,maxBuffer:8*1024*1024})));
        if(server!==expected.get(file))throw Error("response bytes do not match the checkout");
        if(verified.has(file)&&verified.get(file)!==server)throw Error("response changed during the run");
        verified.set(file,server);
      }catch(e){faults.add(file+": "+e.message);}
    })();
    pending.add(task);
    task.finally(()=>pending.delete(task));
  }
  async function finish(){
    await Promise.all([...pending]);
    const end=readSource(root);
    if(end.commit!==start.commit||end.tree!==start.tree)throw Error("Repository changed during the guided replay; no receipt was emitted.");
    if(faults.size)throw Error("Guided replay served different runtime files: "+[...faults].join("; "));
    if(!verified.has("index.html")||![...verified.keys()].some(k=>k.startsWith("js/")))
      throw Error("Guided replay did not verify the game entry and any script bytes.");
    const manifest=[...verified].sort(([a],[b])=>a<b?-1:a>b?1:0);
    return {...start,sourceCheck:{scope:"same-origin HTML, CSS and JavaScript responses observed in the replay; Git runtime clean at start and finish",
      verifiedResponses:manifest.length,sha256:digest(JSON.stringify(manifest))}};
  }
  return {observe,finish};
}
module.exports={createGuidedSource,readSource};
