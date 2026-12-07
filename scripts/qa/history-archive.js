"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
async function run(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:360,height:860}:{width:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",error=>errors.push(error.message));
 const use=async el=>{if(touch)return el.tap();await el.focus();await page.keyboard.press("Enter");};
 const dialogs=page.getByRole("dialog");
 const top=()=>dialogs.last();
 const hit=async id=>{
   const hotspot=page.locator(`#scene-holder [data-hs="history-${id}"]`);
   assert.equal(await hotspot.count(),1,`Missing ${id} in ${await page.evaluate(()=>State.get().room)}`);
   await use(hotspot);
 };
 const close=async()=>{
   const count=await dialogs.count();
   await page.keyboard.press("Escape");
   await page.waitForFunction(count=>Popups.count()===count-1,count);
 };
 const visit=async id=>{
   await page.evaluate(room=>{State.setRoom(room);Dialogue.clear(); Rooms.render();Game.refreshHUD();},id);
   await page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 };
 try{
  await page.goto(process.env.HOUSE17_QA_URL);await page.locator("#loader").waitFor({state:"hidden"});
  await use(page.locator("#btn-full-survey"));
  await page.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  await page.evaluate(()=>{
     for(const [k,v] of Object.entries({quality:"low",master:0,reducedMotion:true})) Settings.set(k,v);
     State.setFlags({entered:true,act2:true,basementPower:true});
  });
  const bank=await page.evaluate(()=>HISTORY_17);
  assert.equal(bank.length,25);
  assert.equal(new Set(bank.map(v=>v.id)).size,25);
  assert.ok(bank.some(v=>v.id==="longitude") && bank.some(v=>v.id==="windsor"));
  assert.ok(!bank.some(v=>v.id==="edo"));
  const locations=[
    ["study","hallway"],["attic","projection"],["hallway","basement"],["study","linenroom"],
    ["basement","projection"],["gallery","study"],["study","frontbedroom"],["basement","attic"],
    ["kitchen","study"],["diningroom","hallway"],["attic","conservatory"],["gallery","diningroom"],
    ["conservatory","study"],["conservatory","gallery"],["frontbedroom","gallery"],["projection","basement"],
    ["linenroom","conservatory"],["westbedroom","gallery"],["conservatory","diningroom"],["gallery","study"],
    ["westbedroom","linenroom"],["attic","projection"],["projection","attic"],["hallway","frontbedroom"],["diningroom","westbedroom"],
  ];
  await visit(locations[0][1]);await hit("station");
  await use(top().getByRole("button",{name:bank[0].puzzles[0].label,exact:true}));
  assert.match(await top().textContent(),/source is on the shelf in The Study/);
  assert.equal(await top().getByRole("button",{name:"File",exact:true}).count(),0);
  await close();await close();
  const select=bank.map((_,i)=>i);
  let solved=0;
  for(const index of select){
     const volume=bank[index],[shelf,station]=locations[index];
     assert.equal(volume.puzzles.length,2);
     assert.match(volume.clue.join(" "),/17|seventeenth/);
     assert.match(volume.source,/^https:/);
     await visit(shelf);await hit("shelf");
     await use(top().getByRole("button",{name:volume.title,exact:true}));
     assert.ok((await top().textContent()).includes(volume.clue[0]));
     assert.ok(await page.evaluate(id=>State.flag("history-found-"+id),volume.id));
     if(volume.id==="lost-days"){
       assert.match(await top().getByRole("img").getAttribute("aria-label"),/Wednesday the second and Thursday the fourteenth/);
       assert.equal(await page.evaluate(()=>State.flag("playerBookPassages").some(v=>v.id==="history:lost-days")),false);
     }
     if(index===0){
       assert.equal(await page.evaluate(()=>!!State.flag("playerBookPassages")),false,"reading does not take notes");
       await use(top().getByRole("button",{name:"Add passage to notebook"}));
       await top().getByRole("button",{name:"Passage saved"}).waitFor();
       assert.equal(await page.evaluate(()=>State.flag("playerBookPassages").length),1);
       await use(top().getByRole("button",{name:"My notebook",exact:true}));
       assert.equal(await top().getByLabel("My field notes").inputValue(),"","clipping doesn’t type in freeform notes");
       await use(top().getByText("Saved passages (1)",{exact:true}));
       assert.equal(await top().locator("blockquote").textContent(),volume.clue.join("\n\n"));
       await use(top().getByRole("button",{name:"Remove passage from "+volume.title,exact:true}));
       await close();
       await use(top().getByRole("button",{name:"Add passage to notebook",exact:true}));
       await use(top().getByRole("button",{name:"My notebook",exact:true}));
       await top().getByLabel("My field notes").fill("Remember the picture, not just the date.");
       await close();
     }
     await close();await close();
     await visit(station);await hit("station");
     for(let i=0;i<volume.puzzles.length;i++){
       const item=volume.puzzles[i];
       assert.equal(new Set(item.options).size,item.options.length);
       assert.ok(item.key.length&&item.key.every(n=>n>=0&&n<item.options.length));
       await use(top().getByRole("button",{name:item.label,exact:true}));
       const stamp=top().getByRole("button",{name:"File",exact:true});
       assert.ok(await stamp.isDisabled());
       if(!i&&(index===0||volume.id==="lost-days")){
         await use(top().getByRole("button",{name:item.options[1],exact:true}));await use(stamp);
         assert.match(await top().getByRole("status").textContent(),/doesn’t match/);
       }
       if(volume.id==="lost-days"&&i===1){
         const rail=top().getByRole("list",{name:"Consecutive weekday slots"});
         assert.deepEqual(await rail.locator("li b").allTextContents(),["Wednesday","Thursday","Friday"]);
         for(const text of ["2 September","3 September","15 September"])await use(top().getByRole("button",{name:text,exact:true}));
         assert.match(await rail.locator("li").nth(1).innerText(),/Thursday.*3 September/s);
         await use(stamp);
         assert.match(await top().getByRole("status").textContent(),/doesn’t match/);
         for(let n=0;n<3;n++)await use(top().getByRole("button",{name:"Undo",exact:true}));
       }
       for(const n of item.key) await use(top().getByRole("button",{name:item.options[n],exact:true}));
       await use(stamp);
       assert.equal(await top().getByRole("status").textContent(),"Filed.");
       if(volume.id==="lost-days"&&i===1){
         const rail=top().getByRole("list",{name:"Consecutive weekday slots"});
         assert.deepEqual(await rail.locator("li span").allTextContents(),["2 September","14 September","15 September"]);
         if(!touch&&process.env.HOUSE17_CALENDAR_PROOF)await page.screenshot({path:process.env.HOUSE17_CALENDAR_PROOF,animations:"disabled"});
       }
       assert.ok(await page.evaluate(([v,i])=>State.flag("history-done-"+v+"-"+i),[volume.id,i]));
       await close();
       await top().getByRole("button",{name:item.label+" · Filed",exact:true}).waitFor();
       solved++;
     }
     await close();
  }
  assert.equal(solved,50);
  await page.reload();await page.locator("#loader").waitFor({state:"hidden"});await use(page.locator("#btn-continue"));
  assert.equal(await page.evaluate(()=>State.flag("playerFieldNotes")),"Remember the picture, not just the date.");
  assert.deepEqual(await page.evaluate(()=>State.flag("playerBookPassages").map(x=>x.id)),["history:longitude"]);
  await use(page.locator("#btn-notes"));
  await use(top().getByRole("button",{name:"My notebook",exact:true}));
  await use(top().getByText("Saved passages (1)",{exact:true}));
  await use(top().getByRole("button",{name:"Remove passage from The Greenwich longitude papers",exact:true}));
  assert.equal(await page.evaluate(()=>State.flag("playerBookPassages").length),0);
  assert.equal(await top().getByLabel("My field notes").inputValue(),"Remember the picture, not just the date.");
  await close();
  assert.equal(await page.evaluate(()=>Object.keys(State.get().flags).filter(k=>k.startsWith("history-done-")).length),solved);
  assert.equal(await page.evaluate(()=>Array.isArray(State.flag("playerBookPassages"))&&State.flag("playerBookPassages").some(v=>v.id==="history:lost-days")),false);
  assert.deepEqual(errors,[]);
  console.log("PASS history archives",touch?"360px touch":"keyboard",solved,"actual puzzles filed and restored");
 }finally{await page.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await run(b,false);await run(b,true);}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
