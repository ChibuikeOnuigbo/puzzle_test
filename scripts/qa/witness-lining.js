"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core");
const {visitWitnessLining}=require("../walk/witness-lining");
const url=process.env.HOUSE17_QA_URL;
const proof=process.env.HOUSE17_LINING_PROOF;
async function attempt(b,mode,seed){
 const mobile=mode==="touch",legacy=mode==="legacy";
 const p=await b.newPage({viewport:{width:mobile?360:1280,height:mobile?790:760},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("response",e=>{if(e.status()>=400)errors.push(e.url());});
 const use=l=>mode==="key"?l.press("Enter"):mobile?l.tap():l.click();
 const hit=async(page,id)=>use(page.locator("#scene-holder>svg #hotspots").locator('[data-hs="'+id+'"]'));
 const wait=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await wait("porch");
  await p.evaluate(({seed,legacy,mobile})=>{
   State.get().counts.code=String(seed).padStart(4,"0");
   State.setFlags({"handoff-filed":true,"office-gallery":{parts:3,tool:true,position:2,bank:0,pulse:true,attention:0,held:false,filed:true}});
   Settings.set("master",0);Settings.set("quality",mobile?"low":"high");Settings.set("reducedMotion",true);
   const {e,s}=CornerDeposition.state(seed);
   const face=e.impressions[1];s.faces=CornerDeposition.all.find(q=>q[0]===face.front&&q[4]===face.top).slice();
   CornerDeposition.operate(s,e,"paper",e.paper);CornerDeposition.operate(s,e,"press");CornerDeposition.operate(s,e,"keep");
   State.setFlag("entered",true);State.setFlag(CornerDeposition.key,s);if(legacy)State.setFlag("witnessLiningRequired",false);
   State.setRoom("cornerstock");Rooms.render();Game.refreshHUD();
  },{seed,legacy,mobile});
  a.equal(await p.evaluate(()=>WitnessLiningRoom.pending()),!legacy);
  a.equal(await p.locator('[data-hs="lining-entry"]').count(),1,"legacy can still enter voluntarily");
  if(legacy){await hit(p,"corner-to-cornerstudio");await wait("cornerstudio");return;}
  await hit(p,"lining-entry");await wait("lininghoop");
  await hit(p,"lining-tension");a.equal(await p.locator('[data-hs="lining-take"]').count(),0);
  await hit(p,"lining-to-cornerstock");await wait("cornerstock");
  await visitWitnessLining(p,hit,async(page,name)=>{
   const plotted=await page.locator('#scene-holder>svg #hotspots [data-hs]').evaluateAll(nodes=>
    nodes.map(n=>{const r=n.getBoundingClientRect();return {l:r.left,t:r.top,b:r.bottom,r:r.right,w:r.width,h:r.height,key:n.dataset.hs};}));
   for(let i=0;i<plotted.length;i++)for(let j=i+1;j<plotted.length;j++){
    const [a1,b1]=[plotted[i],plotted[j]];
    a.ok(Math.min(a1.r,b1.r)<=Math.max(a1.l,b1.l)||Math.min(a1.b,b1.b)<=Math.max(a1.t,b1.t),a1.key+" overlaps "+b1.key);
   }
   if(proof&&(mobile||mode==="mouse")){
     if(!mobile)await page.mouse.move(1270,746);
     await page.screenshot({path:proof+"/"+name+"-"+(mobile?360:1280)+".png"});
   }
  });
  await p.reload();await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-continue"));await wait("cornerstock");
  a.equal(await p.evaluate(()=>!!WitnessLiningRoom.receipt()&&!WitnessLiningRoom.pending()),true);
  a.deepEqual(errors,[]);
  console.log("PASS Witness Lining",mode,"both faces, unlace, open stairs, six-eyelet repair and saved receipt");
 }finally{await p.close();}
}
(async()=>{
 if(proof)await fs.mkdir(proof,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [mode,seed] of [["mouse",173],["key",228],["touch",897],["legacy",135]])await attempt(b,mode,seed);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
