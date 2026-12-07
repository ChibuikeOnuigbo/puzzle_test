"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),fs=require("node:fs");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({reducedMotion:"reduce"}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#btn-full-survey").waitFor();
  const report=await p.evaluate(()=>{
   const w=ApronPlay.fresh(17936),world=GhostApronArt.mesh("high"),W=288,H=162;
   const cases=[[-1.75,-2.65,.20],[-.95,-2.53,.22],[-.71,-2.49,.26],[-.26,-2.65,.02],[.16,-2.65,.04],[.45,-2.48,-.03],[1.15,-2.65,-.20],[1.17,1.55,Math.PI],[-1.14,1.32,Math.PI-.16],[2,1.63,Math.PI-.30]];
   function pane(q,active,feed=world){
    Settings.set("quality",q);
    const canvas=document.createElement("canvas");
    canvas.width=W;canvas.height=H;
    const gpu=BellWebGL.open(canvas,{...feed,lampBoxesActive:active});
    if(!gpu)throw Error("native renderer unavailable");
    return {gpu,canvas,context:canvas.getContext("webgl")};
   }
   function sample(pane,s,view){
    if(!pane.gpu.draw(s,view,null))throw Error("no frame");
    const gl=pane.context,px=new Uint8Array(W*H*4);
    gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);
    return px;
   }
   function delta(reference,measured){
    let count=0,maxDrop=0,maxRise=0;
    for(let i=0;i<reference.length;i+=4){
     const dx=reference[i]-measured[i];if(dx>4)count++;
     maxDrop=Math.max(maxDrop,dx);maxRise=Math.max(maxRise,-dx);
    }
    return {count,maxDrop,maxRise};
   }
   let result={},proof=[];
   for(const quality of ["high","medium","low"]){
    const old=pane(quality,()=>false),updated=pane(quality,world.lampBoxesActive);
    try{
     let best={count:0,maxDrop:0,maxRise:0};
     for(const [x,z,yaw] of cases){
      const view={x,z,yaw,pitch:-.12,eyeY:1.54,lamp:true};
      if(!ApronPlay.clear(w,{x,y:0,z},{x,y:0,z},.178))continue;
      const d=delta(sample(old,w,view),sample(updated,w,view));
      if(!best.view||d.count>best.count)best={...d,view};
     }
     const off={...best.view,lamp:false};
     best.off=delta(sample(old,w,off),sample(updated,w,off));
     const wing={...w,where:"callroom"};
     const wingView={x:-.2,z:-1.3,yaw:0,pitch:-.1,eyeY:1.54,lamp:true};
     best.wing=delta(sample(old,wing,wingView),sample(updated,wing,wingView));
     if(quality==="high"){
      sample(old,w,best.view);proof.push(old.canvas.toDataURL());
      sample(updated,w,best.view);proof.push(updated.canvas.toDataURL());
     }
     result[quality]=best;
    }finally{old.gpu.close();updated.gpu.close();}
   }
   return {result,proof};
  });
  for(const [q,d] of Object.entries(report.result)){
   a.deepEqual([d.off.maxDrop,d.off.maxRise,d.wing.maxDrop,d.wing.maxRise],[0,0,0,0],q+" no shadow when off or in the neighboring set");
   a.equal(d.maxRise,0,q+" a blocker cannot add light");
   if(q==="low")a.equal(d.maxDrop,0);
   else{a.ok(d.count>30,q+" a physical baffle visibly occludes the beam: "+JSON.stringify(d));a.ok(d.maxDrop>10);}
  }
  if(process.env.HOUSE17_APRON_SHADOW_OUT){
   const out=process.env.HOUSE17_APRON_SHADOW_OUT;fs.mkdirSync(out,{recursive:true});
   for(const [i,s] of report.proof.entries())fs.writeFileSync(out+"/"+["old.png","physical.png"][i],Buffer.from(s.split(",")[1],"base64"));
  }
  a.deepEqual(errors,[]);console.log("PASS physical Ghost Apron carried-light occlusion across graphics tiers",JSON.stringify(report.result));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
