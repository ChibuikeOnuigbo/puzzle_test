/* Perspective depth mesh from the exact floor rectangles used for collision. */
"use strict";
const BellWebGL=(()=>{
 function mesh(state,world){
   const {ground=[.35,.26,.24],wall=[.45,.34,.30],ash=[.21,.18,.20],trim=[.28,.21,.19],copper=[.51,.37,.24]}=world.palette||{};
   const xs=[...new Set(world.layout.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b);
   const zs=[...new Set(world.layout.flatMap(b=>[b.z0,b.z1]))].sort((a,b)=>a-b);
   const quads=[], height=2.9;
   const quad=(color,a,b,c,d)=>quads.push({color,pts:[a,b,c,d]});
   const floor=(x,z)=>world.floor(state,x,z);
   function face(a,b){
     const v=(r,y)=>[r[0],y,r[1]];
     const x=(a[0]+b[0])/2, z=(a[1]+b[1])/2, dl=.013;
     const dx=a[0]===b[0]?(floor(x+dl,z)?dl:-dl):0;
     const dz=a[1]===b[1]?(floor(x,z+dl)?dl:-dl):0;
     const h=world.wallHeight?.(state,floor(x+dx,z+dz),x,z)??height;
     quad(wall,v(a,0),v(b,0),v(b,h),v(a,h));
     const q=(r,y)=>[r[0]+dx,y,r[1]+dz], rail=Math.min(1.17,h-.085);
     quad(trim,q(a,.07),q(b,.07),q(b,.37),q(a,.37));
     quad(copper,q(a,rail),q(b,rail),q(b,rail+.03),q(a,rail+.03));
     if(h<height)quad(trim,v(a,h-.025),v(b,h-.025),v(b,h),v(a,h));
   }
   for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
     const x=xs[i],z=zs[j],u=xs[i+1],v=zs[j+1],cx=(x+u)/2,cz=(z+v)/2;
     if(!floor(cx,cz))continue;
     const y=world.floorHeight?.(state,floor(cx,cz))??0;
     quad(ground,[x,y,z],[u,y,z],[u,y,v],[x,y,v]);
     if(!world.ceiling||world.ceiling(floor(cx,cz)))quad(ash,[x,height,z],[u,height,z],[u,height,v],[x,height,v]);
     if(!floor(x-.01,cz))face([x,z],[x,v]);
     if(!floor(u+.01,cz))face([u,z],[u,v]);
     if(!floor(cx,z-.01))face([x,z],[u,z]);
     if(!floor(cx,v+.01))face([x,v],[u,v]);
   }
   // Metal jambs sit outside the walkable opening. A missing arch retains
   // only a shallow outline against the solid wall, not a collision decal.
   for(const room of world.noBellFixtures?[]:["wash-archive","dry-archive"]){
     const xAxis=room==="wash-archive", gone=state.deleted===room;
     const v=(across,y,plane=1.224)=>xAxis?[plane,y,across]:[across,y,plane];
     const band=(a,b,lo,hi,m)=>quad(m,v(a,lo),v(b,lo),v(b,hi),v(a,hi));
     band(-.76,-.68,0,2.16,gone?trim:copper);band(.68,.76,0,2.16,gone?trim:copper);
     band(-.76,.76,2.12,2.19,gone?trim:copper);
     if(!gone)band(.44,.47,1.52,2.05,copper);
   }
   if(state.rainCulvert===true){
     // Cool stone sill and wet iron drainage rungs. Every plane belongs
     // to the same conditional walkable box used by the camera.
     const steel=[.28,.35,.35],wet=[.19,.27,.29],light=[.40,.52,.51],mouth=world.panels["rain-culvert"];
     const z=mouth.min,Z=mouth.max,x=2.742,back=mouth.location+.029;
     for(let i=0;i<7;i++){
       const dx=.76+i*.34;
       quad(steel,[dx,.013,z],[dx+.055,.013,z],[dx+.055,.013,Z],[dx,.013,Z]);
     }
     for(const edge of [z,Z])quad(light,[x-.7,.017,edge-.03],[back,.017,edge-.03],[back,.017,edge+.018],[x-.7,.017,edge+.018]);
     // Two grounded bridgehead posts, then a real visible recess; the
     // destination plane is on the far side of this unfilled opening.
     for(const edge of [-3.718,-2.734])quad(steel,[x,0,edge-.017],[x,0,edge+.025],[x,2.22,edge+.025],[x,2.22,edge-.017]);
     quad(steel,[x,2.17,z-.09],[x,2.17,Z+.097],[x,2.27,Z+.097],[x,2.27,z-.09]);
     quad(wet,[back,0,z-.012],[back,0,Z+.012],[back,2.45,Z+.012],[back,2.45,z-.012]);
     const bands=[.52,1.08,1.65,2.18];
     for(const y of bands)quad([.25,.34,.36],[back-.005,y,z],[back-.005,y,Z],[back-.005,y+.022,Z],[back-.005,y+.022,z]);
   }
   // A workbench pipe ends in the vent and must not occlude the walkable aisle.
   if(!world.noBellFixtures)quad(trim,[-2.77,1.97,-1.40],[-3.74,1.97,-1.40],[-3.74,2.07,-1.40],[-2.77,2.07,-1.40]);
   for(const p of Object.values(world.panels)){
     if(p.air||(world.present?!world.present(state,p):p.room===state.deleted))continue;
     const v=(offset,y)=>p.axis==="x"?[p.location,y,offset]:[offset,y,p.location];
     quad(copper,v(p.min,.71),v(p.max,.71),v(p.max,1.67),v(p.min,1.67));
     const fix=(a,y)=>p.axis==="x"?[p.location-.02,y,a]:[a,y,p.location-.02];
     quad(trim,fix(p.min+.055,.8),fix(p.max-.055,.8),fix(p.max-.055,1.58),fix(p.min+.055,1.58));
   }
   world.decorate?.(state,quad);
   const pos=[],color=[];
   for(const q of quads)for(const i of [0,1,2,0,2,3]){pos.push(...q.pts[i]);color.push(...q.color);}
   return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 function sprite(){
   const c=document.createElement("canvas");c.width=64;c.height=96;
   const p=c.getContext("2d");
   function poly(fill,coords){
     p.fillStyle=fill;p.beginPath();p.moveTo(...coords[0]);
     for(const v of coords.slice(1))p.lineTo(...v);p.closePath();p.fill();
     p.strokeStyle="#291e25";p.lineWidth=2;p.stroke();
   }
   const rag=p.createLinearGradient(6,8,60,80);
   rag.addColorStop(0,"#977962");rag.addColorStop(.3,"#6b4b40");rag.addColorStop(1,"#3e2b32");
   poly("#473733",[[22,67],[38,67],[52,90],[46,94],[26,76],[16,94],[7,93]]);
   poly(rag,[[14,37],[19,29],[41,30],[47,38],[61,73],[55,79],[43,56],[39,75],[17,70],[14,53],[5,77],[1,73]]);
   poly("#674740",[[22,36],[12,12],[22,16],[28,8],[36,8],[51,4],[44,30],[32,40]]);
   poly("#bb9c78",[[25,31],[20,19],[28,14],[41,17],[38,32],[31,36]]);
   p.fillStyle="#473334";p.fillRect(25,22,4,2);p.fillRect(33,22,4,2);p.fillRect(29,29,6,3);
   poly("#806452",[[23,51],[53,56],[46,82],[12,75]]);
   p.fillStyle="#ad8765";p.fillRect(23,67,23,2);p.fillRect(29,60,18,2);
   return c;
 }
 // Seeded room coordinates stay in the room when the camera turns.
 function motePoints(s,{boxes,contains,count=176}={}){
   if(!Array.isArray(boxes)||!Number.isFinite(count)||count<1)return new Float32Array(0);
   count=Math.min(1200,Math.floor(count));
   boxes=boxes.filter(b=>b&&[b.x0,b.x1,b.z0,b.z1].every(Number.isFinite)&&b.x0<b.x1&&b.z0<b.z1);
   const inLiveVolume=typeof contains==="function"?contains:()=>true;
   const out=[];let seed=0x4217db9;
   const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const spans=boxes.map(b=>(b.x1-b.x0)*(b.z1-b.z0)),total=spans.reduce((a,b)=>a+b,0);
   if(!(total>0))return new Float32Array(0);
   for(let n=0;n<count*3&&out.length<3*count;n++){
     let mark=next()*total,i=0;
     while(i<boxes.length-1&&mark>=spans[i]){mark-=spans[i];i++;}
     const b=boxes[i],x=b.x0+.12+next()*Math.max(0,b.x1-b.x0-.24),z=b.z0+.12+next()*Math.max(0,b.z1-b.z0-.24);
     if(!inLiveVolume(s,x,z))continue;
     out.push(x,.34+next()*2.07,z);
   }
   return new Float32Array(out);
 }
 function open(canvas,world,moteMode=false){
   let gl;
   const mirrorMode=typeof world.reflection==="function",quality=Settings.get("quality");
   try{gl=canvas.getContext("webgl",{antialias:quality!=="low",alpha:false,...(mirrorMode?{stencil:true}:{})});}catch{return null;}
   if(!gl||(mirrorMode&&!gl.getContextAttributes()?.stencil))return null;
   const fragmentHigh=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>0;
   const mathPrecision=fragmentHigh&&quality!=="low"?"highp":"mediump";
   const glossy=quality==="high"&&!!gl.getExtension("OES_standard_derivatives");
   const derivativeLine=glossy?"#extension GL_OES_standard_derivatives : enable\n":"";

   if(window.__QA__){
    canvas.dataset.nativeEdgeSamples=String(gl.getParameter(gl.SAMPLES));
    canvas.dataset.nativeMath=mathPrecision;
    canvas.dataset.nativeIncidence=String(glossy);
   }
   const programs=[],shaders=[],buffers=[];
   const geometry=world.buildMesh||mesh, getSprite=world.sprite||sprite;
   const carried=(world.carriedLamp===true||world.carriedLamp==="torch")&&typeof world.lampFootprint==="function";
   const isTorch=world.carriedLamp==="torch";
   let tex=null;
   function shader(kind,source){
     const s=gl.createShader(kind);shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)||"Cannot compile game shader.");
     return s;
   }
   function program(v,f){
     const p=gl.createProgram();programs.push(p);
     gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
     if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||"Cannot link game shaders.");
     return p;
   }
   function buffer(){const b=gl.createBuffer();buffers.push(b);return b;}
   const perspective=`
     precision ${mathPrecision} float;
     attribute vec3 point;
     uniform vec3 eye, axisX, axisY, axisZ;
     uniform vec2 focal;
     varying vec3 worldPoint, rel;
     void depth() {
       rel=point-eye; worldPoint=point;
       float n=dot(rel,axisZ);
       gl_Position=vec4(dot(rel,axisX)*focal.x,dot(rel,axisY)*focal.y,n*1.00669-.160535,n);
     }`;
   const lights=world.practicals?.slice(0,3)||[];
   const reduced=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
   const litStage=lights.length>0&&DreamPracticalLight.tier(quality)>0;
   const sourcePos=new Float32Array(9),lightZones=new Float32Array(12),lightPower=new Float32Array(3),lightAxes=new Float32Array(9),lightTints=new Float32Array(9);
   const lightAt=[];
   const updateLight=(p,i)=>{
     if(lightAt[i]===p)return;
     lightAt[i]=p;
     sourcePos.set([p.x,p.y,p.z],i*3);lightZones.set(p.zone,i*4);
     lightAxes.set(p.axis||[0,-1,0],i*3);lightTints.set(p.tint||[1,.63,.32],i*3);
   };
   if(litStage)lights.forEach(updateLight);
   const vec=a=>"vec3("+a.map(n=>Number(n).toFixed(4)).join(",")+")";
   // Small, deterministic direct-light samples. Room-adapter boxes
   // describe opaque surfaces; these are not full-scene traced bounces.
   const blockerList=litStage?DreamPracticalLight.solids(world.practicalBlockers):[];
   const rayBlocked=blockerList.map(o=>`hitPracticalBox(src,d,${vec([o.x0,o.y0,o.z0])},${vec([o.x1,o.y1,o.z1])})`).join("||");
   const blockers=rayBlocked?`
     bool hitPracticalBox(vec3 src,vec3 d,vec3 lo,vec3 hi) {
       bvec3 parallel=lessThan(abs(d),vec3(.001));
       if((parallel.x&&(src.x<lo.x||src.x>hi.x))||(parallel.y&&(src.y<lo.y||src.y>hi.y))||
          (parallel.z&&(src.z<lo.z||src.z>hi.z)))return false;
       vec3 inv=mix(vec3(-1.),vec3(1.),step(vec3(0.),d))/max(abs(d),vec3(.001));
       vec3 a=(lo-src)*inv,b=(hi-src)*inv;
       vec3 nearT=min(a,b),farT=max(a,b);
       if(parallel.x){nearT.x=-2.;farT.x=2.;}
       if(parallel.y){nearT.y=-2.;farT.y=2.;}
       if(parallel.z){nearT.z=-2.;farT.z=2.;}
       return max(.002,max(nearT.x,max(nearT.y,nearT.z)))<=min(.998,min(farT.x,min(farT.y,farT.z)));
     }
     bool practicalBlocked(vec3 src,vec3 d){return ${rayBlocked};}
     float practicalShade(vec3 src,vec3 d){
       float center=practicalBlocked(src,d)?1.:0.;
       ${quality==="high"?`vec3 radius=vec3(.046,.018,.027);
       float left=practicalBlocked(src-radius,d+radius)?1.:0.;
       float right=practicalBlocked(src+radius,d-radius)?1.:0.;
       return 1.-(.50*center+.25*left+.25*right);`:"return 1.-center;"}
     }`:"";
   const actualLight=litStage?`
     uniform vec3 practicalSources[3];
     uniform vec4 practicalZones[3];
     uniform vec3 practicalAxes[3];
     uniform vec3 practicalTints[3];
     uniform vec3 practicalPower;
     ${blockers}
     vec3 lampWash() {
       vec3 light=vec3(0.0);
       for(int i=0;i<3;i++){
         vec4 b=practicalZones[i];
         float mask=step(b.x,worldPoint.x)*step(worldPoint.x,b.y)*step(b.z,worldPoint.z)*step(worldPoint.z,b.w);
         vec3 d=worldPoint-practicalSources[i];
         ${rayBlocked?"if(mask>0.)mask*=practicalShade(practicalSources[i],d);":""}
         float dist=length(d),cone=smoothstep(.19,.89,dot(d,practicalAxes[i])/max(dist,.0001));
         light+=practicalTints[i]*(mask*practicalPower[i]*cone*incidence(d)/(1.+.29*dist*dist));
       }
       return light;
     }`:`vec3 lampWash() { return vec3(0.); }`;
   const shadowBoxes=carried&&quality!=="low"?(world.lampBoxes||[]).slice(0,3):[];
   const movingShade=carried&&quality!=="low"&&typeof world.movingLampBox==="function";
   const shadows=(shadowBoxes.length||movingShade)?`
     uniform bool handCasts;
     ${movingShade?"uniform vec3 movingShadeLo,movingShadeHi;":""}
     float carryOcclusion(vec3 src,vec3 d,vec3 lo,vec3 hi) {
       bvec3 parallel=lessThan(abs(d),vec3(.001));
       if((parallel.x&&(src.x<lo.x||src.x>hi.x))||
          (parallel.y&&(src.y<lo.y||src.y>hi.y))||
          (parallel.z&&(src.z<lo.z||src.z>hi.z)))return 0.;
       vec3 signD=mix(vec3(-1.),vec3(1.),step(vec3(0.),d));
       vec3 inv=signD/max(abs(d),vec3(.0001));
       vec3 a=(lo-src)*inv,b=(hi-src)*inv;
       vec3 nearT=min(a,b),farT=max(a,b);
       if(parallel.x){nearT.x=-2.;farT.x=2.;}
       if(parallel.y){nearT.y=-2.;farT.y=2.;}
       if(parallel.z){nearT.z=-2.;farT.z=2.;}
       float t=max(max(nearT.x,nearT.y),nearT.z);
       float endT=min(min(farT.x,farT.y),farT.z);
       return step(max(t,.015),min(endT,.979));
     }`:"";
   const shadeAt=[...shadowBoxes.map(v=>"carryOcclusion(src,d,"+vec([v.x0,v.y0??0,v.z0])+","+vec([v.x1,v.y1??v.h,v.z1])+")"),
      ...(movingShade?["carryOcclusion(src,d,movingShadeLo,movingShadeHi)"]:[])].join("+");
   const carriedLight=carried?`
     uniform vec3 handOrigin;
     uniform bool handOn;
     ${shadows}
     ${shadeAt?`float obstruction(vec3 src,vec3 d){return min(1.,${shadeAt});}
     float torchShade(vec3 ray){
       float center=obstruction(handOrigin,ray);
       ${quality==="high"?`vec3 radius=axisX*.040+axisY*.024;
       float left=obstruction(handOrigin-radius,ray+radius);
       float right=obstruction(handOrigin+radius,ray-radius);
       return 1.-.78*(.50*center+.25*left+.25*right);`:"return 1.-.78*center;"}
     }`:""}
     vec3 handWash() {
       if(!handOn)return vec3(0.);
       vec3 r=worldPoint-handOrigin;
       float d=length(r);
       float forward=smoothstep(.18,.88,dot(r,axisZ)/max(d,.0001));
       float field=(.055+.97*forward)*(1.-smoothstep(4.3,9.1,d))/(1.+.105*d*d);
       float shade=${shadeAt?"(handCasts&&field>.005?torchShade(r):1.)":"1."};
       return vec3(.87,.56,.29)*(field*shade*incidence(r));
     }`:`vec3 handWash() { return vec3(0.); }`;
   const luminance=`
     varying vec3 worldPoint,rel;
     uniform bool lamp;
     uniform vec3 axisX,axisY,axisZ;
     float incidence(vec3 ray){
       ${glossy?`vec3 gradient=cross(dFdx(worldPoint),dFdy(worldPoint));
       float l2=dot(gradient,gradient);
       if(l2<1.e-15)return 1.;
       float facing=abs(dot(gradient*inversesqrt(l2),normalize(ray)));
       return mix(.79,1.,facing);`:"return 1.;"}
     }
     float lit() {
       float d=length(rel),cone=smoothstep(.73,.975,dot(normalize(rel),axisZ));
       return clamp(.51-d*.038,.17,.51)${carried?"":"+(lamp?cone*incidence(rel)*(.78/(1.+.033*d*d))*(1.-smoothstep(5.,12.,d)):0.)"};
     }`+actualLight+carriedLight;
   let shell,entity,motes,moteSlots,moteBuf,moteCount=0,worldBuf,colorBuf,actorBuf,uvBuf,shadowPosBuf,shadowColorBuf;
   let animatedPos,animatedColor;
   const requestedQuads=world.dynamicQuads;
   // A few moving rigs include several independent carved leaves. Keep a
   // bounded budget, but do not amputate geometry above the old 128 cap.
   const dynamicQuads=Number.isInteger(requestedQuads)?Math.max(16,Math.min(512,requestedQuads)):16;
   const anim=world.dynamic?{p:new Float32Array(dynamicQuads*18),c:new Float32Array(dynamicQuads*18),cached:false,key:null,floats:0}:null;
   const lampRig=carried?{pos:new Float32Array(288*18),paint:new Float32Array(288*18)}:null;
   let lampPos,lampPaint;
   let shellSlots,actorSlots,spriteWidth=0,spriteHeight=0,mirrorPosBuf,mirrorColorBuf;
   const actorVertices=new Float32Array(18);
   const shadowVertices=world.contactShadow?new Float32Array(162):null;
   const shadowOffsets=world.contactShadow?new Float32Array(162):null;
   const spriteHalfWidth=world.spriteSize?.[0]??.39,spriteHeightWorld=world.spriteSize?.[1]??1.14;
   const attrSlots=(p,paint)=>{
     const uniform=n=>gl.getUniformLocation(p,n);
     return {p,point:gl.getAttribLocation(p,"point"),paint:gl.getAttribLocation(p,paint),
        source:uniform("practicalSources[0]"),zones:uniform("practicalZones[0]"),power:uniform("practicalPower"),axes:uniform("practicalAxes[0]"),tints:uniform("practicalTints[0]"),
        finish:uniform("surfaceFinish"),eye:uniform("eye"),x:uniform("axisX"),y:uniform("axisY"),z:uniform("axisZ"),focal:uniform("focal"),lamp:uniform("lamp"),
        handOrigin:uniform("handOrigin"),handOn:uniform("handOn"),handCasts:uniform("handCasts"),movingShadeLo:uniform("movingShadeLo"),movingShadeHi:uniform("movingShadeHi")};
   };
   const initBuffer=(b,a,usage)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,usage);};
   function spriteFrame(angle){
     const sprite=getSprite(angle);
     if(spriteWidth===sprite.width&&spriteHeight===sprite.height){
       gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,sprite);
     }else{
       spriteWidth=sprite.width;spriteHeight=sprite.height;
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sprite);
     }
   }
   function close(){
     for(const p of programs)gl.deleteProgram(p);for(const s of shaders)gl.deleteShader(s);
     for(const b of buffers)gl.deleteBuffer(b);if(tex)gl.deleteTexture(tex);
   }
   try{
     shell=program(perspective+`attribute vec3 paint;varying vec3 shade;void main(){depth();shade=paint;}`,
       `${derivativeLine}precision ${mathPrecision} float; varying vec3 shade;`+luminance+`
       uniform float surfaceFinish;
       void main(){
         if(surfaceFinish<-.5){
           // A contact shadow is translucent, not paint laid over the floor.
           float coverage=clamp(shade.r,0.,1.);
           gl_FragColor=vec4(0.,0.,0.,shade.g*smoothstep(0.,1.,coverage));
           return;
         }
         // Broad tonal grain stays anchored to the room. Bricks, boards and
         // handled props keep their authored geometry and nearest pixel edges.
         vec3 p=worldPoint;
         float tone=1.+.022*sin(13.1*p.x+7.*p.z+5.3*p.y)*sin(9.7*p.y-10.*p.z)+.014*sin(19.4*p.z+9.1*p.x+p.y);
         vec3 light=vec3(lit())+lampWash()+handWash();
         vec3 wall=shade*light*mix(tone,1.,surfaceFinish)+vec3(.038,.022,.021);
         vec3 hand=shade*(.83+.20*lit())+vec3(.042,.034,.025);
         gl_FragColor=vec4(mix(wall,hand,max(0.,surfaceFinish-1.)),1.);}
`);
     entity=program(perspective+`attribute vec2 coords; varying vec2 uv;void main(){depth();uv=coords;}`,
       `${derivativeLine}precision ${mathPrecision} float; varying vec2 uv; uniform sampler2D rag;`+luminance+`
       void main(){vec4 c=texture2D(rag,uv);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*(vec3(.45+lit()*.63)+lampWash()*.76+handWash()*.74),1.);}`);
     shellSlots=attrSlots(shell,"paint");actorSlots=attrSlots(entity,"coords");
     worldBuf=buffer();colorBuf=buffer();actorBuf=buffer();uvBuf=buffer();
     if(anim){animatedPos=buffer();animatedColor=buffer();
       initBuffer(animatedPos,anim.p.byteLength,gl.DYNAMIC_DRAW);initBuffer(animatedColor,anim.c.byteLength,gl.DYNAMIC_DRAW);}
     if(lampRig){
       lampPos=buffer();lampPaint=buffer();
       initBuffer(lampPos,lampRig.pos.byteLength,gl.DYNAMIC_DRAW);
       initBuffer(lampPaint,lampRig.paint.byteLength,gl.DYNAMIC_DRAW);
     }
     initBuffer(actorBuf,actorVertices.byteLength,gl.DYNAMIC_DRAW);
     initBuffer(uvBuf,new Float32Array([0,1,1,1,1,0,0,1,1,0,0,0]),gl.STATIC_DRAW);
     if(mirrorMode){
       mirrorPosBuf=buffer();mirrorColorBuf=buffer();
       initBuffer(mirrorPosBuf,new Float32Array(18),gl.DYNAMIC_DRAW);
       initBuffer(mirrorColorBuf,new Float32Array(18),gl.STATIC_DRAW);
       gl.clearStencil(0);
     }
     if(world.contactShadow){
       shadowPosBuf=buffer();shadowColorBuf=buffer();
       const inks=new Float32Array(shadowVertices.length);
       const strength=Number.isFinite(world.contactStrength)?Math.max(0,Math.min(.82,world.contactStrength)):.59;
       for(let i=0;i<18;i++){
         const a=i*Math.PI/9,b=(i+1)*Math.PI/9,[rx,rz]=world.shadowSize||[.44,.24];
         shadowOffsets.set([0,.011,0,rx*Math.cos(a),.011,rz*Math.sin(a),rx*Math.cos(b),.011,rz*Math.sin(b)],i*9);
         inks.set([1,strength,0,0,strength,0,0,strength,0],i*9);
       }
       initBuffer(shadowPosBuf,shadowVertices.byteLength,gl.DYNAMIC_DRAW);
       initBuffer(shadowColorBuf,inks,gl.STATIC_DRAW);
     }
     if(moteMode&&world.moteVolume){
       // Cosmetic shader failure leaves geometry and controls available.
       try{
         motes=program(perspective+`
           uniform float time;
           varying float alpha;
           ${carried?"uniform vec3 handOrigin;":""}
           void main(){
            vec3 drift=vec3(sin(point.z*11.4+time*.42)*.034,sin(point.x*7.7+time*.54)*.046,cos(time*.42+point.y*7.)*.028);
            rel=point+drift-eye;worldPoint=point+drift;
            float d=length(rel), n=dot(rel,axisZ);
            gl_Position=vec4(dot(rel,axisX)*focal.x,dot(rel,axisY)*focal.y,n*1.00669-.160535,n);
            gl_PointSize=n<1.5?2.:1.;
            vec3 air=${carried?"worldPoint-handOrigin":"rel"};
            alpha=smoothstep(.868,.976,dot(normalize(air),axisZ))*smoothstep(.45,.85,d)*(1.-smoothstep(3.3,5.,d))*.32;
           }`,
           `precision ${mathPrecision} float; varying float alpha;
           void main(){if(alpha<.014)discard;gl_FragColor=vec4(.89,.77,.57,alpha);}`);
         moteSlots=attrSlots(motes,"paint");
         moteSlots.time=gl.getUniformLocation(motes,"time");
         moteBuf=buffer();
       }catch{moteSlots=null;}
     }
     tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     spriteFrame(0);
     gl.enable(gl.DEPTH_TEST);
     gl.clearColor(...(world.sky||[.047,.035,.045]),1);
     if(gl.getError()!==gl.NO_ERROR)throw Error("Could not initialize the scene renderer.");
   }catch(err){if(window.__QA__)console.warn("Bell perspective fallback:",err.message);close();return null;}
   let data=null,prior,spriteAngle=0,lastWidth=0,lastHeight=0,frames=0;
   function attr(i,b,k){
     gl.bindBuffer(gl.ARRAY_BUFFER,b);
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,0,0);
   }
   function draw(s,v,actor){
     if(gl.isContextLost())return false;
     const signature=world.signature?world.signature(s):s.deleted;
     const replace=prior!==signature||!data;
     if(replace){
       data=geometry(s,world);prior=signature;
       initBuffer(worldBuf,data.pos,gl.STATIC_DRAW);initBuffer(colorBuf,data.color,gl.STATIC_DRAW);
       if(moteSlots){
         const points=motePoints(s,world.moteVolume);
         initBuffer(moteBuf,points,gl.STATIC_DRAW);moteCount=points.length/3;
       }
     }
     const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch);
     if(litStage){
       const props=world.activePracticals?.(s)||lights;
       for(let i=0;i<3;i++){
         const p=props[i];if(p)updateLight(p,i);
         lightPower[i]=p?DreamPracticalLight.power(p,quality,v.walkSeconds||0,reduced):0;
       }
     }
     const hand=carried?CarriedLantern.pose(v,(x,z,y)=>world.lampFootprint(x,z,s,y),reduced,isTorch?"torch":"lantern"):null;
     const source=hand?.origin??[v.x,(v.eyeY??1.57)-.38,v.z];
     const slideShadow=movingShade?world.movingLampBox(s):null;
     const uniforms=t=>{
       gl.useProgram(t.p);
       if(t.finish!==null)gl.uniform1f(t.finish,0);
       gl.uniform3f(t.eye,v.x,Number.isFinite(v.eyeY)?v.eyeY:1.57,v.z);
       gl.uniform3f(t.x,cy,0,-sy);gl.uniform3f(t.y,-sy*sp,cp,-cy*sp);gl.uniform3f(t.z,sy*cp,sp,cy*cp);
       gl.uniform2f(t.focal,1.48*canvas.height/canvas.width,1.48);
       gl.uniform1i(t.lamp,v.lamp?1:0);
       if(carried&&t.handOrigin!==null)gl.uniform3fv(t.handOrigin,source);
       if(carried&&t.handOn!==null)gl.uniform1i(t.handOn,v.lamp?1:0);
       if(slideShadow&&t.movingShadeLo!==null){
         gl.uniform3f(t.movingShadeLo,slideShadow.x0,slideShadow.y0??0,slideShadow.z0);
         gl.uniform3f(t.movingShadeHi,slideShadow.x1,slideShadow.y1??slideShadow.h,slideShadow.z1);
       }
       if(carried&&t.handCasts!==null)gl.uniform1i(t.handCasts,(world.lampBoxesActive?.(s)??true)?1:0);
       if(litStage&&t.source!==null){
         gl.uniform3fv(t.source,sourcePos);gl.uniform4fv(t.zones,lightZones);gl.uniform3fv(t.power,lightPower);gl.uniform3fv(t.axes,lightAxes);gl.uniform3fv(t.tints,lightTints);
       }
     };
     if(lastWidth!==canvas.width||lastHeight!==canvas.height){
       lastWidth=canvas.width;lastHeight=canvas.height;gl.viewport(0,0,lastWidth,lastHeight);
     }
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|(mirrorMode?gl.STENCIL_BUFFER_BIT:0));uniforms(shellSlots);
     attr(shellSlots.point,worldBuf,3);attr(shellSlots.paint,colorBuf,3);
     gl.drawArrays(gl.TRIANGLES,0,data.pos.length/3);
     // The shell stays fixed. Moving rigs update normally; a discrete
     // exhibit can retain its uploaded planes until its state changes.
     if(anim){
       const key=world.dynamicSignature?.(s),redraw=!world.dynamicSignature||!anim.cached||anim.key!==key;
       if(redraw){
         let floats=0,requested=0;
         world.dynamic(s,(ink,a,b,c,d,vertexInk)=>{
           requested++;
           if(floats+18>anim.p.length)return;
           if(vertexInk?.length===4){
             const points=[a,b,c,d];
             for(const j of [0,1,2,0,2,3]){
               anim.p.set(points[j],floats);anim.c.set(vertexInk[j],floats);floats+=3;
             }
           }else for(const q of [a,b,c,a,c,d]){anim.p.set(q,floats);anim.c.set(ink,floats);floats+=3;}
         });
         if(window.__QA__){
           canvas.dataset.dynamicRequested=String(requested);
           canvas.dataset.dynamicUploaded=String(floats/18);
           canvas.dataset.dynamicCapacity=String(dynamicQuads);
         }
         anim.floats=floats;anim.cached=true;anim.key=key;
       }
       if(anim.floats){
         gl.uniform1f(shellSlots.finish,1);
         attr(shellSlots.point,animatedPos,3);
         if(redraw)gl.bufferSubData(gl.ARRAY_BUFFER,0,anim.p.subarray(0,anim.floats));
         attr(shellSlots.paint,animatedColor,3);
         if(redraw)gl.bufferSubData(gl.ARRAY_BUFFER,0,anim.c.subarray(0,anim.floats));
         gl.drawArrays(gl.TRIANGLES,0,anim.floats/3);
         gl.uniform1f(shellSlots.finish,0);
       }
     }
     if(hand&&lampRig){
       let floats=0;
       (isTorch?CarriedLantern.torch:CarriedLantern.mesh)(hand,quality,v.lamp,(ink,a,b,c,d)=>{
         if(floats+18>lampRig.pos.length)return;
         for(const p of [a,b,c,a,c,d]){lampRig.pos.set(p,floats);lampRig.paint.set(ink,floats);floats+=3;}
       });
       if(window.__QA__)canvas.dataset.heldTorch=isTorch?String(floats/18):"0";
       if(floats){
         gl.uniform1f(shellSlots.finish,2);
         attr(shellSlots.point,lampPos,3);gl.bufferSubData(gl.ARRAY_BUFFER,0,lampRig.pos.subarray(0,floats));
         attr(shellSlots.paint,lampPaint,3);gl.bufferSubData(gl.ARRAY_BUFFER,0,lampRig.paint.subarray(0,floats));
         gl.drawArrays(gl.TRIANGLES,0,floats/3);
         gl.uniform1f(shellSlots.finish,0);
       }
     }
     function billboard(x,z,feet,angle){
       const wx=cy*spriteHalfWidth,wz=sy*spriteHalfWidth,ax=x-wx,az=z+wz,bx=x+wx,bz=z-wz;
       actorVertices[0]=actorVertices[9]=actorVertices[15]=ax;
       actorVertices[1]=actorVertices[4]=actorVertices[10]=feet;
       actorVertices[2]=actorVertices[11]=actorVertices[17]=az;
       actorVertices[3]=actorVertices[6]=actorVertices[12]=bx;
       actorVertices[5]=actorVertices[8]=actorVertices[14]=bz;
       actorVertices[7]=actorVertices[13]=actorVertices[16]=feet+spriteHeightWorld;
       uniforms(actorSlots);gl.bindTexture(gl.TEXTURE_2D,tex);
       if(angle!==spriteAngle){spriteFrame(angle);spriteAngle=angle;}
       attr(actorSlots.point,actorBuf,3);gl.bufferSubData(gl.ARRAY_BUFFER,0,actorVertices);
       attr(actorSlots.paint,uvBuf,2);gl.drawArrays(gl.TRIANGLES,0,6);
     }
     if(actor&&actor.room!==s.deleted){
       const {x,z}=actor.position;
       const contactY=shadowVertices?(typeof world.contactPlane==="function"?world.contactPlane(s,actor):0):null;
       if(Number.isFinite(contactY)){
         // Keep depth testing against architecture without writing an opaque
         // floor plane in front of the sprite or its foreground props.
         for(let i=0;i<shadowVertices.length;i+=3){
           shadowVertices[i]=x+shadowOffsets[i];shadowVertices[i+1]=contactY+shadowOffsets[i+1];shadowVertices[i+2]=z+shadowOffsets[i+2];
         }
         uniforms(shellSlots);
         gl.uniform1f(shellSlots.finish,-1);
         gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
         attr(shellSlots.point,shadowPosBuf,3);gl.bufferSubData(gl.ARRAY_BUFFER,0,shadowVertices);
         attr(shellSlots.paint,shadowColorBuf,3);gl.drawArrays(gl.TRIANGLES,0,shadowVertices.length/3);
         gl.disable(gl.BLEND);gl.depthMask(true);
         gl.uniform1f(shellSlots.finish,0);
       }
       const mirror=mirrorMode?world.reflection(s,v,actor):null;
       if(mirror?.mask?.length===18){
         // Keep the main scene depth. The mirror only claims stencil pixels
         // in front of the wall, frame, furniture and partition, not all of
         // the pixels covered by its projected rectangle.
         gl.enable(gl.STENCIL_TEST);gl.stencilMask(0xff);
         gl.stencilFunc(gl.ALWAYS,1,0xff);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);
         gl.colorMask(false,false,false,false);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);
         uniforms(shellSlots);
         attr(shellSlots.point,mirrorPosBuf,3);gl.bufferSubData(gl.ARRAY_BUFFER,0,mirror.mask);
         attr(shellSlots.paint,mirrorColorBuf,3);gl.drawArrays(gl.TRIANGLES,0,6);
         gl.colorMask(true,true,true,true);gl.depthFunc(gl.LESS);gl.disable(gl.DEPTH_TEST);gl.stencilMask(0);
         gl.stencilFunc(gl.EQUAL,1,0xff);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);
         billboard(mirror.x,mirror.z,mirror.feet??0,mirror.angle??0);
         gl.disable(gl.STENCIL_TEST);gl.stencilMask(0xff);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
       }
       billboard(x,z,Number.isFinite(actor.feet)?actor.feet:0,world.angle?world.angle(v,actor):0);
     }
     if(moteSlots&&moteCount&&v.lamp){
       // Color is translucent; walls and sprites already own the depth buffer.
       // Restore states before another room draws; motes never block actors.
       uniforms(moteSlots);gl.uniform1f(moteSlots.time,v.moteSeconds||0);
       attr(moteSlots.point,moteBuf,3);
       gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
       gl.drawArrays(gl.POINTS,0,moteCount);
       gl.depthMask(true);gl.disable(gl.BLEND);
     }
     // Context loss is checked each draw and has its own event. Avoid a
     // synchronous driver query every frame while keeping a fallback probe.
     return frames++%120!==0||gl.getError()===gl.NO_ERROR;
   }
   return {draw,close};
 }
 return {open,mesh,motePoints};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BellWebGL;
