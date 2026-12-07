/* Shared scene: original relief geometry, bounded mirror, physical cradle. */
"use strict";
const QuietMaskArt=(()=>{
 const D=MaskCradle,R=MaskReflection,M=MaskRelief,W=MaskWalk,P=(x,y,z)=>({x,y,z}),S=(a,k)=>P(a.x*k,a.y*k,a.z*k),
  RGB={wall:[.22,.20,.17],side:[.12,.142,.155],oak:[.29,.219,.158],iron:[.183,.195,.206],gold:[.63,.445,.25],body:[.62,.552,.46],cloth:[.19,.22,.19],cold:[.19,.281,.328],dish:[.26,.282,.267]},
  Y=2.72,screenEye=P(0,2.23,-4.0),crop=(p,n)=>Math.max(0,Math.min(n,p));
 const rgb=(c,k)=>c.map(v=>crop(v*k,1)), pt=p=>[p.x,p.y,p.z];
 function project(p){const z=Math.max(.14,p.z-screenEye.z),f=690/z;return [640+f*p.x,252+f*(screenEye.y-p.y),z];}
 function box(q,c,a,b,x,X,y,Y,tag="fixture"){
  const v=(i,j,k)=>P(i,j,k);
  q(rgb(c,1.16),[v(a,Y,x),v(b,Y,x),v(b,Y,X),v(a,Y,X)],tag);
  q(rgb(c,.93),[v(a,y,x),v(b,y,x),v(b,Y,x),v(a,Y,x)],tag);
  q(rgb(c,.66),[v(a,y,X),v(b,y,X),v(b,Y,X),v(a,Y,X)],tag);
  q(rgb(c,.79),[v(a,y,x),v(a,y,X),v(a,Y,X),v(a,Y,x)],tag);
  q(rgb(c,.85),[v(b,y,x),v(b,y,X),v(b,Y,X),v(b,Y,x)],tag);
 }
 function plane(q,c,a,b,z,y,Y,tag="fixture"){q(c,[P(a,y,z),P(b,y,z),P(b,Y,z),P(a,Y,z)],tag);}
 function floor(q,c,a,b,y,z,Z,tag="floor"){q(c,[P(a,y,z),P(b,y,z),P(b,y,Z),P(a,y,Z)],tag);}
 function xplane(q,c,z,Z,x,y,Y,tag){q(c,[P(x,y,z),P(x,y,Z),P(x,Y,Z),P(x,Y,z)],tag);}
 function ring(q,c,x,y,z,r,n=12,which="front",tag="fixture"){
  const p=(a,b)=>which==="front"?P(x+a,y+b,z):P(x+a,y,z+b);
  for(let j=0;j<n;j++){
    const a=2*Math.PI*j/n,b=2*Math.PI*(j+1)/n,c0=p(r*Math.cos(a),r*Math.sin(a)),c1=p(r*Math.cos(b),r*Math.sin(b));
    q(c,[p(0,0),c0,c1,c1],tag);
  }
 }
 function portal(q,sign) {
  const x=sign*3.5,z=-2.30,A=z-.56,B=z+.57;
  xplane(q,rgb(RGB.side,.85),-2.65,A,x,0,Y,"wall");
  xplane(q,rgb(RGB.side,.92),B,2.95,x,0,Y,"wall");
  xplane(q,RGB.wall,A,B,x,2.20,Y,"wall");
  const xe=x+1.10*sign;
  xplane(q,rgb(RGB.side,.68),A,B,xe,0,2.20,"wall");
  floor(q,rgb(RGB.oak,.64),Math.min(x,xe),Math.max(x,xe),.005,A,B,"floor");
  for(const p of [A,B]){
    box(q,RGB.oak,x-.07,x+.075,p-.05,p+.05,0,2.25,"wall");
    plane(q,rgb(RGB.side,.64),Math.min(x,xe),Math.max(x,xe),p,0,2.20,"wall");
  }
  box(q,RGB.oak,x-.07,x+.075,A-.048,B+.048,2.19,2.28,"wall");
  for(let j=0;j<5;j++){
    const xi=x+(j+.4)*.19*sign,w1=(xi-x)*.07;
    xplane(q,rgb(RGB.iron,.6+j*.06),A+.04+w1,B-.04-w1,xi,.014,.04,"wall");
  }
 }
 function scene(s,quality,q){
   plane(q,RGB.wall,-3.5,3.5,2.95,0,Y,"wall");
   plane(q,rgb(RGB.wall,.6),-3.5,3.5,-2.65,0,Y,"frontwall");
   floor(q,rgb(RGB.wall,.53),-3.5,3.5,Y,-2.65,2.95,"ceiling");
   portal(q,-1);portal(q,1);
   for(let i=0;i<20;i++){
     const z=-2.65+i*.28,Z=z+.271;
     for(let j=0;j<6;j++){
       const x=-3.5+j*7/6,X=x+7/6-.009,c=rgb(RGB.oak,.55+((i*11+j*21)%23)/100);
       floor(q,c,x,X,0,z,Z);
       if(quality!=="low")for(let t=0;t<3;t++){
        const k=x+.026+((i*5+j*8+t*17)%51)/100;
        floor(q,rgb(c,.69+t*.16),k,k+.14+(i*j+t)%32/100,.002,z+.044+t*.048,z+.051+t*.048);
       }
     }
   }
   box(q,RGB.oak,-3.15,.06,2.17,2.30,.65,2.40);
   for(let j=0;j<6;j++){
      const x=-3.15+j*.537;
      box(q,rgb(RGB.oak,.68+j*.05),x,x+.510,2.13,2.19,.69,2.37);
   }
   for(const p of D.pegs){
    box(q,rgb(RGB.wall,1.43),p.center.x-.285,p.center.x+.285,2.045,2.138,1.04,1.90);
    box(q,RGB.iron,p.center.x-.054,p.center.x+.054,1.89,2.05,1.76,1.86);
   }
   const b=D.table;
   for(const x of [b.x0+.11,b.x1-.18])for(const z of [b.z0+.08,b.z1-.14])box(q,rgb(RGB.oak,.77),x,x+.11,z,z+.10,0,1.025);
   box(q,RGB.oak,b.x0,b.x1,b.z0,b.z1,1.015,b.height);
   box(q,rgb(RGB.iron,.79),1.22,1.71,.19,.73,b.height,1.15);
   // The handle side of the cradle is visibly distinct from the two knobs.
   for(const x of [W.table.angle.x,W.table.angleback.x]){
     box(q,rgb(RGB.iron,.68),x-.083,x+.083,.17,.33,b.height,1.182);
     ring(q,RGB.gold,x,1.20,.25,.062,12,"top");
   }
   box(q,RGB.gold,1.38,1.54,.223,.265,1.155,1.199);
   const y=R.plane.y,N=R.normal;
   const v=(a,b,k)=>{const p=R.at(a,b);return P(p.x+k*N.x,p.y,p.z+k*N.z);};
   q(rgb(RGB.cold,.57),[v(-.52,-.44,0),v(.52,-.44,0),v(.52,.44,0),v(-.52,.44,0)],"glass");
   for(const z of [-1,1]){
    const a=.49*z,b=.52*z;
    q(RGB.gold,[v(a,-.448,.009),v(b,-.448,.009),v(b,.448,.009),v(a,.448,.009)],"glassframe");
    q(RGB.oak,[v(-.516,z*.44,.012),v(.516,z*.44,.012),v(.516,z*.412,.012),v(-.516,z*.412,.012)],"glassframe");
   }
   box(q,rgb(RGB.wall,.83),1.84,2.18,1.30,1.54,1.075,1.268);
   box(q,rgb(RGB.iron,.54),1.90,2.05,1.34,1.50,.012,1.08);
   // Only the far convex back is plainly visible; the reverse wear on the
   // bracket reads in the physical glass without an Inspect overlay.
   box(q,rgb(RGB.body,.46),1.84,2.11,1.37,1.49,1.24,1.69);
   const lamp=P(.48,2.54,.96);
   box(q,rgb(RGB.iron,.86),lamp.x-.026,lamp.x+.026,lamp.z-.027,lamp.z+.027,2.43,Y);
   box(q,RGB.iron,lamp.x-.18,lamp.x+.18,lamp.z-.12,lamp.z+.12,2.42,2.50);
   floor(q,rgb(RGB.gold,1.22),lamp.x-.115,lamp.x+.115,2.408,lamp.z-.07,lamp.z+.07,"lamp");
   if(quality!=="low"){
     // Three long strips rather than specks suggest oil moving along the grain.
     const z=W.table.angle.z, y=b.height+.004;
     for(let i=0;i<4;i++){
      const left=1.110+i*.113, front=z+.035+i*.017;
      floor(q,rgb(RGB.oak,1.14-i*.035),left,left+.17,y,front,front+.005,"bench-polish");
     }
   }
   if(quality==="high")for(let j=0;j<11;j++){
      const x=-3.38+(j*151%650)*.01,h=.24+(j*71%229)*.01;
      plane(q,rgb(RGB.wall,.67+j%3*.09),x,x+.03+(j%4)*.028,2.948,h,h+.006+(j%3)*.02,"wall");
   }
 }
 function stateProps(s,quality,q,fixed){
  for(const [i,p] of D.pegs.entries()){
   const kind=s.core.e.arrangement[i];if(kind===s.core.held)continue;
   const origin={...p.center,z:2.005};
   for(const f of M.mesh(kind,fixed&&quality==="high"?"medium":quality,origin,Math.PI))q(f.ink,f.face,"mask",f.palette);
  }
  if(s.core.held!==null&&fixed){
    const pose=W.displayPose(s.core,s.view);
    if(pose)for(const f of M.mesh(s.core.held,s.core.rotation||s.job?"low":quality==="high"?"medium":quality,pose.origin,pose.yaw))
      q(f.ink,f.face,"held",f.palette);
  }
  if(s.core.fitted&&!s.core.collected){
   floor(q,rgb(RGB.body,1.35),1.365,1.583,1.147,.037,.189,"slip");
   plane(q,RGB.cloth,1.39,1.554,.037,1.15,1.164,"slip");
  }
 }
 function echo(s,eye,q){
   const offset=R.normal,k=s.core.e.proper,angle=s.core.e.angle*Math.PI/2;
   const center=D.witness,body=M.mesh(k,"low",center,angle).filter((a,i)=>a.kind==="plaster"?i%3===0:a.kind!=="reverse"&&a.kind!=="rolled edge"&&a.kind!=="back-score");
   for(const f of body){
     const hit=R.body(s.core,eye,f.face);if(!hit)continue;
     const p=hit.map(o=>P(o.near.x+.003*offset.x,o.near.y,o.near.z+.003*offset.z));
     q(rgb(f.ink,.49),p,"echo");
   }
   for(const a of R.check(s.core,eye)){
     if(!a.seen)continue;
     const p=P(a.hit.x+.008*offset.x,a.hit.y,a.hit.z+.008*offset.z);
     const v=R.right,w=.022,y=.026;
     const z=(i,j)=>P(p.x+i*v.x,p.y+j,p.z+i*v.z);
     q([.66,.43,.25],[z(-w,-y),z(w,-y),z(w,y),z(-w,y)],"reflection-mark");
   }
 }
 function render(c,v,tag){
    const center=v.reduce((a,p)=>P(a.x+p.x/v.length,a.y+p.y/v.length,a.z+p.z/v.length),P(0,0,0));
    const lamp=Math.max(0,1-Math.hypot(center.x-.48,center.y-2.40,center.z-.96)/3.5);
    const cold=Math.max(0,1-Math.hypot(center.x-2.94,center.y-2.22,center.z-2.51)/1.62);
    const adjusted=c.map((g,i)=>crop(g*(.99+.62*lamp)+cold*[.017,.028,.041][i],1));
    const ink="#"+adjusted.map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join("");
    // Fractional SVG faces share a narrow, matching edge rather than
    // exposing the background as a stitched grid under anti-aliasing.
    const seam=tag==="mask"||tag==="held"?' stroke="'+ink+'" stroke-width=".30" stroke-linejoin="round"':"";
    return '<polygon '+(tag==="reflection-mark"?'data-mask-echo="" ':"")+'fill="'+ink+'"'+seam+' points="'+v.map(p=>project(p).slice(0,2).map(t=>t.toFixed(1)).join(",")).join(" ")+'"/>';
 }
 function fixed(s,quality){
    const faces=[],over=[];
    const push=(c,v,t)=>{
      if(t==="frontwall"||t==="ceiling")return;
      (["echo","glass","glassframe","reflection-mark"].includes(t)?over:faces).push({c,v,t,d:v.reduce((n,p)=>n+p.z,0)/v.length});
    };
    scene(s,quality,push);stateProps(s,quality,push,true);echo(s,screenEye,push);
    const arr=faces.sort((a,b)=>b.d-a.d),r=f=>render(f.c,f.v,f.t);
    const fix=(t)=>over.filter(f=>f.t===t).map(r).join("");
    const split=arr.findIndex(f=>f.d<R.plane.z-.04),a=split<0?arr:arr.slice(0,split),b=split<0?[]:arr.slice(split);
    return a.map(r).join("")+fix("glass")+fix("echo")+fix("reflection-mark")+fix("glassframe")+b.map(r).join("");
 }
 const eye=v=>v&&P(v.x,v.eyeY,v.z);
 function mesh(quality){
    const sender=(c,v,add)=>{for(let j=1;j<v.length-1;j++)add(c,pt(v[0]),pt(v[j]),pt(v[j+1]),pt(v[j+1]));};
    return {sky:[.034,.030,.030],noBellFixtures:true,layout:[],floor:()=>W.room,
      practicalBlockers:[
       {...D.table,y0:1.015,y1:D.table.height},
       {x0:-3.15,x1:.06,y0:.65,y1:2.40,z0:2.17,z1:2.30}
      ],
      practicals:[
       DreamPracticalLight.config({x:.48,y:2.40,z:.96,zone:[-3.5,3.5,-2.65,2.95],axis:[-.19,-1,.08],level:.55,phase:.52,tint:[1,.72,.39]}),
       DreamPracticalLight.config({x:2.94,y:2.22,z:2.51,zone:[1.80,3.49,.85,2.95],axis:[-.1,-.59,-.70],steady:true,level:.46,phase:0,tint:[.64,.82,.95]})
      ],
      signature:s=>[s.core.held,s.core.fitted,s.core.collected].join("/"),
      buildMesh(s){
       const pos=[],color=[];
       const q=(c,v,_tag,palette)=>{for(let i=1;i<v.length-1;i++)for(const j of [0,i,i+1]){pos.push(...pt(v[j]));color.push(...(palette?.[j]??c));}};
       scene(s,quality,q);
       // Texture follows the physical slab, not the camera or nearby mask.
       QuietMaskWood.surface(D.table,quality,rgb(RGB.oak,1.16),(poly,palette)=>{
        for(const i of [0,1,2,0,2,3]){pos.push(...pt(poly[i]));color.push(...palette[i]);}
       });
       stateProps(s,quality,q,false);
       return {pos:new Float32Array(pos),color:new Float32Array(color)};
      },
      dynamicQuads:512,
      dynamicSignature:s=>[s.core.held,s.core.pose.toFixed(3),...(s.nativeEye?Object.values(s.nativeEye).map(v=>v.toFixed(2)):[])].join("/"),
      dynamic(s,add){
        const p=eye(s.nativeEye);
        if(p)echo(s,p,(c,v)=>{if(v.length===4)add(c,...v.map(pt));else sender(c,v,add);});
        if(s.core.held!==null){
         const pose=W.displayPose(s.core,s.nativeEye);if(!pose)return;
         const finish=quality==="high"?"heldHigh":quality==="medium"?"heldMedium":"heldLow";
         for(const f of M.mesh(s.core.held,finish,pose.origin,pose.yaw)){
          if(f.face.length===4)add(f.ink,...f.face.map(pt),f.palette);else sender(f.ink,f.face,add);
         }
        }
      }
    };
 }
 return {fixed,mesh,project};
})();
