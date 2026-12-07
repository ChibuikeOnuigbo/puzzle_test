/* Optional native view. Both views write the same original Sluice flags. */
"use strict";
const SluiceNative=(()=>{
 const D=SluicePlay,F=SluiceFooting,A=SluiceNativeStage;
 const images={};let atlasRevision=0;
 function preload(){
  for(const tier of ["high","low"])if(!images[tier]){
   const a=new Image();a.src="assets/art/sluice-native/sluice-native-"+tier+".png";
   images[tier]=a;a.onload=()=>{atlasRevision++;};
  }
 }
 function sprite(tier,index){
  const c=document.createElement("canvas"),i=index%64,fx=i%8,fy=Math.floor(i/8);c.width=120;c.height=96;
  const ctx=c.getContext("2d"),img=images[tier==="low"?"low":"high"];
  if(img?.complete&&img.naturalWidth===960)ctx.drawImage(img,fx*120,fy*96,120,96,0,0,120,96);
  else{ctx.fillStyle="#685441";ctx.beginPath();ctx.ellipse(60,64,27,16,0,0,2*Math.PI);ctx.fill();}
  return c;
 }
 const says={shoe:"I can fit the coil now.",assemble:"The coil slides with the bright edge free.",
  "bound edge":"The coil binds against the polished side.",caught:"A claw cuts across the board. I’m in the low recess.",
  lured:"The rattle goes down to the street.",latched:"The locking weight drags the bars down.",bend:"The coil is back on its hook."};
 function mesh(q,reduced){
  const zone=(p)=>({x:p[0],y:p[1],z:p[2],zone:p[3],level:p[4],phase:p[5],tint:p[6]});
  const lights=[
   zone([-.32,2.28,-2.3,[-2.13,2.13,-4.10,-.4],.65,1,[1,.72,.42]]),
   zone([-.54,2.21,1.26,[-2.96,2.96,.52,4.64],.61,.4,[.96,.86,.59]]),
   zone([.13,2.48,6.59,[-1.28,1.28,4.62,8.21],.51,.3,[.64,.82,1]])
  ];
  const box=(c,p,o)=>o(c,...p.map(x=>[x.x,x.y,x.z]));
  const beam=s=>A.shadowCrossbar(reduced?{closed:s.closed}:s);
  const fits=(x,z,s,y)=>{
   if(!F.floors.some(f=>F.inside(f,{x,z})))return false;
   const within=b=>y>b.y0&&y<b.y1&&F.inside(b,{x,z});
   return !A.occluders.some(within)&&!within(beam(s));
  };
  return {
   practicals:lights,practicalBlockers:A.occluders,quality:q,carriedLamp:true,
   lampBoxes:A.occluders,movingLampBox:beam,lampFootprint:fits,
   moteVolume:{boxes:F.floors.filter(r=>["intake","near-bank","far-bank","ladder"].includes(r.room)),
    contains:(_s,x,z)=>F.floors.some(f=>F.inside(f,{x,z}))&&!F.fixtures.some(f=>F.inside(f,{x,z})),count:q==="high"?95:48},
   sprite:i=>sprite(q,i),spriteSize:[.80,1.19],contactShadow:true,shadowSize:[.44,.27],
   angle(v,a){
    const h=Math.atan2(v.x-a.position.x,v.z-a.position.z)-a.heading;
    const d=((Math.round(h*4/Math.PI)%8)+8)%8,k=reduced?0:Math.floor(a.step*8)%8;
    return 64*atlasRevision+8*d+k;
   },
   signature:s=>s.edition.port+":"+s.edition.face,
   buildMesh(s){
    const pos=[],color=[];
    A.build({...s,route:s.edition.port},(c,p)=>{
     for(const i of [0,1,2,0,2,3]){const x=p[i];pos.push(x.x,x.y,x.z);color.push(...c);}
    },q,true,!reduced);
    return {pos:new Float32Array(pos),color:new Float32Array(color)};
   },
   dynamicQuads:170,
   dynamicSignature:s=>[reduced?0:Math.round(s.time*13),s.closed,s.assembled,s.lured,s.escaped,reduced?Number(s.closed):Math.round(s.latchPose*21)].join(":"),
   dynamic(s,o){
    A.grille((c,p)=>box(c,p,o),reduced?{...s,latchPose:s.closed?1:0}:s);
    A.movingCoil((c,p)=>box(c,p,o),reduced&&s.lured?{...s,progress:1}:s,q);
    if(!reduced)A.water((c,p)=>box(c,p,o),q,s.time,false,true);
   }
  };
 }
 function enter(host){
  preload();
  const q=Settings.get("quality"),reduce=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
  const s=D.state(host.seed(),host.get());
  let prior=s.stage,leaveRequested=null;
  const respond=e=>{
   if(e==="basement"||e==="porch"){leaveRequested=e;return null;}
   if(e==="lured")AudioM.usherBell(true);
   if(e==="latched"||e==="assemble")AudioM.woodCatch();
   if(e==="caught")AudioM.distantKnock();
   if(e&&e!=="out of reach"){host.sync(s);prior=s.stage;}
   return says[e]||null;
  };
  return BellView.open({position:()=>D.view(s.stage),state:()=>s,actor:()=>D.actor(s),
   advance(p,dt){
    if(leaveRequested)return {passage:leaveRequested};
    D.tick(s,dt);
    if(prior!==s.stage){
     prior=s.stage;
     return {cue:respond(s.stage==="caught"?"caught":"changed")};
    }
    return {};
   },
   leave(p,result,lost){
    host.sync(s);host.leave(leaveRequested||result?.name,lost);
   }},{title:"The Street Sluice",mesh:mesh(q,reduce),space:{fresh:()=>D.view(s.stage),move:D.move,pick:D.pick},
    fallback:"The illustrated sluice still works.",adaptive:true,portrait:true,touchStrafe:true,
    use(q,p){return respond(D.use(s,p,q.id))||true;},
    trace:window.__QA__?(p,a)=>{window.__sluiceNative={p:{...p},s:{...s},actor:a};}:null});
 }
 return {enter,mesh};
})();
