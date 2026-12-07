"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),fs=require("node:fs");
const dir=process.env.HOUSE17_TORCH_EDGE_OUT;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({viewport:{width:960,height:540},reducedMotion:"reduce"});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await p.addInitScript(()=>window.__QA__=true);await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#btn-full-survey").waitFor();
  const status=await p.evaluate(()=>{
   const paint=new Float32Array(18).fill(.52),
     plate=new Float32Array([-5,-.3,4.2,5,-.3,4.2,5,2.5,4.2,-5,-.3,4.2,5,2.5,4.2,-5,2.5,4.2]);
   const v={x:0,z:-.5,yaw:0,pitch:0,eyeY:1.18,lamp:true,aspect:16/9,walkSeconds:0};
   function draw(q,shade,kind){
    Settings.set("quality",q);
    const can=document.createElement("canvas");can.width=768;can.height=432;
    const data={pos:plate,color:paint},rect={x0:-.45,x1:-.03,z0:1.44,z1:1.61,h:2.2};
    const world={sky:[.02,.02,.02],buildMesh:()=>data,
      ...(kind==="torch"?{carriedLamp:"torch",lampFootprint:()=>true,lampBoxes:shade?[rect]:[]}:
     {practicals:[DreamPracticalLight.config({x:-.53,y:1.5,z:.3,zone:[-6,6,-.8,5],level:1,phase:0,axis:[.12,-.27,1]})],
      practicalBlockers:shade?[{...rect,y0:0,y1:rect.h}]:[]})};
    const r=BellWebGL.open(can,world);
    if(!r||!r.draw({},v,null))throw Error("No WebGL finish probe");
    const gl=can.getContext("webgl"),raw=new Uint8Array(768*4),row=[];
    gl.readPixels(0,216,768,1,gl.RGBA,gl.UNSIGNED_BYTE,raw);
    for(let i=0;i<768;i++)row.push(raw[i*4]);
    const res={row,samples:+can.dataset.nativeEdgeSamples,math:can.dataset.nativeMath,quads:+can.dataset.heldTorch};
    r.close();return res;
   }
   const report={};
   for(const type of ["torch","practical"]){
    report[type]={};
    for(const quality of ["low","medium","high"]){
     const open=draw(quality,false,type),shadow=draw(quality,true,type),ds=open.row.map((x,i)=>x-shadow.row[i]);
     // Read an actual penumbra population relative to the fully shadowed
     // receiver near the centre of this otherwise flat synthetic setup.
     const blocked=[...ds].sort((x,y)=>y-x).slice(3,10);
     const strength=blocked.reduce((x,y)=>x+y,0)/blocked.length;
     const transitions=ds.reduce((n,x,i)=>n+(i>150&&i<520&&x>strength*.14&&x<strength*.7?1:0),0);
     report[type][quality]={strength,transitions,outside:ds.at(-30),samples:open.samples,math:open.math,quads:open.quads||0};
    }
   }
   return report;
  });
  a.deepEqual(errors,[]);
  a.equal(status.torch.low.samples,0);
  a.ok(status.torch.high.quads>260&&status.torch.high.quads<=288);
  a.ok(status.torch.medium.strength>15&&status.torch.high.strength>15,JSON.stringify(status));
  a.ok(status.torch.high.transitions>status.torch.medium.transitions,JSON.stringify(status));
  a.ok(status.practical.high.transitions>status.practical.medium.transitions,JSON.stringify(status));
  a.ok(Math.abs(status.torch.high.outside)<3);
  if(dir){
   fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+"/probe.json",JSON.stringify(status,null,2));
   const shots=await p.evaluate(()=>{
    Settings.set("quality","high");const pos=[],color=[];
    CarriedLantern.torchShell({apply:([x,y,z])=>[3.4*x,3.4*y,3.4*z]},"high",true,(c,a,b,k,d)=>{
     for(const q of [a,b,k,a,k,d]){pos.push(...q);color.push(...c);}
    });
    const mesh={pos:new Float32Array(pos),color:new Float32Array(color)},out=[];
    for(const [x,z] of [[.83,-.85],[.91,.75]]){
     const c=document.createElement("canvas");c.width=680;c.height=420;
     const gpu=BellWebGL.open(c,{buildMesh:()=>mesh,sky:[.037,.046,.052]});
     const v={x,z,yaw:Math.atan2(-x,-z),pitch:-.11,eyeY:.215,lamp:true};
     gpu.draw({},v,null);out.push(c.toDataURL("image/png").split(",")[1]);gpu.close();
    }
    return out;
   });
   for(const [i,name] of ["sealed-tail","recessed-lens"].entries())fs.writeFileSync(dir+"/"+name+".png",Buffer.from(shots[i],"base64"));
  }
  console.log("PASS native smooth edges and bounded 3-ray penumbra",JSON.stringify(status));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
