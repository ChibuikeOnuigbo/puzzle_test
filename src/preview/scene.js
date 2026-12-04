/* Standalone WebGL 1 scene; the main campaign does not load this file. */
"use strict";

(() => {
  const canvas = document.querySelector("#scene");
  const status = document.querySelector("#status");
  const note = document.querySelector("#note");
  const reticle = document.querySelector("#reticle");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) {
    status.textContent = "This preview requires a browser with WebGL enabled.";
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
    uniform vec3 uEye;
    uniform vec3 uRight;
    uniform vec3 uUp;
    uniform vec3 uForward;
    uniform vec2 uFocal;
    varying vec2 vUV;
    varying float vShade;
    varying float vDepth;
    void main() {
      vec3 to = aPosition - uEye;
      float depth = dot(to,uForward);
      // Homogeneous perspective and depth range 0.08–24 world units.
      gl_Position = vec4(dot(to,uRight)*uFocal.x, dot(to,uUp)*uFocal.y, depth*1.006689 - .160535, depth);
      vUV = aUV;
      vShade = aShade;
      vDepth = depth;
    }`));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform sampler2D uTexture;
    varying vec2 vUV;
    varying float vShade;
    varying float vDepth;
    void main() {
      vec4 pixel = texture2D(uTexture, vUV);
      if (pixel.a < .5) discard;
      float light = clamp(vShade / (1. + vDepth*.092), .15, 1.);
      vec3 lit = pixel.rgb * light;
      gl_FragColor = vec4(mix(lit, vec3(.08,.08,.087), clamp(vDepth*.028,0.,.34)), 1.);
    }`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniforms = Object.fromEntries(["Eye","Right","Up","Forward","Focal","Texture"].map(n => [n, gl.getUniformLocation(program,"u"+n)]));
  const attribs = Object.fromEntries(["Position","UV","Shade"].map(n => [n, gl.getAttribLocation(program,"a"+n)]));
  const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for (const [name,count,offset] of [["Position",3,0],["UV",2,12],["Shade",1,20]]) {
    gl.enableVertexAttribArray(attribs[name]);
    gl.vertexAttribPointer(attribs[name],count,gl.FLOAT,false,24,offset);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(.04,.04,.047,1);
  gl.uniform1i(uniforms.Texture,0);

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
  const draw=(shape,image)=>{
    gl.bindTexture(gl.TEXTURE_2D,image);
    gl.bufferData(gl.ARRAY_BUFFER,shape,gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES,0,shape.length/6);
  };
  const room=[], shutter=[];
  const quad=(list,image,a,b,c,d,k,s,t)=>list.push([vertices(a,b,c,d,k,s,t),image]);
  const box=(list,image,x0,y0,z0,x1,y1,z1)=>{
    quad(list,image,[x0,y1,z0],[x1,y1,z0],[x1,y0,z0],[x0,y0,z0],.85);
    quad(list,image,[x1,y1,z1],[x0,y1,z1],[x0,y0,z1],[x1,y0,z1],.91);
    quad(list,image,[x0,y1,z1],[x0,y1,z0],[x0,y0,z0],[x0,y0,z1],.67);
    quad(list,image,[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],[x1,y0,z0],.72);
    quad(list,image,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],1);
  };
  quad(room,floor,[-4,0,-4],[4,0,-4],[4,0,4],[-4,0,4],.81,4,4);
  quad(room,mural,[-4,3.2,4],[4,3.2,4],[4,3.2,-4],[-4,3.2,-4],.48,4,4);
  for(const [a,b,shade] of [[[-4,-4],[4,-4],.80],[[4,-4],[4,4],.63],[[4,4],[-4,4],.87],[[-4,4],[-4,-4],.74]]) {
    quad(room,mural,[a[0],3.2,a[1]],[b[0],3.2,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],shade,4,2);
  }
  box(room,metal,-3.3,0,-2.3,-2.2,2.0,-1.6);
  box(room,metal,2.55,0,-3.5,3.55,.45,-2.6);
  box(room,floor,-.65,0,1.92,.65,.93,2.53);
  box(room,metal,-.49,.93,2.08,.49,1.65,2.35);
  box(shutter,brass,-.46,1.02,2.05,.46,1.62,2.08);
  box(shutter,metal,-.07,1.18,2.02,.07,1.34,2.05);
  quad(room,paper,[-.4,1.54,2.065],[.4,1.54,2.065],[.4,1.11,2.065],[-.4,1.11,2.065],1);
  const doll={ x:-2.48, z:2.70, lastHeading:0 };
  const player={ x:0,y:1.54,z:-2.4,yaw:0,pitch:0,opened:false };
  const keys=new Set();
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
    const scale=Math.min(1,480/w,270/h);
    const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
    if(canvas.width!==width||canvas.height!==height){ canvas.width=width;canvas.height=height; }
    gl.viewport(0,0,width,height);
  };
  const rectangles=[[-.85,1.72,.85,2.73],[-3.5,-2.5,-2,-1.4],[2.35,-3.7,3.75,-2.4]];
  const walkable=(x,z)=>Math.abs(x)<3.80 && Math.abs(z)<3.80 &&
    !rectangles.some(([x0,z0,x1,z1])=>x>x0&&x<x1&&z>z0&&z<z1);
  const rotate=(dx,dy)=>{
    player.yaw=(player.yaw+dx)%(2*Math.PI);
    player.pitch=clamp(player.pitch+dy,-1.18,1.18);
  };
  const use=(clientX,clientY)=>{
    const bounds=canvas.getBoundingClientRect();
    const ndx=clientX===undefined?0:2*(clientX-bounds.left)/bounds.width-1;
    const ndy=clientY===undefined?0:1-2*(clientY-bounds.top)/bounds.height;
    const [right,up,forward]=axes(),[fx,fy]=lens();
    const ray=forward.map((v,i)=>v+right[i]*ndx/fx+up[i]*ndy/fy);
    const distance=(2.03-player.z)/ray[2];
    const x=player.x+distance*ray[0], y=player.y+distance*ray[1];
    if(player.z>=2.03 || ray[2]<=0 || distance<0 || distance*Math.hypot(...ray)>3.15 || Math.abs(x)>.49 || y<.97 || y>1.65){
      status.textContent="No reachable prop on that ray. Face the brass plate and step closer.";
      return;
    }
    // The fixture must be the nearest intersection, not merely somewhere on the ray.
    for (const [x0,z0,x1,z1] of rectangles.slice(1)) {
      const invX=1/ray[0],invZ=1/ray[2],a=(x0-player.x)*invX,b=(x1-player.x)*invX,c=(z0-player.z)*invZ,d=(z1-player.z)*invZ;
      const first=Math.max(Math.min(a,b),Math.min(c,d),0),last=Math.min(Math.max(a,b),Math.max(c,d));
      if(first<=last && first<distance && player.y+ray[1]*first<2) {
        status.textContent="An opaque cabinet blocks the plate.";
        return;
      }
    }
    player.opened=!player.opened;
    note.hidden=!player.opened;
    status.textContent=player.opened?"Brass shutter open. A paper receipt waits beneath it.":"Brass shutter closed.";
  };
  const active=new Set(["w","a","s","d","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"]);
  canvas.addEventListener("keydown",event=>{
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(active.has(key)) { event.preventDefault();aim(null);keys.add(key); }
    if(key==="e"&&!event.repeat){ event.preventDefault();aim(null);use(); }
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.length===1?event.key.toLowerCase():event.key));
  window.addEventListener("blur",()=>{keys.clear();drag=null;});
  canvas.addEventListener("blur",()=>keys.clear());
  canvas.addEventListener("contextmenu",event=>event.preventDefault());
  canvas.addEventListener("pointerdown",event=>{
    if(drag || (event.pointerType==="mouse" && ![0,2].includes(event.button))) return;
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
    button.addEventListener("pointerdown",event=>{button.setPointerCapture(event.pointerId);keys.add(k);});
    for(const stop of ["pointerup","pointercancel","lostpointercapture"]) button.addEventListener(stop,()=>keys.delete(k));
    button.addEventListener("keydown",event=>{if([" ","Enter"].includes(event.key)){event.preventDefault();keys.add(k);}});
    button.addEventListener("keyup",event=>{if([" ","Enter"].includes(event.key)){event.preventDefault();keys.delete(k);}});
  });
  document.querySelector("#use").addEventListener("click",()=>use());

  let last=performance.now();
  function paint(now){
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    rotate((Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft")))*dt*1.82,
      (Number(keys.has("ArrowUp"))-Number(keys.has("ArrowDown")))*dt*1.32);
    const f=Number(keys.has("w"))-Number(keys.has("s")),r=Number(keys.has("d"))-Number(keys.has("a"));
    const mag=Math.hypot(f,r)||1,dx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*r)*2.35*dt/mag,
      dz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*r)*2.35*dt/mag;
    if(walkable(player.x+dx,player.z))player.x+=dx;
    if(walkable(player.x,player.z+dz))player.z+=dz;
    setFrameSize();
    const [right,up,forward]=axes();
    gl.uniform3f(uniforms.Eye,player.x,player.y,player.z);
    gl.uniform3fv(uniforms.Right,right);gl.uniform3fv(uniforms.Up,up);gl.uniform3fv(uniforms.Forward,forward);
    gl.uniform2fv(uniforms.Focal,lens());
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    room.forEach(([shape,img])=>draw(shape,img));
    if(!player.opened)shutter.forEach(([shape,img])=>draw(shape,img));
    const theta=Math.atan2(player.x-doll.x,doll.z-player.z);
    const heading=((Math.round(theta/(Math.PI/4))%8)+8)%8;
    doll.lastHeading=heading;
    const hx=Math.cos(theta)*.42,hz=Math.sin(theta)*.42;
    draw(vertices([doll.x-hx,1.77,doll.z-hz],[doll.x+hx,1.77,doll.z+hz],
      [doll.x+hx,.427,doll.z+hz],[doll.x-hx,.427,doll.z-hz],.98),dollFace[heading]);
    frame++;
    window.requestAnimationFrame(paint);
  }
  status.textContent="Vault store ready. Walk toward the brass shutter on the center pedestal.";
  if(new URLSearchParams(location.search).has("qa")) {
    window.getVaultPreviewState=()=>({ ...player, heading:doll.lastHeading, frame, width:canvas.width,height:canvas.height,
      webgl:gl.getParameter(gl.VERSION),error:gl.getError() });
  }
  window.requestAnimationFrame(paint);
})();
