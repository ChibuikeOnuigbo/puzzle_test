"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core");
const {visitDryStairWitnesses}=require("../walk/dry-stair-witnesses");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_DRY_STAIR_PROOF;
async function attempt(b,mode,seed,choices){
 const phone=mode==="touch",legacy=mode==="legacy",key=mode==="keyboard";
 const width=phone?360:1280;
 const p=await b.newPage({viewport:{width,height:phone?790:760},isMobile:phone,hasTouch:phone,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",e=>{if(e.status()>=400)errors.push(e.url());});
 const use=q=>key?q.press("Enter"):phone?q.tap():q.click();
 const hit=async(page,id)=>use(page.locator("#scene-holder>svg #hotspots").locator('[data-hs="'+id+'"]'));
 const wait=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await wait("porch");
  await p.evaluate(({seed,legacy,phone,key})=>{
   Settings.set("master",0);Settings.set("quality",phone?"low":key?"medium":"high");Settings.set("reducedMotion",true);
   State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlags({entered:true,"handoff-filed":true,"office-gallery":{parts:3,tool:true,position:2,bank:0,pulse:true,attention:0,held:false,filed:true}});
   const {e,s}=CornerDeposition.state(seed),face=e.impressions[1];
   s.faces=CornerDeposition.all.find(q=>q[0]===face.front&&q[4]===face.top).slice();
   CornerDeposition.operate(s,e,"paper",e.paper);CornerDeposition.operate(s,e,"press");CornerDeposition.operate(s,e,"keep");
   State.setFlag(CornerDeposition.key,s);
   const E=WitnessLining.edition(seed),route=[E.start,...E.trace.map(v=>v.to)],S=WitnessLining.restore(E,{route});
   WitnessLining.act(S,E,"tension");WitnessLining.act(S,E,"take");State.setFlag(WitnessLining.key,S);
   if(legacy)delete State.get().flags.dryStairWitnessRequired;
   State.setRoom("liningsample");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{seed,legacy,phone,key});
  a.equal(await p.evaluate(()=>DryStairWitnessRoom.pending()),!legacy);
  if(legacy){
   await hit(p,"drystair-entry");await wait("drystairjunction");
   await hit(p,"drystair-to-liningsample");await wait("liningsample");
   a.equal(await p.evaluate(()=>DryStairWitnessRoom.pending()),false);
   console.log("PASS Dry Stair legacy ordinary return");return;
  }
  await visitDryStairWitnesses(p,hit,async(page,name)=>{
   const boxes=await page.locator("#scene-holder>svg > #hotspots [data-hs]").evaluateAll(nodes=>nodes.map(n=>{
    const r=n.getBoundingClientRect();return {key:n.dataset.hs,l:r.left,r:r.right,t:r.top,b:r.bottom};
   }));
   for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
    const a1=boxes[i],b1=boxes[j];
    a.ok(Math.min(a1.r,b1.r)<=Math.max(a1.l,b1.l)||Math.min(a1.b,b1.b)<=Math.max(a1.t,b1.t),a1.key+" overlaps "+b1.key);
   }
   if(out&&(mode==="mouse"||phone)){
    if(!phone)await page.mouse.move(1272,744);
    await page.screenshot({path:out+"/"+name+"-"+width+".png"});
   }
  },choices);
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-continue"));await wait("liningsample");
  const j=await p.evaluate(()=>({r:DryStairWitnessRoom.receipt(),s:State.flag(DryStairWitnesses.key),pending:DryStairWitnessRoom.pending()}));
  a.equal(j.pending,false);a.equal(j.s.first,choices[0]);a.ok(choices.every(c=>j.s[c]));a.ok(j.r.includes(choices[0]==="rail"?"porter held":"Mara was above"));
  a.deepEqual(errors,[]);
  console.log("PASS Dry Stair",mode,choices.join(" then "),"both exits stay open and the first witness survives Continue");
 }finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 await attempt(b,"mouse",3027,["rail","shutter"]);
 await attempt(b,"keyboard",8221,["shutter"]);
 await attempt(b,"touch",6835,["shutter","rail"]);
 await attempt(b,"legacy",1301,[]);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
