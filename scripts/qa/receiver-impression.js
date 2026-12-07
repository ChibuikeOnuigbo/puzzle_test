"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_IMPRESSION_PROOF;
const here=(p,r)=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
async function run(b,quality,mode){
 const active=mode==="mouse",mobile=mode==="touch",standard=mode==="standard";
 const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:active?"no-preference":"reduce"});
 p.setDefaultTimeout(14000);
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>mobile?l.tap():active?l.click():l.press("Enter");
 const receiver=p.locator('#scene-holder>svg > #hotspots [data-hs="receiver"]'),bench=p.locator('[data-workbench="receiver"]'),board=bench.locator(".receiver-impression");
 const tool=id=>board.locator(`[data-rip-tool="${id}"]`);
 const hinge=tool("glass"),tag=i=>board.locator(`[data-rip-tag="${i}"]`),file=board.locator("[data-log-plate]");
 const open=()=>use(receiver);
 const settled=()=>p.waitForFunction(()=>document.querySelector(".receiver-impression")?.dataset.ripBusy==="false");
 const y=loc=>loc.evaluate(n=>n.ownerSVGElement.getScreenCTM().inverse().multiply(n.getScreenCTM()).f);
 const snap=async name=>{if(active&&out){await p.mouse.move(2,798);await p.screenshot({path:out+"/"+name+".png"});}};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await here(p,"porch");
   await p.evaluate(({quality,active})=>{
     for(const [k,v]of Object.entries({quality,master:0,reducedMotion:!active,tiredness:false,fog:false}))Settings.set(k,v);
     const flags={entered:true,basementPower:true,gateNegativeRequired:false,sluiceEscapeRequired:false,hangingDocketRequired:false,
       "survey-case-reference-0":true,"survey-case-reference-1":true};
     for(const r of SURVEY_FILES.find(e=>e.id==="reference").sources)flags["survey-source-"+r[0]+"-"+r[1]]=true;
     for(const [k,v]of Object.entries(flags))State.setFlag(k,v);
     State.setRoom("basement");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{quality,active});
   if(standard){a.equal(await receiver.count(),0);console.log("PASS Standard isolation");return;}
   await open();
   const glass=board.locator('[data-rip-glass] [data-rip-stamp="0"]'),paper=board.locator('[data-rip-paper] [data-rip-stamp="1"]');
   a.equal(await board.locator("select").count(),0);a.equal(await tag(0).isVisible(),false);
   a.equal(await board.locator("#rip-grain").count(),quality==="low"?0:1);
   await use(file);a.match(await bench.locator(".work-response").textContent(),/Lift the glass/);
   if(mobile){
     const fitted=await board.evaluate(n=>{
       const h=n.querySelector("[data-glass]").getBoundingClientRect(),f=n.querySelector("[data-log-plate]").getBoundingClientRect();
       return h.right<f.left;
     });
     a.ok(fitted,"collapsed glass and file hit areas do not overlap in portrait");
   }
   const g=await y(glass),s=await y(paper),j=await y(board.locator("[data-rip-fixed-hinge]").first());
   await use(hinge);
   if(active)await p.waitForFunction(()=>{
     const b=document.querySelector(".receiver-impression");return b?.dataset.ripBusy==="true"&&+b.dataset.ripAngle>.03;
   });
   await settled();
   a.ok(await y(glass)<g-80);a.ok(Math.abs(await y(paper)-s)<.1);
   a.ok(Math.abs(await y(board.locator("[data-rip-fixed-hinge]").first())-j)<.1);
   await use(tag(0));a.match(await bench.locator(".work-response").textContent(),/Turn on the lamp/);
   await use(tool("rake"));a.equal(await board.locator("[data-rip-rake]").count(),1);
   await snap("raised-inspection-glass");
   await use(tag(2));await use(file);a.match(await bench.locator(".work-response").textContent(),/stays on the paper/);
   await use(tag(0));a.equal(await tag(0).getAttribute("aria-pressed"),"true");
   await p.reload();await use(p.locator("#btn-continue"));await here(p,"basement");
   await open();a.equal(await tag(0).getAttribute("aria-pressed"),"true");a.equal(await tool("rake").getAttribute("aria-pressed"),"true");
   await use(file);await use(bench.locator("[data-work-next]"));
   a.equal(await p.evaluate(()=>State.flag("survey-case-reference-2")),true);
   await p.locator(".popup-overlay").last().waitFor({state:"hidden"});
   await p.reload();await use(p.locator("#btn-continue"));await here(p,"basement");
   a.equal(await p.evaluate(()=>State.flag("survey-case-reference-2")),true);
   a.equal(await bench.count(),0);
   console.log("PASS",quality,mode,"hinge, fixed paper, optional recovered draft, wrong surface, success and state");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [q,m]of [["high","mouse"],["medium","key"],["low","touch"],["low","standard"]])await run(b,q,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
