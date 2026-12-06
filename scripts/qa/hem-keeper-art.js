"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const out=process.env.HOUSE17_HEM_FRAME_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
   const p=await b.newPage({viewport:{width:1360,height:1010},reducedMotion:"reduce"}),errors=[];
   p.on("pageerror",e=>errors.push(e.message));
   await p.goto(url);
   await p.locator("#loader").waitFor({state:"hidden"});
   const summary=await p.evaluate(()=>{
     const root=document.createElement("div"),line=document.createElement("h1");
     root.style="position:fixed;inset:0;padding:23px 36px;z-index:9999;background:#27262b;color:#dec8a2;font:22px Georgia;pointer-events:none";
     line.style="font:30px Georgia;margin:0 0 12px";line.textContent="The Hem keeper · 8 angles, 4 gait poses";root.append(line);
     const atlas=document.createElement("canvas");atlas.width=1288;atlas.height=876;root.append(atlas);document.body.append(root);
     const ctx=atlas.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.fillStyle="#333138";ctx.fillRect(0,0,1288,876);
     const result={};
     for(const q of ["low","medium","high"]){
       Settings.set("quality",q);
       const sources=[];
       for(let i=0;i<32;i++){
         const c=HemExchangeArt.mesh.sprite(i),visible=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
         let body=0,border=0,red=0;
         for(let j=0;j<visible.length;j+=4)if(visible[j+3]>96){
           body++;const at=j/4,y=Math.floor(at/c.width),x=at%c.width;
           if(x===0||y===0||x===c.width-1||y===c.height-1)border++;
           if(visible[j]>visible[j+1]*1.6&&visible[j]>visible[j+2]*1.35)red++;
         }
         sources.push({frame:c.toDataURL(),w:c.width,h:c.height,body,border,red});
         if(q==="high"){
           const x=22+Math.floor(i/4)*160,y=18+i%4*216;
           ctx.fillStyle=(i>>2)%2?"#282830":"#36353a";ctx.fillRect(x-4,y-4,146,207);
           ctx.drawImage(c,x+14,y,c.width*1.65,c.height*1.65);
           ctx.fillStyle="#b8a897";ctx.font="14px Georgia";ctx.fillText((1+(i>>2))+" · "+(1+i%4),x+9,y+197);
         }
       }
       result[q]={count:new Set(sources.map(f=>f.frame)).size,border:sources.reduce((t,f)=>t+f.border,0),
        min:Math.min(...sources.map(f=>f.body)),red:sources[0].red,dimensions:[sources[0].w,sources[0].h]};
     }
     return result;
   });
   a.deepEqual(summary.high.dimensions,[64,112]);a.deepEqual(summary.medium.dimensions,[56,100]);a.deepEqual(summary.low.dimensions,[48,96]);
   a.equal(summary.high.count,32);a.equal(summary.medium.count,32);
   a.ok(summary.high.min>1100&&summary.medium.min>800);a.equal(summary.medium.border,0);a.equal(summary.high.border,0);
   a.ok(summary.high.red>12&&summary.low.red>0);a.deepEqual(errors,[]);
   if(out){await mkdir(out,{recursive:true});await p.screenshot({path:out+"/hem-keeper-32-frames.png"});}
   console.log(JSON.stringify(summary,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
