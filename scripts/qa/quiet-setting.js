"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const out=process.env.HOUSE17_SERVING_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
async function run(b,width,mode){
 const touch=mode==="touch",key=mode==="keys",quality=touch?"low":key?"medium":"high";
 const p=await b.newPage({viewport:{width,height:touch?620:800},isMobile:touch,hasTouch:touch,reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 const bad=[];p.on("pageerror",e=>bad.push(e.message));p.on("response",r=>{if(r.status()>=400)bad.push(r.status()+" "+r.url());});
 const use=l=>touch?l.tap():key?l.press("Enter"):l.click();
 const station=p.locator('#hotspots [data-hs="servingslip"]'),bench=p.locator('[data-workbench="service"]');
 const board=bench.locator(".quiet-table"),pos=n=>board.locator('[data-setting="'+n+'"]'),meal=n=>board.locator('[data-meal="'+n+'"]');
 const status=bench.getByRole("status");
 const here=r=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const snap=async v=>{if(out&&(!key))await bench.screenshot({path:out+"/quiet-"+width+"-"+v+".png"});};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await here("porch");
   await p.evaluate(q=>{
     Settings.set("quality",q);Settings.set("master",0);Settings.set("fog",false);
     State.setFlags({entered:true,"survey-source-diningroom-dtable":true});
     State.setRoom("diningroom");Rooms.render();Game.refreshHUD();
   },quality);
   await use(station);await board.waitFor();
   a.equal(await bench.locator("fieldset").count(),0);
   a.equal(await board.locator("svg [data-quiet-food]").count(),3);
   a.equal(await board.locator("#quiet-grain").count(),touch?0:1);
   const dims=await board.evaluate(n=>{
     const root=n.getBoundingClientRect();
     const boxes=[...n.querySelectorAll("button")].map(el=>el.getBoundingClientRect());
     const ok=boxes.every((r,i)=>r.width>=43&&r.height>=43&&r.left>=root.left-2&&r.right<=root.right+2&&
      boxes.slice(i+1).every(v=>Math.min(v.right,r.right)-Math.max(v.left,r.left)<=1||Math.min(v.bottom,r.bottom)-Math.max(v.top,r.top)<=1));
     return {ok,root:[root.left,root.top,root.width,root.height],boxes:boxes.map(r=>[r.left,r.top,r.width,r.height])};
   });
   a.ok(dims.ok,"every serving target fits and remains reachable: "+JSON.stringify(dims));
   await use(pos(5));a.match(await status.textContent(),/Pick up/);
   await use(meal("Bread"));await use(pos(5));
   await use(board.locator("[data-log-service]"));a.match(await status.textContent(),/Match the serving slip/);
   a.equal(await p.evaluate(()=>!!State.flag("survey-case-inventory-2")),false);
   await use(meal("Stew"));await use(pos(3));
   a.match(await status.textContent(),/porcelain rings/);
   await use(pos(5));a.match(await status.textContent(),/dull tap/);
   a.equal(await pos(5).getAttribute("aria-pressed"),"true");
   a.equal(await board.locator('[data-quiet-food="Stew"]').count(),1);
   await snap("serving");
   await use(board.locator("[data-log-service]"));await use(bench.locator("[data-work-next]"));
   await p.reload();await use(p.locator("#btn-continue"));await here("diningroom");
   a.equal(await p.evaluate(()=>State.flag("survey-case-inventory-2")),true);
   console.log("PASS quiet tabletop",width,mode,"all targets fit, wrong food retry, porcelain and tin, same filed case after Continue");
 }finally{await p.close();a.deepEqual(bad,[]);}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [w,m] of [[1280,"mouse"],[1280,"keys"],[360,"touch"],[320,"touch"]])await run(b,w,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
