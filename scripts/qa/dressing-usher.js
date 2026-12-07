"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core"),fs=require("node:fs");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:1280,height:800}}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await p.goto(process.env.HOUSE17_QA_URL);
  await p.locator("#loader").waitFor({state:"hidden"});
  const data=await p.evaluate(()=>{
   const sheet=document.createElement("canvas");sheet.width=1024;sheet.height=498;
   const ctx=sheet.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.fillStyle="#221b21";ctx.fillRect(0,0,sheet.width,sheet.height);
   ctx.font="20px Georgia";ctx.fillStyle="#e3cba2";ctx.fillText("The Dressing Loft usher · eight directions, four authentic stride poses",24,31);
   const s=[];
   for(const q of ["low","medium","high"]){
    const list=Array.from({length:32},(_,i)=>DressingUsherArt.render(i,q));
    const feet=list.map(c=>{
     const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data,w=c.width;
     for(let y=c.height-1;y>=0;y--)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>190)return y/c.height;
     return 0;
    });
    const face=id=>{
     const c=list[id],d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
     let bright=0;for(let y=Math.floor(c.height*.09);y<c.height*.30;y++) for(let x=0;x<c.width;x++){
       const i=(y*c.width+x)*4;
       if(d[i]>135&&d[i+1]>107&&d[i+2]>70&&d[i+3]>192)bright++;
     }
     return bright;
    };
    if(q==="high"){
      for(let phase=0;phase<4;phase++)for(let dir=0;dir<8;dir++){
        const x=dir*128+33,y=phase*111+57;
        ctx.fillStyle="#37272d";ctx.fillRect(x-13,y-6,90,103);
        ctx.drawImage(list[dir*4+phase],x,y,61,97);
      }
    }
    s.push({q,feet,distinct:new Set(list.map(c=>c.toDataURL())).size,front:face(0),rear:face(16)});
   }
   return {s,jpg:sheet.toDataURL("image/jpeg",.92).split(",")[1]};
  });
  for(const r of data.s){
   assert.equal(r.distinct,32);
   assert.ok(Math.max(...r.feet)-Math.min(...r.feet)<.015);
   assert.ok(Math.min(...r.feet)>.91);
   assert.ok(r.front>20&&r.rear===0);
  }
  if(process.env.HOUSE17_USHER_ATLAS)
    fs.writeFileSync(process.env.HOUSE17_USHER_ATLAS,Buffer.from(data.jpg,"base64"));
  assert.deepEqual(errors,[]);console.log("PASS Usher 32 distinct raster frames × 3 tiers: floor anchor and no mask on rear angles");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
