"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
  const p=await b.newPage({reducedMotion:"reduce"}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.goto(process.env.HOUSE17_QA_URL);await p.locator("#btn-full-survey").waitFor();
  const results=await p.evaluate(()=>{
   const floor=(level,wall,dark)=>{
    const pos=[],color=[],ink=dark?[.083,.065,.072]:[.6,.48,.40];
    const face=(c,...v)=>{for(const i of [0,1,2,0,2,3]){pos.push(...v[i]);color.push(...c);}};
    face(ink,[-4,level,1],[4,level,1],[4,level,8],[-4,level,8]);
    if(wall)face([.26,.33,.37],[-1,level,1.82],[1,level,1.82],[1,2.1,1.82],[-1,2.1,1.82]);
    return {pos:new Float32Array(pos),color:new Float32Array(color)};
   };
   function run(quality,level,plane,wall,dark){
    Settings.set("quality",quality);
    const c=document.createElement("canvas"),sprite=document.createElement("canvas");c.width=320;c.height=180;sprite.width=sprite.height=2;
    sprite.getContext("2d").clearRect(0,0,2,2);
    const glRun=BellWebGL.open(c,{buildMesh:()=>floor(level,wall,dark),sprite:()=>sprite,contactShadow:true,
     contactPlane:()=>plane,shadowSize:[.56,.33]});
    if(!glRun)throw Error("Missing native shaded canvas");
    const s={deleted:null},actor={room:"bench",position:{x:0,z:2.8},feet:level},v={x:0,z:0,eyeY:1.4,yaw:0,pitch:-.41,lamp:true};
    const get=o=>{
     if(!glRun.draw(s,v,o))throw Error("Contact test did not draw");
     const gl=c.getContext("webgl"),pixels=new Uint8Array(320*180*4);
     gl.readPixels(0,0,320,180,gl.RGBA,gl.UNSIGNED_BYTE,pixels);return pixels;
    };
    const ref=get(null),live=get(actor),after=get(null);
    let darker=0,brighter=0,max=0,clean=0;
    for(let i=0;i<live.length;i+=4){
     const delta=ref[i]-live[i];
     if(delta>0)darker++;if(delta<0)brighter++;
     max=Math.max(max,delta);if(ref[i]!==after[i])clean++;
    }
    glRun.close();return {darker,brighter,max,clean};
   }
   return ["low","medium","high"].map(q=>[q,{
    raised:run(q,.42,.42,false,false),dark:run(q,0,0,false,true),noPlane:run(q,0,null,false,false),wall:run(q,0,0,true,false),
   }]);
  });
  for(const [q,r] of results){
   a.ok(r.raised.darker>80&&r.raised.max>25,q+" has a real patch on the elevated receiver");
   a.ok(r.dark.darker>30,q+" shade also lands on a dark surface");
   a.equal(r.dark.brighter,0,q+" no edge may brighten a dark floor");
   a.equal(r.raised.clean,0,q+" blend/depth state leaves a later frame unchanged");
   a.equal(r.noPlane.darker+r.noPlane.brighter,0,q+" no decal without the intended receiver");
   a.equal(r.wall.darker+r.wall.brighter,0,q+" a nearer wall obscures the whole contact patch");
  }
  a.deepEqual(errors,[]);
  console.log("PASS actual WebGL contact pigment, elevated support, strong occlusion, and clean state",JSON.stringify(results));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
