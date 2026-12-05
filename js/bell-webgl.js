/* Perspective depth mesh from the exact floor rectangles used for collision. */
"use strict";
const BellWebGL=(()=>{
 const ground=[.35,.26,.24], wall=[.45,.34,.30], ash=[.21,.18,.20], trim=[.28,.21,.19], copper=[.51,.37,.24];
 function mesh(state,world){
   const xs=[...new Set(world.layout.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b);
   const zs=[...new Set(world.layout.flatMap(b=>[b.z0,b.z1]))].sort((a,b)=>a-b);
   const quads=[], height=2.9;
   const quad=(color,a,b,c,d)=>quads.push({color,pts:[a,b,c,d]});
   const floor=(x,z)=>world.floor(state,x,z);
   function face(a,b){
     const v=(r,y)=>[r[0],y,r[1]];
     quad(wall,v(a,0),v(b,0),v(b,height),v(a,height));
     const x=(a[0]+b[0])/2, z=(a[1]+b[1])/2, dl=.013;
     const dx=a[0]===b[0]?(floor(x+dl,z)?dl:-dl):0;
     const dz=a[1]===b[1]?(floor(x,z+dl)?dl:-dl):0;
     const q=(r,y)=>[r[0]+dx,y,r[1]+dz];
     quad(trim,q(a,.07),q(b,.07),q(b,.37),q(a,.37));
     quad(copper,q(a,1.17),q(b,1.17),q(b,1.20),q(a,1.20));
   }
   for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
     const x=xs[i],z=zs[j],u=xs[i+1],v=zs[j+1],cx=(x+u)/2,cz=(z+v)/2;
     if(!floor(cx,cz))continue;
     quad(ground,[x,0,z],[u,0,z],[u,0,v],[x,0,v]);
     quad(ash,[x,height,z],[u,height,z],[u,height,v],[x,height,v]);
     if(!floor(x-.01,cz))face([x,z],[x,v]);
     if(!floor(u+.01,cz))face([u,z],[u,v]);
     if(!floor(cx,z-.01))face([x,z],[u,z]);
     if(!floor(cx,v+.01))face([x,v],[u,v]);
   }
   // Metal jambs sit outside the walkable opening. A missing arch retains
   // only a shallow outline against the solid wall, not a collision decal.
   for(const room of ["wash-archive","dry-archive"]){
     const xAxis=room==="wash-archive", gone=state.deleted===room;
     const v=(across,y,plane=1.224)=>xAxis?[plane,y,across]:[across,y,plane];
     const band=(a,b,lo,hi,m)=>quad(m,v(a,lo),v(b,lo),v(b,hi),v(a,hi));
     band(-.76,-.68,0,2.16,gone?trim:copper);band(.68,.76,0,2.16,gone?trim:copper);
     band(-.76,.76,2.12,2.19,gone?trim:copper);
     if(!gone)band(.44,.47,1.52,2.05,copper);
   }
   // A workbench pipe ends in the vent and must not occlude the walkable aisle.
   quad(trim,[-2.77,1.97,-1.40],[-3.74,1.97,-1.40],[-3.74,2.07,-1.40],[-2.77,2.07,-1.40]);
   for(const p of Object.values(world.panels)){
     if(p.room===state.deleted)continue;
     const v=(offset,y)=>p.axis==="x"?[p.location,y,offset]:[offset,y,p.location];
     quad(copper,v(p.min,.71),v(p.max,.71),v(p.max,1.67),v(p.min,1.67));
     const fix=(a,y)=>p.axis==="x"?[p.location-.02,y,a]:[a,y,p.location-.02];
     quad(trim,fix(p.min+.055,.8),fix(p.max-.055,.8),fix(p.max-.055,1.58),fix(p.min+.055,1.58));
   }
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
 function open(canvas,world){
   let gl;
   try{gl=canvas.getContext("webgl",{antialias:false,alpha:false});}catch{return null;}
   if(!gl)return null;
   const programs=[],shaders=[],buffers=[];
   const geometry=world.buildMesh||mesh, getSprite=world.sprite||sprite;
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
     precision mediump float;
     attribute vec3 point;
     uniform vec3 eye, axisX, axisY, axisZ;
     uniform vec2 focal;
     varying vec3 worldPoint, rel;
     void depth() {
       rel=point-eye; worldPoint=point;
       float n=dot(rel,axisZ);
       gl_Position=vec4(dot(rel,axisX)*focal.x,dot(rel,axisY)*focal.y,n*1.00669-.160535,n);
     }`;
   const luminance=`
     varying vec3 worldPoint,rel;
     uniform bool lamp;
     uniform vec3 axisZ;
     float lit() {
       float d=length(rel),cone=smoothstep(.80,.98,dot(normalize(rel),axisZ));
       return clamp(.51-d*.038,.17,.51)+(lamp?cone*max(.06,.46-d*.058):0.);
     }`;
   let shell,entity,worldBuf,colorBuf,actorBuf,uvBuf,shadowPosBuf,shadowColorBuf;
   function close(){
     for(const p of programs)gl.deleteProgram(p);for(const s of shaders)gl.deleteShader(s);
     for(const b of buffers)gl.deleteBuffer(b);if(tex)gl.deleteTexture(tex);
   }
   try{
     shell=program(perspective+`attribute vec3 paint;varying vec3 shade;void main(){depth();shade=paint;}`,
       `precision mediump float; varying vec3 shade;`+luminance+`
       float hash(vec3 q){return fract(sin(dot(q,vec3(37.9,7.3,19.8)))*13519.3);}
       void main(){vec3 q=floor(worldPoint*96.);float dirt=.82+hash(q)*.25;
       float mortar=step(.025,fract(worldPoint.y*3.4))*step(.09,fract((worldPoint.x+worldPoint.z)*2.+step(.5,fract(worldPoint.y*1.7))*.5));
       gl_FragColor=vec4(shade*lit()*dirt*(.87+mortar*.13)+vec3(.038,.022,.021),1.);}`);
     entity=program(perspective+`attribute vec2 coords; varying vec2 uv;void main(){depth();uv=coords;}`,
       `precision mediump float; varying vec2 uv; uniform sampler2D rag;`+luminance+`
       void main(){vec4 c=texture2D(rag,uv);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*(.45+lit()*.63),1.);}`);
     worldBuf=buffer();colorBuf=buffer();actorBuf=buffer();uvBuf=buffer();
     if(world.contactShadow){shadowPosBuf=buffer();shadowColorBuf=buffer();}
     tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,getSprite(0));
     gl.enable(gl.DEPTH_TEST);
   }catch(err){if(window.__QA__)console.warn("Bell perspective fallback:",err.message);close();return null;}
   let data=null, prior, spriteAngle=0;
   function attr(p,n,b,a,k,usage){
     const i=gl.getAttribLocation(p,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);
     if(a)gl.bufferData(gl.ARRAY_BUFFER,a,usage);
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,0,0);
   }
   function draw(s,v,actor){
     if(gl.isContextLost())return false;
     const signature=world.signature?world.signature(s):s.deleted;
     const replace=prior!==signature||!data;
     if(replace){data=geometry(s,world);prior=signature;}
     const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch);
     const uniforms=p=>{
       gl.useProgram(p);
       const set=(n,v)=>gl.uniform3fv(gl.getUniformLocation(p,n),v);
       set("eye",[v.x,Number.isFinite(v.eyeY)?v.eyeY:1.57,v.z]);set("axisX",[cy,0,-sy]);set("axisY",[-sy*sp,cp,-cy*sp]);set("axisZ",[sy*cp,sp,cy*cp]);
       gl.uniform2f(gl.getUniformLocation(p,"focal"),1.48*canvas.height/canvas.width,1.48);
       gl.uniform1i(gl.getUniformLocation(p,"lamp"),v.lamp?1:0);
     };
     gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.047,.035,.045,1);
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);uniforms(shell);
     attr(shell,"point",worldBuf,replace?data.pos:null,3,gl.STATIC_DRAW);
     attr(shell,"paint",colorBuf,replace?data.color:null,3,gl.STATIC_DRAW);
     gl.drawArrays(gl.TRIANGLES,0,data.pos.length/3);
     if(actor&&actor.room!==s.deleted){
       const {x,z}=actor.position;
       if(world.contactShadow){
         // Depth-tested contact shadow stays below the feet, never painted over walls.
         const pts=[],inks=[];
         for(let i=0;i<18;i++){
           const a=i*Math.PI/9,b=(i+1)*Math.PI/9;
           pts.push(x,.011,z,x+.44*Math.cos(a),.011,z+.24*Math.sin(a),x+.44*Math.cos(b),.011,z+.24*Math.sin(b));
           inks.push(.079,.062,.083,.157,.127,.119,.157,.127,.119);
         }
         attr(shell,"point",shadowPosBuf,new Float32Array(pts),3,gl.DYNAMIC_DRAW);
         attr(shell,"paint",shadowColorBuf,new Float32Array(inks),3,gl.DYNAMIC_DRAW);
         gl.drawArrays(gl.TRIANGLES,0,pts.length/3);
       }
       const scale=world.spriteSize||[.39,1.14];
       const q=(f,h)=>[x+cy*f*scale[0]/.39,h*scale[1]/1.14,z-sy*f*scale[0]/.39];
       const pos=new Float32Array([q(-.39,0),q(.39,0),q(.39,1.14),q(-.39,0),q(.39,1.14),q(-.39,1.14)].flat());
       uniforms(entity);gl.bindTexture(gl.TEXTURE_2D,tex);
       const angle=world.angle?world.angle(v,actor):0;
       if(angle!==spriteAngle){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,getSprite(angle));spriteAngle=angle;}
       attr(entity,"point",actorBuf,pos,3,gl.DYNAMIC_DRAW);
       attr(entity,"coords",uvBuf,new Float32Array([0,1,1,1,1,0,0,1,1,0,0,0]),2,gl.DYNAMIC_DRAW);
       gl.drawArrays(gl.TRIANGLES,0,6);
     }
     return gl.getError()===gl.NO_ERROR;
   }
   return {draw,close};
 }
 return {open,mesh};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BellWebGL;
