/* Prompter's pit: original dark cabinet work, hollow copper horns,
 * visible waveform dents and a wool pad that occupies real space. */
"use strict";
const PrompterPitArt=((F,H,D)=>{
 const C={stone:[.205,.214,.20],oak:[.287,.218,.155],plinth:[.188,.175,.145],fold:[.325,.370,.288],rust:[.355,.215,.149],
   paper:[.735,.663,.462],ink:[.164,.111,.078],brass:[.600,.444,.231],blue:[.266,.425,.493],shadow:[.060,.067,.071]},
  B=F.B,Y=2.86,P=(x,y,z)=>[x,y,z],tone=(c,f)=>c.map(x=>Math.min(1,x*f));
 const floor=(q,c,y,x,X,z,Z,k)=>q(c,[P(x,y,z),P(X,y,z),P(X,y,Z),P(x,y,Z)],k),
   front=(q,c,z,x,X,y,Y,k)=>q(c,[P(x,y,z),P(X,y,z),P(X,Y,z),P(x,Y,z)],k),
   side=(q,c,x,z,Z,y,Y,k)=>q(c,[P(x,y,z),P(x,y,Z),P(x,Y,Z),P(x,Y,z)],k);
 function cube(q,c,b,k){
  const {x0:x,x1:X,z0:z,z1:Z,h:H,low=0}=b;
  floor(q,tone(c,1.12),H,x,X,z,Z,k);
  front(q,c,z,x,X,low,H,k);front(q,tone(c,.79),Z,x,X,low,H,k);
  side(q,tone(c,.93),x,z,Z,low,H,k);side(q,tone(c,.80),X,z,Z,low,H,k);
 }
 const rect=(x,X,z,Z,low,h)=>({x0:x,x1:X,z0:z,z1:Z,low,h});
 const as=a=>[a.x,a.y,a.z];
 const clear=([c,p])=>p.every(x=>x.every(Number.isFinite));
 function portals(q){
  for(const [i,d] of D.exit.entries()){
   const z=d.p.z,tag=i?"far-wall":"near-wall",x=d.p.x,op=i?1:-1;
   front(q,C.stone,z,B.x0,x-.49,0,Y,tag);front(q,C.stone,z,x+.49,B.x1,0,Y,tag);
   front(q,C.stone,z,x-.49,x+.49,2.12,Y,tag);

   for(const k of [-1,1])cube(q,C.oak,rect(x+k*.496-.047,x+k*.496+.047,z-.05,z+.05,0,2.16),tag);
   cube(q,C.oak,rect(x-.542,x+.542,z-.07,z+.045,2.08,2.194),tag);
   floor(q,C.brass,.012,x-.43,x+.43,z-.055,z+.053,"floor");
   for(let j=0;j<7;j++){
    const y=.229+j*.365;
    front(q,tone(C.stone,.62),z-op*.004,B.x0+.007,x-.526,y,y+.013,tag);
    front(q,tone(C.stone,.65),z-op*.004,x+.526,B.x1-.009,y,y+.012,tag);
   }
  }
 }
 function projection(p){const z=p[2],k=1-.036*z;return [632+p[0]*105*k+z*29,411-z*47-p[1]*115*k];}
 function stamp(q,pos,sid,c=C.ink){
   const a=pos,y=a.y,z=a.z,x=a.x;const line=(u,v,w=.012)=>side(q,c,x,z+u,z+v,y-.009,y+w,"mark");
   if(sid===0){for(let j=-1;j<=1;j++)side(q,c,x,z+j*.025-.005,z+j*.025+.005,y-.026,y+.025,"mark");}
   else if(sid===1){
    line(-.027,.027,.018);side(q,c,x-.001,z-.013,z+.013,y-.005,y+.014,"mark");
   }else if(sid===2){line(-.029,-.006,.036);line(.011,.030,.021);}
   else{line(-.025,.025,.003);line(-.008,.004,.028);}
 }
 function shell(t,q,quality){
  portals(q);
  floor(q,C.shadow,0,B.x0,B.x1,B.z0,B.z1,"floor");
  for(let i=0;i<28;i++){
   const z=B.z0+(B.z1-B.z0)*i/28,Z=z+.273;
   let xs=[B.x0,-2.20+i%3*.23,.12+i%5*.13,2.57-i%3*.17,B.x1];
   for(let j=0;j<4;j++){
    const x=xs[j]+.006,X=xs[j+1]-.006,c=tone(C.oak,.60+((i*12+j*7)%29)*.013);
    floor(q,c,.003,x,X,z,Z,"floor");
    if(quality!=="low")for(let a=0;a<(quality==="high"?5:2);a++){
     const u=x+.25+(i*7+j*5+a*23)%25*.022,v=Math.min(X-.028,u+.22+(i*j*a)%8*.023);
     if(v>u)floor(q,tone(c,a%2?.82:1.22),.007,u,v,z+.023+a*.039,z+.030+a*.039,"floor");
    }
   }
  }
  side(q,tone(C.stone,.87),B.x1,B.z0,B.z1,0,Y,"right-wall");
  const a=D.annex.p.z,w=.52,x=B.x0;
  if(!t.kept)side(q,tone(C.stone,.81),x,B.z0,B.z1,0,Y,"left-wall");
  else{
   side(q,tone(C.stone,.81),x,B.z0,a-w,0,Y,"left-wall");
   side(q,tone(C.stone,.81),x,a+w,B.z1,0,Y,"left-wall");
   side(q,tone(C.stone,.81),x,a-w,a+w,2.14,Y,"left-wall");
   const end=x-1.08;
   side(q,C.shadow,end,a-w,a+w,0,2.17,"left-wall");
   floor(q,C.plinth,.010,end,x,a-w,a+w,"left-wall");
   for(const k of [-1,1]){
    front(q,C.plinth,a+w*k,end,x,0,2.18,"left-wall");
    cube(q,C.oak,rect(x-.052,x+.059,a+w*k-.037,a+w*k+.037,0,2.22),"left-wall");
   }
   cube(q,C.oak,rect(x-.061,x+.082,a-w-.043,a+w+.043,2.12,2.23),"left-wall");
   side(q,C.brass,x+.083,a-.18,a+.18,2.147,2.172,"left-wall");
  }
  floor(q,C.shadow,Y,B.x0,B.x1,B.z0,B.z1,"roof");
  for(const b of F.masses){
   const x=b.x0,X=b.x1,z=b.z0,Z=b.z1,k=b.h;
   floor(q,tone(C.shadow,.83),.011,x-.056,X+.080,z-.079,Z+.089,"floor");
   if(b.id==="pipe-plinth"){
    cube(q,C.plinth,rect(x+.034,X,z,Z,.07,k-.081),"furniture");
    cube(q,C.oak,rect(x-.008,X+.015,z-.043,Z+.043,k-.102,k),"furniture");
    for(let i=0;i<5;i++){
     const u=z+.076+i*(Z-z-.142)/5,V=u+(Z-z-.172)/5;
     side(q,tone(C.plinth,.65+i*.054),x-.006,u,V,.13,k-.14,"furniture");
     side(q,tone(C.brass,.64),x-.011,(u+V)/2-.073,(u+V)/2+.069,.52,.548,"furniture");
     side(q,C.shadow,x-.017,u+.014,u+.041,.148,k-.178,"furniture");
     if(quality!=="low")for(let j=0;j<4;j++)side(q,tone(C.rust,.38+j*.087),x-.016,u+.08,V-.065,.23+j*.085,.235+j*.085,"furniture");
    }
   }else if(b.id==="prompt-back"){
    cube(q,tone(C.stone,.60),rect(x+.040,X-.044,z+.061,Z-.067,.032,k-.126),"furniture");
    for(const run of [z+.055,Z-.058])for(let i=0;i<9;i++){
     const u=x+.026+i*(X-x-.052)/9,V=u+(X-x-.067)/9;
     cube(q,tone(C.oak,.719+(i%4)*.086),rect(u,V,run-.035,run+.033,.059,k-.054),"furniture");
     for(let j=0;j<(quality==="low"?0:3);j++){
      const y=.22+((i*19+j*23)%121)*.011;
      front(q,tone(C.brass,.42),run-.038,u+.009,V-.008,y,y+.007,"furniture");
     }
    }
    for(const u of [x+.037,X-.039])cube(q,C.oak,rect(u-.037,u+.037,z-.032,Z+.035,0,k+.047),"furniture");
    for(const h of [.19,.46,1.48,k-.041])cube(q,tone(C.oak,h>1.1?1.10:.89),rect(x-.022,X+.026,z-.018,Z+.019,h-.042,h+.027),"furniture");
   }else if(b.id==="bookcase"){
    cube(q,tone(C.oak,.75),rect(x+.03,X-.04,z+.021,Z-.036,.047,k-.035),"furniture");
    const edge=x-.010;
    for(let j=0;j<3;j++){
     const y=.23+j*.47;
     side(q,C.shadow,edge,z+.050,Z-.061,y,y+.423,"furniture");
     for(let c=0;c<9;c++){
      const u=z+.10+c*.108,h=y+.14+((j*7+c*17)%11)*.019;
      cube(q,tone(c%3?C.oak:C.fold,.81+c*.057),rect(edge-.014,edge+.053,u,u+.074,y,h),"furniture");
     }
     cube(q,C.oak,rect(edge-.043,edge+.087,z+.022,Z-.023,y-.044,y+.011),"furniture");
    }
    cube(q,C.rust,rect(x-.044,X+.017,z-.037,Z+.036,k-.068,k+.018),"furniture");
   }else if(b.id==="counter"){
    cube(q,C.oak,rect(x-.032,X+.032,z-.027,Z+.035,k-.121,k+.023),"furniture");
    for(const u of [x+.055,X-.058])for(const v of [z+.05,Z-.069])
     cube(q,C.oak,rect(u-.059,u+.059,v-.043,v+.043,0,k-.08),"furniture");
    cube(q,tone(C.plinth,.84),rect(x+.049,X-.053,z+.081,Z-.048,.49,k-.061),"furniture");
    front(q,C.rust,Z-.041,x+.12,X-.108,.545,k-.105,"furniture");
    front(q,C.brass,Z-.037,(x+X)/2-.095,(x+X)/2+.091,.611,.626,"furniture");
   }else if(b.id==="watch-tube"){
    cube(q,C.plinth,rect(x,X,z,Z,0,.33),"furniture");
    for(let i=0;i<5;i++)cube(q,tone(C.rust,.66+i*.066),rect(x+.047+i*.077,x+.099+i*.077,z+.134,Z-.09,.22,k),"furniture");
    for(const y of [.53,.93,1.76,2.06])cube(q,C.brass,rect(x+.021,X-.011,z+.101,Z-.065,y,y+.033),"furniture");
    cube(q,C.rust,rect(x+.04,X-.022,z+.171,Z-.167,k-.06,Y-.018),"furniture");
   }else{
    for(const v of [z+.032,Z-.034])cube(q,C.oak,rect(x+.04,X-.038,v-.034,v+.036,0,k),"furniture");
    for(const h of [.21,1.11,k-.07])cube(q,C.oak,rect(X-.056,X+.017,z-.013,Z+.024,h-.022,h+.034),"furniture");
    cube(q,tone(C.oak,.84),rect(x+.02,X-.066,z+.04,Z-.05,k-.13,k),"furniture");
   }
  }
  for(const [i,p] of F.horns.entries()){
   const point={...p.p,x:p.p.x-.025};
   cube(q,C.oak,rect(2.676,2.885,p.p.z-.155,p.p.z+.166,.97,1.678),"horn");
   side(q,tone(C.brass,.72),2.668,p.p.z-.149,p.p.z+.150,1.490,1.674,"horn");
   for(const g of H.build(point,{x:-1,y:0,z:0},quality)){
    const v=g.v.map(as);if(v.length===3)v.push(v[2]);q(g.color,v,"horn");
   }
   side(q,C.paper,2.646,p.p.z-.125,p.p.z+.125,1.537,1.660,"horn");
   stamp(q,{x:2.640,y:1.589,z:p.p.z},i);
   for(let j=0;j<3;j++)side(q,tone(C.brass,.63+j*.12),2.635,p.p.z-.065+j*.061,p.p.z-.055+j*.061,1.158,1.183,"horn");
  }
  for(const [i,p] of F.grips.entries()){
   const x=p.p.x,z=p.p.z,y=p.p.y;
   cube(q,C.oak,rect(B.x0+.008,x-.071,z-.108,z+.107,y-.109,y+.151),"grille");
   cube(q,C.plinth,rect(x-.096,x+.02,z-.153,z+.151,y-.17,y+.19),"grille");
   cube(q,C.rust,rect(B.x0+.014,B.x0+.078,z-.031,z+.029,y+.148,2.77),"grille");
   for(let j=0;j<5;j++)side(q,tone(C.brass,.62+j*.043),x+.024,z-.138+j*.062,z-.126+j*.062,y-.135,y+.15,"grille");
   // The genuine pipe branch shares the hand-etched stepped mark from the
   // stamped reference. This silhouette gives the same clue when muted.
   if(t.model.e.felt===i){
    side(q,C.paper,x+.026,z-.208,z-.047,y+.214,y+.350,"grille");
    side(q,C.ink,x+.027,z-.189,z-.169,y+.244,y+.315,"grille");
    side(q,C.ink,x+.027,z-.137,z-.115,y+.244,y+.299,"grille");
    side(q,C.ink,x+.027,z-.090,z-.070,y+.244,y+.275,"grille");
   }
  }
  const p=F.record.p;
  for(const x of [p.x-.265,p.x+.268])cube(q,C.plinth,rect(x-.019,x+.023,p.z-.065,p.z-.007,.83,p.y+.51),"station");
  cube(q,C.oak,rect(p.x-.337,p.x+.338,p.z-.038,p.z+.014,p.y+.229,p.y+.531),"station");
  front(q,C.paper,p.z+.021,p.x-.31,p.x+.31,p.y+.269,p.y+.508,"station");
  for(const [i,dt] of t.model.e.base.entries()){
   const x=p.x-.257+.52*dt/(t.model.e.base[2]+420),y=p.y+.34;
   front(q,C.ink,p.z+.027,x,x+.012,y,y+.095-i*.007,"station");
  }
 }
 function contact(t,q){
  const x=D.actor(t);
  if(!x)return;
  const s=Math.sin(x.facing),c=Math.cos(x.facing),
     ox=x.position.x,oz=x.position.z,r=16;
  const points=Array.from({length:r},(_,i)=>{
    const a=i/r*Math.PI*2,u=Math.cos(a)*.351,v=Math.sin(a)*.290;
    return [ox+u*c+v*s,.012,oz+v*c-u*s];
  });
  const color=[.151,.117,.092];
  for(let i=0;i<r;i++){
    const a=points[i],b=points[(i+1)%r];
    if(F.floor({x:a[0],y:0,z:a[2]},.060)&&F.floor({x:b[0],y:0,z:b[2]},.060))
     q(color,[[ox,.012,oz],a,b,b],"mouth-shadow");
  }
  for(const d of t.mouther.drops){
   const ground=d.y<.017,w=ground?.043:.014;
   if(ground)floor(q,[.228,.103,.083],.023,d.x-w,d.x+w,d.z-w*.56,d.z+w*.64,"mouth-drop");
   else{
    front(q,[.502,.197,.147],d.z,d.x-w,d.x+w,d.y,d.y+.025,"mouth-drop");
    side(q,[.462,.174,.138],d.x,d.z-w,d.z+w,d.y,d.y+.026,"mouth-drop");
   }
  }
 }
 function animated(t,q,quality){
  for(const [i,a] of F.horns.entries()){
   const pos={...a.p,x:a.p.x-.025},axis={x:-1,y:0,z:0},k=t.flash[i],c=tone(C.brass,.82+k*.42);
   for(const p of H.diaphragm(pos,axis,k))q(c,p.map(as),"foil");
   const trace=t.trace[i],terminal=t.model.seen[i]===3;
   if(terminal)side(q,C.paper,2.604,a.p.z+.175,a.p.z+.313,.736,.837,"paper");
   if(trace?.length)for(const n of trace){
    const zz=a.p.z-.22+.44*n/(t.model.e.base[2]+420);
    side(q,tone(C.paper,.56+k*.41),2.611,zz,zz+.010,1.73,1.78,"trace");
   }
  }
  const v=t.model;
  if(!v.carrying){
   const p=v.covered===null?F.rack.p:F.grips[v.covered].p,cover=v.covered!==null;
   cube(q,C.fold,rect(p.x+.03,p.x+.093,p.z-.169,p.z+.168,p.y-.169,p.y+.175),"felt");
   for(let j=0;j<(quality==="high"?6:3);j++)
    side(q,tone(C.fold,.67+j*.10),p.x+.095,p.z-.138+j*.045,p.z-.127+j*.045,p.y-.129,p.y+.139,"felt");
   if(cover){
    side(q,C.rust,p.x+.098,p.z-.159,p.z-.087,p.y-.16,p.y-.104,"felt");
    for(const z of [p.z-.136,p.z+.134])cube(q,C.brass,rect(p.x-.018,p.x+.111,z-.015,z+.015,p.y+.122,p.y+.200),"felt");
   }
  }
  if(v.carrying&&t.hand){
   const p=t.hand;
   cube(q,C.fold,rect(p.x-.074,p.x+.082,p.z-.115,p.z+.104,p.y-.065,p.y-.026),"hand");
   for(let j=0;j<3;j++)floor(q,tone(C.fold,1.12+j*.12),p.y-.022,p.x-.056,p.x+.065,p.z-.092+j*.061,p.z-.086+j*.061,"hand");
  }
  if(v.done&&!t.kept){
    const p=F.record.p;front(q,C.paper,p.z+.013,p.x-.11,p.x+.14,p.y-.12,p.y+.071,"receipt");
    front(q,C.rust,p.z+.015,p.x+.061,p.x+.097,p.y-.087,p.y-.037,"receipt");
  }
 }
 const plane=(p,c)=>'<polygon fill="rgb('+tone(c,1.28).map(x=>Math.floor(x*255)).join(" ")+')" points="'+p.map(x=>projection(x).map(n=>n.toFixed(1)).join(",")).join(" ")+'"/>';
 const at=p=>projection(as(p));
 const depth=p=>p.reduce((a,x)=>a-x[2]+x[0]*.13+x[1]*.012,0)/p.length;
 const memo=new Map();
 function fixedBase(t,quality){
  const tag=quality+"/"+t.model.e.felt+"-"+Number(t.kept);
  let s=memo.get(tag);if(!s){
   const bg=[],g=[],d=[];
   shell(t,(c,p,tag)=>{
    if(tag==="near-wall"||tag==="right-wall"||tag==="roof")return;
    const h=plane(p,c);
    if(tag==="floor")g.push(h);
    else if(tag.endsWith("-wall"))bg.push(h);else d.push([depth(p),h]);
   },quality);
   s={bg:bg.join(""),g:g.join(""),d};memo.set(tag,s);
  }
  const glimpse=typeof FlyThresholdArt==="object"?FlyThresholdArt.fixed("pit-dock",quality,projection):"";
  return s.bg+glimpse+s.g+s.d.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join("");
 }
 function fixedDynamic(t,v,quality){
  const d=[];
  const viewer={x:5.85,y:5.71,z:-8.34};
  animated(t,(c,p)=>d.push([depth(p),plane(p,c)]),quality);
  const a=D.actor(t);
  if(a&&F.visible(viewer,a.position)){
    contact(t,(c,p)=>d.push([depth(p)-.012,plane(p,c)]));
    const p=at({...a.position,y:.004}),dx=quality==="low"?82:92,
      f=PitMoutherArt.index(viewer,a,quality),src=PitMoutherArt.url(f);
    d.push([.13*a.position.x-a.position.z+.014,'<image x="'+(p[0]-dx*.5).toFixed(1)+'" y="'+(p[1]-dx*.52).toFixed(1)+'" width="'+dx+'" height="'+(dx*.54)+'" href="'+src+'" image-rendering="pixelated"/>']);
  }
  const pos=at(v);d.push([.13*v.x-v.z,'<ellipse cx="'+pos[0].toFixed(1)+'" cy="'+pos[1].toFixed(1)+'" rx="10" ry="4" fill="#c7af78" opacity=".63"/>']);
  return d.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join("");
 }
 function mesh(quality){
  return {layout:[{...F.B,room:D.room}],noBellFixtures:true,sky:[.024,.031,.039],floor:()=>D.room,
   signature:t=>[t.model.e.felt,+t.kept].join("/"),
   buildMesh(t){const p=[],c=[],add=(rgb,v)=>{if(clear([rgb,v]))for(const i of [0,1,2,0,2,3]){p.push(...v[i]);c.push(...rgb);}};
     shell(t,add,quality);
     if(typeof FlyThresholdArt==="object"){
      FlyThresholdArt.native("pit-gallery",quality,add);
      FlyThresholdArt.native("pit-dock",quality,add);
     }
     return {pos:new Float32Array(p),color:new Float32Array(c)};},
   sprite:PitMoutherArt.sprite,angle:PitMoutherArt.index,spriteSize:[.475,.538],
   dynamicQuads:128,dynamicSignature:t=>[...t.flash.map(x=>x.toFixed(3)),...t.trace.map(x=>x?.join(".")||""),...t.model.seen,t.model.covered,+t.model.carrying,+t.model.done,+t.kept,...(t.hand?[t.hand.x.toFixed(3),t.hand.z.toFixed(3)]:[]),
     ...(t.nativeCamera?[t.nativeCamera.x.toFixed(3),t.nativeCamera.z.toFixed(3),t.nativeCamera.yaw.toFixed(3),
       t.nativeCamera.pitch.toFixed(3),+t.nativeCamera.lamp,Math.floor((t.nativeCamera.walkSeconds||0)*26)]:[]),
     ...(D.actor(t)?[t.mouther.a.position.x.toFixed(3),t.mouther.a.position.z.toFixed(3),t.mouther.face.toFixed(3),...t.mouther.drops.map(d=>d.y.toFixed(3)+":"+d.age.toFixed(3))]:[])].join("/"),
   dynamic(t,q){
    const paint=(c,p)=>q(c,...p);
    animated(t,paint,quality);contact(t,paint);
    if(t.nativeCamera)PitTorch.mesh(t.nativeCamera,quality,t.nativeCamera.lamp!==false,q,
     Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches);
   },
   practicals:[
    DreamPracticalLight.config({x:2.44,y:2.54,z:.03,zone:[.92,3.96,-2.58,2.69],axis:[.13,-1,.1],level:.61,phase:.29,tint:[1,.69,.40]}),
    DreamPracticalLight.config({x:-3.30,y:2.18,z:-2.88,zone:[-4.04,-1.22,-3.85,-1.27],axis:[.3,-1,.2],level:.46,phase:0,steady:true,tint:[.55,.74,.92]})
   ]};
 }
 function thresholdStock(quality){
  const faces=[];shell(D.fresh(0),(c,v,k)=>faces.push([c,v,k]),quality);return faces;
 }
 return Object.freeze({fixedBase,fixedDynamic,mesh,at,thresholdStock});
})(PromptFloor,PromptHorn,PrompterPitSpace);
