"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({reducedMotion:"reduce"}),errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#btn-full-survey").waitFor({state:"visible"});
  const shots=await p.evaluate(()=>{
   const get=(quality,panel)=>{
    Settings.set("quality",quality);
    const c=document.createElement("canvas");c.width=384;c.height=216;
    const m={sky:[0,0,0],practicals:[DreamPracticalLight.config({x:0,y:2,z:0,zone:[-2,2,0,4],level:1,phase:0,steady:true,
      axis:[0,-.45,1],tint:[1,.77,.56]})],practicalBlockers:panel?[{x0:-.33,x1:.33,y0:.96,y1:1.46,z0:1.25,z1:1.60}]:[],
      buildMesh:()=>({pos:new Float32Array([-2,0,3,2,0,3,2,.95,3,-2,0,3,2,.95,3,-2,.95,3]),color:new Float32Array(18).fill(.52)})};
    const space=BellWebGL.open(c,m);
    if(!space||!space.draw({}, {x:0,yaw:0,z:0,eyeY:.45,pitch:0,lamp:false},null))throw Error("The test receiver did not render in WebGL");
    const gl=c.getContext("webgl"),pixel=new Uint8Array(4);
    const rgb=x=>{gl.readPixels(x,108,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);return [...pixel.slice(0,3)];};
    const result=[rgb(192),rgb(260)];
    space.close();return result;
   };
   return Object.fromEntries(["high","medium","low"].map(q=>[q,[get(q,false),get(q,true)]]));
  });
  for(const q of ["high","medium"]){
   const [[lit,side],[shadow,clear]]=shots[q];
   a.ok(shadow[0]<lit[0]-8,`${q}: depth blocker must cut the direct warm contribution`);
   a.ok(shadow[0]>14,"ambient remains on the receiver");
   a.deepEqual(side,clear,"the separate open ray retains the exact original color");
  }
  a.deepEqual(shots.low[0],shots.low[1],"low renders its existing unlit mesh without extra shadow work");
  a.deepEqual(errors,[]);
  console.log("PASS countervoice practical blocker framebuffer High/Medium/Low",JSON.stringify(shots));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
