/* Opt-in blind playtest: isolated save, local-only receipt, no tracking upload. */
"use strict";
const FirstPlay=(()=>{
 const opted=new URLSearchParams(location.search).get("playtest")==="first";
 if(opted)GAME_CONFIG.saveKey+="__first_play";
 const build=FirstPlayActivity.version;
 let cached=null;
 const hex=buffer=>Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,"0")).join("");
 const stamp=()=>new Date().toISOString();
 const fresh=()=>({runId:crypto.randomUUID?crypto.randomUUID():hex(crypto.getRandomValues(new Uint8Array(16))),
   startedAt:stamp(),finishedAt:null,build,activity:FirstPlayActivity.fresh()});
 function sameOriginFiles(){
   const root=new URL("./",location.href), files=new Set(["index.html"]);
   for(const el of document.querySelectorAll("script[src],link[rel=stylesheet][href]")){
     const u=new URL(el.getAttribute("src")||el.getAttribute("href"),root);
     if(u.origin!==root.origin||!u.href.startsWith(root.href))continue;
     files.add(u.pathname.slice(root.pathname.length));
   }
   return [...files].sort();
 }
 async function fingerprint(){
   if(!crypto.subtle)return null;
   try{
     const root=new URL("./",location.href);
     const encoded=new TextEncoder();
     const files=await Promise.all(sameOriginFiles().map(async path=>{
       const res=await fetch(new URL(path,root),{cache:"no-store",credentials:"same-origin"});
       if(!res.ok)throw Error("A build resource is unavailable");
       const data=await res.arrayBuffer();
       return path+" "+hex(await crypto.subtle.digest("SHA-256",data));
     }));
     return hex(await crypto.subtle.digest("SHA-256",encoded.encode(files.join("\n"))));
   }catch{return null;}
 }
 const warm=()=>cached??=(fingerprint());
 const session=()=>State.flag("first-play-local");
 function start(){
   if(!opted)return;
   const run=fresh();State.setFlag("first-play-local",run);
   // Capture the build when this play begins. A refresh must not silently
   // replace a prior build marker with whatever files happen to be served.
   warm().then(hash=>{
     const live=session();
     if(live?.runId===run.runId&&live.runtimeAtStart===undefined)
       State.setFlag("first-play-local",{...live,runtimeAtStart:hash});
   });
 }
 function finish(){
   const run=session();if(!opted||!run||run.finishedAt)return;
   State.setFlag("first-play-local",{...run,finishedAt:stamp()});
 }
 function init(){
   if(!opted)return;
   const standard=document.getElementById("btn-new");
   standard.hidden=true;
   const start=document.getElementById("btn-full-survey");
   start.textContent="Start first-play test";
   const note=document.createElement("p");note.className="first-play-note";
   note.textContent="Separate save. Nothing uploads. Time after 90 seconds without input is excluded from the activity estimate. Pause for breaks or to download progress.";
   start.parentElement.before(note);
   warm();
 }
 async function receipt(played,confirmed){
   const run=session();
   if(!opted||!run||!confirmed)return null;
   const endHash=await fingerprint();
   return {...played,format:2,playtestMode:"self-attested-first-play",attestedFirstPlay:true,
     attestNoOutsideSolutions:true,build:run.build,runId:run.runId,startedAt:run.startedAt,finishedAt:run.finishedAt,
     ...(run.build===build?{activity:FirstPlayActivity.snapshot(run.activity)}:{}),
     runtimeAtStart:session()?.runtimeAtStart??run.runtimeAtStart??null,runtimeAtFinish:endHash,
     route:played.ending==="remember"&&played.destination==="register"&&played.checksFiled.closing===3?"public-remember":
       (played.ending==="remember"?"remember-other":"erase")};
 }
 async function checkpoint(played,chapter){
   const run=session();
   if(!opted||!run||run.finishedAt||played.mode!=="full-survey")return null;
   const capturedAt=stamp(),activity=FirstPlayActivity.snapshot(run.activity);
   const runtimeAtCapture=await fingerprint(),live=session();
   if(live?.runId!==run.runId||live.finishedAt)return null;
   return {...played,format:3,playtestMode:"first-play-checkpoint",route:"in-progress",
     build:run.build,runId:run.runId,startedAt:run.startedAt,capturedAt,chapter,
     ...(run.build===build?{activity}:{}),
     runtimeAtStart:live.runtimeAtStart??null,runtimeAtCapture};
 }
 return {opted,start,finish,init,session,receipt,checkpoint};
})();
