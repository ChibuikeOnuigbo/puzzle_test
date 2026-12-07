"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_BATH_FURNISHINGS_PROOF;
const here=(p,r)=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
async function run(b,q,mode){
 const active=mode==="mouse",phone=mode==="touch",p=await b.newPage({viewport:{width:phone?360:1280,height:800},hasTouch:phone,isMobile:phone,reducedMotion:active?"no-preference":"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=l=>phone?l.tap():active?l.click():l.press("Enter");
 const h=id=>p.locator('#scene-holder>svg > #hotspots [data-hs="'+id+'"]');
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator("#btn-new"));await here(p,"porch");
   await p.evaluate(({q,active})=>{
     for(const [k,v] of Object.entries({quality:q,master:0,reducedMotion:!active,tiredness:false,fog:false}))Settings.set(k,v);
     State.setFlag("entered");State.setFlag("backAccess");State.setRoom("bathroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{q,active});
   const art=p.locator('[data-bath-furnishing="washstand"]'),cloth=p.locator('[data-bath-furnishing="towel"]');
   a.equal(await art.getAttribute("data-tier"),q);a.equal(await cloth.getAttribute("data-tier"),q);
   a.equal(await art.locator("[data-jug-mouth]").count(),1);a.equal(await art.locator("[data-jug-body]").count(),1);
   a.equal(await art.locator("[data-jug-handle]").count(),1);
   a.equal(await art.locator("[data-jug-crazing]").count(),q==="high"?1:0);
   a.equal(await art.locator('[data-wet-water="still-washbasin"]').count(),1);
   a.equal(await cloth.locator("[data-towel-weave]").count(),q==="low"?0:1);
   if(q!=="low"){
     const src=await cloth.locator("#bf-linen image").getAttribute("href");
     a.equal(await p.evaluate(async s=>{const img=new Image();img.src=s;await img.decode();return img.naturalWidth;},src),q==="high"?352:176);
   }
   const fit=await art.evaluate(el=>{
     const feet=el.querySelector("[data-washstand-legs]").getBBox();
     const shadow=[...el.querySelectorAll("[data-washstand-contact]")].map(c=>[c.cx.baseVal.value,c.cy.baseVal.value]);
     const mouth=el.querySelector("[data-jug-mouth]").getBBox(),body=el.querySelector("[data-jug-body]").getBBox(),handle=el.querySelector("[data-jug-handle]").getBBox();
     return {floor:shadow.every(([,y])=>Math.abs(y-feet.y-feet.height)<1),mouth:mouth.y+mouth.height<body.y+14,joined:handle.x<body.x+body.width&&handle.y<444};
   });
   a.deepEqual(fit,{floor:true,mouth:true,joined:true});
   if(active&&out){
     await p.waitForFunction(()=>Number(getComputedStyle(document.getElementById("fader")).opacity)<.025);
     await p.mouse.move(1277,796);await p.screenshot({path:out+"/washstand-and-towel.png"});
   }
   const rail=await cloth.locator("[data-towel-rail]").evaluate(e=>[e.x.baseVal.value,e.y.baseVal.value,e.getAttribute("transform")]);
   await use(h("btowel"));
   if(active){
     await p.waitForFunction(()=>Array.from(document.querySelector("[data-towel-folds]").transform.animVal).some(x=>Math.abs(x.angle)>.3));
     await p.waitForFunction(()=>Array.from(document.querySelector("[data-towel-folds]").transform.animVal).every(x=>Math.abs(x.angle)<.1));
   }else a.equal(await cloth.locator("[data-towel-nudge]").count(),0);
   a.deepEqual(await cloth.locator("[data-towel-rail]").evaluate(e=>[e.x.baseVal.value,e.y.baseVal.value,e.getAttribute("transform")]),rail);
   await use(h("bstand"));a.equal(await h("bstand").count(),1);
   await use(h("btoilet")).catch(async()=>{await p.evaluate(()=>Dialogue.clear());await use(h("btoilet"));});
   a.equal(await p.locator("#v_btoilet").getAttribute("data-prop-state"),"open");
   await use(h("bback"));await here(p,"gallery");
   await use(h("gbath"));await here(p,"bathroom");
   a.equal(await p.locator("#v_btoilet").getAttribute("data-prop-state"),"open");
   console.log("PASS",q,mode,"grounded washstand, mounted jug, linen tier, towel motion, seat and exit");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{if(out)await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [q,m]of [["high","mouse"],["medium","key"],["low","touch"]])await run(b,q,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
