"use strict";

const a=require("node:assert/strict"),{createHash}=require("node:crypto"),{mkdir}=require("node:fs/promises"),{chromium}=require("playwright-core");
const host=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000", baseline=process.env.HOUSE17_ETTA_BASELINE;
const out=process.env.HOUSE17_ETTA_MATERIAL_PROOF;
const hash=buffer=>createHash("sha256").update(buffer).digest("hex");

async function sample(browser,quality,{blocked=false,origin=host,old=false}={}){
  const p=await browser.newPage({viewport:{width:1152,height:744},reducedMotion:"reduce"});
  const requests=[],errors=[];
  p.on("request",req=>{if(req.url().includes("/art/etta-masonry/"))requests.push(req.url());});
  p.on("pageerror",error=>errors.push(error.message));
  if(blocked)await p.route("**/art/etta-masonry/*.webp",r=>r.abort());
  try{
    await p.goto(origin+"/src/preview/?hunt=1&etta=1&qa&still=1&sfx=0&quality="+quality);
    const read=()=>p.evaluate(()=>getDeletedWingState());
    await p.waitForFunction(()=>window.getDeletedWingState?.().frame>=5);
    if(!old&&!blocked&&quality!=="low")await p.waitForFunction(()=>Object.values(getDeletedWingState().etta.maps).every(Boolean));
    const s=await read();
    a.equal(s.error,0);
    a.deepEqual([s.x,s.y,s.z],[1.14,1.54,0]);
    if(!old){
      a.equal(s.etta.materialSize,{low:0,medium:64,high:128}[quality]);
      a.equal(Object.values(s.etta.maps).every(Boolean),!blocked&&quality!=="low");
      a.equal(requests.length,quality==="low"?0:3);
      for(const u of requests)a.match(u,new RegExp("-"+s.etta.materialSize+"[.]webp$"));
    }
    const image=await p.screenshot({clip:{x:180,y:130,width:690,height:370}});
    if(out&&!old&&!blocked)await p.screenshot({path:out+"/etta-"+quality+".png"});
    if(!old){
      await p.locator("#scene").focus();
      await p.keyboard.down("w");
      try{
        await p.waitForFunction(()=>getDeletedWingState().x>4.40);
        const t=(await read()).frame;
        await p.waitForFunction(f=>getDeletedWingState().frame>f+18,t);
      }finally{await p.keyboard.up("w");}
      const stop=(await read()).x;
      a.ok(stop>4.42&&stop<=4.48,"the partition still stops the body without reliance on texture");
      a.deepEqual(errors,[]);
      console.log(quality,blocked?"image failure fallback":"normal","requests",requests.length,"contact",stop.toFixed(3));
    }
    return hash(image);
  }finally{await p.close();}
}

(async()=>{
  if(out)await mkdir(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{
    const low=await sample(b,"low");
    if(baseline){
      a.equal(low,await sample(b,"low",{origin:baseline,old:true}),"the low-profile central view remains pixel-identical");
      console.log("low central crop pixel-identical against the previous renderer");
    }
    await sample(b,"medium");
    a.notEqual(low,await sample(b,"high"),"the original procedural fallback is not the photographic pass");
    await sample(b,"high",{blocked:true});
    console.log("PASS three profiles, same solid partition, and recoverable texture load failure");
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
