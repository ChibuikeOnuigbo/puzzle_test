"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const origin=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const dir=process.env.HOUSE17_TABLEWARE_CAPTURE;
async function run(b,viewport,mobile){
 const p=await b.newPage({viewport,isMobile:mobile,hasTouch:mobile});
 const errors=[],hits=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("response",r=>{if(r.url().includes("/art/tableware/"))hits.push([r.url(),r.status()]);});
 const activate=loc=>mobile?loc.tap():loc.click();
 async function show(room,q,count){
   await p.evaluate(({room,q,count})=>{
      Settings.set("quality",q);Settings.set("fog",false);
      State.get().counts.apples=count;
      State.get().counts.bread=Math.min(3,count-2);
      State.setFlag("act2",room==="diningroom");
      State.setRoom(room);Rooms.render();Dialogue.clear();
   },{room,q,count});
 }
 async function assetsSettled(){
   await p.evaluate(async()=>await Promise.all([...document.querySelectorAll("[data-tableware-sprite]")].map(el=>new Promise((ok,fail)=>{
      const image=new Image();image.onload=ok;image.onerror=fail;image.src=el.getAttribute("href");
   }))));
 }
 try{
   await p.goto(origin);await activate(p.locator("#btn-new"));
   for(const q of ["low","medium","high"]){
     for(let count=3;count<=6;count++){
       await show("kitchen",q,count);
       const fruit=p.locator('#v_bowl [data-count-item="apple"]');
       a.equal(await fruit.count(),count);
       let last=null;
       for(const item of await fruit.all()){
         const box=await item.boundingBox();
         if(last)a.ok(last.x+last.width<box.x,"Adjacent apples overlap");
         last=box;
       }
       const sprites=p.locator('#v_bowl [data-tableware-sprite]');
       a.equal(await sprites.count(),q==="low"?0:count);
       if(q!=="low")a.match(await sprites.first().getAttribute("href"),new RegExp("-"+q+"\\.webp$"));
       const loaves=p.locator('#v_bread [data-count-item="loaf"]');
       a.equal(await loaves.count(),Math.min(3,count-2));
       a.equal(await loaves.locator('[data-tableware-sprite="scored-loaf"]').count(),q==="low"?0:Math.min(3,count-2));
       const loafBounds=await loaves.evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return [b.left,b.right];}));
       for(let i=1;i<loafBounds.length;i++)a.ok(loafBounds[i-1][1]<loafBounds[i][0],"each roll has an individually countable silhouette");
       await assetsSettled();
     }
     await show("diningroom",q,6);
     a.equal(await p.locator('[data-tableware="dinner-plate"]').count(),4);
     a.equal(await p.locator('[data-tableware="pastry-basket"] [data-tableware-sprite]').count(),q==="low"?0:3);
     for(const id of ["glazed-roast","garden-greens","iced-cake"])a.equal(await p.locator('[data-tableware-sprite="'+id+'"]').count(),q==="low"?0:1);
     a.equal(await p.locator('[data-cake-candle]').count(),17,"the glass and sprite keep the original candle clue");
     a.equal(await p.locator('#v_tin-stand').count(),1);
     await assetsSettled();
     if(!mobile&&dir&&q==="high")await p.screenshot({path:dir+"/02-dining-room-supper.png",animations:"disabled"});
   }
   await show("kitchen","high",6);
   await assetsSettled();
   if(!mobile&&dir)await p.screenshot({path:dir+"/01-kitchen-six-apples.png",animations:"disabled"});
   await activate(p.locator('#hotspots [data-hs="bowl"]'));
   a.equal(await p.evaluate(()=>State.flag("clue_apples")),true);
   await activate(p.locator('#hotspots [data-hs="bread"]'));
   a.equal(await p.evaluate(()=>State.flag("clue_bread")),true);
   a.ok(hits.some(([url,status])=>url.includes("apple-a-high")&&status<400));
   a.ok(hits.every(([,status])=>status<400));
   a.deepEqual(errors,[]);
   console.log("PASS "+viewport.width+"x"+viewport.height+": count silhouettes, asset tiers and native fruit interaction");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await run(b,{width:1280,height:720},false);await run(b,{width:360,height:700},true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
