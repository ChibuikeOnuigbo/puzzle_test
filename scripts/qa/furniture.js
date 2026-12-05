"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {mkdir}=require("node:fs/promises");
const path=require("node:path");

async function check(browser,touch){
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const input=el=>touch?el.tap():el.press("Enter");
  const hit=async id=>{
    const spot=page.locator(`#scene-holder [data-hs="${id}"]`);
    if(!touch)return input(spot);
    const point=await spot.evaluate(el=>{
      const b=el.getBoundingClientRect();
      for(const x of [.5,.27,.73])for(const y of [.5,.28,.72]){
        const xy=[b.x+b.width*x,b.y+b.height*y];if(document.elementFromPoint(...xy)===el)return xy;
      }
      return null;
    });
    assert.ok(point,id+" still has a real touch target");
    await page.touchscreen.tap(...point);
  };
  const put=room=>page.evaluate(room=>{State.setRoom(room);Dialogue.clear();Rooms.render();Game.refreshHUD();},room);
  try{
    await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
    await input(page.locator("#btn-new"));
    await page.evaluate(touch=>{
      for(const [k,v] of Object.entries({quality:touch?"low":"high",reducedMotion:true,fog:false,tiredness:false,master:0}))Settings.set(k,v);
      State.setFlag("entered");
    },touch);
    const out=process.env.HOUSE17_FURNITURE_SHOTS;
    if(out)await mkdir(out,{recursive:true});
    for(const room of ["childroom","frontbedroom","westbedroom","gallery"]){
      await put(room);
      const chair=room==="gallery", id=chair?"gchair":"bed";
      const art=page.locator(`#scene-holder [data-furniture="${chair?"chair":"bed"}"]`);
      const counts=await art.evaluate(el=>{
        const svg=el.closest("svg");
        const defs=new Set([...svg.querySelectorAll("[id]")].map(node=>node.id));
        const refs=[];
        for(const node of el.querySelectorAll("*"))for(const attr of node.attributes)
          for(const m of attr.value.matchAll(/url\(#([^)]*)\)/g))refs.push(m[1]);
        const box=el.getBBox();
        return {paths:el.querySelectorAll("path").length,refs:refs.length,
          missing:refs.filter(ref=>!defs.has(ref)),images:el.querySelectorAll("image").length,width:box.width,height:box.height};
      });
      assert.ok(counts.paths>(chair?10:26)&&counts.refs>=(chair?5:8),JSON.stringify({room,counts}));
      assert.deepEqual(counts.missing,[]);assert.equal(counts.images,0);
      assert.ok(counts.width>(chair?70:330)&&counts.height>150);
      if(out&&!touch){await page.evaluate(()=>document.activeElement.blur());await page.screenshot({path:path.join(out,room+".png")});}
      await hit(id);
      assert.match(await page.locator("#dialogue").innerText(),chair?/chair/i:/bed|mattress|pillow/i);
    }
    await put("childroom");
    await page.evaluate(()=>{State.get().investigation.encounter="search";State.save();Rooms.render();});
    await hit("bed");
    await page.getByRole("dialog",{name:"UNDER THE BED"}).waitFor();
    assert.equal(await page.evaluate(()=>Investigation.encounter()),"hidden");
    await input(page.getByRole("button",{name:"Hold still"}));
    await page.waitForFunction(()=>Investigation.encounter()==="clear");
    await hit("cback");
    await page.waitForFunction(()=>State.get().room==="landing"&&!Rooms.transitioning());
    if(!touch){
      const refs=await page.evaluate(()=>{
        const frame=Rooms.cameraFrame("childroom");
        const art=frame.querySelector("[data-furniture=bed]");
        const ids=[...art.querySelectorAll("linearGradient")].map(el=>el.id);
        return {ids,own:art.querySelector("path[fill*='-bed-furniture-wood']")?.getAttribute("fill")};
      });
      assert.ok(refs.ids.every(id=>id.startsWith("recording-")));
      assert.ok(refs.own?.startsWith("url(#recording-"));
    }
  }finally{await page.close();assert.deepEqual(errors,[]);}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{await check(browser,false);await check(browser,true);console.log("Furniture: all beds and the Gallery chair render with local materials and no image assets; low/360px touch, desktop, both concealment inputs, escape and isolated camera definitions passed.");}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
