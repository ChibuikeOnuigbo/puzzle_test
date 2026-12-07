"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),fs=require("node:fs");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({reducedMotion:"reduce"}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#btn-full-survey").waitFor({state:"visible"});
  const proof=await p.evaluate(()=>{
   const t=ThirdLanding.setup(2136),mode={x:-2.54,z:2.49,eyeY:1.57,yaw:1.694,pitch:-.05,lamp:true,room:ThirdLanding.room};
   const lamp=DreamPracticalLight.config({x:.02,y:2.58,z:.39,zone:[-3.74,3.74,-3.83,3.86],
    axis:[.13,-1,.3],level:.62,steady:true,phase:0,tint:[.97,.65,.44]});
   const draw={};
   for(const tier of ["low","medium","high"]){
    Settings.set("quality",tier);
    const c=document.createElement("canvas");c.width=612;c.height=344;
    const mat=ThirdLandingArt.mesh(t,tier);
    const gpu=BellWebGL.open(c,{buildMesh:()=>mat,practicals:[lamp]});
    if(!gpu||!gpu.draw(t,mode,null))throw Error("Actual freight mesh did not render");
    const gl=c.getContext("webgl"),ptr=new Uint8Array(612*344*4);gl.readPixels(0,0,612,344,gl.RGBA,gl.UNSIGNED_BYTE,ptr);
    const values=new Set();for(let i=0;i<ptr.length;i+=4)values.add(ptr[i]);
    draw[tier]={triangles:mat.pos.length/9,lengthMatch:mat.pos.length===mat.color.length,values:values.size,frame:c.toDataURL()};
    gpu.close();
   }
   return draw;
  });
  a.ok(proof.low.triangles<proof.medium.triangles&&proof.medium.triangles<proof.high.triangles);
  a.ok(proof.high.triangles<6500,"scope is a bounded cabinet finish, not a whole-room dense mesh");
  a.ok(Object.values(proof).every(x=>x.lengthMatch&&x.values>25),"each tier rendered a visible native room");
  a.deepEqual(errors,[]);
  const out=process.env.HOUSE17_PATINA_OUT;if(out){
   fs.mkdirSync(out,{recursive:true});
   for(const tier of ["low","medium","high"])fs.writeFileSync(out+"/"+tier+".png",Buffer.from(proof[tier].frame.split(",")[1],"base64"));
  }
  console.log("PASS native freight furnishings render in all three tiers with bounded cabinet geometry",
    JSON.stringify(Object.fromEntries(Object.entries(proof).map(([k,v])=>[k,{triangles:v.triangles,toneValues:v.values}]))));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
