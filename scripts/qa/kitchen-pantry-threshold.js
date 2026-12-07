"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs"),
 url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_PANTRY_PROOF;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 if(out)fs.mkdirSync(out,{recursive:true});
 try{
  for(const [quality,input] of [["high","mouse"],["medium","keyboard"],["low","touch"]]){
   const touch=input==="touch",w=touch?360:1280,p=await b.newPage({viewport:{width:w,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
   const error=[];p.on("pageerror",e=>error.push(e.message));p.on("console",e=>{if(e.type()==="error")error.push(e.text());});
   const use=e=>touch?e.tap():input==="keyboard"?e.press("Enter"):e.click(),
    spot=id=>p.locator('#scene-holder [data-hs="'+id+'"]'),entry=p.locator("#scene-holder #v_stock-entry");
   const at=id=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
   const shot=async name=>{if(out&&quality==="high"){await p.mouse.move(14,750);await p.screenshot({path:out+"/"+name+".png",animations:"disabled"});}};
   try{
    await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await use(p.locator("#btn-full-survey"));await at("porch");
    await p.evaluate(q=>{
      Settings.set("quality",q);Settings.set("master",0);Settings.set("reducedMotion",true);Settings.set("fog",false);
      State.setFlag("entered");State.setFlag("falseKitchen",true);State.setRoom("kitchen");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },quality);
    a.equal(await entry.count(),0);
    await p.evaluate(()=>{State.setFlag("falseKitchen",false);Rooms.render();Game.refreshHUD();});
    await at("kitchen");
    a.equal(await entry.getAttribute("data-floor-hatch"),"stair");
    a.equal(await entry.getAttribute("data-wall-frame"),null);
    a.equal(await entry.locator("[data-hatch-mounted=label]").getAttribute("data-hatch-label"),"PANTRY");
    const rectangles=await p.evaluate(()=>{
     const svg=document.querySelector("#scene-holder>svg"),basis=svg.getScreenCTM().inverse(),
      room=n=>{const r=n.getBoundingClientRect();return [new DOMPoint(r.left,r.top).matrixTransform(basis),new DOMPoint(r.right,r.bottom).matrixTransform(basis)];};
     const art=room(svg.querySelector("#v_stock-entry")),hit=room(svg.querySelector('[data-hs="stock-entry"]'));
     const ids=["v_fridge","v_table","v_lockbox","v_chair2","v_kwin"];
     const others=ids.map(id=>[id,room(svg.querySelector("#"+id))]);
     const overlaps=others.filter(([,k])=>hit[0].x<k[1].x&&hit[1].x>k[0].x&&hit[0].y<k[1].y&&hit[1].y>k[0].y).map(([k])=>k);
     return {visible:art[0].y>560&&art[1].y<711,cover:hit[0].x<art[0].x&&hit[1].x>art[1].x&&hit[0].y<=art[0].y&&hit[1].y>=art[1].y,overlaps};
    });
    a.deepEqual(rectangles,{visible:true,cover:true,overlaps:[]});
    await shot("kitchen-cold-pantry-floor-stair");
    await use(spot("stock-entry"));await at("stockpantry");
    a.equal(await p.locator('#v_stock-kitchen [data-pantry-return-stair="up"]').count(),1);
    await shot("cold-pantry-kitchen-return-stair");
    await use(spot("stock-kitchen"));await at("kitchen");a.equal(await entry.count(),1);a.deepEqual(error,[]);
    console.log("PASS",quality,input,"recess fits clear floor, one input each way, false room still blocked");
   }finally{await p.close();}
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
