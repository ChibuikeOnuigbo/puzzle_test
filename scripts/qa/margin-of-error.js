"use strict";
const a=require("node:assert/strict"),{mkdirSync}=require("node:fs"),{chromium}=require("playwright-core");
const art=process.env.HOUSE17_MARGIN_ART||"artifacts/margin-of-error";
async function route(b,width,code){
 const mobile=width<500,tab=await b.newPage({viewport:{width,height:760},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
 const errors=[];tab.on("pageerror",e=>errors.push(e.message));
 const button=name=>tab.getByRole("button",{name,exact:true}),press=el=>mobile?el.tap():el.click();
 const act=id=>press(tab.locator('.hotspot[data-hs="'+id+'"]'));
 const room=async id=>tab.waitForFunction(w=>State.get().room===w&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id,{polling:60});
 const move=async(id,to)=>{await act(id);await room(to);};
 const close=async()=>{await press(button("Close"));await tab.locator(".popup-overlay:not(.closing)").waitFor({state:"hidden"});};
 try{
  await tab.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await press(button("Full Survey"));
  await tab.evaluate(code=>{
   Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
   State.setFlag("entered");State.setFlag("act2");State.setFlag("service-wing-filed");State.setFlag("cage-filed");
   State.get().counts.code=String(code);State.setRoom("dispatchcage");Rooms.render();Game.refreshHUD();
  },code);
  const named={hold:"Hold original",relay:"Relay duplicate",quench:"Stop echo"};
  const marks={"Split hook":"split-hook","Paired fork":"paired-fork","Bent ridge":"bent-ridge"};
  const reading=async()=>{
   await press(tab.locator('.popup-overlay:not(.closing) summary'));
   const t=await tab.locator('.popup-overlay:not(.closing) details').innerText();
   return {mark:marks[t.match(/Stamp: (.+?)\./)[1]],right:/right lip/.test(t)};
  };
  await move("mo-enter","movest");await move("mo-go-handoff","mohandoff");await act("mo-handoff");
  const hold=await reading();await close();await move("mo-go-vestibule","movest");
  await move("mo-go-foil","mofoil");await act("mo-foil");const relay=await reading();await close();
  a.notEqual(hold.mark,relay.mark);
  await move("mo-go-vestibule","movest");await move("mo-go-bench","mobench");
  a.equal(await tab.locator('[data-hs="mo-go-proof"]').count(),0);
  const bench=tab.locator("[data-margin-bench]"),actions=key=>bench.locator('[data-mo-action="'+key+'"]');
  await act("mo-work");
  await press(actions("join"));
  const quench=Object.values(marks).find(x=>x!==hold.mark&&x!==relay.mark);
  for(const [op,m] of Object.entries({hold:hold.mark,relay:relay.mark,quench}))await bench.getByLabel(named[op]).selectOption(m);
  if(!relay.right)await press(actions("turn")); // deliberately wrong side
  for(let i=1;i<=3;i++){await press(actions("test"));a.equal(await tab.locator("[data-margin-watcher]").getAttribute("data-margin-watcher"),String(i));}
  a.match(await bench.getByRole("status").innerText(),/caught/);
  await tab.reload();await press(button("Continue"));await room("mobench");
  await act("mo-work");a.equal(await bench.getByLabel(named.hold).inputValue(),hold.mark);await close();
  a.equal(await tab.locator("[data-margin-watcher]").getAttribute("data-margin-watcher"),"3");
  await tab.evaluate(()=>document.activeElement.blur());
  await tab.screenshot({path:art+"/watcher-"+width+".png"});
  await move("mo-go-recess","morecess");await act("mo-reset");await move("mo-go-bench","mobench");
  await act("mo-work");await press(actions("turn"));await press(actions("test"));
  await bench.waitFor({state:"hidden"});
  await tab.screenshot({path:art+"/open-"+width+".png"});
  await move("mo-go-proof","moproof");await act("mo-file");
  a.ok(await tab.evaluate(()=>MarginRoom.done()));
  a.equal(await tab.locator("[data-margin-watcher]").count(),0);
  await move("mo-go-bench","mobench");await move("mo-go-vestibule","movest");await move("mo-go-home","dispatchcage");
  await move("cage-hall","hallway");
  a.ok(await tab.evaluate(()=>State.get().chapterMs["The Margin of Error"]>0));
  a.deepEqual(errors,[]);console.log("PASS Margin of Error",width,code,"clues, fitted proof, jam reload, safe return");
 } finally{await tab.close();}
}
(async()=>{mkdirSync(art,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await route(b,1280,5035);await route(b,360,5036);await route(b,320,5037);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
