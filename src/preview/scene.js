/* Standalone WebGL 1 scene; the main campaign does not load this file. */
"use strict";

(() => {
  const canvas = document.querySelector("#scene");
  const status = document.querySelector("#status");
  const note = document.querySelector("#note");
  const help = document.querySelector("#help");
  const reticle = document.querySelector("#reticle");
  const trapTime=new URLSearchParams(location.search);
  const token=trapTime.get("campaign");
  const listening=trapTime.get("listening")==="1"&&trapTime.has("hunt");
  const ward=trapTime.get("ward")==="1"&&trapTime.has("hunt");
  const cinder=trapTime.get("cinder")==="1"&&trapTime.has("hunt");
  const dream=trapTime.get("etta")==="1"&&trapTime.has("hunt");
  const returnMode=(trapTime.get("sightbreak")==="1"&&trapTime.has("hunt"))||listening||dream||ward||cinder;
  const dynamics=trapTime.has("sfx")&&Number.isFinite(Number(trapTime.get("sfx")))?Math.min(1,Math.max(0,Number(trapTime.get("sfx")))):1;
  const sceneTitle=cinder?"The Cinder Court":ward?"The Hand Signal Ward":dream?"Etta’s Service Rail":listening?"The Listening Vault":returnMode?"The Ash Return":"The Deleted Wing";
  const profiles={low:[320,180,0],medium:[416,234,18],high:[480,270,48]};
  const quality=Object.hasOwn(profiles,trapTime.get("quality"))?trapTime.get("quality"):"high";
  const [frameMaxWidth,frameMaxHeight,maxDust]=profiles[quality];
  const lampScene=cinder?"cinder":ward?"ward":dream?"etta":listening?"listening":"annex";
  const installedLamps=PreviewPractical.pack(lampScene);
  const testLampOff=trapTime.has("qa")&&trapTime.has("practicalOff");
  const embedded=window.parent!==window&&trapTime.has("hunt")&&/^[a-f0-9]{24}$/.test(token||"")&&location.origin!=="null";
  const reportToCampaign=(kind,detail={})=>{
    if(embedded)window.parent.postMessage({channel:"house17-wing",token,kind,...detail},location.origin);
  };
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) {
    if(cinder&&WardPaper.open(canvas,reportToCampaign,{seed:trapTime.get("edition"),qa:trapTime.has("qa"),embedded,cinder:true,revisit:trapTime.get("filed")==="1"}))return;
    if(ward&&WardPaper.open(canvas,reportToCampaign,{seed:trapTime.get("edition"),qa:trapTime.has("qa"),embedded}))return;
    if(dream&&EttaPaper.open(canvas,reportToCampaign,trapTime.has("qa"),embedded))return;
    status.classList.add("critical");
    status.textContent = "This 3D room requires WebGL.";
    reportToCampaign("no-webgl");
    return;
  }

  const shader = (kind, code) => {
    const result = gl.createShader(kind);
    gl.shaderSource(result, code);
    gl.compileShader(result);
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(result));
    return result;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, `
    attribute vec3 aPosition;
    attribute vec2 aUV;
    attribute float aShade;
    uniform mediump vec3 uEye;
    uniform mediump vec3 uRight;
    uniform mediump vec3 uUp;
    uniform mediump vec3 uForward;
    uniform vec2 uFocal;
    varying vec2 vUV;
    varying float vShade;
    varying float vDepth;
    varying vec3 vPoint;
    void main() {
      vec3 to = aPosition - uEye;
      float depth = dot(to,uForward);
      // Homogeneous perspective and depth range 0.08–24 world units.
      gl_Position = vec4(dot(to,uRight)*uFocal.x, dot(to,uUp)*uFocal.y, depth*1.006689 - .160535, depth);
      vUV = aUV;
      vShade = aShade;
      vDepth = depth;
      vPoint = to;
    }`));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform sampler2D uTexture;
    uniform float uFlash;
    uniform vec3 uFlashOrigin;
    uniform float uLayer;
    uniform float uAlcove;
    uniform vec4 uPractical[4];
    uniform vec4 uPracticalLeft;
    uniform vec4 uPracticalRight;
    uniform float uOldAlcove;
    uniform mediump vec3 uEye;
    uniform mediump vec3 uForward;
    uniform mediump vec3 uRight;
    uniform mediump vec3 uUp;
    varying vec2 vUV;
    varying float vShade;
    varying float vDepth;
    varying vec3 vPoint;
    void main() {
      vec4 pixel = texture2D(uTexture, vUV);
      if (uLayer > 4.5) {
        gl_FragColor = vec4(pixel.rgb,pixel.a*vShade);
        return;
      }
      if (pixel.a < .5) discard;
      float light = clamp(vShade / (1. + vDepth*.092), .15, 1.);
      // Measure the cone from the lens per fragment, not from corner angles
      // interpolated across an entire floor or wall.
      vec3 fromLens = vPoint - (uRight*uFlashOrigin.x + uUp*uFlashOrigin.y + uForward*uFlashOrigin.z);
      float alignment = dot(normalize(fromLens),uForward);
      float beam = uFlash * (smoothstep(.928,.968,alignment)*.78
        + smoothstep(.975,.993,alignment)*.22) * (1.-smoothstep(4.,7.,length(fromLens)));
      if (uLayer > 3.5) {
        gl_FragColor = vec4(pixel.rgb*(.64+.54*vShade)
          + uFlash*vec3(.24,.144,.064)*(.46+.54*vShade),1.);
        return;
      }
      if (uLayer > 2.5) {
        gl_FragColor = vec4(pixel.rgb * (.46 + .55*vShade) + uFlash*vec3(.59,.43,.24),1.);
        return;
      }
      if (uLayer > 1.5) {
        gl_FragColor = vec4(pixel.rgb * (.64 + .54*vShade),1.);
        return;
      }
      if (uLayer > .5) {
        if (beam < .018) discard;
        gl_FragColor = vec4(vec3(.83,.72,.53), pixel.a * beam * vShade * .72);
        return;
      }
      vec3 direct = uFlashOrigin.z>.1 ? vec3(.68,.57,.39) : vec3(.32);
      vec3 worldPoint=vPoint+uEye;
      float pool=0.;
      for(int i=0;i<4;i++) {
        vec4 lamp=uPractical[i];
        if(lamp.w<=0.)continue;
        vec3 delta=worldPoint-lamp.xyz;
        float falloff=1.-smoothstep(.16,lamp.w,length(delta));
        if(uOldAlcove>.5) {
          pool=falloff*(1.-smoothstep(-2.48,-2.19,worldPoint.z));
        }else{
          float left=uPracticalLeft[i],right=uPracticalRight[i];
          if(worldPoint.x<left||worldPoint.x>right)continue;
          // The hood projects down. Keep a touch of fill at the rim; the
          // authored bay stops each pool at its stone partition.
          float down=smoothstep(-.04,.34,-delta.y);
          float boundary=smoothstep(0.,.19,min(worldPoint.x-left,right-worldPoint.x));
          pool+=falloff*(.09+.91*down)*boundary;
        }
      }
      vec3 lit = pixel.rgb * (vec3(light*.86) + beam*direct + min(1.,pool)*uAlcove*vec3(.62,.32,.13));
      gl_FragColor = vec4(mix(lit, vec3(.08,.08,.087), clamp(vDepth*.028,0.,.34)), 1.);
    }`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniforms = Object.fromEntries(["Eye","Right","Up","Forward","Focal","Texture","Flash","FlashOrigin","Layer","Alcove","Practical[0]","PracticalLeft","PracticalRight","OldAlcove"].map(n => [n, gl.getUniformLocation(program,"u"+n)]));
  const attribs = Object.fromEntries(["Position","UV","Shade"].map(n => [n, gl.getAttribLocation(program,"a"+n)]));
  const buffer=gl.createBuffer(),format=[["Position",3,0],["UV",2,12],["Shade",1,20]];
  let bound=null;
  for(const [name] of format)gl.enableVertexAttribArray(attribs[name]);
  function bindGeometry(next){
    if(bound===next)return;
    bound=next;
    gl.bindBuffer(gl.ARRAY_BUFFER,next);
    // WebGL 1 captures the bound buffer in the attribute definitions.
    for(const [name,count,offset] of format)gl.vertexAttribPointer(attribs[name],count,gl.FLOAT,false,24,offset);
  }
  bindGeometry(buffer);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(.04,.04,.047,1);
  gl.uniform1i(uniforms.Texture,0);
  gl.uniform4fv(uniforms["Practical[0]"],installedLamps.rig);
  gl.uniform4fv(uniforms.PracticalLeft,installedLamps.left);
  gl.uniform4fv(uniforms.PracticalRight,installedLamps.right);
  gl.uniform1f(uniforms.OldAlcove,lampScene==="annex"?1:0);

  const texture = (size, pixel, repeat = true) => {
    const bytes = new Uint8Array(size*size*4);
    for(let y=0;y<size;y++) for(let x=0;x<size;x++) bytes.set(pixel(x,y),(y*size+x)*4);
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,handle);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return handle;
  };
  const rgb=(r,g,b,a=255)=>[r,g,b,a];
  const noise=(x,y)=>((x*37 ^ y*29 ^ Math.imul(x*y+17,23))&15) - 7;
  const mural=texture(32,(x,y)=>{
    const n=noise(x,y);
    if (y%8===0 || (x+(y>=16?8:0))%16===0 && y%8<5) return rgb(58+n,55+n,51+n);
    const damp=(x*5+y*3)%13<4 ? -11 : 0;
    return rgb(110+n+damp,107+n+damp,94+n+damp);
  });
  const floor=texture(32,(x,y)=>{
    const n=noise(x,y), plank=(x+16*(Math.floor(y/8)%2))%32;
    if(y%8===0 || plank===0) return rgb(33,30,26);
    return rgb(102+n+(y%3)*5,77+n,56+n);
  });
  const metal=texture(16,(x,y)=>{
    const n=noise(x,y);
    return x===0||y===0 ? rgb(128,119,102) : rgb(78+n,87+n,81+n);
  });
  const brass=texture(16,(x,y)=>rgb(154+noise(x,y)*3,115+noise(x,y)*2,58+noise(x,y)));
  const paper=texture(16,(x,y)=>y%4===2&&x>2&&x<13 ? rgb(72,54,37) : rgb(201+noise(x,y),161+noise(x,y),105+noise(x,y)));
  const dollFace=Array.from({length:8},(_,heading)=>texture(32,(x,y)=>{
    const angled=heading*Math.PI/4, left=Math.sin(angled), facing=Math.cos(angled);
    const center=15.5+Math.round(2*left), headWidth=5.5+1.5*Math.abs(facing);
    const head=Math.hypot((x-center)/headWidth,(y-8.8)/7), torso=Math.abs(x-center);
    const skin=rgb(222+noise(x,y),199+noise(x,y),174+noise(x,y));
    const hair=rgb(94+noise(x,y),73+noise(x,y),53+noise(x,y));
    if(head<=1) {
      if(y<=4 || facing<-.28 || left*x < left*center-3.6 && y<12) return hair;
      const eyeA=Math.round(center-2.1*Math.max(.4,facing)+left);
      const eyeB=Math.round(center+2.5*Math.max(.4,facing)+left);
      if(y===9 && (Math.abs(left)<.95 ? x===eyeA || x===eyeB : x===(left>0?eyeB:eyeA))) return rgb(48,32,33);
      if(y===13 && Math.abs(x-center-left)<2) return rgb(99,56,53);
      if(x===Math.round(center+left+3)-(y%3) && y>=6 && y<10) return rgb(109,87,72);
      return skin;
    }
    if(y>=15&&y<=17&&torso<2) return skin;
    if(y>=17&&y<=27&&torso<3+Math.abs(facing)+(y-16)*.46) {
      if(x===Math.round(center+(facing<0?-left:left))+1 && y%2===0) return rgb(123,114,89);
      return rgb(66+noise(x,y),85+noise(x,y),98+noise(x,y));
    }
    if(y>=18&&y<=23&&torso<8&&torso>4&&left*(x-center)<4) return rgb(188,163,142);
    if(y>=28&&y<=31&&torso>=2&&torso<5) return rgb(65,46,39);
    return rgb(0,0,0,0);
  },false));

  const vertices = (a,b,c,d,shade,s=1,t=1) => {
    const point=(p,u,v)=>[...p,u,v,shade];
    return new Float32Array([...point(a,0,0),...point(b,s,0),...point(c,s,t),
      ...point(a,0,0),...point(c,s,t),...point(d,0,t)]);
  };
  const retained=new WeakMap();
  const metrics=trapTime.has("qa")?{bufferLayers:0,retainedBytes:0,uploadCalls:0,uploadBytes:0}:null;
  const forceStream=metrics&&trapTime.get("streamMeshes")==="1";
  const draw=(shape,image)=>{
    bindGeometry(buffer);
    gl.bindTexture(gl.TEXTURE_2D,image);
    gl.bufferData(gl.ARRAY_BUFFER,shape,gl.DYNAMIC_DRAW);
    if(metrics){metrics.uploadCalls++;metrics.uploadBytes+=shape.byteLength;}
    gl.drawArrays(gl.TRIANGLES,0,shape.length/6);
  };
  function drawStatic(layer){
    if(!layer.length)return;
    if(forceStream){for(const [shape,img] of layer)draw(shape,img);return;}
    let mesh=retained.get(layer);
    if(!mesh){
      const gpu=gl.createBuffer();
      if(!gpu){for(const [shape,img] of layer)draw(shape,img);return;}
      const packed=new Float32Array(layer.reduce((sum,[shape])=>sum+shape.length,0));
      const spans=[];let offset=0;
      for(const [shape,image] of layer){
        const range=spans[spans.length-1];
        packed.set(shape,offset);
        // Adjacent surfaces of the same texture can share one draw, but
        // never sort a layer: depth ties retain the original submission order.
        if(range?.image===image)range.count+=shape.length/6;
        else spans.push({image,start:offset/6,count:shape.length/6});
        offset+=shape.length;
      }
      bindGeometry(gpu);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);
      if(metrics){metrics.bufferLayers++;metrics.retainedBytes+=packed.byteLength;}
      mesh={gpu,spans};retained.set(layer,mesh);
    }
    bindGeometry(mesh.gpu);
    for(const {image,start,count} of mesh.spans){
      gl.bindTexture(gl.TEXTURE_2D,image);
      gl.drawArrays(gl.TRIANGLES,start,count);
    }
  }
  function batch(list){
    const groups=new Map();
    for(const [v,t] of list){
      if(!groups.has(t))groups.set(t,[]);
      groups.get(t).push(v);
    }
    return [...groups].map(([texture,parts])=>{
      const mesh=new Float32Array(parts.reduce((n,p)=>n+p.length,0));
      let i=0;
      for(const p of parts){mesh.set(p,i);i+=p.length;}
      return [mesh,texture];
    });
  }
  const room=[], shutter=[], staffDoor=[], copyDoor=[], passage=[], staffShadow=[], originalBack=[];
  const vaultLayout=PreviewSpatial.rehearsalVault,{doors}=vaultLayout;
  const shaftTexture=texture(2,(x,y)=>rgb(21+noise(x,y),20+noise(x,y),27+noise(x,y)));
  const deadLight=texture(2,()=>rgb(30,24,20));
  const quad=(list,image,a,b,c,d,k,s,t)=>list.push([vertices(a,b,c,d,k,s,t),image]);
  const box=(list,image,x0,y0,z0,x1,y1,z1,meters=0)=>{
    const tile=(u,v)=>meters?[Math.abs(u)/meters,Math.abs(v)/meters]:[];
    quad(list,image,[x0,y1,z0],[x1,y1,z0],[x1,y0,z0],[x0,y0,z0],.85,...tile(x1-x0,y1-y0));
    quad(list,image,[x1,y1,z1],[x0,y1,z1],[x0,y0,z1],[x1,y0,z1],.91,...tile(x1-x0,y1-y0));
    quad(list,image,[x0,y1,z1],[x0,y1,z0],[x0,y0,z0],[x0,y0,z1],.67,...tile(z1-z0,y1-y0));
    quad(list,image,[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],[x1,y0,z0],.72,...tile(z1-z0,y1-y0));
    quad(list,image,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],1,...tile(x1-x0,z1-z0));
    // A suspended lintel or shelf still has volume when seen from below.
    // Grounded boxes share the floor instead of drawing a coplanar base.
    if(y0>0)quad(list,image,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],.63,...tile(x1-x0,z1-z0));
  };
  const drawSolids=(list,parts)=>{
    const textures={floor,metal,brass};
    for(const {material,x0,y0,z0,x1,y1,z1} of parts)box(list,textures[material],x0,y0,z0,x1,y1,z1);
  };
  quad(room,floor,[-4,0,-4],[4,0,-4],[4,0,4],[-4,0,4],.81,4,4);
  quad(room,mural,[-4,3.2,4],[4,3.2,4],[4,3.2,-4],[-4,3.2,-4],.48,4,4);
  for(const [a,b,shade] of [[[-4,-4],[4,-4],.80],[[4,-4],[4,4],.63],[[-4,4],[-4,-4],.74]]) {
    quad(room,mural,[a[0],3.2,a[1]],[b[0],3.2,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],shade,4,2);
  }
  const wall=(list,left,right,y0=0)=>quad(list,mural,[left,3.2,4],[right,3.2,4],[right,y0,4],[left,y0,4],.87,Math.abs(right-left)/2,2);
  wall(originalBack,-4,4);
  for(const {x0,y0,x1} of vaultLayout.aperture)wall(passage,x0,x1,y0);
  drawSolids(passage,vaultLayout.jambs);
  drawSolids(staffDoor,[vaultLayout.leaves.staff,vaultLayout.leaves.pull]);
  const {x0:tx,y0:ty,z0:tz,x1:tu,y1:tv,z1:tw}=vaultLayout.leaves.test;
  box(copyDoor,shaftTexture,tx,ty,tz,tu,tv,tw);
  const {left:lo,right:hi}=doors.staff,{wallZ:z0,end:z1,height:h}=vaultLayout;
  quad(passage,floor,[lo,0,z0],[hi,0,z0],[hi,0,z1],[lo,0,z1],.88,1,2);
  for(const [i,w] of vaultLayout.corridor.entries()){
    quad(passage,mural,[w.x0,w.y1,w.z0],[w.x1,w.y1,w.z1],[w.x1,w.y0,w.z1],[w.x0,w.y0,w.z0],[.64,.89,.54][i],2,1);
  }
  quad(passage,mural,[lo,h,z1],[hi,h,z1],[hi,h,z0],[lo,h,z0],.50,1,2);
  quad(staffShadow,deadLight,[2.93,.003,3.96],[3.10,.003,3.96],[2.71,.003,2.75],[2.43,.003,2.62],.70);
  drawSolids(room,PreviewSpatial.vaultBoxes);
  box(shutter,brass,-.46,1.02,2.05,.46,1.62,2.08);
  box(shutter,metal,-.07,1.18,2.02,.07,1.34,2.05);
  quad(room,paper,[-.4,1.54,2.065],[.4,1.54,2.065],[.4,1.11,2.065],[-.4,1.11,2.065],1);
  const huntGeometry=()=>{
    const hub=[],west=[],east=[],shutWest=[],shutEast=[],closed=[],stair=[],frame=[],print=[],openPicture=[],wholePicture=[],foil=[],tag=[],census=[],censusClosed=[],censusOpen=[];
    const {hubX,hubZ,roomH,wingEnd,wingZ,sideOpening,sideLintel,jambInner,jambOuter,jambDepth,jambHeight,jambCapFloor,stairHalf,stairZ,stairH,
      dadoStart,dadoOuter,dadoInner,dadoBottom,dadoTop}=PreviewSpatial.grid;
    const surface=(list,tex,x0,z0,x1,z1,y,shade)=>quad(list,tex,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],shade,(x1-x0)/2,(z1-z0)/2);
    const face=(list,tex,a,b,h=3.05,base=0,shade=.78)=>quad(list,tex,[a[0],h,a[1]],[b[0],h,b[1]],[b[0],base,b[1]],[a[0],base,a[1]],shade,Math.hypot(a[0]-b[0],a[1]-b[1])/2,2);
    const dark=texture(8,(x,y)=>rgb(19+(x+y)%3,19,27));
    const cobalt=texture(16,(x,y)=>rgb(65+noise(x,y),98+noise(x,y),125+noise(x,y)));
    const verdigris=texture(16,(x,y)=>rgb(69+noise(x,y),113+noise(x,y),85+noise(x,y)));
    surface(hub,floor,-hubX,-hubZ,hubX,hubZ,0,.84);
    surface(hub,mural,-hubX,-hubZ,hubX,hubZ,roomH,.43);
    face(hub,mural,[-hubX,-hubZ],[hubX,-hubZ]);
    for(const side of [-1,1]){
      const x=hubX*side, tex=side>0?cobalt:verdigris, wing=side>0?east:west, seal=side>0?shutEast:shutWest;
      face(hub,mural,[x,-hubZ],[x,-sideOpening]);face(hub,mural,[x,sideOpening],[x,hubZ]);
      face(hub,mural,[x,-sideOpening],[x,sideOpening],roomH,sideLintel);
      box(hub,tex,x-jambDepth,0,-jambOuter,x+jambDepth,jambHeight,-jambInner);
      box(hub,tex,x-jambDepth,0,jambInner,x+jambDepth,jambHeight,jambOuter);
      box(hub,tex,x-jambDepth,jambCapFloor,-jambOuter,x+jambDepth,jambHeight,jambOuter);
      face(seal,dark,[x,-jambInner],[x,jambInner],sideLintel+.01,0,.54);
      // The sealed portal replaces floor and destination geometry; no drawn passage remains beyond it.
      const end=side*wingEnd, lo=Math.min(x,end),hi=Math.max(x,end);
      surface(wing,floor,lo,-wingZ,hi,wingZ,0,.70);
      surface(wing,mural,lo,-wingZ,hi,wingZ,roomH,.41);
      if(returnMode&&side>0){
        const g=AshReturn.gallery;
        face(wing,mural,[x,g.z],[g.lo,g.z]);
        face(wing,mural,[g.hi,g.z],[end,g.z]);
        face(wing,mural,[g.lo,g.z],[g.hi,g.z],roomH,g.head);
      }else face(wing,mural,[x,-wingZ],[end,-wingZ]);
      face(wing,mural,[end,-wingZ],[end,wingZ]);
      face(wing,mural,[end,wingZ],[x,wingZ]);
      // The hub-side partition is already visible from both sides. A
      // second coplanar face here would fight it in the depth buffer.
      if(!returnMode||side<0)
        box(wing,tex,Math.min(end,side*dadoStart),dadoBottom,dadoOuter,Math.max(end,side*dadoStart),dadoTop,dadoInner);
      box(wing,tex,Math.min(end,x+side*.65),1.85,2.39,Math.max(end,x+side*.65),2.05,2.44);
      box(wing,brass,side*5.42-.27,2.54,.55,side*5.42+.27,2.68,.84);
      box(hub,tex,side*2.53-.19,1.12,1.14,side*2.53+.19,1.6,1.34);
      box(hub,brass,side*2.53-.11,1.3,1.09,side*2.53+.11,1.42,1.15);
    }
    if(returnMode){
      const v=AshReturn.box, header=AshReturn.refuge;
      const plaster=texture(32,(x,y)=>{
        const n=noise(x,y),joint=(x+((y>>3)&1)*8)%16;
        const damp=Math.sin(x*.63+Math.sin(y*.25))*(y<9?6:13)+Math.sin(y*.23)*6;
        const chip=((Math.imul(x+13,4021)^Math.imul(y+23,2579)^Math.imul(x*y+37,1753))>>>0)%51;
        if(y%8===0||joint===0||chip===0)return rgb(53+n+damp*.4,55+n+damp*.4,49+n);
        const wear=y%8===1?11:0;
        return rgb(89+n+damp+wear,93+n+damp+wear,81+n+damp*.7+wear);
      });
      for(const part of AshReturn.stoneParts)
        box(east,part.material==="plaster"?plaster:metal,part.x0,part.y0,part.z0,part.x1,part.y1,part.z1);
      box(east,plaster,header.maxX-.105,header.height,-2.47,header.maxX+.020,2.86,2.47);
      box(east,brass,header.maxX-.113,header.height-.013,-2.47,header.maxX+.028,header.height+.02,2.47);
      // Two worn brass leads meet on the safe side. Both are rendered
      // exactly alongside the shared, continuously solid partition.
      for(const m of AshReturn.marks){
        const side=m.side,f=AshReturn.refuge,seam=side*f.minZ,wall=side*2.47;
        box(east,plaster,f.minX,f.height,seam-.15,f.maxX,2.61,seam+.15);
        box(east,metal,f.maxX-.085,f.height,Math.min(seam,wall),f.maxX+.055,2.61,Math.max(seam,wall));
        box(east,brass,f.minX,f.height-.018,seam-.078,f.maxX,f.height+.025,seam+.080);
        // Flush inlaid rail leads wrap visibly from the stone face into
        // either retreat. Floor marks don't add invisible trip hazards.
        for(let i=0;i<4;i++){
          const xx=4.47+i*.35,zz=side*(1.64-i*.026);
          surface(east,brass,xx,zz-.041,xx+.25,zz+.041,.008,.95);
        }
        const x=v.maxX+.25;
        for(let i=0;i<4;i++){
          const at=side*(.49+i*.268);
          surface(east,brass,x-.038,at-.083,x+.038,at+.083,.008,.86);
        }
        const faceZ=m.z-.020*side,wallZ=2.47*side, backLo=Math.min(faceZ,wallZ),backHi=Math.max(faceZ,wallZ);
        box(east,metal,m.x-.05,m.y-.036,backLo,m.x+.05,m.y+.036,backHi);
        box(east,brass,m.x-.17,m.y-.20,m.z-.033,m.x+.17,m.y+.20,m.z+.033);
        box(east,paper,m.x-.112,m.y-.138,Math.min(m.z-.038*side,m.z-.033*side),m.x+.112,m.y+.138,Math.max(m.z-.038*side,m.z-.033*side));
      }
      const g=AshReturn.gallery;
      const ceramic=texture(32,(x,y)=>{
        const n=noise(x,y), edge=x%16===0||y%16===0;
        return edge?rgb(40+n,44+n,41+n):rgb(89+n,98+n,91+n);
      });
      const iron=texture(32,(x,y)=>{
        const n=noise(x,y),groove=x%8<2,bound=y===0||y===31;
        return groove||bound?rgb(61+n,48+n,44+n):rgb(86+n,65+n,53+n);
      });
      const tex={plaster,metal,brass,cobalt};
      for(const item of g.fixed)if(item!==g.bellHandle)
        box(census,tex[item.material],item.x0,item.y0,item.z0,item.x1,item.y1,item.z1);
      const b=g.bellHandle, bx=(b.x0+b.x1)/2, bz=(b.z0+b.z1)/2;
      const point=(a,y,r)=>[bx+Math.cos(a)*(b.x1-b.x0)*r,b.y0+(b.y1-b.y0)*y,bz+Math.sin(a)*(b.z1-b.z0)*r];
      const bellRim=[[0,.5],[.13,.47],[.65,.31],[.92,.21],[1,.08]];
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,c=(i+1)*Math.PI/6;
        for(let j=1;j<bellRim.length;j++){
          const [yl,rl]=bellRim[j-1],[yh,rh]=bellRim[j];
          quad(census,brass,point(a,yh,rh),point(c,yh,rh),point(c,yl,rl),point(a,yl,rl),
            .78+.29*Math.cos(a));
        }
      }
      box(census,metal,bx-.014,b.y0-.06,bz-.015,bx+.014,b.y0+.01,bz+.015);
      const drawGate=(layer,item)=>box(layer,iron,item.x0,item.y0,item.z0,item.x1,item.y1,item.z1);
      drawGate(censusClosed,g.shutter);drawGate(censusOpen,g.raised);
      surface(census,ceramic,g.lo,g.end,g.right,g.z,0,.88);
      surface(census,plaster,g.lo,g.end,g.right,g.z,g.h,.57);
      // Directional tracks emerge from under the portal and bend towards
      // the shutter. Plane decals cannot become ghost collision volumes.
      surface(census,brass,4.84,-4.66,4.91,g.z+.14,.007,.77);
      surface(census,brass,4.91,-4.66,7.45,-4.59,.008,.67);
      surface(census,brass,4.95,-4.85,7.45,-4.80,.007,.70);
      const plateInk=texture(64,(x,y)=>{
        const n=noise(x,y);
        if(x<3||x>60||y<3||y>60)return rgb(71+n,28+n,20+n);
        if(y<9||y>55||x===4||x===59)return rgb(166+n,114+n,60+n);
        const col=Math.floor((x-5)/8),local=(x-5)%8-3;
        const person=col>=0&&col<7&&((Math.hypot(local,y-22)<2.3)||(Math.abs(local)<2.3&&y>25&&y<38)||(Math.abs(local)===1&&y>=38&&y<44));
        const erase=col===6&&((local+y-21)%6===0||Math.abs(local-y+34)<1.5)&&y>17&&y<51;
        if(erase)return rgb(169+n,49+n,31+n);
        if(person||y===48&&col<6&&local===0)return rgb(49+n,34+n,26+n);
        return rgb(190+n,156+n,108+n);
      },false);
      const {plate}=g, inkX=plate.x0-.006;
      quad(census,plateInk,[inkX,1.84,plate.z1-.05],[inkX,1.84,plate.z0+.05],
        [inkX,1.13,plate.z0+.05],[inkX,1.13,plate.z1-.05],1.35);
      // Visible fittings are either mounted flush to the stone or above
      // head height; brushed metal and copper contrast with the old wing.
      box(census,brass,4.93,2.54,-3.97,5.21,2.71,-3.72);
      box(census,brass,7.11,2.54,-4.84,7.41,2.71,-4.58);
      const amber=texture(8,(x,y)=>rgb(224+noise(x,y),167+noise(x,y),86+noise(x,y)));
      box(census,amber,4.98,2.49,-3.93,5.16,2.54,-3.77);
      box(census,amber,7.18,2.48,-4.79,7.34,2.54,-4.63);
    }
    face(hub,mural,[-hubX,hubZ],[-stairHalf,hubZ]);face(hub,mural,[stairHalf,hubZ],[hubX,hubZ]);
    face(hub,mural,[-stairHalf,hubZ],[stairHalf,hubZ],roomH,stairH);
    face(closed,metal,[-stairHalf,hubZ],[stairHalf,hubZ],stairH,0,.82);
    const steps=PreviewSpatial.stair,roof=PreviewSpatial.grid.stairRoof;
    surface(stair,floor,-stairHalf,hubZ,stairHalf,steps.treads[0].z0,0,.9);
    surface(stair,mural,-stairHalf,hubZ,stairHalf,stairZ,roof,.42);
    face(stair,mural,[-stairHalf,hubZ],[-stairHalf,stairZ],roof);
    face(stair,mural,[stairHalf,hubZ],[stairHalf,stairZ],roof);
    face(stair,mural,[-stairHalf,stairZ],[stairHalf,stairZ],roof);
    drawSolids(stair,steps.treads);
    for(const t of steps.treads){
      surface(stair,metal,t.x0+.02,t.z0,t.x1-.02,t.z0+.032,t.y1+.002,.72,3,1);
    }
    drawSolids(foil,[steps.holder]);
    const h=steps.holder,pz=steps.target.z-.002;
    quad(foil,paper,[h.x0+.08,h.y1-.09,pz],[h.x1-.08,h.y1-.09,pz],
      [h.x1-.08,h.y0+.09,pz],[h.x0+.08,h.y0+.09,pz],1.22);
    drawSolids(hub,PreviewSpatial.hubBoxes);
    drawSolids(west,PreviewSpatial.westBoxes);
    const screen=DeletedWing.cover;
    box(hub,metal,screen.minX,.72,screen.minZ,screen.maxX,.95,screen.maxZ-.07);
    box(hub,floor,-2.54,2.27,-3.85,-1.18,2.51,-2.29);
    // Original old-wood pattern. The slat gaps remain open, with no flat
    // overlay obscuring sprites; the lower guard lives inside the same hull.
    const lumber=texture(64,(x,y)=>{
      const ripple=Math.sin(x*.27+Math.sin(y*.15)*1.6)+Math.sin(x*.91+y*.035);
      const n=noise(x,y)+ripple*8;
      return x%16===0?rgb(38+n,24+n,19+n):rgb(94+n,62+n*.76,43+n*.50);
    });
    box(hub,lumber,screen.minX,.029,screen.minZ+.02,screen.maxX,.73,screen.maxZ-.06);
    box(hub,lumber,screen.minX,.42,screen.minZ-.01,screen.maxX,.50,screen.minZ+.034);
    box(hub,lumber,screen.minX,.048,screen.maxZ-.09,screen.maxX,.16,screen.maxZ-.035);
    // A single practical lamp occupies the end post and throws warm light
    // only into the recess. Outside the screen the colder tones survive.
    const glass=texture(8,(x,y)=>rgb(244+noise(x,y),176+noise(x,y),92+noise(x,y)),false);
    box(hub,brass,-2.60,1.27,-3.23,-2.46,1.35,-3.06);
    box(hub,glass,-2.58,1.35,-3.20,-2.48,1.58,-3.09);
    box(hub,brass,-2.59,1.58,-3.21,-2.47,1.63,-3.08);
    for(const x of [-2.60,-2.48])for(const z of [-3.21,-3.09])
      box(hub,metal,x,1.31,z,x+.016,1.60,z+.016);
    box(hub,metal,-2.548,1.64,-3.32,-2.515,1.674,-3.12);
    box(hub,brass,-2.545,1.60,-3.16,-2.517,1.665,-3.134);
    box(hub,brass,-2.594,1.45,-3.216,-2.463,1.465,-3.201);
    const imprint=texture(32,(x,y)=>{
      const edge=x<=1||y<=1||x>=30||y>=30;
      const glyph=(x===9&&y>8&&y<23)||(x===22&&y>8&&y<23)||(y===18&&x>=9&&x<=22)||(y===12&&x===15);
      const n=noise(x,y);
      return edge||glyph?rgb(75+n,47+n,31+n):rgb(198+n,143+n,77+n);
    },false);
    const mark=DeletedWing.mark;
    box(tag,brass,mark.x-.10,mark.y-.11,mark.z,mark.x+.10,mark.y+.10,mark.z+.035);
    quad(tag,imprint,[mark.x-.095,mark.y+.098,mark.z-.003],[mark.x+.095,mark.y+.098,mark.z-.003],
      [mark.x+.095,mark.y-.108,mark.z-.003],[mark.x-.095,mark.y-.108,mark.z-.003],1.35);
    // The screen is slatted. Hidden players see silhouettes pass the gaps.
    for(let i=0;i<5;i++) box(hub,metal,screen.minX+.04+i*.21,.95,screen.maxZ-.09,screen.minX+.09+i*.21,2.31,screen.maxZ);
    for(const [surface,whole] of [[openPicture,false],[wholePicture,true]]) {
      const illustration=texture(32,(x,y)=>{
        const n=noise(x,y), joint=x<15&&x>3&&y>=19&&y<=27;
        if(joint&&!whole)return rgb(37+n,32+n,27+n);
        const pine=(y>=4&&y<=11&&Math.abs(x-19)<(y-2)*.58)||(y>=10&&y<=17&&Math.abs(x-19)<(y-8)*1.05);
        if(pine||x>=18&&x<=20&&y>16&&y<=23)return rgb(148+n,159+n,116+n);
        if(Math.abs(y-(x<15?22:22-(x-15)*.48))<1.1)return rgb(211+n,170+n,97+n);
        return rgb(53+n,73+n,65+n);
      },false);
      quad(surface,illustration,[-.43,1.66,2.019],[.43,1.66,2.019],[.43,1.13,2.019],[-.43,1.13,2.019],1.13);
    }
    box(print,paper,-.29,1.06,-1.76,.28,1.46,-1.72);
    box(frame,brass,-6.84,1.04,-1.43,-5.93,1.71,-1.36);
    return {hub,west,east,shutWest,shutEast,closed,stair,frame,print,openPicture,wholePicture,foil,tag,census:batch(census),censusClosed:batch(censusClosed),censusOpen:batch(censusOpen)};
  };
  function listeningGeometry(){
    const g=ListeningRoom,{left,right,near,far,ceiling}=g.bounds, hall=[];
    const stone=texture(64,(x,y)=>{
      const n=noise(x,y), seam=y%12===0||(x+((y/12)|0)*13)%32===0;
      const damp=Math.sin(x*.21+y*.138)*Math.sin(y*.17)*15;
      return seam?rgb(49+n,47+n,49+n):rgb(100+n+damp,84+n+damp,76+n+damp);
    });
    const cloth=texture(32,(x,y)=>{
      const n=noise(x,y),fray=x===0||x===31||y===0;
      return fray?rgb(54+n,45+n,31+n):rgb(113+n+(x&1)*8,70+n,57+n+(y&1)*8);
    });
    const grate=texture(32,(x,y)=>{
      const n=noise(x,y),slot=x%8<3,ybar=y%16<2;
      return !ybar&&slot?rgb(25+n,26+n,25+n):rgb(93+n,95+n,85+n);
    });
    const amber=texture(8,(x,y)=>rgb(221+noise(x,y),170+noise(x,y),105+noise(x,y)));
    const relief=texture(64,(x,y)=>{
      const n=noise(x,y), cell=(x-6)%8, column=Math.floor((x-6)/8);
      const head=(cell-3)**2+(y-26)**2<9, coat=y>=30&&y<=43&&cell>0&&cell<6;
      const bell=column===6&&y>=23&&y<=44&&Math.abs(cell-3)<(y-22)*.19;
      const mark=(column>=0&&column<6&&(head||coat))||bell;
      return mark?rgb(160+n,120+n,57+n):rgb(57+n,44+n,32+n);
    },false);
    const print=texture(64,(x,y)=>{
      const n=noise(x,y),cell=(x-6)%8, column=Math.floor((x-6)/8);
      const shape=(cell-3)**2+(y-26)**2<9||y>=30&&y<=43&&cell>0&&cell<6;
      return column>=0&&column<6&&shape?rgb(62+n,53+n,48+n):rgb(128+n,107+n,83+n);
    },false);
    const horizontal=(t,x0,z0,x1,z1,y,k=.8,s=4)=>quad(hall,t,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],k,s,2);
    horizontal(floor,left,near,right,far,0,.9,7);
    horizontal(stone,left,near,right,far,ceiling,.62,7);
    for(const [id,t] of [["rug",cloth],["grille",grate]]){
      const {x0,x1,z0,z1}=g.surface[id],k=.037;
      horizontal(t,x0,z0,x1,z1,.008,id==="rug"?.98:.92,4);
      // A flush finished edge follows the footstep boundary rather than a
      // second, separately painted lane. No step height or fake rail.
      const edge=id==="rug"?brass:metal;
      for(const x of [x0,x1-k])horizontal(edge,x,z0,x+k,z1,.010,.63,1);
      const seam=id==="rug"?z1-k:z0;
      horizontal(edge,x0,seam,x1,seam+k,.010,.62,6);
    }
    horizontal(floor,10.71,-3.31,14.45,3.31,.009,1.03,2);
    for(let i=0;i<12;i++){
      const x=3.45+i*.59;
      horizontal(brass,x,-2.52,x+.27,-2.47,.013,.52,1);
    }
    for(const z of [near,far])quad(hall,stone,[left,ceiling,z],[right,ceiling,z],[right,0,z],[left,0,z],.88,7,2);
    for(const [x,dx] of [[left,-1],[right,1]]){
      const face=(z0,z1,base=0)=>quad(hall,stone,[x,ceiling,z0],[x,ceiling,z1],[x,base,z1],[x,base,z0],.83,3,2);
      face(near,-.62);face(.62,far);face(-.62,.62,2.19);
      const end=x+dx*1.45;
      horizontal(floor,Math.min(x,end),-.62,Math.max(x,end),.62,0,.67,1);
      horizontal(stone,Math.min(x,end),-.62,Math.max(x,end),.62,2.19,.62,1);
      for(const z of [-.62,.62])quad(hall,stone,[x,2.19,z],[end,2.19,z],[end,0,z],[x,0,z],.72,1,2);
      quad(hall,stone,[end,2.19,-.62],[end,2.19,.62],[end,0,.62],[end,0,-.62],.57);
    }
    const tex={wall:stone,metal,brass,floor};
    for(const w of g.walls)box(hall,tex[w.material],w.x0,w.y0,w.z0,w.x1,w.y1,w.z1);
    for(const {x,y,z} of PreviewPractical.sets.listening){
      box(hall,metal,x-.20,y+.103,z-.21,x+.20,ceiling,z+.21);
      box(hall,amber,x-.29,y+.003,z-.28,x+.29,y+.113,z+.28);
    }
    // Crossed yarn and parallel slots are material plates on the
    // central divider, not HUD arrows. Both can be seen on arrival.
    const plateTextures=[cloth,grate];
    for(const [i,b] of g.finishPlates.entries()){
      const x=b.x0-.005,yl=b.y0+.047,yh=b.y1-.047,zl=b.z0+.040,zh=b.z1-.040;
      quad(hall,plateTextures[i],[x,yh,zl],[x,yh,zh],[x,yl,zh],[x,yl,zl],1.07,1,1);
      for(const y of [b.y0+.024,b.y1-.025])for(const z of [b.z0+.025,b.z1-.026])
        quad(hall,amber,[x,y+.011,z-.010],[x,y+.011,z+.010],[x,y-.011,z+.010],[x,y-.011,z-.010],.69,1,1);
    }
    const {echo,latch}=g;
    // Wire to the remote pipe bell; both pieces are mounted in the room.
    box(hall,brass,latch.x-.035,1.5,3.12,latch.x+.035,2.34,3.25);
    box(hall,metal,3.11,2.29,3.18,echo.x,2.34,3.25);
    box(hall,metal,echo.x-.035,1.55,3.18,echo.x+.035,2.34,3.25);
    box(hall,brass,echo.x-.19,1.30,3.02,echo.x+.19,1.62,3.43);
    // Archive shelf faces are viewed before touching either record.
    for(const [m,t] of [[g.original,relief],[g.facsimile,print]]){
      quad(hall,t,[13.932,1.66,m.z-.49],[13.932,1.66,m.z+.49],[13.932,.98,m.z+.49],[13.932,.98,m.z-.49],1.35);
    }
    // Far arch: entirely open and passable; proof is not a door credential.
    for(const z of [-.65,.65])box(hall,stone,14.50,0,z-.07,14.64,2.32,z+.07);
    box(hall,stone,14.50,2.19,-.72,14.64,2.34,.72);
    quad(hall,amber,[14.499,2.28,-.21],[14.499,2.28,.21],[14.499,2.20,.21],[14.499,2.20,-.21],.78);
    // Brass jamb on the exit behind you.
    for(const z of [-.72,.72])box(hall,brass,.107,0,z-.045,.19,2.13,z+.045);
    box(hall,brass,.107,2.04,-.76,.19,2.16,.76);
    return batch(hall);
  }
  function ettaGeometry(){
    const E=EttaWalk,{left:l,right:r,near:n,far:f,ceiling:h}=E.bounds;
    const aisle=[],gate=[],open=[],cloth=[];
    const maps={brick:false,plaster:false,slate:false};
    const size={low:0,medium:64,high:128}[quality];
    function material(name,placeholder){
      if(!size)return placeholder;
      const image=new Image();
      image.onload=()=>{
        if(image.naturalWidth!==size||image.naturalHeight!==size||gl.isContextLost())return;
        gl.bindTexture(gl.TEXTURE_2D,placeholder);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        maps[name]=true;
      };
      image.src=`../../art/etta-masonry/${name}-${size}.webp`;
      return placeholder;
    }

    const brick=material("brick",texture(64,(x,y)=>{
      const v=noise(x,y),brick=y%11===0||(x+((y/11)|0)*23)%32===0;
      const seep=Math.max(0,Math.sin(x*.11+y*.04)*Math.sin(y*.12))*32;
      return brick?rgb(44+v,39+v,37+v):rgb(112+v-seep,87+v-seep,69+v-seep*.75);
    }));
    const plaster=size?material("plaster",texture(32,(x,y)=>{
      const n=noise(x,y),seep=Math.sin(x*.35+y*.22)*11;
      return rgb(101+n-seep,87+n-seep,74+n-seep);
    })):brick;
    const slate=size?material("slate",texture(32,(x,y)=>{
      const n=noise(x,y),joint=y%16===0||x%16===0;
      return joint?rgb(29+n,27+n,25+n):rgb(88+n,76+n,73+n);
    })):floor;
    const textile=texture(32,(x,y)=>{
      const folded=(x>22&&y<11+x-22)||(x<4&&y>10),fibers=noise(x,y)+(x^y)%4*5;
      const rust=Math.abs(x-18+(y-18)*.46)<1.5&&y>11&&y<27;
      return rust?rgb(103+fibers,52+fibers,44+fibers)
        :folded?rgb(105+fibers,68+fibers,56+fibers):rgb(167+fibers,138+fibers,112+fibers);
    },false);
    const felt=texture(48,(x,y)=>{
      const v=noise(x,y),edge=Math.abs(x-24)+Math.abs(y-24),smudge=(x-24)*(x-24)+(y-24)*(y-24);
      return edge>43?rgb(81,55,43):smudge<125||x%9===0?rgb(128+v,93+v,70+v):rgb(200+v,165+v,115+v);
    },false);
    const tex={wall:plaster,metal,brass,floor};
    const drawPart=(list,part)=>box(list,tex[part.material],part.x0,part.y0,part.z0,part.x1,part.y1,part.z1,part.material==="wall"&&size?1.9:0);
    const horiz=(t,x0,z0,x1,z1,y,shade=1)=>quad(aisle,t,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],shade,5,4);
    horiz(slate,l,n,r,f,0,size?.80:.72);horiz(plaster,l,n,r,f,h,size?.54:.62);
    const wall=(x,z,X,Z,y0=0,y1=h,shade=.85)=>quad(aisle,brick,[x,y1,z],[X,y1,Z],[X,y0,Z],[x,y0,z],shade,Math.hypot(X-x,Z-z)/(size?1.8:1.5),size?(y1-y0)/1.8:2);
    wall(l,n,r,n);wall(l,f,r,f);wall(r,n,r,f);
    wall(l,n,l,-.64);wall(l,.64,l,f);wall(l,-.64,l,.64,2.10);
    for(const z of [-.66,.66])box(aisle,brass,l,0,z-.05,l+.12,2.12,z+.05);
    box(aisle,brass,l,2.08,-.71,l+.12,2.18,.71);
    wall(l-.41,-.65,l-.41,.65,0,2.10,.43);
    for(const w of E.stone)drawPart(aisle,w);
    const normal=(a,b)=>{const m=Math.hypot(b.x-a.x,b.z-a.z);return [(b.z-a.z)/m,(a.x-b.x)/m];};
    const joints=E.points.map((p,i)=>{
      const a=i?normal(E.points[i-1],p):normal(p,E.points[i+1]);
      const b=i===E.points.length-1?a:normal(p,E.points[i+1]);
      const d=1+a[0]*b[0]+a[1]*b[1];
      return [(a[0]+b[0])/d,(a[1]+b[1])/d];
    });
    for(let i=1;i<E.points.length;i++){
      const a=E.points[i-1],b=E.points[i],len=Math.hypot(b.x-a.x,b.z-a.z);
      const n=normal(a,b);
      const q=(p,k,y,[ox,oz]=n)=>[p.x+ox*k,y,p.z+oz*k];
      for(const off of [-.27,.27])quad(aisle,brass,q(a,off-.028,.014,joints[i-1]),q(b,off-.028,.014,joints[i]),
        q(b,off+.028,.014,joints[i]),q(a,off+.028,.014,joints[i-1]),.54);
      for(let j=.14;j<len;j+=.42){
        const p={x:a.x+(b.x-a.x)*j/len,z:a.z+(b.z-a.z)*j/len},
          m={x:a.x+(b.x-a.x)*(j+.055)/len,z:a.z+(b.z-a.z)*(j+.055)/len};
        quad(aisle,metal,q(p,-.34,.008),q(p,.34,.008),q(m,.34,.008),q(m,-.34,.008),.7);
      }
    }
    const lamp=texture(4,(u,v)=>rgb(231+noise(u,v),157+noise(u,v),91+noise(u,v)));
    for(const {x,y,z} of PreviewPractical.sets.etta){
      box(aisle,metal,x-.17,y+.126,z-.16,x+.17,h,z+.16);
      box(aisle,brass,x-.235,y+.026,z-.215,x+.235,y+.146,z+.215);
      box(aisle,lamp,x-.195,y+.001,z-.18,x+.195,y+.027,z+.18);
    }
    drawPart(gate,E.seal);drawPart(aisle,E.recess);
    const {x,y,z}=E.record;
    quad(open,felt,[x,y+.31,z-.39],[x,y+.31,z+.39],[x,y-.30,z+.39],[x,y-.30,z-.39],1.23);
    // The hanging cloth and reflected fold are fixed to a real crate, outside the walking lane.
    const t=E.tools.cloth;
    quad(cloth,textile,[t.x,t.y+.16,t.z-.26],[t.x,t.y+.16,t.z+.29],[t.x,t.y-.32,t.z+.24],[t.x,t.y-.30,t.z-.21],1.17);
    quad(cloth,textile,[t.x,t.y+.16,t.z-.26],[1.68,.98,t.z-.26],[1.68,.98,t.z+.29],[t.x,t.y+.16,t.z+.29],.94);
    const moving=(visit)=>{
      const list=[],{x,z}=E.locate(visit.rail);
      for(const p of E.cartAt(visit.rail))drawPart(list,p);
      const [dx,dz]=E.orientation(visit.rail);
      // The bogie swivels below the square tray. The wheels roll in the
      // rail's plane, rather than wobbling sideways as the trolley travels.
      const radius=.068,segments=size?10:6,phase=visit.rail/radius;
      const wheel=(along,across,angle,ratio=1)=>[
        x+(along+Math.sin(angle)*radius*ratio)*dx+across*dz,
        .082+Math.cos(angle)*radius*ratio,
        z+(along+Math.sin(angle)*radius*ratio)*dz-across*dx
      ];
      for(const along of [-.18,.18])for(const across of [-.27,.27])for(let i=0;i<segments;i++){
        const a=phase+i*2*Math.PI/segments,b=a+2*Math.PI/segments;
        const lo=across-.025,hi=across+.025,outer=across>0?hi:lo;
        quad(list,metal,wheel(along,lo,a),wheel(along,hi,a),wheel(along,hi,b),wheel(along,lo,b),.52);
        quad(list,i%2===0?brass:metal,wheel(along,outer,a),wheel(along,outer,b),wheel(along,outer,b,.19),wheel(along,outer,a,.19),.61);
      }
      if(visit.loaded)quad(list,textile,[x-.26,.624,z-.18],[x+.25,.624,z-.18],[x+.25,.624,z+.24],[x-.26,.624,z+.24],1.09);
      for(const [mesh,image] of batch(list))draw(mesh,image);
    };
    return {size,maps,aisle:batch(aisle),gate:batch(gate),open:batch(open),cloth:batch(cloth),moving};
  }
  const doll={ x:-2.48, z:2.70, lastHeading:0 };
  const player={ x:0,y:1.54,z:-2.4,yaw:0,pitch:0,opened:false };
  const keys=new Set();
  const ids=Object.fromEntries(["start-trap","start-zero","yes-one","yes-two","flash","check-shadow","knock","trap-status","trap-caption","board"].map(id=>[id,document.getElementById(id)]));
  let rehearsal, audio, statusTimer, captionTimer;
  function showStatus(message = "") {
    clearTimeout(statusTimer);
    status.textContent = message;
    if (message) statusTimer = setTimeout(() => { status.textContent = ""; }, 3400);
  }
  function cue(message,kind){
    if(message!==null){
      showStatus();ids["trap-caption"].textContent=message;
      if(listening||dream||ward||cinder){clearTimeout(captionTimer);captionTimer=setTimeout(()=>{ids["trap-caption"].textContent="";},3800);}
    }
    if (!audio || !dynamics || ["none","reveal"].includes(kind)) return;
    function knock(delay,frequency,volume){
      const oscillator=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay;
      oscillator.type="triangle";oscillator.frequency.setValueAtTime(frequency,start);
      oscillator.frequency.exponentialRampToValueAtTime(frequency/2,start+.1);
      gain.gain.setValueAtTime(volume*dynamics,start);gain.gain.exponentialRampToValueAtTime(.001,start+.15);
      oscillator.connect(gain).connect(audio.destination);oscillator.start(start);oscillator.stop(start+.16);
    }
    if(kind==="census-chime"){
      // Two inharmonic modes give the little bronze bell a distinct ring.
      [440,1097,1632].forEach((frequency,i)=>{
        const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime;
        osc.frequency.value=frequency;
        gain.gain.setValueAtTime(.038*dynamics/(i+1),at);
        gain.gain.exponentialRampToValueAtTime(.0005,at+.49-i*.10);
        osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+.50);
      });
      return;
    }
    if(kind==="grate-step"){knock(0,320,.032);knock(.025,130,.026);return;}
    knock(0,kind==="slam"?88:160,.1);
    if(kind==="echo"||kind==="slam")knock(.27,104,.065);
  }
  const huntMode=trapTime.has("hunt");
  const huntUI=document.getElementById("hunt-ui"), huntBar=document.getElementById("hunt-state");
  const puzzle=document.getElementById("hunt-puzzle"),huntTools=document.getElementById("hunt-tools");
  let hunt=null, world=null, turn=0, sentFolio=false, sentCensus=false, sentListening=false, sentPause=false, huntLight=true, priorHide=false;
  const huntCover=document.getElementById("hunt-hide"),huntReturn=document.getElementById("hunt-return");
  const wakeAudio=()=>{if(!dynamics)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)(); audio.resume().catch(()=>{});}catch{}};
  function paintHunt(){
    if(!hunt)return;
    const onStair=!returnMode&&hunt.calibrated&&hunt.p.z>=PreviewSpatial.grid.hubZ;
    huntTools.hidden=!hunt.solution||hunt.won||hunt.hidden||onStair;
    if(priorHide!==hunt.hidden) {
      priorHide=hunt.hidden;
      huntReturn.hidden=hunt.hidden;
      const coverLabel=hunt.hidden?"Leave cover (H)":"Hide behind the screen (H)";
      huntCover.setAttribute("aria-label",coverLabel);huntCover.title=coverLabel;
      ids.flash.disabled=hunt.hidden;
      ids.flash.setAttribute("aria-pressed",String(huntLight&&!hunt.hidden));
    }
    puzzle.hidden=!hunt.panel;
    document.getElementById("viewport").classList.toggle("hunt-hidden",hunt.hidden);
    if(cinder){
      const line=hunt.won?"Returned to the Far Face":hunt.frozen?"The porter holds still":"";
      if(huntBar.textContent!==line)huntBar.textContent=line;
      return;
    }
    if(ward){
      const line=hunt.won?"Returned to the vestibule":hunt.frozen?"The watcher holds still":hunt.pressure.backWash?"The ribbon pushes back":"";
      if(huntBar.textContent!==line)huntBar.textContent=line;
      return;
    }
    if(dream){
      const label=hunt.held?"The trolley waits behind you":hunt.won?"Returned to the warming recess":"";
      if(huntBar.textContent!==label)huntBar.textContent=label;
      return;
    }
    if(listening){
      const line=hunt.won?"Back at the Study":hunt.impact>.16?"The grating carries your step":
        hunt.frozen?"The watcher is held in the beam":hunt.ring>.01?"The far bell is rattling":"";
      if(huntBar.textContent!==line)huntBar.textContent=line;
      return;
    }
    if(returnMode){
      const danger=hunt.won?"Safe in the Study":hunt.p.z<AshReturn.gallery.z?"":hunt.returnSeal?"Seal recovered · reach the arch":hunt.frozen?"Held by the light":
        hunt.enemy.mode==="pursuing"?"Pursued":hunt.enemy.mode==="quickening"?"Closing in":hunt.side?"Round the partition":"Break its line of sight";
      if(huntBar.textContent!==danger)huntBar.textContent=danger;
      return;
    }
    if(onStair){
      if(huntBar.textContent!=="")huntBar.textContent="";
      return;
    }
    const lost=hunt.deleted? (hunt.deleted==="east"?"Archive":"Workshop")+" gone · "+Math.ceil(hunt.remaining)+"s":"Both wings present";
    const atBell=hunt.lure&&hunt.room(hunt.enemy.x,hunt.enemy.z)===hunt.lure.room;
    const danger=hunt.won?"Escaped":hunt.hidden?(hunt.screenSearch?.arrived!=null?"Hidden · at the screen":hunt.searchTag?"Hidden · tag kept":"Hidden"):hunt.enemy.mode==="suspended"?"Creature trapped":hunt.enemy.mode==="pursuing"?"Pursued":
      hunt.enemy.mode==="checking bell"?(atBell?"Creature inside the "+(hunt.lure.room==="east"?"Archive":"Workshop"):"Following the bell"):"";
    const label=danger ? lost+" · "+danger : lost;
    if(huntBar.textContent!==label)huntBar.textContent=label;
  }
  function huntTask(id){
    wakeAudio();
    hunt.act(id);
    if(embedded&&cinder&&hunt.note&&!sentCensus){sentCensus=true;reportToCampaign("cinder-note");}
    if(embedded&&ward&&hunt.note&&!sentCensus){sentCensus=true;reportToCampaign("ward-note");}
    if(embedded&&dream&&hunt.impression&&!sentCensus){sentCensus=true;reportToCampaign("etta-impression");}
    if(embedded&&listening&&hunt.listeningProof&&!sentListening){
      sentListening=true;reportToCampaign("listening-proof");
    }
    paintHunt();
    if(hunt.panel) document.getElementById("hunt-turn").focus({preventScroll:true});
    else canvas.focus({preventScroll:true});
  }
  if(huntMode){
    hunt=cinder?new CinderCourt.Court({seed:trapTime.get("edition"),cue,revisit:trapTime.get("filed")==="1"}):ward?new HandWard.Passage({seed:trapTime.get("edition"),cue}):dream?new EttaWalk.Passage({cue}):listening?new ListeningRoom.Vault({cue}):returnMode?new AshReturn.ReturnPath(DeletedWing,{cue,paint:paintHunt}):new DeletedWing({cue,paint:paintHunt,campaign:embedded});
    Object.assign(player,hunt.p);hunt.p=player;world=cinder?CinderArt.make(hunt,{texture,noise,rgb,box,quad,batch,mural,floor,metal,brass,paper}):ward?HandWardArt.make(hunt,{texture,noise,rgb,box,quad,batch,mural,floor,metal,brass,paper}):dream?ettaGeometry():listening?listeningGeometry():huntGeometry();
    document.title="House 17 · "+sceneTitle;
    document.getElementById("help-title").textContent="Deleted Wing controls";
    document.getElementById("vault-help").hidden=true;
    document.getElementById("viewport").classList.add("hunt-view");
    if(navigator.maxTouchPoints>0)document.getElementById("viewport").classList.add("hunt-touch");
    canvas.setAttribute("aria-label","The Deleted Wing. WASD to walk, arrows to look, E to use, H to hide, R to restore and F for the light.");
    ids.flash.hidden=false;
    ids.flash.setAttribute("aria-pressed","true");
    for(const id of ["start-trap","start-zero"])ids[id].hidden=true;
    for(const id of ["hunt-hide","hunt-return","hunt-help"])document.getElementById(id).hidden=false;
    if(returnMode){
      huntCover.hidden=true;huntReturn.hidden=true;
      const sceneName=document.querySelector("#hunt-ui header strong");
      sceneName.textContent=sceneTitle;
      sceneName.hidden=embedded;
      document.getElementById("hunt-help").textContent="Keep the beam on the watcher to hold it. Back away, then turn around either end of the stone partition. Take a witness seal and reach the near arch. Hold Shift or the on-screen run control for a short dash.";
      if(cinder)document.getElementById("hunt-help").textContent="Compare the brass stencil to the three plates. Aim the lantern at the match, then slide the zinc screen until the light reaches it. The far passage on the tiled side avoids the porter.";
      if(ward)document.getElementById("hunt-help").textContent="Match the working hand plates. The far casting is viewed from the other side. Trace the ribbon to see where the pressure goes. Stay in the light or use the other passage.";
      if(dream)document.getElementById("hunt-help").textContent="Look for Etta’s folded cloth and the worn rail. The trolley brake only releases when you are close. Walk beside it, not in its path. You can always go back through the brass jamb.";
      if(listening)document.getElementById("hunt-help").textContent="Hold the tall watcher in the beam. The other follows vibration. The rug doesn't ring like the grate. Pull the cord to rattle the pipe away from you; the pulsing floor rings show where the sound reaches. Take either side and follow the exit after reading the raised impression.";
      canvas.setAttribute("aria-label",sceneTitle+". WASD walk, arrow keys look, E use, Shift run and F flashlight.");
      if(navigator.maxTouchPoints>0)document.getElementById("ash-run").hidden=false;
    }
    const link=document.getElementById("hunt-link");
    link.href="?vault=1";link.title="Return to the Vault";link.setAttribute("aria-label",link.title);
    if(embedded) {
      link.hidden=true;
      document.getElementById("hunt-help").textContent+=cinder?" Esc returns to the Far Face.":ward?" Esc returns to the vestibule.":dream?" Esc returns to the warming recess.":returnMode?" Esc returns to the Study.":" Esc closes the picture, then returns you to the booth without any partial hunt progress.";
      window.addEventListener("keydown",event=>{
        if(event.key!=="Escape"||event.repeat||help.open)return;
        event.preventDefault();
        if(hunt.panel){hunt.panel=false;paintHunt();canvas.focus({preventScroll:true});}
        else reportToCampaign("leave");
      });
    }
    huntUI.hidden=false;
    for(const el of document.querySelectorAll("[data-hunt]"))el.addEventListener("click",()=>huntTask(el.dataset.hunt));
    document.getElementById("hunt-hide").addEventListener("click",()=>huntTask("hide"));
    document.getElementById("hunt-return").addEventListener("click",()=>huntTask("restore"));
    const updatePiece=()=>{
      // The art is authored in the matching orientation, shown initially one quarter-turn away.
      document.getElementById("hunt-fragment").setAttribute("transform",`rotate(${((turn+1)%4)*90} 54 105)`);
      document.getElementById("hunt-orientation").textContent="Piece orientation: "+["notch upper left","notch upper right","notch lower right","notch lower left"][turn];
    };
    document.getElementById("hunt-turn").addEventListener("click",()=>{turn=(turn+1)%4;updatePiece();});
    document.getElementById("hunt-fit").addEventListener("click",()=>{
      if(hunt.fit(turn)){paintHunt();canvas.focus({preventScroll:true});}
      else document.getElementById("hunt-puzzle-feedback").textContent="The branch or the square notch does not line up.";
    });
    document.getElementById("hunt-close").addEventListener("click",()=>{hunt.panel=false;paintHunt();canvas.focus({preventScroll:true});});
    updatePiece();
    cue(cinder?null:ward?"The staff learned to signal without knocking.":dream?"The rail bends where the walls don’t.":listening?"The rug drinks the sound. The steel carries it.":returnMode?"Hold it with the beam. The brass rail splits around the stone.":embedded?"Mara’s pressure foil is beyond the safe stair. Take the torn picture and find its frame in the green Workshop.":"Find the torn picture at the entry and its frame in the green Workshop.","none");
    paintHunt();
  }
  function startTrap(zero){
    try {audio ||= new (window.AudioContext || window.webkitAudioContext)();audio.resume().catch(()=>{});}catch{}
    rehearsal=new VaultRehearsal({initialPardon:zero?0:100,onCue:cue});
    rehearsal.begin(player);
    note.hidden=true;
    trapUI();
    ids["yes-one"].focus();
  }
  function trapUI(){
    const phase=rehearsal?.phase;
    const active=["escape","retreat"].includes(phase), waiting=phase==="invitation";
    for(const id of ["yes-one","yes-two"])ids[id].hidden=!waiting;
    for(const id of ["flash","check-shadow","knock"])ids[id].hidden=!active;
    if (rehearsal) ids.flash.setAttribute("aria-pressed",String(rehearsal.flashlight));
    ids["start-trap"].hidden=active||waiting;
    ids["start-zero"].hidden=active||waiting;
    ids["trap-status"].hidden=!rehearsal;
    ids.board.hidden=!rehearsal;
    if(rehearsal){
      const text={invitation:"LET'S PLAY",escape:"ESCAPE :)",retreat:"REACH COVER",retry:"TRY AGAIN",escaped:"SAFE IN COVER"}[phase];
      if(ids.board.textContent!==text)ids.board.textContent=text;
      const details=`Pardon ${rehearsal.meter.value}% / ${Math.ceil(rehearsal.trap.remaining)}s${rehearsal.lastDoll.frozen?" / Frozen":""}`;
      if(ids["trap-status"].textContent!==details)ids["trap-status"].textContent=details;
    }
  }
  ids["start-trap"].addEventListener("click",()=>startTrap(false));
  ids["start-zero"].addEventListener("click",()=>startTrap(true));
  for(const id of ["yes-one","yes-two"])ids[id].addEventListener("click",()=>{rehearsal.accept();canvas.focus();trapUI();});
  function toggleLight() {
    if(hunt) {
      if(hunt.hidden)return;
      huntLight=!huntLight;
      ids.flash.setAttribute("aria-pressed",String(huntLight));
    } else if(rehearsal) { rehearsal.flashlightToggle();trapUI(); }
  }
  thumbAction(ids.flash,toggleLight);
  let drag=null, frame=0;
  const aim=(event)=>{
    const mouse=event?.pointerType==="mouse" && event.buttons!==2;
    canvas.classList.toggle("mouse-aim",!!mouse);
    const rect=mouse && canvas.getBoundingClientRect();
    reticle.style.left=mouse ? `${clamp(event.clientX-rect.left,0,rect.width)}px` : "50%";
    reticle.style.top=mouse ? `${clamp(event.clientY-rect.top,0,rect.height)}px` : "50%";
  };
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const axes=()=>{
    const { yaw,pitch }=player, cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
    return [[cy,0,-sy],[-sy*sp,cp,-cy*sp],[sy*cp,sp,cy*cp]];
  };
  const lens=()=>[1.55*canvas.height/canvas.width,1.55];
  const setFrameSize=()=>{
    const w=Math.max(1,canvas.clientWidth), h=Math.max(1,canvas.clientHeight);
    const scale=Math.min(1,frameMaxWidth/w,frameMaxHeight/h);
    const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
    if(canvas.width!==width||canvas.height!==height){ canvas.width=width;canvas.height=height; }
    gl.viewport(0,0,width,height);
  };
  const staffOpen=()=>!rehearsal?.closed&&["retreat","escaped"].includes(rehearsal?.phase);
  const vaultWalk=(x,z,r)=>vaultLayout.walkable(x,z,!!rehearsal,staffOpen(),r);
  const entityCanStand=(x,z)=>vaultWalk(x,z,PreviewSpatial.watcherRadius);
  const walkable=(x,z)=>hunt ? hunt.walkable(x,z) : vaultWalk(x,z);
  const lineClear=(a,b,operate)=>vaultLayout.visible(a,b,!!rehearsal,staffOpen(),operate);
  const rotate=(dx,dy)=>{
    player.yaw=(player.yaw+dx)%(2*Math.PI);
    player.pitch=clamp(player.pitch+dy,-1.18,1.18);
  };
  const use=(clientX,clientY,sense)=>{
    const bounds=canvas.getBoundingClientRect();
    const ndx=clientX===undefined?0:2*(clientX-bounds.left)/bounds.width-1;
    const ndy=clientY===undefined?0:1-2*(clientY-bounds.top)/bounds.height;
    const [right,up,forward]=axes(),[fx,fy]=lens();
    const ray=forward.map((v,i)=>v+right[i]*ndx/fx+up[i]*ndy/fy);
    if(hunt){
      const origin={x:player.x,y:player.y,z:player.z};
      const length=Math.hypot(...ray);
      const dir=ray.map(v=>v/length);
      const targets=hunt.targets().flatMap(p=>{
        if(hunt.hidden&&p.id!=="sweep-tag")return [];
        const dx=p.x-origin.x,dy=p.y-origin.y,dz=p.z-origin.z;
        const d=dx*dir[0]+dy*dir[1]+dz*dir[2];
        const perpendicular=Math.hypot(dx-d*dir[0],dy-d*dir[1],dz-d*dir[2]);
        return d>.07&&d<2.2&&perpendicular<p.r&&hunt.visible(origin,p)?[{p,d}]:[];
      }).sort((a,b)=>a.d-b.d);
      if(targets.length){huntTask(targets[0].p.id);return;}
      cue(returnMode?"Move closer and aim at the fitting.":hunt.hidden?"H leaves the screened recess.":"Move closer and point at a fixture. H hides behind the screen.","none");return;
    }
    if(rehearsal){
      const t=(4.005-player.z)/ray[2], x=player.x+t*ray[0], y=player.y+t*ray[1];
      const row=t>=0&&t*Math.hypot(...ray)<3.35&&y>=.2&&y<=2.35&&Object.keys(doors).find(name=>Math.abs(x-doors[name].x)<.67);
      if(!row)cue("Point your reticle at one of the two doorways within reach.","none");
      else if(!lineClear({x:player.x,y:player.y,z:player.z},{x,y,z:4.005},row))cue("Something blocks that doorway. Move until the jamb is clear.","none");
      else if(sense)rehearsal.inspect(row,sense);
      else rehearsal.use(row,player);
      trapUI();
      return;
    }
    const distance=(2.03-player.z)/ray[2];
    const x=player.x+distance*ray[0], y=player.y+distance*ray[1];
    if(player.z>=2.03 || ray[2]<=0 || distance<0 || distance*Math.hypot(...ray)>3.15 || Math.abs(x)>.49 || y<.97 || y>1.65){
      showStatus("Step closer to the brass plate.");
      return;
    }
    // The fixture must be the nearest intersection, not merely somewhere on the ray.
    const {cabinet,crate}=PreviewSpatial.vault;
    if([cabinet,crate].some(solid=>PreviewSpatial.rayHits(solid,player,{x,y,z:2.03}))) {
      showStatus("The cabinet blocks the plate.");
      return;
    }
    player.opened=!player.opened;
    note.hidden=!player.opened;
    showStatus(player.opened ? "" : "Shutter closed.");
  };
  const active=new Set(["w","a","s","d","ArrowLeft","ArrowRight","ArrowUp","ArrowDown",...(returnMode?["Shift"]:[])]);
  canvas.addEventListener("keydown",event=>{
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(active.has(key)) { event.preventDefault();aim(null);keys.add(key);if(listening&&!event.repeat)wakeAudio(); }
    if(key==="e"&&!event.repeat){ event.preventDefault();aim(null);use(); }
    if(!event.repeat&&hunt&&key==="f"){event.preventDefault();toggleLight();return;}
    if(!event.repeat&&hunt&&!returnMode&&["h","r"].includes(key)){event.preventDefault();huntTask(key==="h"?"hide":"restore");return;}
    if(!event.repeat&&["f","q","r"].includes(key)&&rehearsal){
      event.preventDefault();aim(null);
      if(key==="f"){rehearsal.flashlightToggle();trapUI();}
      else use(undefined,undefined,key==="q"?"shadow":"knock");
    }
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.length===1?event.key.toLowerCase():event.key));
  window.addEventListener("blur",()=>{keys.clear();drag=null;});
  canvas.addEventListener("blur",()=>keys.clear());
  canvas.addEventListener("contextmenu",event=>event.preventDefault());
  canvas.addEventListener("pointerdown",event=>{
    if(drag || (event.pointerType==="mouse" && ![0,2].includes(event.button))) return;
    if(listening)wakeAudio();
    canvas.focus({preventScroll:true});canvas.setPointerCapture(event.pointerId);aim(event);
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,travel:0,look:event.button===2||event.pointerType!=="mouse"};
  });
  canvas.addEventListener("pointermove",event=>{
    aim(event);
    if(drag?.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    drag.travel+=Math.hypot(dx,dy);
    if(drag.look)rotate(dx*.007,-dy*.007);
    drag.x=event.clientX;drag.y=event.clientY;
  });
  canvas.addEventListener("pointerup",event=>{
    if(drag?.id!==event.pointerId)return;
    if(drag.travel<6&&event.button!==2)use(event.clientX,event.clientY);
    drag=null;aim(event);
  });
  canvas.addEventListener("pointercancel",()=>{drag=null;aim(null);});
  canvas.addEventListener("pointerleave",()=>aim(null));
  document.querySelectorAll("[data-key]").forEach(button=>{
    const k=button.dataset.key;
    button.addEventListener("pointerdown",event=>{button.setPointerCapture(event.pointerId);keys.add(k);if(listening)wakeAudio();});
    for(const stop of ["pointerup","pointercancel","lostpointercapture"]) button.addEventListener(stop,()=>keys.delete(k));
    button.addEventListener("keydown",event=>{if([" ","Enter"].includes(event.key)){event.preventDefault();keys.add(k);if(listening&&!event.repeat)wakeAudio();}});
    button.addEventListener("keyup",event=>{if([" ","Enter"].includes(event.key)){event.preventDefault();keys.delete(k);}});
  });
  function thumbAction(button,action){
    let start=null,lastTouch=-Infinity;
    button.addEventListener("pointerdown",event=>{
      if(event.isPrimary&&event.pointerType==="touch"&&!button.disabled){
        start={id:event.pointerId,x:event.clientX,y:event.clientY};
      }
    });
    function clear(event){if(start?.id===event.pointerId)start=null;}
    button.addEventListener("pointercancel",clear);
    button.addEventListener("lostpointercapture",clear);
    button.addEventListener("pointermove",event=>{
      if(start?.id===event.pointerId&&Math.hypot(event.clientX-start.x,event.clientY-start.y)>12)clear(event);
    });
    button.addEventListener("pointerup",event=>{
      if(start?.id!==event.pointerId)return;
      const tap=start;start=null;
      if(button.disabled||Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>12||
          !button.contains(document.elementFromPoint(event.clientX,event.clientY)))return;
      // A touch immediately after looking around can have no compatibility click.
      // The release is authoritative; mouse and keyboard still use click.
      lastTouch=performance.now();action();
    });
    button.addEventListener("click",event=>{
      if(event.detail>0&&(event.pointerType==="touch"||event.sourceCapabilities?.firesTouchEvents)&&
          performance.now()-lastTouch<500)return;
      action();
    });
  }
  thumbAction(document.querySelector("#use"),()=>use());
  thumbAction(ids["check-shadow"],()=>use(undefined,undefined,"shadow"));
  thumbAction(ids.knock,()=>use(undefined,undefined,"knock"));

  const annexSprite=hunt&&!dream?AnnexCreature.upload(gl,cinder?"cinder":undefined):null;
  const lamp=hunt?AnnexLight.model():null;
  const lampTextures=hunt?{
    body:texture(16,(x,y)=>{
      const grip=((x^y)&3)===0?12:0,n=noise(x,y);
      return rgb(64+n+grip,53+n+grip,45+n+grip);
    }),
    brass:texture(16,(x,y)=>{
      const n=noise(x,y), scratch=(x*5+y*2)%17===0?30:0;
      return rgb(139+n+scratch,110+n+scratch,67+n+scratch);
    }),
    rim:texture(8,(x,y)=>rgb(84+noise(x,y),70+noise(x,y),54+noise(x,y))),
    glass:texture(8,(x,y)=>rgb(48+noise(x,y),56+noise(x,y),52+noise(x,y))),
    mote:texture(4,(x,y)=>rgb(255,255,255,(x===0||x===3)&&(y===0||y===3)?0:255),false)
  }:null;
  let dustTime=0,lastMoteCount=0;
  function drawAnnexLight(right,up,forward,dt,shift) {
    if (dt&&!still()&&!stagedAnnex) dustTime+=dt;
    const worldAt=([x,y,z])=>["x","y","z"].map((key,i)=>player[key]+right[i]*(x+shift)+up[i]*y+forward[i]*z);
    const source=worldAt(AnnexLight.origin);
    const batch=(plates)=>{
      const v=new Float32Array(plates.length*36);
      plates.forEach(({p,shade},i)=>v.set(vertices(...p,shade),i*36));
      return v;
    };
    const near=maxDust?(stagedAnnex?.points??AnnexLight.dust(player,dustTime)):[];
    const plates=[];
    if(huntLight&&!hunt.hidden)for(const p of near) {
      const d=[p.x-source[0],p.y-source[1],p.z-source[2]],dist2=d[0]**2+d[1]**2+d[2]**2;
      const depth=d[0]*forward[0]+d[1]*forward[1]+d[2]*forward[2];
      if(depth<.30||dist2>41||depth*depth<dist2*.86)continue;
      const v=[p.x,p.y,p.z], corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
      plates.push({shade:.90,p:corners.map(([a,b])=>v.map((n,i)=>n+p.half*(a*right[i]+b*up[i])))});
      if(plates.length>=maxDust)break;
    }
    lastMoteCount=plates.length;
    if(plates.length){
      gl.uniform1f(uniforms.Layer,1);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
      draw(batch(plates),lampTextures.mote);
      gl.depthMask(true);gl.disable(gl.BLEND);
    }
    if(!hunt.hidden&&!hunt.panel&&!hunt.won) {
      for(const [kind,slices] of Object.entries(lamp)) {
        gl.uniform1f(uniforms.Layer,kind==="brass"?4:(kind==="rim"||kind==="glass"?3:2));
        draw(batch(slices.map(s=>({...s,p:s.p.map(worldAt)}))),lampTextures[kind]);
      }
    }
    gl.uniform1f(uniforms.Layer,0);
  }
  const creature={x:hunt?.enemy?.x,z:hunt?.enemy?.z,yaw:returnMode?-Math.PI/2:Math.PI,time:0,frame:0,motion:"idle"};
  const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
  const still=()=>reducedMotion.matches||trapTime.get("still")==="1";
  let lampTime=0;
  const contact=texture(32,(x,y)=>{
    const r=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);
    const core=r<.48 || (r<.90 && ((x*5+y*3)%9)/9 > r);
    return rgb(31,24,23,core?255:0);
  },false);
  const ears=listening?Array.from({length:3},(_,i)=>texture(36,(x,y)=>{
    const n=noise(x,y),x0=x-18;
    const head=y>2&&y<15&&Math.hypot(x0/1.6,(y-8.8)*.96)<6.2;
    const body=y>=13&&y<28&&Math.abs(x0)<(y<18?9:8);
    const arm=y>15&&y<28&&Math.abs(x0)>8&&Math.abs(x0)<12+(y<23?1:0);
    const foot=y>=25&&y<=34&&(Math.abs(x0+(i===1?5:4))<2.8||Math.abs(x0-(i===2?6:4))<2.6);
    if(!(head||body||arm||foot))return rgb(0,0,0,0);
    if(head){
      if(y>=7&&y<=10)return rgb(76+n,59+n,54+n);
      if(y===11&&Math.abs(x0)<(i===1?6:5))return rgb(105+n,62+n,44+n);
      return rgb(133+n,108+n,79+n);
    }
    if(arm||y===18&&Math.abs(x0)<8)return rgb(106+n,76+n,46+n);
    return rgb(58+n,51+n,47+n);
  },false)):[];
  const soundInk=listening?texture(4,(x,y)=>rgb(201+x*4+y*3,140+y*5,66+x*2)) : null;
  function drawListener(ear,impact,ring){
    const {x,z}=ear, angle=Math.atan2(player.x-x,z-player.z), r=.62;
    const hx=Math.cos(angle)*r,hz=Math.sin(angle)*r;
    const i=still()||ear.mode!=="searching"?0:1+Math.floor(hunt.clock*5)%2;
    draw(vertices([x-.27,.010,z-.18],[x+.27,.010,z-.18],[x+.27,.010,z+.18],[x-.27,.010,z+.18],.76),contact);
    draw(vertices([x-hx,1.89,z-hz],[x+hx,1.89,z+hz],[x+hx,0,z+hz],[x-hx,0,z-hz],1.12),ears[i]);
    const ripple=(x,z,power,height)=>{
      const t=still()?0:power,r=.28+t*.23,w=.027;
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
        if(i%2)continue;
        const v=(a,r)=>[x+Math.cos(a)*r,height,z+Math.sin(a)*r];
        draw(vertices(v(a,r),v(b,r),v(b,r+w),v(a,r+w),1.19),soundInk);
      }
    };
    if(ring>0)ripple(ListeningRoom.echo.x,ListeningRoom.echo.z,1-(ring%1),.026);
    if(impact>0)ripple(player.x,player.z,1-impact/.32,.023);
  }
  let stagedAnnex=null,last=performance.now();
  function paint(now){
    const dt=help.open||document.hidden ? 0 : Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    rotate((Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft")))*dt*1.82,
      (Number(keys.has("ArrowUp"))-Number(keys.has("ArrowDown")))*dt*1.32);
    const f=Number(keys.has("w"))-Number(keys.has("s")),r=Number(keys.has("d"))-Number(keys.has("a"));
    const mag=Math.hypot(f,r)||1, speed=returnMode&&f>0&&keys.has("Shift")?3.25:2.35,
      dx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*r)*speed*dt/mag,
      dz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*r)*speed*dt/mag;
    if(!hunt?.hidden&&!hunt?.panel&&!hunt?.won) {
      const fromX=player.x,fromZ=player.z;
      PreviewSpatial.slide(player,dx,dz,walkable);
      if(listening&&dt&&!stagedAnnex&&hunt.move(dt,Math.hypot(player.x-fromX,player.z-fromZ)/dt))cue(null,"grate-step");
    }
    setFrameSize();
    let [right,up,forward]=axes();
    const shift=hunt?AnnexLight.gripShift(canvas.width/canvas.height):0;
    if(hunt){
      const before=[player.yaw,player.pitch];
      if(!stagedAnnex)hunt.step(dt,returnMode?{on:huntLight,right,up,forward,focal:lens(),
        origin:[AnnexLight.origin[0]+shift,AnnexLight.origin[1],AnnexLight.origin[2]]}:undefined);
      if(before[0]!==player.yaw||before[1]!==player.pitch)[right,up,forward]=axes();
      paintHunt();
      if(!dream&&!stagedAnnex&&!hunt.suspended&&!hunt.won&&!hunt.frozen)AnnexCreature.pose(creature,hunt.enemy,dt,still());
      if(embedded&&sentPause!==help.open){sentPause=help.open;reportToCampaign("pause",{paused:sentPause});}
      if(embedded&&hunt.censusRead&&!sentCensus){sentCensus=true;reportToCampaign("census");}
      if(embedded&&hunt.won&&!sentFolio){sentFolio=true;reportToCampaign(cinder?"cinder-finish":ward?"ward-finish":dream?"etta-finish":listening?"listening-finish":returnMode?"return-seal":"folio",{witnessTag:hunt.searchTag,listeningProof:hunt.listeningProof});}
    }
    const toPoint=v=>({x:v[0],y:v[1],z:v[2]});
    if(rehearsal){
      if (!help.open) rehearsal.advance(dt,{player,forward:toPoint(forward),up:toPoint(up),aspect:canvas.width/canvas.height,
        hasLineOfSight:lineClear,entityCanStand});
      trapUI();
    }
    gl.uniform1f(uniforms.Flash,hunt ? (huntLight&&!hunt.hidden ? .76 : 0) : rehearsal?.flashlight?1:0);
    if (hunt&&!still()&&quality!=="low"&&!stagedAnnex) lampTime+=dt;
    const practical=.94+.029*Math.sin(lampTime*2.7)+.013*Math.sin(lampTime*5.1);
    gl.uniform1f(uniforms.Alcove,hunt&&!testLampOff?practical:0);
    gl.uniform3fv(uniforms.FlashOrigin,hunt?[AnnexLight.origin[0]+shift,AnnexLight.origin[1],AnnexLight.origin[2]]:[.14,-.10,0]);
    gl.uniform3f(uniforms.Eye,player.x,player.y,player.z);
    gl.uniform3fv(uniforms.Right,right);gl.uniform3fv(uniforms.Up,up);gl.uniform3fv(uniforms.Forward,forward);
    gl.uniform2fv(uniforms.Focal,lens());
    if(metrics){metrics.uploadCalls=0;metrics.uploadBytes=0;}
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(cinder){
      drawStatic(world.base);drawStatic(world.screen[hunt.mask]);
      if(!hunt.stamp)drawStatic(world.wallStamp);
      if(!hunt.open)drawStatic(world.shut);
      if(hunt.open&&!hunt.note)drawStatic(world.sheet);
      drawStatic(world.rays[hunt.aim]);
      if(hunt.lit.clear)drawStatic(world.head[hunt.aim]);
    }else if(ward){
      drawStatic(world.base);
      if(hunt.fold>=0)drawStatic(world.closure[hunt.fold]);
      if(!hunt.nearHand)drawStatic(world.references[0]);
      if(!hunt.farHand)drawStatic(world.references[1]);
      if(hunt.assembled){drawStatic(world.hands[0][hunt.left+1]);drawStatic(world.hands[1][hunt.right+1]);}
      const pressure=hunt.pressure,phase=still()||quality==="low"?0:Math.floor(hunt.clock*9)%4;
      [pressure.near,pressure.far].forEach((flow,i)=>drawStatic(world.ribbons[i][flow+1][flow===0?0:phase]));
      drawStatic(world.lid[hunt.pressure.clear?1:0]);
      if(hunt.pressure.clear&&!hunt.note)drawStatic(world.note);
    }else if(dream){
      drawStatic(world.aisle);
      drawStatic(hunt.open?world.open:world.gate);
      if(!hunt.cloth&&!hunt.loaded)drawStatic(world.cloth);
      world.moving(hunt);
    }else if(listening){
      drawStatic(world);
    }else if(hunt) {
      const layers=[world.hub,hunt.deleted==="west"?world.shutWest:world.west,hunt.deleted==="east"?world.shutEast:world.east,
        ...(returnMode?[world.census,hunt.censusOpen?world.censusOpen:world.censusClosed]:[]),
        hunt.calibrated?world.stair:world.closed,hunt.solution?world.wholePicture:world.openPicture,...(embedded&&hunt.calibrated?[world.foil]:[]),...(!hunt.parts.has("frame")&&hunt.deleted!=="west"?[world.frame]:[]),
        ...(!hunt.parts.has("print")?[world.print]:[]),...(hunt.tagLoose&&!hunt.searchTag?[world.tag]:[])];
      for(const layer of layers)drawStatic(layer);
    }else{
      drawStatic(room);
      if(!player.opened)drawStatic(shutter);
      for(const layer of rehearsal?[passage,copyDoor,...(!staffOpen()?[staffDoor]:[]),...(rehearsal.flashlight?[staffShadow]:[])]:[originalBack]){
        drawStatic(layer);
      }
    }
    const seen=hunt&&!dream?hunt.enemy:(rehearsal?.lastDoll?.position??doll);
    const theta=Math.atan2(player.x-seen.x,seen.z-player.z);
    const view=hunt?Math.atan2(player.x-seen.x,player.z-seen.z)-creature.yaw:theta;
    const heading=((Math.round(view/(Math.PI/4))%8)+8)%8;
    doll.lastHeading=heading;
    const half=hunt?.82:.42;
    const hx=Math.cos(theta)*half,hz=Math.sin(theta)*half;
    if(!hunt || (!dream&&!stagedAnnex?.hide&&!hunt.suspended&&!hunt.won&&hunt.layout.rooms.has(hunt.room(seen.x,seen.z)))) {
      const top=hunt ? 2.04 : 1.77, bottom=hunt ? -.055 : .427;
      const {x,z}=seen;
      if(hunt)draw(vertices([x-.35,.008,z-.20],[x+.35,.008,z-.20],[x+.35,.008,z+.20],[x-.35,.008,z+.20],.75),contact);
      // Alpha-tested pixel sprites and opaque walls/slats share the depth
      // buffer. No CSS stacking or global frontmost creature overlay.
      draw(vertices([x-hx,top,z-hz],[x+hx,top,z+hz],
        [x+hx,bottom,z+hz],[x-hx,bottom,z-hz],hunt?1.12:.98),hunt?annexSprite(heading,creature.motion,creature.frame):dollFace[heading]);
    }
    if(cinder){
      gl.uniform1f(uniforms.Layer,5);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
      drawStatic(world.beams[hunt.aim][hunt.mask]);
      gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(uniforms.Layer,0);
    }
    if(listening&&!hunt.won&&!stagedAnnex?.hide)drawListener(hunt.ear,hunt.impact,hunt.ring);
    if(hunt)drawAnnexLight(right,up,forward,dt,shift);
    frame++;
    window.requestAnimationFrame(paint);
  }
  if(trapTime.has("qa")) {
    window.getVaultPreviewState=()=>({ ...player, heading:doll.lastHeading, frame, width:canvas.width,height:canvas.height,geometry:{...metrics},
      webgl:gl.getParameter(gl.VERSION),error:gl.getError(),
      creature: hunt ? { heading:doll.lastHeading,motion:creature.motion,frame:creature.frame } : null,
      light: hunt ? {on:huntLight,dustTime,motes:lastMoteCount,lampTime,quality,maxDust} : null,
      rehearsal:rehearsal ? {phase:rehearsal.phase,doll:rehearsal.lastDoll,flashlight:rehearsal.flashlight,
        remaining:rehearsal.trap.remaining,value:rehearsal.meter.value,cues:rehearsal.cues,closed:rehearsal.closed} : null });
    if(hunt) {
      window.getDeletedWingState=()=>({x:player.x,y:player.y,z:player.z,yaw:player.yaw,prior:hunt.deleted,remaining:hunt.remaining,
        suspended:hunt.suspended,hidden:hunt.hidden,enemy:{...hunt.enemy},parts:[...(hunt.parts||[])],cinder:cinder?{aim:hunt.aim,mask:hunt.mask,stamp:hunt.stamp,lit:hunt.lit.clear,open:hunt.open,note:hunt.note}:null,ward:ward?{nearHand:hunt.nearHand,farHand:hunt.farHand,assembled:hunt.assembled,left:hunt.left,right:hunt.right,note:hunt.note,fold:hunt.fold,pressure:hunt.pressure}:null,etta:dream?{rail:hunt.rail,open:hunt.open,held:hunt.held,loaded:hunt.loaded,cloth:hunt.cloth,impression:hunt.impression,materialSize:world.size,maps:{...world.maps}}:null,solved:hunt.solution,
        won:hunt.won,calibrated:hunt.calibrated,caught:hunt.caught,returnMode,huntLight,frozen:hunt.frozen,side:hunt.side,returnSeal:hunt.returnSeal,censusOpen:hunt.censusOpen,censusRead:hunt.censusRead,listening,listeningProof:hunt.listeningProof,ear:hunt.ear?{...hunt.ear}:null,ring:hunt.ring,impact:hunt.impact,tagLoose:hunt.tagLoose,searchTag:hunt.searchTag,screenSearch:hunt.screenSearch?.arrived??null,frame,webgl:gl.getParameter(gl.VERSION),error:gl.getError()});
      if(!dream)window.stageAnnexOcclusionForTest=({eye,target,face,hide=false,points})=>{
        stagedAnnex={hide,points};
        Object.assign(player,eye);
        Object.assign(hunt.enemy,target,{mode:"dormant"});
        creature.x=target.x;creature.z=target.z;creature.yaw=face;
        creature.motion="idle";creature.frame=0;
      };
      window.aimDeletedWingForTest=(id)=>{
        if(id==="forward"){player.yaw=0;player.pitch=0;return true;}
        const p=hunt.targets().find(t=>t.id===id);
        if(!p)return false;
        player.yaw=Math.atan2(p.x-player.x,p.z-player.z);
        player.pitch=Math.atan2(p.y-player.y,Math.hypot(p.x-player.x,p.z-player.z));
        return true;
      };
    }
    window.advanceVaultRehearsalForTest=dt=>rehearsal.advance(dt,{player,forward:{x:0,y:0,z:1},up:{x:0,y:1,z:0},
      aspect:canvas.width/canvas.height,hasLineOfSight:lineClear,entityCanStand});
  }
  if(embedded){reportToCampaign("ready");window.requestAnimationFrame(()=>canvas.focus({preventScroll:true}));}
  window.requestAnimationFrame(paint);
})();
