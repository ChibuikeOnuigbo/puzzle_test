"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),fs=require("node:fs");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({reducedMotion:"reduce"}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#btn-full-survey").waitFor();
  const r=await p.evaluate(()=>{
   const W=300,H=169,edition=SluiceFooting.edition(1);
   const samples={solid:[[-1.14,-3.12,0,-.19],[-1.55,-2.96,.21,-.12],[1.68,-2.94,-.15,-.17],[-2.19,4.01,.09,-.04]],
    bar:[[0,5.31,0,-.12],[.12,5.10,-.12,-.11],[-.16,6.34,Math.PI+.08,-.12],[.08,6.64,Math.PI-.08,-.06]]};
   function pane(quality,kind,compare){
    Settings.set("quality",quality);
    const room=SluiceNative.mesh(quality,false);
    const active=compare?{...room,
     ...(kind==="bar"?{movingLampBox:undefined}:{lampBoxes:[],practicalBlockers:[]})}:room;
    const c=document.createElement("canvas");c.width=W;c.height=H;
    const gpu=BellWebGL.open(c,active);
    if(!gpu)throw Error("The actual Sluice shader did not open");
    const gl=c.getContext("webgl");
    return {c,gpu,gl};
   }
   function frame(p,s,v){
    if(!p.gpu.draw(s,v,null))throw Error("Sluice drew no frame");
    const out=new Uint8Array(W*H*4),g=p.gl;
    g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,out);
    return out;
   }
   function diff(before,after){
    let changed=0,drop=0,rise=0;
    for(let i=0;i<before.length;i+=4){
     const d=before[i]-after[i];
     if(d>3)changed++;
     drop=Math.max(drop,d);rise=Math.max(rise,-d);
    }
    return {changed,drop,rise};
   }
   const result={},photos={};
   for(const q of ["high","medium","low"]){
    result[q]={};
    for(const [kind,angles] of Object.entries(samples)){
     const old=pane(q,kind,true),live=pane(q,kind,false);
     try{
      let best=null;
      const s={edition,assembled:true,closed:kind==="bar",latchPose:kind==="bar"?1:0,time:0};
      for(const [x,z,yaw,pitch] of angles){
       const v={x,z,yaw,pitch,eyeY:1.54,aspect:W/H,lamp:true,walkSeconds:0};
       const same=diff(frame(old,s,v),frame(live,s,v));
       if(!best||same.changed>best.changed)best={...same,v};
      }
      const noLamp={...best.v,lamp:false};
      best.off=diff(frame(old,s,noLamp),frame(live,s,noLamp));
      if(kind==="bar"){
       const open={...s,closed:false,latchPose:0};
       best.open=diff(frame(old,open,best.v),frame(live,open,best.v));
      }
      if(q==="high"){
       frame(old,s,best.v);frame(live,s,best.v);
       photos[kind]=[old.c.toDataURL(),live.c.toDataURL()];
      }
      result[q][kind]=best;
     }finally{for(const v of [old,live]){v.gpu.close();v.gl.getExtension("WEBGL_lose_context")?.loseContext();}}
    }
   }
   return {result,photos};
  });
  for(const [q,p] of Object.entries(r.result)){
   for(const [kind,s] of Object.entries(p)){
    a.equal(s.rise,0,q+" "+kind+" introducing a blocker may not add light");
    if(q==="low")a.equal(s.drop,0,q+" no new rays");
    else{a.ok(s.changed>7&&s.drop>4,JSON.stringify({q,kind,s}));}
    if(kind==="bar"){
     a.equal(s.off.drop,0,q+" the crossbar has no carried-light shadow when the lantern is off");
     a.equal(s.open.drop,0,q+" the lifted crossbar clears the sampled path");
    }
   }
  }
  const out=process.env.HOUSE17_SLUICE_LIGHT_OUT;
  if(out){fs.mkdirSync(out,{recursive:true});for(const [kind,pics] of Object.entries(r.photos)){
   for(const [i,s] of pics.entries())fs.writeFileSync(out+"/"+kind+"-"+["without","with"][i]+".png",Buffer.from(s.split(",")[1],"base64"));
  }}
  a.deepEqual(errors,[]);console.log("PASS physical Sluice solids and elevated grille tested on GPU High/Medium/Low",JSON.stringify(r.result));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
