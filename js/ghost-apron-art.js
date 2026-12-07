/* Original stage carpentry and prop rooms, with real portal sightlines. */
"use strict";
const GhostApronArt=((M,D,A,T,R,S,F,C)=>{
 const {tone,box}=M, P=(x,y,z)=>[x,y,z],as=p=>[p.x,p.y,p.z],obj=p=>({x:p[0],y:p[1],z:p[2]}),
 ink={cloth:[.335,.124,.137],wall:[.223,.245,.245],pin:[.558,.439,.274],wax:[.661,.586,.397],
  night:[.047,.053,.068],light:[.74,.53,.29],lead:[.362,.407,.441],red:[.297,.141,.151],paper:[.656,.584,.409]};
 const scale=(a,k)=>a.map(v=>v*k);
 const face=(q,c,z,x,X,y,Y,tag)=>q(c,[P(x,y,z),P(X,y,z),P(X,Y,z),P(x,Y,z)],tag);
 const side=(q,c,x,z,Z,y,Y,tag)=>q(c,[P(x,y,z),P(x,y,Z),P(x,Y,Z),P(x,Y,z)],tag);
 const floor=(q,c,y,x,X,z,Z,tag)=>q(c,[P(x,y,z),P(X,y,z),P(X,y,Z),P(x,y,Z)],tag);
 function sideGate(q,x,z,normal){
   const tag="side",w=.545,depth=.085;
   box(q,tone.edge,[x-depth,x+depth,z-w-.105,z-w,0,2.2],tag);
   box(q,tone.edge,[x-depth,x+depth,z+w,z+w+.105,0,2.2],tag);
   box(q,tone.oak,[x-depth-.014,x+depth+.014,z-w-.109,z+w+.109,2.17,2.33],tag);
   const a=x+normal*1.46;
   floor(q,ink.night,.011,Math.min(x,a),Math.max(x,a),z-w,z+w,tag);
   side(q,ink.night,a,z-w,z+w,0,2.26,tag);
   for(const k of [-1,1])face(q,scale(ink.wall,.46),z+w*k,Math.min(x,a),Math.max(x,a),0,2.19,tag);
   const n=-normal*.086;
   side(q,tone.wet,x+n,z-.21,z+.21,2.19,2.28,tag);
   const d=z+(normal>0?.064:-.064),u=x+n-normal*.001;
   side(q,tone.brass,u,z-.112,z+.112,2.228,2.242,tag);
   q(tone.brass,[P(u,2.235,d+normal*.048),P(u,2.260,d),P(u,2.219,d),P(u,2.219,d)],tag);
 }
 function wingGate(q,x,z,sign){
   const roomTag=sign>0?"north":"south",w=.49;
   for(const k of [-1,1])box(q,tone.edge,[x+k*w-.039,x+k*w+.039,z-.07,z+.07,0,2.21],roomTag);
   box(q,tone.edge,[x-w-.046,x+w+.046,z-.07,z+.07,2.10,2.23],roomTag);
   const v=z+sign*.95;
   floor(q,ink.night,.012,x-w,x+w,Math.min(v,z),Math.max(v,z),roomTag);
   face(q,ink.night,v,x-w,x+w,0,2.12,roomTag);
   for(const a of [-1,1])side(q,scale(ink.wall,.45),x+w*a,Math.min(v,z),Math.max(v,z),0,2.12,roomTag);
   face(q,tone.brass,z-sign*.071,x-.18,x+.18,2.144,2.173,roomTag);
 }
 function grain(q,d,z,x,X,y,Y,quality,tag){
   if(quality==="low")return;
   const n=quality==="high"?25:9;
   for(let i=0;i<n;i++){
    const k=y+.024+((i*53)%101)*.009*(Y-y),u=x+.019+((i*41)%89)*.01*(X-x),end=Math.min(X-.017,u+.071+(i%7)*.038);
    if(end>u)face(q,scale(d,.67+(i%5)*.16),z,u,end,k,k+.009,tag);
   }
 }
 function tile(q,x,X,z,Z){
   for(let j=0;j<15;j++){
    const u=z+(Z-z)*j/15,v=z+(Z-z)*(j+1)/15;
    for(let k=0;k<5;k++){
     const a=x+(X-x)*k/5,b=x+(X-x)*(k+1)/5;
     floor(q,scale(tone.pine,.78+((j*11+k*29)%41)*.012),.008,a+.010,b-.01,u+.009,v-.01,"floor");
    }
   }
 }
 function cuts(q,profile,at,c=tone.brass,tag="fixture"){
   const [x,y,z]=at;
   for(const k of profile.lugs){const u=x+k*4;face(q,c,z,u-.011,u+.011,y-.024,y+.028,tag);}
 }
 function shadow(q,x,X,z,Z){
  for(let i=0;i<4;i++){
   const u=i*.047,col=scale(tone.wet,.95-i*.10);
   floor(q,col,.010+i*.0008,x-.051+u,X+.131-u,z-.099+u,Z+.16-u,"floor");
  }
 }
 function wallWorn(q,c,z,x,X,y,Y,quality,tag){
  if(quality==="low")return;
  const n=quality==="high"?42:16;
  for(let j=0;j<n;j++){
   const u=x+.031+(j*51%102)*.009*(X-x),v=Math.min(X-.01,u+.03+(j%6)*.032);
   const a=y+.036+j*37%91*.01*(Y-y),b=Math.min(Y-.01,a+.011+(j%4)*.012);
   if(v<=u||b<=a)continue;
   q(scale(c,.78+(j%9)*.037),[P(u,a,z),P(v,a+.002,z),P(v-.013,b,z),P(u+.011,b,z)],tag);
  }
 }
 function latchBoard(w,q,quality){
   const {x,y,z}=D.lev.body;
   shadow(q,x-.43,x+.48,z-.085,z+.084);
   box(q,tone.oak,[x-.43,x+.48,z-.085,z+.084,.02,1.58],"fixture");
   box(q,tone.pine,[x-.449,x+.50,z-.095,z+.075,1.50,1.61],"fixture");
   face(q,tone.wet,z+.089,x-.15,x+.37,1.105,1.477,"fixture");
   const ends=[P(x+.040,1.33,z+.152),P(x+.284,w.pulled?1.207:1.454,z+.152)];
   const [a,b]=ends;
   q(tone.brass,[P(a[0],a[1]-.022,a[2]),P(b[0],b[1]-.022,b[2]),P(b[0],b[1]+.022,b[2]),P(a[0],a[1]+.022,a[2])],"fixture");
   box(q,tone.iron,[b[0]-.058,b[0]+.061,b[2]-.041,b[2]+.035,b[1]-.037,b[1]+.035],"fixture");
   face(q,tone.edge,z+.092,x-.362,x-.087,1.31,1.453,"fixture");
   cuts(q,w.case.grain,[x-.225,1.382,z+.094],tone.wet);
   // A carved scene: diagonal drift tracks from the guides to a small
   // upright door mark. It remains readable even in the low preset.
   for(let i=0;i<5;i++){
    const u=x-.36+i*.079,h=.95+i*.011;
    q(scale(tone.brass,.81),[P(u,h,z+.087),P(u+.052,h+.067,z+.087),P(u+.061,h+.065,z+.087),P(u+.008,h,z+.087)],"fixture");
   }
   grain(q,tone.oak,z+.087,x-.40,x+.43,.06,1.0,quality,"fixture");
 }
 function rack(w,q,quality){
   const {x,z}=C.rack;
   shadow(q,x-.23,x+.22,z-.45,z-.19);
   box(q,tone.pine,[x-.23,x+.22,z-.45,z-.19,.02,1.12],"fixture");
   box(q,tone.edge,[x-.33,x+.31,z-.5,z-.20,1.103,1.162],"fixture");
   face(q,tone.brass,z-.189,x-.15,x+.15,.778,.878,"fixture");
   cuts(q,w.case.grain,[x,.828,z-.188],tone.wet);
   if(!w.case.held&&!w.case.chosen&&!w.case.t.read){
    box(q,tone.brass,[x-.115,x+.126,z-.421,z-.208,1.16,1.237],"fixture");
    floor(q,tone.wet,1.238,x-.097,x+.098,z-.379,z-.21,"fixture");
    for(const k of w.case.grain.lugs)floor(q,tone.brass,1.24,x+k*4-.01,x+k*4+.01,z-.373,z-.24,"fixture");
   }
   grain(q,tone.edge,z-.189,x-.209,x+.205,.04,.74,quality,"fixture");
 }
 function apron(w,q,quality){
   M.stage(w.case.t,quality,q);
   const {x0,x1,z0,z1}=F.bounds;
   for(const b of F.solids.slice(5,9))shadow(q,...b);
   for(const [i,[x,X,z,Z]] of F.solids.slice(5,9).entries()){
    const paint=i%2?ink.wall:tone.oak;
    box(q,scale(paint,1.16),[x-.016,X+.017,z-.012,Z+.018,1.76,1.835],"fixture");
    box(q,scale(paint,.81),[x-.011,X+.014,z-.011,Z+.011,.009,.106],"fixture");
    for(const b of [x+.029,X-.043])box(q,scale(tone.iron,.72),[b,b+.025,z-.021,z-.003,.11,1.734],"fixture");
    grain(q,paint,z-.017,x+.03,X-.034,.16,1.72,quality,"fixture");
   }
   const sw=w0=>{
    const {x,z}=w0.p;
    side(q,ink.wall,x,z0,z-.553,0,2.76,"side");side(q,ink.wall,x,z+.553,z1,0,2.76,"side");
    side(q,ink.wall,x,z-.55,z+.55,2.23,2.76,"side");
    sideGate(q,x,z,Math.sign(x));
   };D.stable.forEach(sw);
   const rear=R.rig(T.threshold.apron2,0),h=rear.anchor.z;
   face(q,scale(ink.wall,.89),h,x0,-2.14,0,2.78,"south");
   face(q,scale(ink.wall,.89),h,.69,x1,0,2.78,"south");
   face(q,scale(ink.wall,.82),h,-2.14,.69,2.21,2.79,"south");
   face(q,scale(ink.wall,.89),h,-1.561,-1.514,0,2.21,"south");
   const north=T.threshold.apron0.z;
   face(q,scale(ink.wall,.90),north,x0,x1,2.21,2.79,"north");
   face(q,scale(ink.wall,.76),north,-1.131,-1.041,0,2.20,"north");
   face(q,scale(ink.wall,.76),north,2.519,2.534,0,2.20,"north");
   for(const [i,[x,X]] of [[-3.77,-2.27],[-.93,1.43],[2.63,4.02]].entries()){
    const h=.42+i*.15;
    wallWorn(q,ink.wall,north-.085,x,X,.06,2.07,quality,"north");
    for(let j=0;j<22;j++){
      const δ=(X-x)/22,u=x+j*δ,b=2.0+Math.sin(Math.PI*j/21)*.36,c=scale(ink.cloth,.59+(Math.sin(j*.82)*.5+.5)*.43);
      q(c,[P(u,b,north-.136),P(u+δ,b+.022,north-.136),P(u+δ,2.695,north-.132),P(u,2.695,north-.132)],"north");
    }
    face(q,tone.edge,north-.156,x,X,2.68,2.714,"north");
    if(quality!=="low")grain(q,ink.wall,north-.087,x,X,h,1.90,quality,"north");
   }
   if(quality!=="low")for(let j=0;j<(quality==="high"?43:15);j++){
    const x=-3.92+(j*199%768)*.01,z=-1.029+(j*73%302)*.01,s=.016+(j%8)*.012;
    floor(q,scale(j%4===0?ink.red:tone.wet,.72+(j%3)*.21),.011,x,x+s,z,z+s*.64,"floor");
   }
   // Native device uses physical fixtures rather than screen-space halos.
   for(const [x,z] of [[-2.65,-1.28],[2.53,1.33]]){
    const st=[P(x-.20,2.47,z-.15),P(x+.20,2.47,z-.15),P(x+.20,2.47,z+.15),P(x-.20,2.47,z+.15)];
    const hood=[P(x-.087,2.54,z-.06),P(x+.087,2.54,z-.06),P(x+.087,2.54,z+.06),P(x-.087,2.54,z+.06)];
    for(let j=0;j<4;j++)q(scale(tone.iron,.89+j*.10),[st[j],st[(j+1)%4],hood[(j+1)%4],hood[j]],"light");
    box(q,tone.iron,[x-.024,x+.024,z-.023,z+.023,2.49,2.86],"light");
    box(q,tone.edge,[x-.15,x+.15,z-.10,z+.10,2.44,2.51],"light");
    box(q,ink.light,[x-.095,x+.095,z-.066,z+.066,2.423,2.451],"light");
   }
   floor(q,ink.night,2.87,x0,x1,z0,z1,"roof");
   rack(w,q,quality);latchBoard(w,q,quality);
 }
 function wing(w,q,quality){
   const id=w.where,b=D.wingBounds, y=2.67,dark=scale(ink.wall,.75);
   face(q,ink.night,b.z1,b.x0,b.x1,2.62,2.65,"north");
   q(tone.wet,[P(b.x0,0,b.z0),P(b.x1,0,b.z0),P(b.x1,0,b.z1),P(b.x0,0,b.z1)],"ground base");
   tile(q,b.x0,b.x1,b.z0,b.z1);
   floor(q,ink.night,2.73,b.x0,b.x1,b.z0,b.z1,"roof");
   for(const e of D.wingProps){
    let x=e.p.x,sign=Math.sign(e.p.z),z=sign*b.z1,tag=sign<0?"south":"north";
    face(q,dark,z,b.x0,x-.49,0,y,tag);face(q,dark,z,x+.49,b.x1,0,y,tag);
    face(q,dark,z,x-.49,x+.49,2.13,y,tag);wingGate(q,x,z,sign);
    for(const [u,U] of [[b.x0,x-.54],[x+.54,b.x1]]){
     const dz=z-sign*.008;
     face(q,scale(tone.pine,.92),dz,u,U,.022,.14,tag);
     for(const k of [.31,.66,1.6])face(q,scale(ink.wall,.67),dz,u,U,k,k+.012,tag);
     wallWorn(q,dark,dz-sign*.001,u,U,.145,2.56,quality,tag);
    }
   }
   side(q,dark,b.x0,b.z0,b.z1,0,y,"side");
   if(id==="callroom"&&w.case.t.read){
    const x=b.x1,z=D.maskDoor.p.z;
    side(q,ink.wall,x,b.z0,z-.553,0,y,"side");
    side(q,ink.wall,x,z+.553,b.z1,0,y,"side");
    side(q,ink.wall,x,z-.55,z+.55,2.23,y,"side");
    sideGate(q,x,z,1);
   }else side(q,ink.wall,b.x1,b.z0,b.z1,0,y,"side");
   for(const [i,b] of D.wingMass[id].entries()){
    const [x,X,z,Z]=b,h=id==="storage"?1.27:id==="stagewing"?1.76:i===0?1.31:1.01;
    shadow(q,x,X,z,Z);box(q,tone.pine,[x,X,z,Z,0,h],"fixture");
    for(const f of [.11,.75])box(q,tone.edge,[x-.01,X+.01,z-.015,Z+.012,h*f,h*f+.094],"fixture");
    for(const p of [x+.08,X-.12])face(q,tone.iron,z-.02,p,p+.05,.06,h-.06,"fixture");
    grain(q,tone.edge,z-.015,x+.016,X-.013,.11,h-.01,quality,"fixture");
   }
   if(id==="callroom"){
    const p=C.tray,x=p.x,z=p.z+.36;
    box(q,tone.edge,[x-.20,x+.225,z-.13,z+.18,.926,1.026],"fixture");
    floor(q,tone.wet,1.028,x-.171,x+.18,z-.121,z+.16,"fixture");
    if(!w.case.t.read){
     const c=w.case.chosen?ink.paper:scale(ink.paper,.43),s=z+.01;
     floor(q,c,1.036,x-.121,x+.138,s-.083,s+.095,"fixture");
     for(let j=0;j<4;j++)floor(q,tone.pine,1.038,x-.093,x+.096-j*.020,s-.049+j*.032,s-.044+j*.032,"fixture");
    }
   }
   if(id==="stagewing"){
    for(let i=0;i<14;i++){
     const z=-.687+i*.119,c=scale(ink.cloth,.53+(Math.sin(i*1.263)*.5+.5)*.5);
     side(q,c,b.x1-.093,z,z+.115,.34+Math.sin(i)*.04,2.52,"fixture");
    }
   }
   if(id==="storage"){
    for(let j=0;j<6;j++){
     const x=-1.94+j*.199,h=.58+(j%3)*.24;
     box(q,scale(ink.lead,.54+j*.08),[x,x+.14,.25,.734,1.272,1.272+h],"fixture");
    }
   }
   // Lamp in its own coordinates; never carries the borrowed room lighting.
   box(q,tone.iron,[.047,.073,-.17,-.149,2.41,2.705],"light");
   box(q,tone.edge,[-.09,.20,-.267,-.053,2.35,2.413],"light");
   box(q,ink.light,[-.038,.156,-.226,-.091,2.326,2.35],"light");
 }
 function shell(w,q,quality){if(w.where==="apron")apron(w,q,quality);else wing(w,q,quality);}
 const stock=new Map(),fake={case:{t:{read:false},chosen:false}};
 function stockFaces(where,quality){
   const id=where+":"+quality;if(stock.has(id))return stock.get(id);
   const out=[];wing({...fake,where},(c,v,k)=>{
    if(k!=="south"&&k!=="roof"&&k!=="light")out.push({c,v:v.map(obj)});
   },quality);stock.set(id,out);return out;
 }
 function project(p,w){
   const backward=w.rear===true;
   const floorLook=w.where==="apron"&&w.rear==="floor",y=floorLook?1.62:2.41,
    z=floorLook?-.73:backward?5.50:-5.50,dir=backward?-1:1,
    s=floorLook?.96:.224,c=floorLook?.28:.975,
    q=(p[2]-z)*dir,dy=p[1]-y,up=-s*dy+c*q,v=c*dy+s*q;
   return {x:640+dir*p[0]*600/up,y:324-v*600/up,d:up};
 }
 function nearClip(v,w){
  let output=[];
  for(const [i,b] of v.entries()){
   const a=v[(i+v.length-1)%v.length],da=project(a,w).d,db=project(b,w).d,cut=.48;
   if((da>=cut)!==(db>=cut)){const t=(cut-da)/(db-da);output.push(a.map((k,j)=>k+(b[j]-k)*t));}
   if(db>=cut)output.push(b);
  }
  return output;
 }
 const at=(p,w)=>{const a=project(as(p),w);return [a.x,a.y,a.d];};
 const luminance=(v,d)=>d.map(c=>Math.min(255,Math.round(c*v)));
 function fixed(w,quality,kind="art"){
   const bg=[],fg=[],grounds=[],floors=[],vis=w.rear===true?"north":"south";
   const poly=(c,v,k,palette)=>{
    if(k==="roof"||k===vis||w.where==="apron"&&k==="registered obstacle"&&v.every(p=>w.rear===true?p[2]>1.98:p[2]<-2.99))return;
    const points=nearClip(v,w).map(p=>project(p,w));if(points.length<3)return;
    const depth=points.reduce((n,p)=>n+p.d,0)/points.length;
    const col=luminance(w.where==="apron"?(310-depth*4.5):(334-depth*4.4),c);
    const paint="rgb("+col.join(" ")+")",seal=palette?' stroke="'+paint+'" stroke-width=".28" stroke-linejoin="round"':"";
    const html='<polygon fill="'+paint+'"'+seal+' points="'+points.map(p=>p.x.toFixed(1)+","+p.y.toFixed(1)).join(" ")+'"/>';
    const a=k==="ground base"?grounds:k==="floor"?floors:k==="north"||k==="south"||k==="side"?bg:fg;
    a.push({depth,html});
   };
   shell(w,poly,quality);
   if(w.where==="apron"&&w.rear!=="floor"){
    const eye=obj([0,2.41,w.rear===true?5.50:-5.50]);
    for(const k of [0,1,2]){
     const cap=A.own(k),z=cap.forward.z;
     if(w.rear===true ? z>0 : z<0)continue;
     const slot=S.jamb(cap,R.width-.020,2.17).map(as);
     poly(scale(ink.night,.55),slot,"northvisible");
     for(const f of A.surfaces(w.case.t,k,eye,stockFaces(w.case.t.order[k],quality)))poly(f.c,f.v.map(as),"northvisible");
    }
    M.moving(w.case.t,(c,v,k)=>{
     // The opposite wall appears on the reverse camera only. Operable
     // leaf decals and edges still go through the same leaf transform.
     if(vis==="south"&&v.every(p=>p[2]<-2.11)||vis==="north"&&v.every(p=>p[2]>1.01))return;
     poly(c,v,k);
    },quality,w.case.order);
   }
   const ordered=a=>a.sort((a,b)=>b.depth-a.depth).map(v=>v.html).join("");
   const roomMark=w.where==="apron"&&w.rear==="floor"?'<rect width="1280" height="720" fill="#111314" opacity=".22"/>':"";
   return ordered(grounds)+ordered(floors)+ordered(bg)+ordered(fg)+roomMark;
 }
 function triangles(poly,add){
  if(poly.some(v=>!v.every(Number.isFinite)))return;
  for(let i=1;i+1<poly.length;i++)add(poly[0],poly[i],poly[i+1]);
 }
 function mesh(quality){
  const lights=[DreamPracticalLight.config({x:-2.65,y:2.45,z:-1.28,zone:[-3.93,-.41,-3.84,1.17],axis:[.15,-1,.22],level:.72,phase:.54,tint:[1,.70,.43]}),
     DreamPracticalLight.config({x:2.53,y:2.45,z:1.33,zone:[-.11,4.07,-1.08,3.36],axis:[-.14,-1,-.17],level:.61,steady:true,phase:0,tint:[.60,.77,.91]})],
   wingLamp=[DreamPracticalLight.config({x:.06,y:2.37,z:-.16,zone:[-2.53,2.53,-2.86,2.86],axis:[.14,-1,.02],level:.72,phase:.9,tint:[.99,.73,.46]})];
  return {layout:[{...F.bounds,room:"apron"}],floor:(x,z)=>"apron",sky:ink.night,noBellFixtures:true,
   carriedLamp:"torch",lampFootprint:(x,z,w)=>{const p={x,y:0,z};return D.clear(w,p,p,.083);},
   lampBoxes:F.torchBaffles,lampBoxesActive:w=>w.where==="apron",
   practicals:lights,activePracticals:w=>w.where==="apron"?lights:wingLamp,
   signature:w=>[w.where,w.case.t.read,+w.case.chosen,+w.case.held,+w.pulled,
       ...w.case.t.order,...w.case.t.pegs.map(p=>+!!p.turn)].join("/"),
   buildMesh(w){
    const p=[],color=[],put=(c,v,tag,palette)=>{
     if(palette?.length===v.length){
      for(let i=1;i+1<v.length;i++)for(const j of [0,i,i+1]){p.push(...v[j]);color.push(...palette[j]);}
     }else triangles(v,(...a)=>{for(const q of a){p.push(...q);color.push(...c);}});
    };
    shell(w,put,quality);
    if(w.where==="apron")for(let i=0;i<3;i++)for(const f of A.native(w.case.t,i,stockFaces(w.case.t.order[i],quality)))put(f.c,f.v.map(as));
    return {pos:new Float32Array(p),color:new Float32Array(color)};
   },
   dynamicQuads:490,dynamicSignature:w=>[w.where,...w.case.t.pegs.map(p=>Math.round(p.phase*1000)),w.case.t.anchored].join("/"),
   dynamic(w,q){if(w.where==="apron")M.moving(w.case.t,(c,v)=>q(c,...v),quality,w.case.order);}
  };
 }
 return Object.freeze({at,fixed,mesh});
})(ApronMesh,ApronPlay,ApronAdjacent,ApronTravel,ApronPortal,ThresholdSlice,ApronCollider,ApronCase);
