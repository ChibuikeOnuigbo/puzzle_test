/* Original Ash Annex sprite. No downloaded art or runtime image requests. */
"use strict";

const AnnexCreature = (() => {
  const TAU = 2 * Math.PI;
  const FPS = { idle: 4, walk: 8, run: 12 };
  const FRAMES = { idle: 4, walk: 8, run: 8 };
  const size = 128;
  const shade = (rgb, delta) => `rgb(${rgb.map(x => Math.max(0, Math.min(255, x + delta))).join(",")})`;

  function makeFrame(heading, motion, frame, variant = "annex", quality = "high") {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const angle = heading * TAU / 8;
    const phase = frame * TAU / FRAMES[motion];
    const heavy = motion === "run", moving = motion !== "idle";
    const lean = heavy ? 12 : 3, lift = moving ? (heavy ? 4 : 2) * Math.abs(Math.sin(phase)) : Math.sin(phase);
    const cs = Math.cos(angle), sn = Math.sin(angle);
    const project = ([x, y, z]) => [64 + x * cs + z * sn, y, z * cs - x * sn];
    const porter=variant==="cinder";
    const coat = porter?[67,74,65]:[92,70,62], wear = porter?[122,94,68]:[126,99,84];
    const joint = porter?[78,72,60]:[88,70,62], porcelain = porter?[142,126,99]:[168,143,118];
    const pieces = [];
    const path = (p, color, bevel = 0) => {
      ctx.beginPath();
      for (const [i, [x, y]] of p.entries()) i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      ctx.closePath();
      ctx.fillStyle = shade(color, bevel);
      ctx.fill();
    };
    const line = (p, color, thickness) => {
      ctx.beginPath();
      for (const [i, [x, y]] of p.entries()) i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      ctx.lineWidth = thickness;
      ctx.lineCap = "round";
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    const capsule = (a, b, width, end, color) => {
      const p = project(a), q = project(b), length = Math.hypot(q[0]-p[0], q[1]-p[1]) || 1;
      const ux = (q[1]-p[1])/length, uy = (p[0]-q[0])/length;
      const edge = (v, w) => [v[0]+ux*w, v[1]+uy*w];
      pieces.push({z:(p[2]+q[2])/2, draw() {
        const tip = [q[0]+(q[0]-p[0])*end/length*.35, q[1]+(q[1]-p[1])*end/length*.35];
        const shape = [edge(p,width*.8),edge(p,-width),edge(q,-end),tip,edge(q,end*.8)];
        path(shape,color,-27);
        path([edge(p,width*.74),p,q,edge(q,end*.69)],color,8);
        line([edge(p,width*.49),edge(q,end*.25)],shade(color,17),1);
      }});
    };
    const torsoY = 48 - lift;
    for (const side of [-1, 1]) {
      const step = phase + (side === 1 ? 0 : Math.PI);
      const swing = moving ? Math.cos(step) * (heavy ? 22 : 15) : side*2;
      const clearance = moving ? Math.max(0,-Math.sin(step)) * (heavy ? 12 : 7) : 0;
      const knee = [side*8, 99-lift-clearance*.35, swing*.51+3];
      const footY = 120 - clearance;
      const foot = [side*9,footY,swing];
      capsule([side*8,79-lift,0],knee,6,4,coat);
      capsule(knee,foot,4,3,joint);
      capsule(foot,[side*9,footY+2,swing+6],3,2,[71,56,52]);
      const elbow = [side*(19+(heavy?2:0)),72-lift,-swing*.39+lean*.4];
      const wrist = [side*17, moving ? 92-lift-Math.max(0,-swing*.4) : 95, -swing*.65+lean*.55];
      capsule([side*15,torsoY,lean*.6],elbow,7,5,coat);
      capsule(elbow,wrist,4,2,[111,91,80]);
      capsule(wrist,[side*18,wrist[1]+9,wrist[2]+4],3,1,joint);
    }

    // The neck shares the head/torso rig and is depth-sorted with them.
    // The Ash mask used to end above the visible collar in its default pose.
    const throat=[2,34-lift,lean*.96],collar=[0,50-lift,lean*.47];
    if(porter)capsule([2,35-lift,lean*.95],[0,47-lift,lean*.53],6,6,[63,62,52]);
    else {
      capsule(throat,collar,5.5,8,[73,59,54]);
      const p=project(throat),q=project(collar);
      pieces.push({z:(p[2]+q[2])*.5+.22, draw(){
        const [x,y]=q;
        path([[x-9,y-7],[x-4,y-3],[x-1,y+2],[x+6,y-6],[x+9,y-3],[x+8,y+4],[x-9,y+4]],coat,-16);
        line([[x-8,y-6],[x-3,y],[x-1,y+3]],"#9a7960",1.2);
        if(quality!=="low"){
          path([[p[0]-2,p[1]+4],[p[0]+3,p[1]+4],[x+2,y-3],[x-2,y-1]],[101,49,45],-17);
          if(quality==="high")line([[x-5,y-1],[x-5,y+2],[x-6,y+5]],"#ae8768",.8);
        }
      }});
    }
    const chest = project([0,torsoY+10,lean*.49]);
    pieces.push({z:chest[2], draw() {
      const w = 13+5*Math.abs(cs), skew = sn*3;
      const [x,y] = chest;
      path([[x-w,y-13],[x+w-2,y-15],[x+w+1,y-1],[x+10+skew,y+14],[x+10,y+26],
        [x+3,y+23],[x,y+28],[x-9,y+25],[x-w-1,y+2]],coat,-17);
      path([[x-w+1,y-12],[x+4,y-14],[x+1+skew,y+7],[x-8,y+21],[x-w+2,y+1]],coat,7);
      path([[x-9,y-7],[x-2,y-9],[x-1,y+1],[x-7,y+5],[x-8,y+15],[x-12,y+10]],wear,-11);
      line([[x-7,y-13],[x-4,y-3],[x-7,y+7],[x-6,y+19]],"#473536",1.6);
      line([[x-6,y-5],[x-2,y-6]],"#b49976",1.4);
      line([[x-8,y+6],[x-4,y+7]],"#b49976",1.4);
      line([[x-9,y+11],[x-5,y+13]],"#a68865",1.3);
      if(porter&&cs>-.38){
        const drift=sn*7;
        path([[x-9+drift,y-6],[x+8+drift,y-6],[x+9+drift,y+25],[x-12+drift,y+26]],[104,59,42],-9);
        line([[x-8+drift,y-4],[x-9+drift,y+22],[x+8+drift,y+22]],"#9d7350",1);
        path([[x+4+drift,y-12],[x+11+drift,y-12],[x+11+drift,y-8],[x+4+drift,y-8]],[160,128,65],-6);
      }
    }});
    const head = project([2,24-lift,lean]);
    pieces.push({z:head[2]+.1, draw() {
      const [x,y] = head;
      const w = 9+Math.abs(cs)*3;
      const offset = sn*5;
      if(porter){
        const m=x+offset*.85;
        path([[x-w-2,y-4],[x-w+1,y-13],[x-3,y-23],[x+4,y-20],[x+w+2,y-12],[x+w+1,y+9],[x+3,y+18],[x-w+4,y+13]],[55,55,48],-11);
        path([[x-w,y-7],[x-3,y-20],[x+6,y-17],[x+w,y-11],[x+w+2,y-5],[x-w-1,y-4]],[102,102,80],-8);
        line([[x-w-3,y-4],[x+3,y-5],[x+w+3,y-6]],"#3e392c",3);
        if(cs>-.38){
          path([[m-8,y-3],[m+8,y-4],[m+7,y+7],[m+3,y+13],[m-5,y+12],[m-8,y+4]],[144,124,87],-12);
          line([[m-6,y],[m+6,y-1]],"#1e1914",3.8);
          line([[m+1,y+3],[m-1,y+8],[m+4,y+9]],"#55412d",1.7);
          line([[m-5,y+7],[m-2,y+10],[m+2,y+10]],"#663f33",1.3);
        }else line([[x-3,y-17],[x-2,y-9],[x+1,y-5]],"#873f31",1.2);
        return;
      }
      // Hand-shaped silhouette, porcelain planes, glaze cracks and a fabric strap.
      path([[x-w,y-7],[x-w+2,y-16],[x-4,y-21],[x+4,y-20],[x+w-1,y-14],
        [x+w,y+4],[x+offset+5,y+13],[x+offset+1,y+18],[x-5,y+15],[x-w-1,y+2]],joint,-29);
      path([[x-w+1,y-9],[x-5,y-18],[x+5,y-18],[x+w-2,y-11],[x+w-1,y+2],
        [x+offset+4,y+10],[x+offset+1,y+16],[x-5,y+12],[x-w+1,y+1]],cs < -.2 ? joint : porcelain,-6);
      path([[x-w+2,y-9],[x-3,y-17],[x+2,y-15],[x+offset,y-5],[x-6,y+9],[x-w+2,y+1]],
        cs < -.2 ? wear : porcelain,cs < -.2 ? -14 : 22);
      if(cs < -.2) {
        line([[x-w+2,y-3],[x-3,y+3],[x+8,y+1]],"#463734",3.5);
        line([[x-5,y-16],[x-2,y-9],[x-4,y-4]],"#56423d",1);
        return;
      }
      const f = x+offset;
      path([[f-5,y+4],[f,y+2],[f+5,y+5],[f+4,y+12],[f-2,y+13],[f-6,y+9]],joint,-46);
      line([[f-4,y+6],[f-1,y+5],[f+3,y+6]],"#c8a98a",1.8);
      line([[f+3,y+8],[f+2,y+13],[f,y+17]],"#773c37",2.6);
      line([[f+2,y+12],[f+1,y+17]],"#ae6051",1);
      for (const eye of (Math.abs(sn)>.95 ? [sn>0?1:-1] : [-1,1])) {
        const ex=f+eye*(Math.abs(sn)>.95?0:4);
        path([[ex-3,y-6],[ex+2,y-8],[ex+3,y-5],[ex+1,y-2],[ex-3,y-3]],joint,-51);
        line([[ex,y-5],[ex+1,y-5]],"#cba88a",1);
      }
      line([[x-4,y-15],[x-2,y-10],[x-5,y-4],[x-2,y+1]],"#6a5145",1);
      line([[x-2,y-10],[x+1,y-12]],"#81614f",.8);
    }});
    pieces.sort((a,b)=>a.z-b.z).forEach(part=>part.draw());
    // Low skips the grain readback; silhouettes and contact remain identical.
    if(quality==="low")return canvas;
    const data = ctx.getImageData(0,0,size,size);
    for(let i=0;i<data.data.length;i+=4) {
      if(data.data[i+3]<124) continue;
      const grain=(((i>>>2)*73 ^ (i>>>9)*15313) & 31)-15;
      const n=quality==="medium"?Math.trunc(grain*.53):grain;
      for(let c=0;c<3;c++)data.data[i+c]+=n;
    }
    ctx.putImageData(data,0,0);
    return canvas;
  }

  function pose(tracker, entity, dt, reduced) {
    const dx=entity.x-tracker.x, dz=entity.z-tracker.z, distance=Math.hypot(dx,dz);
    tracker.x=entity.x;tracker.z=entity.z;
    const moved=dt>0&&distance>.0002&&distance<.25;
    if(moved)tracker.yaw=Math.atan2(dx,dz);
    if(dt>0) {
      tracker.motion=moved?(entity.mode==="pursuing"?"run":"walk"):"idle";
      tracker.time+=dt;
    }
    tracker.frame=reduced&&tracker.motion==="idle" ? 0 : Math.floor(tracker.time*FPS[tracker.motion])%FRAMES[tracker.motion];
  }

  function upload(gl, variant, quality) {
    const cache = new Map();
    return (heading, motion, frame) => {
      const key = `${heading}/${motion}/${frame}`;
      if (cache.has(key)) return cache.get(key);
      const art = makeFrame(heading,motion,frame,variant,quality);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      cache.set(key,tex);
      return tex;
    };
  }
  return {makeFrame, pose, upload};
})();
