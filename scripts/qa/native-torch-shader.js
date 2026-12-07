"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({reducedMotion:"reduce"}),errors=[];p.on("pageerror",e=>errors.push(e.message));
  p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#btn-full-survey").waitFor({state:"visible"});
  const values=await p.evaluate(()=>{
   function render(quality,beam){
    Settings.set("quality",quality);
    const c=document.createElement("canvas");c.width=384;c.height=216;
    const data={pos:new Float32Array([-8,-1,5,8,-1,5,8,2,5,-8,-1,5,8,2,5,-8,2,5]),color:new Float32Array(18).fill(.54)};
    const gpu=BellWebGL.open(c,{buildMesh:()=>data});
    if(!gpu||!gpu.draw({}, {x:0,z:0,yaw:0,pitch:0,eyeY:.5,lamp:beam},null))throw Error("No WebGL pixel probe");
    const gl=c.getContext("webgl"),px=new Uint8Array(4);let row=[];
    for(let x=0;x<384;x++){gl.readPixels(x,108,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);row.push(px[0]);}
    gpu.close();return row;
   }
   return Object.fromEntries(["high","medium","low"].map(q=>[q,[render(q,false),render(q,true)]]));
  });
  for(const [q,[off,on]] of Object.entries(values)){
   a.ok(on[192]-off[192]>44,q+" still reads at five metres");
   a.ok(Math.abs(on[375]-off[375])<3,q+" darkness outside the cone is unchanged");
   a.ok(off.every((v,i)=>i===0||Math.abs(v-off[i-1])<=2),q+" only coherent soft room texture, not pinprick noise");
  }
  a.deepEqual(errors,[]);console.log("PASS stronger five-metre torch, unchanged side darkness, smooth native texture across all graphics tiers",
   Object.fromEntries(Object.entries(values).map(([k,[d,l]])=>[k,{off:d[192],on:l[192],side:l[375],sideOff:d[375]}])));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
