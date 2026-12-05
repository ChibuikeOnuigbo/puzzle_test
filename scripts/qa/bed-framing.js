"use strict";
const assert = require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {join}=require("node:path");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const output=process.env.HOUSE17_BED_CAPTURE;
(async()=>{
  if(output)mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try {
    for(const [width,height,quality,touch] of [[1280,800,"high",false],[360,800,"low",true]]){
      const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
      const errors=[];page.on("pageerror",e=>errors.push(e.message));
      const use=loc=>touch?loc.tap():loc.click();
      try {
        await page.goto(url);
        await use(page.locator("#btn-full-survey"));
        for(const [room,word] of [["frontbedroom","blanket"],["westbedroom","double bed"],["childroom","bed|mattress|pillow"]]){
          await page.evaluate(({room,quality})=>{
            for(const [k,v] of Object.entries({quality,master:0,fog:false,reducedMotion:true}))Settings.set(k,v);
            State.setRoom(room);Dialogue.clear();Rooms.render();Game.refreshHUD();
          },{room,quality});
          const bed=page.locator("#scene-holder [data-hs=bed]");
          const furniture=page.locator("#scene-holder [data-furniture=bed]");
          assert.equal(await furniture.count(),1,room);
          assert.equal(await bed.count(),1,room);
          const centred=await furniture.evaluate(node=>{
            const a=node.getBoundingClientRect();
            const hit=document.querySelector("#scene-holder [data-hs=bed]").getBoundingClientRect();
            return a.left+a.width/2>=hit.left && a.left+a.width/2<=hit.right && a.top+a.height*.62>=hit.top && a.top+a.height*.62<=hit.bottom;
          });
          assert.ok(centred,`${room} bed art has drifted away from its hit area`);
          if(output)await page.screenshot({path:join(output,`${room}-${quality}.png`)});
          await use(bed);
          // The spare-room bed is also the hiding prop; its routine inspection
          // must continue firing while the current encounter is inactive.
          if(room==="childroom")assert.ok(await page.evaluate(()=>State.flag("sawCBed")));
          else await page.waitForFunction(w=>[...document.querySelectorAll("#dialogue,#dialogue-text,.dialogue")].some(e=>e.textContent.toLowerCase().includes(w)),word);
          assert.equal(await page.evaluate(()=>State.get().room),room);
        }
        assert.deepEqual(errors,[]);
        console.log("PASS all three beds align with clickable artwork on",width,quality);
      } finally {await page.close();}
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
