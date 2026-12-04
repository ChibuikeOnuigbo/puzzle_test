/* Standalone WebGL 1 scene; the main campaign does not load this file. */
"use strict";

(() => {
  const canvas = document.querySelector("#scene");
  const status = document.querySelector("#status");
  const note = document.querySelector("#note");
  const help = document.querySelector("#help");
  const reticle = document.querySelector("#reticle");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) {
    status.classList.add("critical");
    status.textContent = "WebGL is required to play the vault.";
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
    varying float vLamp;
    void main() {
      vec3 to = aPosition - uEye;
      float depth = dot(to,uForward);
      // Homogeneous perspective and depth range 0.08–24 world units.
      gl_Position = vec4(dot(to,uRight)*uFocal.x, dot(to,uUp)*uFocal.y, depth*1.006689 - .160535, depth);
      vUV = aUV;
      vShade = aShade;
      vDepth = depth;
      vLamp = dot(normalize(to),uForward);
    }`));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform sampler2D uTexture;
    uniform float uFlash;
    varying vec2 vUV;
    varying float vShade;
    varying float vDepth;
    varying float vLamp;
    void main() {
      vec4 pixel = texture2D(uTexture, vUV);
      if (pixel.a < .5) discard;
      float light = clamp(vShade / (1. + vDepth*.092), .15, 1.);
      float beam = uFlash * smoothstep(.852,.942,vLamp) * (1.-smoothstep(4.,7.,vDepth));
      vec3 lit = pixel.rgb * (light*.86 + beam*.32);
      gl_FragColor = vec4(mix(lit, vec3(.08,.08,.087), clamp(vDepth*.028,0.,.34)), 1.);
    }`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniforms = Object.fromEntries(["Eye","Right","Up","Forward","Focal","Texture","Flash"].map(n => [n, gl.getUniformLocation(program,"u"+n)]));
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
  const room=[], shutter=[], staffDoor=[], copyDoor=[], passage=[], staffShadow=[], originalBack=[];
  const doors={staff:{x:2.52},test:{x:-2.55}};
  const shaftTexture=texture(2,(x,y)=>rgb(21+noise(x,y),20+noise(x,y),27+noise(x,y)));
  const deadLight=texture(2,()=>rgb(30,24,20));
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
  for(const [a,b,shade] of [[[-4,-4],[4,-4],.80],[[4,-4],[4,4],.63],[[-4,4],[-4,-4],.74]]) {
    quad(room,mural,[a[0],3.2,a[1]],[b[0],3.2,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],shade,4,2);
  }
  const wall=(list,left,right,y0=0)=>quad(list,mural,[left,3.2,4],[right,3.2,4],[right,y0,4],[left,y0,4],.87,Math.abs(right-left)/2,2);
  wall(originalBack,-4,4);
  for (const [left,right] of [[-4,-3.2],[-1.9,1.87],[3.17,4]]) wall(passage,left,right);
  wall(passage,-3.2,-1.9,2.35);wall(passage,1.87,3.17,2.35);
  for (const {x} of Object.values(doors)) {
    box(passage,metal,x-.7,0,3.92,x-.62,2.48,4.03);
    box(passage,metal,x+.62,0,3.92,x+.7,2.48,4.03);
    box(passage,metal,x-.69,2.33,3.92,x+.69,2.44,4.03);
  }
  box(staffDoor,floor,1.90,0,4.0,3.14,2.34,4.06);
  box(staffDoor,brass,2.81,1.02,3.96,2.95,1.15,4.00);
  box(copyDoor,shaftTexture,-3.17,0,4.01,-1.92,2.34,4.08);
  quad(passage,floor,[1.87,0,4],[3.17,0,4],[3.17,0,6.5],[1.87,0,6.5],.88,1,2);
  quad(passage,mural,[1.87,2.35,4],[1.87,2.35,6.5],[1.87,0,6.5],[1.87,0,4],.64,2,1);
  quad(passage,mural,[3.17,2.35,6.5],[3.17,2.35,4],[3.17,0,4],[3.17,0,6.5],.89,2,1);
  quad(passage,mural,[1.87,2.35,6.5],[3.17,2.35,6.5],[3.17,0,6.5],[1.87,0,6.5],.54);
  quad(passage,mural,[1.87,2.35,6.5],[3.17,2.35,6.5],[3.17,2.35,4],[1.87,2.35,4],.50,1,2);
  quad(staffShadow,deadLight,[2.93,.003,3.96],[3.10,.003,3.96],[2.71,.003,2.75],[2.43,.003,2.62],.70);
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
  const ids=Object.fromEntries(["start-trap","start-zero","yes-one","yes-two","flash","check-shadow","knock","trap-status","trap-caption","board"].map(id=>[id,document.getElementById(id)]));
  let rehearsal, audio, statusTimer;
  function showStatus(message = "") {
    clearTimeout(statusTimer);
    status.textContent = message;
    if (message) statusTimer = setTimeout(() => { status.textContent = ""; }, 3400);
  }
  const trapTime=new URLSearchParams(location.search);
  function cue(message,kind){
    showStatus();
    ids["trap-caption"].textContent=message;
    if (!audio || ["none","reveal"].includes(kind)) return;
    function knock(delay,frequency,volume){
      const oscillator=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay;
      oscillator.type="triangle";oscillator.frequency.setValueAtTime(frequency,start);
      oscillator.frequency.exponentialRampToValueAtTime(frequency/2,start+.1);
      gain.gain.setValueAtTime(volume,start);gain.gain.exponentialRampToValueAtTime(.001,start+.15);
      oscillator.connect(gain).connect(audio.destination);oscillator.start(start);oscillator.stop(start+.16);
    }
    knock(0,kind==="slam"?88:160,.1);
    if(kind==="echo"||kind==="slam")knock(.27,104,.065);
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
  ids.flash.addEventListener("click",()=>{rehearsal?.flashlightToggle();trapUI();});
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
  const inRoom=(x,z)=>Math.abs(x)<3.8 && Math.abs(z)<3.8 &&
    !rectangles.some(([x0,z0,x1,z1])=>x>x0&&x<x1&&z>z0&&z<z1);
  const lane=x=>x>2.04&&x<3.00;
  const walkable=(x,z)=>inRoom(x,z)||(
    rehearsal?.phase==="retreat" && lane(x) && z>=3.75 && z<6.27 && (!rehearsal.closed||z>4.14));
  function lineClear(a,b){
    if(rehearsal?.closed && (a.z<4.05)!==(b.z<4.05))return false;
    for(const [x0,z0,x1,z1] of rectangles){
      const dx=b.x-a.x,dz=b.z-a.z;
      const tx=dx ? [(x0-a.x)/dx,(x1-a.x)/dx] : a.x>x0&&a.x<x1 ? [-Infinity,Infinity] : [Infinity,Infinity];
      const tz=dz ? [(z0-a.z)/dz,(z1-a.z)/dz] : a.z>z0&&a.z<z1 ? [-Infinity,Infinity] : [Infinity,Infinity];
      const first=Math.max(Math.min(...tx),Math.min(...tz),.015);
      const last=Math.min(Math.max(...tx),Math.max(...tz),.985);
      if(first<last) {
        const height=rectangles[0][0]===x0 ? 1.69 : rectangles[1][0]===x0 ? 2.0 : .48;
        if(a.y+(b.y-a.y)*first<height)return false;
      }
    }
    return true;
  }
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
    if(rehearsal){
      const t=(4.005-player.z)/ray[2], x=player.x+t*ray[0], y=player.y+t*ray[1];
      const row=t>=0&&t*Math.hypot(...ray)<3.35&&y>=.2&&y<=2.35&&Object.keys(doors).find(name=>Math.abs(x-doors[name].x)<.67);
      if(!row)cue("Point your reticle at one of the two doorways within reach.","none");
      else if(!lineClear({x:player.x,y:player.y,z:player.z},{x,y,z:4.005}) && !rehearsal.closed)cue("The cabinet blocks that doorway. Move until the jamb is clear.","none");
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
    for (const [x0,z0,x1,z1] of rectangles.slice(1)) {
      const invX=1/ray[0],invZ=1/ray[2],a=(x0-player.x)*invX,b=(x1-player.x)*invX,c=(z0-player.z)*invZ,d=(z1-player.z)*invZ;
      const first=Math.max(Math.min(a,b),Math.min(c,d),0),last=Math.min(Math.max(a,b),Math.max(c,d));
      if(first<=last && first<distance && player.y+ray[1]*first<2) {
        showStatus("The cabinet blocks the plate.");
        return;
      }
    }
    player.opened=!player.opened;
    note.hidden=!player.opened;
    showStatus(player.opened ? "" : "Shutter closed.");
  };
  const active=new Set(["w","a","s","d","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"]);
  canvas.addEventListener("keydown",event=>{
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(active.has(key)) { event.preventDefault();aim(null);keys.add(key); }
    if(key==="e"&&!event.repeat){ event.preventDefault();aim(null);use(); }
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
  ids["check-shadow"].addEventListener("click",()=>use(undefined,undefined,"shadow"));
  ids.knock.addEventListener("click",()=>use(undefined,undefined,"knock"));

  let last=performance.now();
  function paint(now){
    const dt=help.open ? 0 : Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    rotate((Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft")))*dt*1.82,
      (Number(keys.has("ArrowUp"))-Number(keys.has("ArrowDown")))*dt*1.32);
    const f=Number(keys.has("w"))-Number(keys.has("s")),r=Number(keys.has("d"))-Number(keys.has("a"));
    const mag=Math.hypot(f,r)||1,dx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*r)*2.35*dt/mag,
      dz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*r)*2.35*dt/mag;
    if(walkable(player.x+dx,player.z))player.x+=dx;
    if(walkable(player.x,player.z+dz))player.z+=dz;
    setFrameSize();
    const [right,up,forward]=axes();
    const toPoint=v=>({x:v[0],y:v[1],z:v[2]});
    if(rehearsal){
      if (!help.open) rehearsal.advance(dt,{player,forward:toPoint(forward),up:toPoint(up),aspect:canvas.width/canvas.height,
        hasLineOfSight:lineClear,entityCanStand:(x,z)=>inRoom(x,z)||(lane(x)&&z>=3.75&&z<6.27)});
      trapUI();
    }
    gl.uniform1f(uniforms.Flash,rehearsal?.flashlight?1:0);
    gl.uniform3f(uniforms.Eye,player.x,player.y,player.z);
    gl.uniform3fv(uniforms.Right,right);gl.uniform3fv(uniforms.Up,up);gl.uniform3fv(uniforms.Forward,forward);
    gl.uniform2fv(uniforms.Focal,lens());
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    room.forEach(([shape,img])=>draw(shape,img));
    if(!player.opened)shutter.forEach(([shape,img])=>draw(shape,img));
    for(const layer of rehearsal?[passage,copyDoor,...(rehearsal.phase!=="retreat"||rehearsal.closed?[staffDoor]:[]),...(rehearsal.flashlight?[staffShadow]:[])]:[originalBack]){
      for(const [shape,img] of layer)draw(shape,img);
    }
    const seen=rehearsal?.lastDoll?.position??doll;
    const theta=Math.atan2(player.x-seen.x,seen.z-player.z);
    const heading=((Math.round(theta/(Math.PI/4))%8)+8)%8;
    doll.lastHeading=heading;
    const hx=Math.cos(theta)*.42,hz=Math.sin(theta)*.42;
    draw(vertices([seen.x-hx,1.77,seen.z-hz],[seen.x+hx,1.77,seen.z+hz],
      [seen.x+hx,.427,seen.z+hz],[seen.x-hx,.427,seen.z-hz],.98),dollFace[heading]);
    frame++;
    window.requestAnimationFrame(paint);
  }
  if(trapTime.has("qa")) {
    window.getVaultPreviewState=()=>({ ...player, heading:doll.lastHeading, frame, width:canvas.width,height:canvas.height,
      webgl:gl.getParameter(gl.VERSION),error:gl.getError(),
      rehearsal:rehearsal ? {phase:rehearsal.phase,doll:rehearsal.lastDoll,flashlight:rehearsal.flashlight,
        remaining:rehearsal.trap.remaining,value:rehearsal.meter.value,cues:rehearsal.cues,closed:rehearsal.closed} : null });
    window.advanceVaultRehearsalForTest=dt=>rehearsal.advance(dt,{player,forward:{x:0,y:0,z:1},up:{x:0,y:1,z:0},
      aspect:canvas.width/canvas.height,hasLineOfSight:lineClear,entityCanStand:inRoom});
  }
  window.requestAnimationFrame(paint);
})();
