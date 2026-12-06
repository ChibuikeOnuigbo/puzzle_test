"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:830,height:1780}}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await p.locator("#loader").waitFor({state:"hidden"});
  const result=await p.evaluate(()=>{
   const grid=document.createElement("div");Object.assign(grid.style,{position:"absolute",inset:"0",display:"grid",gridTemplateColumns:"repeat(8,1fr)",zIndex:"999999",background:"#242028",padding:"12px",gap:"5px"});
   const fields=[];
   for(let frame=0;frame<WardGiant.frameCount;frame++){
    const cv=WardGiant.sprite(frame,"high"),low=WardGiant.sprite(frame,"low"),z=cv.getContext("2d");
    if(cv===low||cv.toDataURL()===low.toDataURL())throw Error("quality tiers must change the material: "+frame);
    fields.push({url:cv.toDataURL(),bottom:[...Array(cv.width)].some((_,x)=>z.getImageData(x,130,1,2).data.some((a,i)=>i%4===3&&a>0)),
      same:WardGiant.sprite(frame)===cv});
    cv.style.width="100%";cv.style.height="auto";cv.style.imageRendering="pixelated";grid.append(cv);
   }
   document.body.append(grid);
   return {directions:new Set(fields.slice(0,8).map(x=>x.url)).size,frames:new Set(fields.map(x=>x.url)).size,
    allFeet:fields.every(x=>x.bottom),allCached:fields.every(x=>x.same)};
  });
  console.log(result);
  a.equal(result.directions,8);a.ok(result.frames>=92,"Distinct angular poses should not collapse.");a.ok(result.allFeet&&result.allCached);a.deepEqual(errors,[]);
  if(process.env.HOUSE17_GIANT_ATLAS)await p.screenshot({path:process.env.HOUSE17_GIANT_ATLAS});
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
