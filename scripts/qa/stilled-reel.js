"use strict";
const {chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises"),a=require("node:assert/strict");
const {verify}=require("../../src/engine/DoorwayFit");
const base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_REEL_PROOF;
async function run(b,mobile,edition,quality=mobile?"low":"high"){
 const width=mobile?360:1280,page=await b.newPage({viewport:{width,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
 const error=[];page.on("pageerror",e=>error.push(e.message));page.on("console",e=>{if(e.type()==="error")error.push(e.text());});page.on("response",r=>{if(r.status()>=400)error.push(r.status()+" "+r.url());});
 const click=l=>mobile?l.tap():l.press("Enter");
 const spot=id=>page.locator('#hotspots [data-hs="reel-'+id+'"]');
 const use=id=>click(spot(id));
 const ready=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await use(id);await ready(r);};
 const frame=()=>page.locator("[data-reel-frame]").getAttribute("data-reel-frame");
 const pos=()=>page.locator("[data-reel-position]").getAttribute("data-reel-position");
 const shot=async label=>{if(out){
   await page.locator("#stage").focus();
   await page.screenshot({path:out+"/"+label+"-"+width+"-"+quality+".png",animations:"disabled"});
 }};
 try{
   await page.goto(base);await page.locator("#loader").waitFor({state:"hidden"});await click(page.locator("#btn-full-survey"));
   await page.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await page.evaluate(({n,quality})=>{
     for(const [k,v] of Object.entries({master:0,quality,reducedMotion:true,fog:false,tiredness:false}))Settings.set(k,v);
     State.get().counts.code=String(n).padStart(4,"0");
     State.setFlag("entered");State.setFlag("mile-of-rain",{proof:true});
     State.setFlag("transom-watch",{opened:true,proof:false});
     State.setRoom("transomsill");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{n:edition,quality});
   a.equal(await spot("enter").count(),0);
   await click(page.locator('#hotspots [data-hs="transom-proof"]'));
   await go("enter","reelbooth");
   const frames=await page.locator('[data-stilled-reel] [data-wall-frame]').evaluateAll(els=>els.map(e=>e.dataset.wallFrame.split(",").map(Number)));
   a.equal(frames.length,2);
   for(const [x,y,w,h] of frames)a.deepEqual(verify({x,y,width:w,height:h},{left:132,top:85,right:1148,floor:497}),[]);
   a.equal(await page.locator('[id="reel-metal"]').count(),mobile?0:1);
   const cast=page.locator('pattern#reel-cast-iron image');
   a.equal(await cast.count(),quality==="low"?0:1);
   if(quality!=="low")a.equal(await cast.getAttribute("href"),"art/reel-cabinet/cast-iron-"+quality+".webp");
   a.equal(await page.locator('[data-fixture="reel-lamp"]').count(),1);
   a.equal(await page.locator("[data-reel-vacuum-shell]").count(),1);
   a.equal(await page.locator("[data-reel-vents]").count(),1);
   a.equal(await page.locator("[data-reel-casing-wear]").count(),mobile?0:1);
   a.equal(await page.locator("[data-reel-table-spill]").getAttribute("pointer-events"),"none");
   a.equal(await page.locator("[data-reel-optical-layer]").getAttribute("clip-path"),"url(#reel-vacuum-clip)");
   a.equal(await page.locator("[data-reel-specular]").count(),mobile?0:1);
   a.equal(await page.locator("[data-reel-oak]").count(),mobile?0:1);
   if(!mobile)a.equal(await page.locator("[data-reel-oak]").evaluate(n=>n.getAttribute("href")),"art/reel-cabinet/oak-"+quality+".webp");
   a.equal(await page.locator("[data-reel-specular]").count()?await page.locator("[data-reel-specular]").getAttribute("pointer-events"):"none","none");
   a.ok(await page.locator("[data-reel-cabinet] [data-reel-position]").evaluate(n=>{
     const r=n.getBoundingClientRect(),g=n.closest("[data-reel-optical-layer]").querySelector("[data-reel-phosphor-plane]").getBoundingClientRect();
     return r.left>=g.left&&r.right<=g.right&&r.top>=g.top&&r.bottom<=g.bottom;
   }));
   a.equal(await frame(),"early");await use("print");
   a.equal(await page.evaluate(()=>StilledReelRoom.done()),false);
   const previous=[],later=[],shells=[];
   for(const i of [0,1,2]){
     await use("feed-"+i);previous[i]=await pos();
     shells.push(await page.locator("[data-reel-weight]").getAttribute("data-reel-weight"));
     await use("switch");a.equal(await frame(),"late");later[i]=await pos();
     await use("switch");a.equal(await frame(),"early");
   }
   await go("bay","reelbay");await shot("real-racks");
   a.deepEqual(shells,["arched","triangular","square"]);
   a.deepEqual(await page.locator("[data-reel-weight]").evaluateAll(nodes=>nodes.map(n=>n.dataset.reelWeight)),shells);
   const real=[];
   for(const n of [0,1,2])real[n]=await page.locator('[data-reel-rack="'+n+'"] [data-reel-position]').getAttribute("data-reel-position");
   const candidate=real.findIndex((p,i)=>p!==later[i]);
   a.ok(candidate>=0);a.equal(previous[candidate],later[candidate]);
   await use("sample-"+((candidate+1)%3));await go("booth","reelbooth");await use("feed-"+candidate);
   await use("print");a.equal(await page.evaluate(()=>StilledReelRoom.done()),false);
   await go("bay","reelbay");await use("sample-"+candidate);await go("booth","reelbooth");
   await use("switch");await shot("stale-frame");
   await page.reload();await click(page.locator("#btn-continue"));await ready("reelbooth");
   a.equal(await frame(),"late");await use("print");
   a.equal(await page.evaluate(()=>StilledReelRoom.done()),true);
   await use("feed-"+((candidate+2)%3));
   await go("home","transomsill");await go("enter","reelbooth");
   a.equal(await page.evaluate(()=>StilledReelRoom.done()),true);
   a.ok(await page.evaluate(()=>State.get().chapterMs["The Stilled Reel"]>0));
   a.match(await page.evaluate(()=>StilledReelRoom.journal()),/Someone cut it out/);
   await go("bay","reelbay");a.equal(await spot("sample-"+candidate).count(),0);
   await go("booth","reelbooth");await go("home","transomsill");
   a.deepEqual(error,[]);
   console.log("PASS",mobile?"360px touch":"desktop keyboard","changed frame vs actual bay, incorrect strip, Continue, durable print and protected return");
 }finally{await page.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  await Promise.all([run(b,false,6132),run(b,true,6371),run(b,false,6372,"medium")]);
  const p=await b.newPage();
  try{
   await p.goto(base);await p.locator("#btn-new").click();
   await p.evaluate(()=>{
     State.setFlag("mile-of-rain",{proof:true});State.setFlag("transom-watch",{proof:true,opened:true});
     State.setRoom("transomsill");Dialogue.clear();Rooms.render();
   });
   a.equal(await p.locator('[data-hs="reel-enter"]').count(),0);
   await p.evaluate(()=>Rooms.goto("reelbooth"));
   a.equal(await p.evaluate(()=>State.get().room),"transomsill");
   console.log("PASS Standard mode does not receive the side route");
  }finally{await p.close();}
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
