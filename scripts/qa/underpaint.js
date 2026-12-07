"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),U=require("../../src/engine/Underpaint");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_UNDERPAINT_PROOF;
async function run(b,mobile=false,standard=false){
 const p=await b.newPage({viewport:mobile?{width:360,height:790}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const loc=n=>p.locator('#hotspots [data-hs="'+n+'"]');
 const activate=l=>mobile?l.tap():l.press("Enter");
 const hit=n=>activate(loc(n));
 const ready=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async (n,r)=>{await hit(n);await ready(r);};
 const read=()=>p.evaluate(()=>State.flag("underpaint"));
 const shot=async n=>{if(out)await p.screenshot({path:out+"/"+(mobile?"phone":"desktop")+"-"+n+".png",animations:"disabled"});};
 const seed=mobile?659:381;
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await activate(p.locator(standard?"#btn-new":"#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning());
   await p.evaluate(({seed,mobile})=>{
     Settings.set("quality",mobile?"low":"high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.get().counts.code=String(seed).padStart(4,"0");State.setRoom("stockwash");
     Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,mobile});
   a.equal(await loc("stock-underpaint").count(),0);
   await p.evaluate(()=>{State.setFlag("wash-receipt-filed");State.setFlag("lockboxOpen");Rooms.render();Game.refreshHUD();});
   if(standard){
     a.equal(await loc("stock-underpaint").count(),0);await p.evaluate(()=>Rooms.goto("underpaintstudio"));
     a.equal(await p.evaluate(()=>State.get().room),"stockwash");return;
   }
   a.equal(await p.locator('[data-doorway-projection="underpaintstudio"]').count(),1);
   await go("stock-underpaint","underpaintstudio");
   a.equal(await p.locator('[data-doorway-projection="stockwash"]').count(),1);
   a.equal(await p.getByRole("dialog").count(),0);
   const art=await p.locator('#hotspots').count();
   a.equal(art,1,"no cloned interaction layer through the open doorway");
   const portraits=p.locator('#layer-mid image[href$="household-'+(mobile?"low":"high")+'.webp"]');
   a.equal(await portraits.count(),4);
   const data=await p.evaluate(source=>{
     const asset=new Image();asset.src=source;
     return asset.decode().then(()=>[asset.naturalWidth,asset.naturalHeight]);
   },await portraits.first().getAttribute("href"));
   a.deepEqual(data,mobile?[384,384]:[768,768]);
   await hit("under-wash0");a.equal((await read()).wipes,0);
   await hit("under-lamp");
   const shines=await p.locator('#layer-mid [aria-label$="has fresh varnish"]').evaluateAll(xs=>xs.map(x=>x.getAttribute("aria-label").split(" ")[0]));
   a.equal(shines.length,2);
   await shot("raking-light");
   await go("under-side","underpaintglass");
   await hit("under-rag");await hit("under-glass");
   const blanks=await p.locator('#layer-mid [aria-label$="has empty footprint outlines"]').evaluateAll(xs=>xs.map(x=>x.getAttribute("aria-label").split(" ")[0]));
   a.equal(blanks.length,2);await shot("original-glass");
   const sole=shines.filter(x=>blanks.includes(x));
   a.equal(sole.length,1);
   const correct=U.names.indexOf(sole[0]);a.equal(correct,U.edition(seed).falseId);
   await go("under-back","underpaintstudio");
   await hit("under-wash"+((correct+1)%4));a.equal((await read()).wipes,0);
   const r=await loc("under-wash"+correct).boundingBox(),x=r.x+r.width*.23,y=r.y+r.height*.51;
   if(mobile){
     const c=await p.context().newCDPSession(p);
     await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:9}]});
     for(let k=1;k<=7;k++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+r.width*.56*k/7,y:y+k*.5,id:9}]});
     await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();
   }else{
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+r.width*.60,y+8,{steps:8});await p.mouse.up();
   }
   a.equal((await read()).wipes,1,"a real drag applies one wipe, not two");
   await shot("one-wipe");
   await p.reload();await activate(p.locator("#btn-continue"));await ready("underpaintstudio");
   a.equal((await read()).wipes,1);await hit("under-wash"+correct);
   a.equal((await read()).filed,true);a.match(await p.evaluate(()=>UnderpaintRoom.journal()),/Mara’s note/);
   await shot("recovered");
   await go("under-back","stockwash");await go("stock-pantry","stockpantry");await go("stock-kitchen","kitchen");
   a.equal(await loc("stock-entry").count(),1,"the original doorway remains open for a later visit");
   a.equal(await p.evaluate(()=>State.hasItem("studyKey")),false);
   await hit("lockbox");a.equal(await p.evaluate(()=>State.hasItem("studyKey")),true);
   await go("goback","hallway");await go("goup","landing");await go("gostudy","study");
   a.equal(await p.evaluate(()=>State.flag("studyUnlocked")),true);
   a.ok(await p.evaluate(()=>State.get().chapterMs["The Underpaint"]>0));
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"360px actual swipe and tap":"mouse stroke and keyboard","visual intersection, partial save, safe return and first-use Study key");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{const mode=process.argv[2];if(!mode||mode==="--desktop")await run(b);if(!mode||mode==="--touch")await run(b,true);
   if(!mode||mode==="--standard"){await run(b,false,true);console.log("PASS Standard isolated");}}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
