"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_TURNED_PROOF;
const newCourt=process.argv.includes("--court");
const newReply=newCourt||process.argv.includes("--reply");
async function run(b,kind){
 const mobile=kind==="touch",standard=kind==="standard",seed=mobile?659:kind==="keyboard"?384:381;
 const page=await b.newPage({viewport:mobile?{width:360,height:790}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const loc=n=>page.locator('#hotspots [data-hs="'+n+'"]');
 const act=l=>mobile?l.tap():kind==="keyboard"?l.press("Enter"):l.click();
 const hit=n=>act(loc(n));
 const wait=r=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async (n,r)=>{await hit(n);await wait(r);};
 const fromSaved=()=>page.evaluate(()=>State.flag("turned-place"));
 const shot=async n=>{if(out&&kind!=="keyboard"){
   await page.mouse.move(5,250);await page.screenshot({path:out+"/"+kind+"-"+n+".png",animations:"disabled"});
 }};
 const text=l=>l.getAttribute("aria-label");
 const orient=s=>s.match(/Near left to right: (.+)\. Far left to right: (.+)\./).slice(1);
 const oppose=arr=>arr.slice().reverse().map(s=>s.split(", ").reverse().join(", "));
 const continues=async(r)=>{await page.reload();await page.locator("#loader").waitFor({state:"hidden"});await act(page.locator("#btn-continue"));await wait(r);};
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});
   await act(page.locator(standard?"#btn-new":"#btn-full-survey"));
   await page.waitForFunction(()=>!Rooms.transitioning());
   await page.evaluate(({seed,mobile})=>{
     Settings.set("quality",mobile?"low":"high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.get().counts.code=String(seed).padStart(4,"0");
     State.setFlag("wash-receipt-filed");State.setFlag("lockboxOpen");
     State.setRoom("stockwash");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,mobile});
   if(standard){a.equal(await loc("stock-underpaint").count(),0);return;}
   await go("stock-underpaint","underpaintstudio");
   await go("under-side","underpaintglass");
   a.equal(await loc("under-table").count(),0);
   await page.evaluate(()=>Rooms.goto("turnedplace"));await wait("underpaintglass");
   a.equal(await page.evaluate(()=>UnderpaintRoom.listed().includes("turnedplace")),false);
   await hit("under-glass");await hit("under-rag");
   const initials=await page.locator('#layer-mid [aria-label$="has empty footprint outlines"]').evaluateAll(xs=>xs.map(x=>x.getAttribute("aria-label").split(" ")[0]));
   await go("under-back","underpaintstudio");await hit("under-lamp");
   const fresh=await page.locator('#layer-mid [aria-label$="has fresh varnish"]').evaluateAll(xs=>xs.map(x=>x.getAttribute("aria-label").split(" ")[0]));
   const n=["Lantern","Jug","Shears","Book"].indexOf(fresh.find(x=>initials.includes(x)));
   a.ok(n>=0);await hit("under-wash"+n);await hit("under-wash"+n);
   await go("under-side","underpaintglass");
   a.equal(await page.locator('[data-doorway-projection="turnedplace"]').count(),1);
   a.equal(await page.locator('[data-doorway-projection="turnedplace"] [role="img"]').count(),0);
   a.equal(await page.locator('[data-doorway-projection="turnedplace"] [data-hs]').count(),0);
   await go("under-table","turnedplace");
   a.equal(await page.getByRole("dialog").count(),0);
   a.equal(await loc("tp-fit").count(),0);
   a.equal(await loc("tp-record").count(),0);
   a.equal(await loc("tp-tubes").count(),0);
   a.equal(await page.locator('[data-doorway-projection="underpaintglass"]').count(),1);
   const seating=orient(await text(page.locator('#scene-holder > svg > #layer-mid > g[role="img"]')));
   const options=await Promise.all([0,1,2].map(async i=>orient(await text(loc("tp-take"+i)))));
   await shot("room");
   const possibilities=options.flatMap((f,i)=>[{i,turned:false,f},{i,turned:true,f:oppose(f)}]);
   const wins=possibilities.filter(o=>o.f.join("|")===seating.join("|"));
   a.equal(wins.length,1);
   const match=wins[0];
   const wrong=(match.i+1)%3;
   await hit("tp-take"+wrong);
   await hit("tp-fit");a.equal((await fromSaved()).placed,false);
   a.equal(await loc("tp-record").count(),0);
   await hit("tp-take"+match.i);
   if(match.turned)await hit("tp-turn");
   a.equal(orient(await text(loc("tp-turn"))).join("|"),seating.join("|"));
   await continues("turnedplace");
   a.equal(orient(await text(loc("tp-turn"))).join("|"),seating.join("|"));
   await hit("tp-fit");a.equal((await fromSaved()).placed,true);
   await continues("turnedplace");
   a.equal(await loc("tp-record").count(),1);
   await shot("release");
   const items=await page.evaluate(()=>JSON.stringify(State.get().inventory));
   await hit("tp-record");a.equal((await fromSaved()).filed,true);
   a.equal(await page.evaluate(()=>JSON.stringify(State.get().inventory)),items);
   a.match(await page.evaluate(()=>UnderpaintRoom.journal()),/Mara Hale, present at supper/);
   a.ok(await page.evaluate(()=>State.get().chapterMs["The Turned Place"]>0));
   if(newReply){
     const arrow=page.locator('#nav-right[data-hs="tp-tubes"]:not([hidden])');
     await act(arrow);await wait("lastreply");
     const latest=()=>page.evaluate(()=>State.flag("last-reply"));
     const evidence=()=>page.locator('#scene-holder > svg > #layer-mid > [role="img"]')
       .evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")));
     a.deepEqual(await evidence(),[]);
     a.equal(await loc("lr-yard").count(),0);
     a.equal(await page.locator('[data-doorway-projection="turnedplace"]').count(),1);
     a.equal(await page.locator('[data-doorway-projection="turnedplace"] [data-hs]').count(),0);
     await hit("lr-press");a.equal((await latest()).press,false);
     await page.evaluate(()=>{
       window.replyBeats=[];const audio=AudioM.replyTap.bind(AudioM);
       AudioM.replyTap=beats=>{window.replyBeats.push([...beats]);return audio(beats);};
     });
     for(let i=0;i<3;i++){await hit("lr-line"+i);await hit("lr-hear");}
     const unmuted=await evidence();
     a.equal(unmuted.length,3);a.ok(unmuted.every(s=>s.startsWith("Without felt: ")));
     a.equal(new Set(unmuted).size,2);
     const sounds=await page.evaluate(()=>window.replyBeats.map(beats=>beats.map(k=>k===1?"short":"long").join(", ")));
     a.deepEqual(unmuted,sounds.map(s=>"Without felt: "+s));
     await hit("lr-pad");
     for(let i=0;i<3;i++){await hit("lr-line"+i);await hit("lr-hear");}
     const masked=(await evidence()).filter(s=>s.startsWith("With felt: "));
     const quiet=masked.findIndex(s=>s==="With felt: silence");
     a.ok(quiet>=0);
     a.deepEqual(masked.map((s,i)=>i===quiet?unmuted[i]:s.replace("With","Without")),unmuted);
     const wrong=(quiet+1)%3;
     await hit("lr-line"+wrong);await hit("lr-pad");await hit("lr-press");
     a.equal((await latest()).press,false);
     await hit("lr-line"+quiet);await hit("lr-pad");await hit("lr-press");
     a.equal((await latest()).press,false);
     await continues("lastreply");
     a.equal((await latest()).capped,true);a.equal((await latest()).heard,63);
     await shot("listening");
     await hit("lr-pad");await hit("lr-press");a.equal((await latest()).press,true);
     await continues("lastreply");
     await hit("lr-take");a.equal((await latest()).filed,true);
     a.match(await page.evaluate(()=>UnderpaintRoom.journal()),/The Last Reply/);
     a.match(await page.locator('#scene-holder > svg').textContent(),/Mara\? Go by the yard/);
     a.ok(await page.evaluate(()=>State.get().chapterMs["The Last Reply"]>0));
     await shot("wax");
     if(newCourt){
       await act(page.locator('#nav-right[data-hs="lr-yard"]:not([hidden])'));await wait("servicecourt");
       const court=()=>page.evaluate(()=>UnderpaintRoom.objective());
       const state=()=>page.evaluate(()=>State.flag("service-court"));
       const marks=await page.locator('#scene-holder > svg [aria-label$="continue to the curb"]').all();
       a.equal(marks.length,1);
       const direction=(await marks[0].getAttribute("aria-label")).split(" ")[0];
       const lane=["West","Middle","East"].indexOf(direction);
       a.ok(lane>=0);
       const wrong=(lane+1)%3;
       a.match(await court(),/wet footprints/);
       a.equal(await page.locator('[data-doorway-projection="lastreply"]').count(),1);
       a.equal(await page.locator('[data-doorway-projection="lastreply"] [data-hs]').count(),0);
       await hit("sc-cross"+lane);
       a.ok(await page.locator("[data-court-exposure]").count()===1 || await page.locator("#room-feedback").getByText(/step back into the shelter/).count()===1);
       a.equal(await loc("sc-recover").count(),0);
       a.equal(await loc("sc-gate").count(),0);
       await hit("sc-screen"+wrong);await hit("sc-cross"+wrong);
       a.equal((await state()).side,wrong);
       a.equal(await loc("sc-recover").count(),0);
       await continues("servicecourt");a.equal((await state()).side,wrong);
       a.equal((await state()).filed,false);
       const oldLeaf=await page.locator('[data-court-leaf]').getAttribute("transform");
       await go("sc-gate","porch");
       a.equal(await page.evaluate(()=>State.flag("service-court").gate),true);
       a.equal(await page.evaluate(()=>State.flag("service-court").filed),false,"ordinary latch opened without the sash");
       a.equal(await page.locator('#nav-left[data-hs="court-porch"]:not([hidden])').count(),1);
       await page.evaluate(()=>{State.setFlag("returnDelivery");Rooms.render();});
       a.equal(await loc("court-porch").count(),0);
       await page.evaluate(()=>{State.setFlag("returnDelivery",false);Rooms.render();});
       await continues("porch");
       if(mobile){await act(page.locator('#nav-left[data-hs="court-porch"]:not([hidden])'));await wait("servicecourt");}
       else await go("court-porch","servicecourt");
       const leaf=page.locator('[data-court-leaf]');
       a.notEqual(await leaf.getAttribute("transform"),oldLeaf);
       a.equal(await leaf.locator('[data-court-mounted="latch"]').count(),1);
       a.equal(await page.locator('[data-receiving-room="porch"] [data-doorway-projection="porch"]').count(),1);
       a.equal(await page.locator('[data-doorway-projection="porch"] [data-hs]').count(),0);
       await shot("yard-open");
       await hit("sc-retreat");await hit("sc-screen"+lane);
       await shot("yard");await hit("sc-cross"+lane);
       a.equal((await state()).side,lane);
       await continues("servicecourt");a.equal((await state()).side,lane);
       await hit("sc-recover");a.equal((await state()).filed,true);
       a.match(await page.evaluate(()=>UnderpaintRoom.journal()),/The Service Court/);
       a.ok(await page.evaluate(()=>State.get().chapterMs["The Service Court"]>0));
       await go("sc-return","lastreply");
     }
     await go("lr-back","turnedplace");
   }
   await go("tp-back","underpaintglass");
   await go("under-back","underpaintstudio");
   await go("under-back","stockwash");await go("stock-pantry","stockpantry");await go("stock-kitchen","kitchen");
   await hit("lockbox");a.equal(await page.evaluate(()=>State.hasItem("studyKey")),true);
   await go("goback","hallway");await go("goup","landing");await go("gostudy","study");
   a.deepEqual(errors,[]);
   console.log("PASS "+kind+" rendered two-row deduction, recoverable misfit, both save checkpoints, carbon, and first-use Study key"+(newReply?"; live/copy sounds match traces, wax persists":""));
 }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const k of ["desktop","touch","keyboard","standard"])await run(b,k);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
