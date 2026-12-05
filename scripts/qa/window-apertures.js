"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
(async()=>{const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  for(const mobile of [false,true]){
   const p=await browser.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:360,height:720}:{width:1280,height:720}});
   const errors=[];p.on("pageerror",e=>errors.push(e.message));
   await p.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
   const button=p.locator("#btn-new");if(mobile)await button.tap();else await button.click();
   for(const [room,id,sel] of [["diningroom","dining-dawn","#v_dwin"],["landing","landing-daylight","#v_lwin"],
    ["attic","attic-round","#v_awin"],["conservatory","conservatory-roof","#v_conroof"],["porch","porch-west","#v_win1"],["porch","porch-east","#v_win2"],["transomglass","transom-witness","#v-transom-profile"],["transomdrapes","transom-witness","#v-transom-shade"]]){
     for(const tier of ["high","medium","low"]){
      await p.evaluate(({room,tier})=>{Settings.set("quality",tier);Settings.set("fog",false);State.setRoom(room);Rooms.render();Dialogue.clear();},{room,tier});
      const part=p.locator(sel),layer=part.locator('[data-pane-finish="'+id+'"]');
      a.equal(await layer.count(),tier==="low"||room==="transomdrapes"?0:1);
      if(id==="porch-east"){
        a.equal(await p.locator('#hotspots [data-hs="win"]').getAttribute("data-target"),"v_win2");
        a.equal(await part.locator("[data-porch-window-glow]").count(),1);
        if(tier!=="low")a.equal(await part.locator('[data-pane-finish] ~ [data-porch-window-glow]').count(),1);
      }
      if(room==="transomglass"||room==="transomdrapes"){
        a.equal(await part.locator("[data-transom-trace]").count(),1);
        if(room==="transomglass"&&tier!=="low")a.equal(await layer.evaluate(e=>!!(e.compareDocumentPosition(document.querySelector('[data-transom-trace]'))&4)),true);
      }
      if(room==="attic"){
        a.equal(await p.locator('#hotspots [data-hs="awin"]').getAttribute("data-target"),"v_awin");
        if(tier!=="low")a.equal(await layer.evaluate(e=>e.parentElement.getAttribute("clip-path")),"url(#attic-finish-round)");
      }
      if(room==="conservatory"){
        if(tier!=="low")a.equal(await layer.evaluate(e=>e.parentElement.getAttribute("clip-path")),"url(#conservatory-finish-roof)");
        a.equal(await p.locator("[data-conservatory-walls] [data-pane-finish]").count(),tier==="low"?0:8);
      }
     }
    }
    a.deepEqual(errors,[]);await p.close();
    console.log("PASS "+(mobile?"phone":"desktop")+": round and sloped clipping, dining dawn, landing daylight and original attic hotspot binding");
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
