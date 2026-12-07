"use strict";
const assert=require("node:assert/strict"), {chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const out=process.env.HOUSE17_SURFACE_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function trial(b,q,touch){
 const p=await b.newPage({viewport:{width:touch?360:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const bad=[],loaded=new Set();
 p.on("pageerror",e=>bad.push(e.message));
 p.on("response",r=>{if(/\/surface-traces\//.test(r.url())){loaded.add(r.url());if(!r.ok())bad.push(r.status()+": "+r.url());}});
 const use=l=>l[touch?"tap":"click"]();
 await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
 await use(p.locator("#btn-full-survey"));
 await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
 const go=async room=>p.evaluate(({room,q})=>{
  Settings.set("quality",q);Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
  State.setFlag("entered");State.setRoom(room);Dialogue.clear();Rooms.render();Game.refreshHUD();
 },{room,q});
 const save=()=>p.evaluate(()=>JSON.stringify([State.get().flags,State.get().investigation,State.get().counts,State.get().inventory]));
 const press=p.locator('#hotspots [data-hs="surface-trace"]');
 const floor=p.locator("#v-surface-trace");
 const re=/glass broke|swept this|dry strip|smelled of wet paper/;
 try{
   for(const room of ["reelbooth","reelbay","dryingservice","rainarchive"]){
     await go(room);assert.equal(await floor.getAttribute("data-surface-trace"),room);
     const order=await floor.evaluate(n=>!!(n.compareDocumentPosition(n.ownerSVGElement.querySelector("g#layer-front"))&Node.DOCUMENT_POSITION_FOLLOWING));
     assert.ok(order,"the floor art stays behind the front atmosphere");
     assert.equal(await press.count(),1,room+" does not overlap a puzzle hotspot");
     assert.equal(await floor.locator("image").count(),q==="low"?0:1);
     if(out&&q==="high")await p.screenshot({path:out+"/"+room+"-clean.png"});
     const before=await save();
     if(!touch&&room==="reelbooth"){await press.focus();await p.keyboard.press("Enter");}
     else await use(press);
     const say=p.locator("#dialogue-text");await say.filter({hasText:re}).waitFor();
     assert.equal(await save(),before,"inspection never changes gameplay state");
     if(out&&(q==="high"||room==="rainarchive"))await p.screenshot({path:out+"/"+room+"-"+q+".png"});
   }
   await go("kitchen");assert.equal(await press.count(),0);
   if(q!=="low")assert.ok([...loaded].some(u=>u.endsWith("recovery-"+q+".webp")));
   else assert.equal(loaded.size,0,"no texture requests at Low");
   assert.deepEqual(bad,[]);console.log("PASS",q,touch?"touch":"mouse and keyboard","four rooms, no puzzle input and correct assets");
 }finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [q,t] of [["high",false],["medium",false],["low",true]])await trial(b,q,t);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
