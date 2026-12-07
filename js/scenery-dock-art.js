/* A single stage plan drives the section drawing and the native mesh.
 * Texture detail is geometry/sampling, not a picture pasted over the clues. */
"use strict";
const SceneryDockArt=((D,Prop)=>{
 const C={rim:[.37,.265,.184],plank:[.266,.218,.177],brick:[.218,.254,.256],
  metal:[.199,.224,.217],rust:[.347,.167,.113],brass:[.692,.510,.281],
  wax:[.779,.664,.462],black:[.081,.089,.102],fog:[.22,.299,.327],
  lens:[.886,.604,.339],ink:[.158,.084,.061],paint:[.217,.336,.316]};
 const mul=(c,k)=>c.map(v=>Math.max(0,Math.min(1,v*k))),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const qh=(q,c,y,x0,x1,z0,z1,tag)=>q(c,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],tag);
 const qw=(q,c,z,x0,x1,y0,y1,tag)=>q(c,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],tag);
 const qs=(q,c,x,y0,y1,z0,z1,tag)=>q(c,[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],tag);
 function box(q,c,x0,x1,y0,y1,z0,z1,tag){
   qh(q,mul(c,1.13),y1,x0,x1,z0,z1,tag);
   qw(q,mul(c,.83),z0,x0,x1,y0,y1,tag);qw(q,c,z1,x0,x1,y0,y1,tag);
   qs(q,mul(c,.72),x0,y0,y1,z0,z1,tag);qs(q,mul(c,.68),x1,y0,y1,z0,z1,tag);
 }
 const board=(q,c,g)=>box(q,c,g.x0,g.x1,0,g.height,g.z0,g.z1);
 function glyph(q,c,id,x,y,z,scale,tag){
   let lines;
   if(id==="seam")lines=[[[-.76,-.58],[-.26,.56]],[[-.26,.56],[.78,.08]],[[.78,.08],[.4,-.59]],[[-.76,-.58],[.4,-.59]]];
   else if(id==="stitch")lines=[[[-.74,-.6],[.72,.6]],[[-.72,.59],[.74,-.58]],[[0,-.8],[0,.8]]];
   else lines=[[[-.71,.62],[-.04,.05]],[[-.04,.05],[.3,.37]],[[.3,.37],[.71,-.58]]];
   for(const [[a,b],[e,f]] of lines){
     const dx=e-a,dy=f-b,n=Math.hypot(dx,dy),w=.085,p=(u,v)=>[x+u*scale,y+v*scale,z];
     const u=dy/n*w,v=-dx/n*w;
     q(c,[p(a+u,b+v),p(e+u,f+v),p(e-u,f-v),p(a-u,b-v)],tag);
   }
 }
 function portal(q,p,far){
   const turn=far?-1:1,x=p.x,z=p.z,h=2.40;
   qw(q,far?[.097,.115,.126]:[.115,.101,.083],z-.17*turn,x-.59,x+.59,.004,h,"opening");
   qh(q,far?[.161,.202,.217]:[.193,.151,.119],.008,x-.55,x+.55,z-.183*turn,z+.094*turn,"opening");
   for(const s of [-1,1]){
     const k=x+.614*s;
     box(q,C.black,k-.079,k+.079,0,h,z-.07,z+.069,far?"back-portal":"entry-portal");
     box(q,C.rim,k-.037,k+.037,.020,h,z-.081,z+.078,far?"back-portal":"entry-portal");
   }
   box(q,C.rim,x-.677,x+.677,h-.106,h+.062,z-.081,z+.080,far?"back-portal":"entry-portal");
   qh(q,mul(C.metal,1.24),.02,x-.55,x+.55,z-.098,z+.10,"ground");
   for(const s of [-1,1])qw(q,C.brass,z+.006*turn,x+s*.615-.02,x+s*.615+.02,.38,.44,far?"back-portal":"entry-portal");
 }
 function flooring(q,quality){
   const b=D.bounds,w=b.z1-b.z0;
   qh(q,mul(C.plank,.72),-.003,b.x0,b.x1,b.z0,b.z1,"ground");
   // Colour ratios and seam rhythm were sampled from CC0 Old Wood Floor.
   const heights=[.88,1.04,.97,.81,1.01,1.15,.86,1.06,.96];
   for(let row=0;row<22;row++){
     const z=b.z0+row*w/22,Z=b.z0+(row+1)*w/22;
     for(let j=0;j<3;j++){
       const offset=j===0?0:j===1?1.62+(row*17%19)*.035:3.63+(row*22%27)*.035,
         end=j===0?1.62+(row*17%19)*.035:j===1?3.63+(row*22%27)*.035:5.8;
       const x=b.x0+offset,X=b.x0+end,color=mul(C.plank,heights[(row+j*3)%heights.length]*.97);
       qh(q,color,.002,x+.009,X-.009,z+.006,Z-.009,"ground");
       if(quality!=="low")for(let k=0;k<(quality==="high"?3:1);k++){
         const zz=z+.035+k*.052,j0=x+.08+((row+13)*k*71%35)*.019;
         qh(q,mul(color,k&1?1.21:.75),.003,j0,Math.min(X-.018,j0+.34+k*.125),zz,zz+.0038,"ground");
       }
     }
   }
   // Only under the loaded caster wheels, not all across the room.
   for(const z of [D.rail.z-.236,D.rail.z+.238]){
     qh(q,C.black,.010,-.102,2.422,z-.047,z+.049,"ground");
     qh(q,C.metal,.018,-.09,2.40,z-.026,z+.026,"ground");
     qh(q,mul(C.metal,1.29),.021,-.09,2.40,z-.014,z-.006,"ground");
     for(let j=0;j<9;j++){
       const x=.02+j*.27;
       qh(q,mul(C.rim,.72),.014,x-.026,x+.026,z-.082,z+.082,"ground");
     }
   }
   for(const x of D.stops){
     qh(q,C.brass,.010,x-.019,x+.020,D.rail.z-.402,D.rail.z-.279,"ground");
     qh(q,C.brass,.011,x-.020,x+.019,D.rail.z+.280,D.rail.z+.391,"ground");
   }
   if(quality!=="low")for(let i=0;i<(quality==="high"?31:12);i++){
     const t=i*.618033%1,a=i*7%23,x=-.86+1.16*t,z=1.35+.025*a,dx=.012+i%5*.009,dz=.014+i%3*.01;
     q(C.rust,[[x,.008,z],[x+dx,.008,z+.004],[x+dx*.6,.008,z+dz],[x-.007,.008,z+dz*.61]],"ground");
   }
 }
 function shell(t,q,quality){
   const b=D.bounds,H=D.maxY,z=D.wall+.006;
   flooring(q,quality);
   qs(q,C.brick,b.x0,0,H,b.z0,b.z1,"left-wall");
   if(t.s.kept){
     const {z}=D.fly;
     qs(q,mul(C.brick,.79),b.x1,0,H,b.z0,z-.51,"cut");
     qs(q,mul(C.brick,.79),b.x1,0,H,z+.51,b.z1,"cut");
     qs(q,mul(C.brick,.79),b.x1,2.19,H,z-.51,z+.51,"cut");
     // In the room cutaway, these are the retained right-hand wall pieces.
     // They surround the frame but stop well short of the open front section.
     box(q,mul(C.brick,.79),b.x1-.014,b.x1+.079,0,2.52,z-.98,z-.589,"fly-wall");
     box(q,mul(C.brick,.77),b.x1-.017,b.x1+.079,0,2.52,z+.588,z+1.14,"fly-wall");
     box(q,mul(C.brick,.83),b.x1-.016,b.x1+.080,2.28,2.52,z-.59,z+.59,"fly-wall");
     for(const h of [.21,.67,1.13,1.58,2.06,2.42]){
      qs(q,mul(C.brick,.58),b.x1-.019,z-.967,z-.593,h,h+.013,"fly-wall");
      qs(q,mul(C.brick,.58),b.x1-.023,z+.59,z+1.13,h,h+.013,"fly-wall");
     }
     // Through-view stock is added by the renderer, after the load-bearing shell.
     for(const s of [-1,1])box(q,C.rim,b.x1-.074,b.x1+.046,0,2.21,z+s*.53-.056,z+s*.53+.055);
     box(q,C.rim,b.x1-.074,b.x1+.046,2.17,2.29,z-.589,z+.587);
     qh(q,C.metal,.017,b.x1-.129,b.x1+.25,z-.50,z+.50,"ground");
   }else qs(q,mul(C.brick,.79),b.x1,0,H,b.z0,b.z1,"cut");
   qh(q,mul(C.brick,.40),H,b.x0,b.x1,b.z0,b.z1,"cut");
   const [a,f]=D.exits;
   for(const [p,side] of [[a,"cut"],[f,"back-wall"]]){
     const zz=p===f?z:b.z0;
     qw(q,mul(C.brick,.90),zz,b.x0,p.x-.607,0,H,side);
     qw(q,C.brick,zz,p.x+.607,b.x1,0,H,side);
     qw(q,mul(C.brick,.88),zz,p.x-.61,p.x+.61,2.43,H,side);
   }
   for(let j=0;j<6;j++){
     const y=.18+j*.425;
     qw(q,mul(C.brick,.64),z-.005,-1.48,2.89,y,y+.014,"back-wall");
     qs(q,mul(C.brick,.63),b.x0+.004,y,y+.013,b.z0+.06,b.z1,"left-wall");
     if(quality!=="low")for(let i=0;i<12;i++){
       const x=-1.464+i*.353+(j&1)*.14;
       qw(q,mul(C.brick,.67),z-.006,x,x+.012,y-.409,y,"back-wall");
       const m=i*.47+(j%2)*.22-3.10;
       qs(q,mul(C.brick,.70),b.x0+.006,y-.409,y,m,m+.01,"left-wall");
     }
   }
   if(quality==="high")for(let i=0;i<84;i++){
     const x=-1.46+(i*31%97)/23,y=.25+(i*19%173)*.013;
     qw(q,mul(C.brick,.82+i%6*.061),z-.009,x,x+.025+i%5*.016,y,y+.003+i%3*.005,"back-wall");
   }
   D.fixed.slice(0,-1).forEach((g,i)=>{
     board(q,[C.paint,C.rim,C.plank,C.metal][i],g);
     if(i===0){
       for(const k of [.12,.29,1.94,2.16])qw(q,C.rim,g.z1+.004,g.x0+.017,g.x1-.018,k,k+.039);
       for(let j=0;j<(quality==="high"?25:quality==="medium"?12:4);j++){
         const x=g.x0+.029+j*17%47*.011,y=.156+j*19%89*.021;
         qw(q,mul(C.paint,.70+j%7*.11),g.z1+.006,x,x+.009,y,y+.12);
       }
     }else if(i===2){
       box(q,C.rim,g.x0-.028,g.x1+.034,g.height-.083,g.height+.004,g.z0-.024,g.z1+.024);
       for(const x of [-.38,.13,.58])box(q,mul(C.plank,.78),x-.081,x+.10,g.height+.004,g.height+.041,g.z0+.087,g.z1-.062);
     }
   });
   Prop.staticDressing(D.fixed,q,quality);
   portal(q,a,false);portal(q,f,true);
   box(q,C.black,-.82,2.77,.84,1.53,D.wall-.064,D.wall+.001,"back-wall");
   for(const y of [.873,1.461,1.515])qw(q,C.rim,D.wall-.067,-.808,2.761,y,y+.021,"back-wall");
   for(const u of D.holders){
     for(const s of [-1,1])qw(q,mul(C.rim,1.12),D.wall-.070,u.x+s*.254-.013,u.x+s*.254+.013,.902,1.446,"back-wall");
   }
   const l=D.lamp,p=D.switcher;
   box(q,C.metal,l.x-.097,l.x+.098,1.07,1.78,l.z-.091,l.z+.093);
   box(q,C.rim,l.x-.206,l.x+.204,1.77,2.10,l.z-.156,l.z+.037);
   box(q,C.metal,l.x-.161,l.x+.160,1.799,2.083,l.z-.185,l.z-.146);
   box(q,C.brass,l.x-.116,l.x+.114,1.817,2.041,l.z+.028,l.z+.091);
   qw(q,C.wax,l.z-.189,l.x-.142,l.x+.141,1.871,2.021);
   glyph(q,C.ink,t.s.e.proof,l.x,1.945,l.z-.192,.077);
   box(q,C.black,p.x-.078,p.x+.082,p.y-.084,p.y+.078,p.z+.005,p.z+.051);
   qw(q,C.brass,p.z+.001,p.x-.049,p.x+.049,p.y-.018,p.y+.023);
   // Old tie line and pulley on a wall bracket, not a floating decoration.
   qs(q,mul(C.rim,1.25),b.x0+.038,2.12,2.18,-.10,1.86,"left-wall");
   for(const k of [.54,1.66]){
     box(q,C.metal,b.x0+.004,b.x0+.090,1.95,2.24,k-.035,k+.039,"left-wall");
     qs(q,C.wax,b.x0+.095,.56,2.06,k-.008,k+.008,"left-wall");
   }
 }
 const panelSegments=(x,a,y0,y1)=>[
   [x-.397,a.x-.091,y0,y1],[a.x+.091,x+.397,y0,y1],
   [a.x-.091,a.x+.091,y0,a.y-.1175],[a.x-.091,a.x+.091,a.y+.1175,y1]
 ];
 function flat(t,q,quality){
   const x=t.s.x,z=D.rail.z,mid=D.panel.z,y=D.panel.bottom,Y=y+D.panel.height,
    cut={x:x+D.aperture.x,y:D.aperture.y};
   qh(q,mul(C.plank,.56),.009,x-.447,x+.434,z-.347,z+.333,"ground");
   box(q,C.rim,x-.402,x+.402,.102,.22,z-.307,z+.308);
   for(const az of [z-.307,z+.294])qw(q,mul(C.rim,1.32),az,x-.382,x+.38,.174,.196);
   for(const dx of [-.288,.290])for(const rz of [z-.237,z+.239]){
     const r=.059,wh=x+dx,theta=t.s.x/.059,xy=(a)=>[wh+Math.cos(a)*r,r+.018+Math.sin(a)*r];
     for(let j=0;j<6;j++){
       const a=xy(j*Math.PI/3+theta),b=xy((j+1)*Math.PI/3+theta),w=.036;
       q(mul(C.black,1+j%3*.095),[[a[0],a[1],rz-w],[b[0],b[1],rz-w],[b[0],b[1],rz+w],[a[0],a[1],rz+w]]);

     }
     qw(q,C.metal,rz-.038,wh-.043,wh+.043,.040,.117);
     qw(q,C.brass,rz-.039,wh-.012,wh+.012,.061,.096);
   }
   for(const s of [-1,1]){
     const end=x+s*.383;
     box(q,C.rim,end-.012,end+.012,.218,Y,mid-.087,mid+.084);
     box(q,C.brass,end-.018,end+.018,1.16,1.33,mid-.131,mid-.085);
   }
   for(const [left,right,bot,top] of panelSegments(x,cut,y,Y)){
     const color=left<x-.25?C.paint:mix(C.paint,C.plank,left>x? .47:.31);
     box(q,color,left,right,bot,top,mid-.024,mid+.026);
     for(let i=0;i<(quality==="high"?4:quality==="medium"?3:2);i++){
       const p=left+(right-left)*(i+.43)/(quality==="high"?4:quality==="medium"?3:2),
        w=.002+.003*i%3,len=.10+(i*17%8)*.08;
       qw(q,mix(color,i%3===0?C.wax:C.black,i%3===0?.30:.43),mid-.025,p,p+w,bot+.017,Math.min(top-.003,bot+.017+len));
     }
   }
   for(const u of [y+.015,Y-.046])qw(q,C.rim,mid-.029,x-.377,x+.379,u,u+.03);
   for(const s of [-1,1])qw(q,mul(C.brass,.66),mid-.031,cut.x+s*.095-.005,cut.x+s*.095+.005,cut.y-.117,cut.y+.117);
 }
 function light(t,q,quality){
   const p=D.project(t),l=D.lamp,z=D.wall-.071;
   qw(q,t.s.lit?C.lens:mul(C.rim,.68),l.z+.097,l.x-.090,l.x+.090,1.858,2.003);
   if(p){
     // Residual illumination from the hood is bounded by the stationary rack.
     // Push the true solid shadow slightly in front. The actual cutout adds
     // back the light, not a texture animation.
     qw(q,[.405,.317,.215],z,-.80,2.75,.899,1.453,"beam");
     const cut=(n,a,b)=>Math.max(a,Math.min(b,n));
     const projection=(poly,dz)=>poly.map(v=>[cut(v.x,-.799,2.749),cut(v.y,.901,1.452),z+dz]);
     q([.15,.128,.114],projection(p.shadow,-.002),"shadow");
     q([.80,.628,.347],projection(p.hole,-.004),"projection");
   }
   for(const [i,v] of D.holders.entries()){
     const m=t.s.e.order[i],light=D.illuminated(t,i),paper=i===t.s.e.answer,
       plate=light?C.wax:mul(C.brass,.63),zf=z-.010;
     if(!t.s.kept||!paper){
       qw(q,plate,zf,v.x-.103,v.x+.103,v.y-.109,v.y+.109,"plate");
       qw(q,mul(plate,.76),zf-.001,v.x-.093,v.x+.092,v.y-.103,v.y-.090,"plate");
       glyph(q,light&&paper?C.rust:C.ink,m,v.x,v.y+.018,zf-.003,.054,"plate");
       if(light&&paper){qw(q,C.rust,zf-.004,v.x-.027,v.x+.068,v.y-.066,v.y-.052,"plate");
         qw(q,C.rust,zf-.005,v.x+.041,v.x+.053,v.y-.065,v.y-.032,"plate");}
     }else qw(q,C.black,zf,v.x-.10,v.x+.1,v.y-.106,v.y+.106,"plate");
   }
 }
 const init=([x,y,z])=>[638+x*128+z*46,501+x*12-y*117-z*42];
 const at2=(p,y=p.y)=>init([p.x,y,p.z]);
 const poly=(v,c,ratio=1.27)=>'<polygon points="'+v.map(k=>init(k).map(n=>n.toFixed(1)).join(",")).join(" ")+'" fill="rgb('+mul(c,ratio).map(x=>Math.round(x*255)).join(" ")+')" />';
 const sheetCache=new Map();
 const order=vs=>vs.reduce((n,v)=>n+(.153*v[0]-.89*v[2]+.022*v[1]),0)/4;
 function fixed(t,view,quality){
   const k=[quality,t.s.e.proof,t.s.kept].join("/");let s=sheetCache.get(k);
   if(!s){
     const g=[],w=[],o=[];
     shell(t,(c,v,tag)=>{
       if(tag==="cut"||tag==="entry-portal"||tag==="opening"&&v[0][2]<0)return;
       const str=poly(v,c);
       if(tag==="ground")g.push(str);
       else if(["left-wall","back-wall","back-portal","opening"].includes(tag))w.push(str);
       else o.push([order(v),str]);
     },quality);
     s={ground:g.join(""),wall:w.join(""),objects:o};sheetCache.set(k,s);
   }
   const contents=[...s.objects],ground=[],lights=[];
   light(t,(c,v,tag)=>{const str=poly(v,c);if(tag)lights.push(str);else contents.push([order(v),str]);},quality);
   flat(t,(c,v,tag)=>{const str=poly(v,c);if(tag==="ground")ground.push(str);else contents.push([order(v),str]);},quality);
   Prop.hanging(t,(c,v)=>contents.push([order(v),poly(v,c)]));
   const p=at2(view,.022),head=at2(view,.26),entry=at2(D.exits[0],.008);
   const player='<ellipse cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" rx="17" ry="8" fill="#15171a" opacity=".68"/>'+
      '<path d="M'+p.map(n=>n.toFixed(1)).join(" ")+ ' L'+head.map(n=>n.toFixed(1)).join(" ")+'" stroke="#d5bd90" opacity=".52" stroke-width="3"/>';
   contents.push([.153*view.x-.89*view.z,player]);
   return s.wall+(t.s.kept?FlyThresholdArt.fixed("dock",quality,init):"")+lights.join("")+s.ground+ground.join("")+
    '<path d="M'+(entry[0]-62).toFixed(1)+' '+(entry[1]-15).toFixed(1)+'l104 24 20-11-104-24Z" fill="#317172" opacity=".25"/>'+
     contents.sort((a,b)=>a[0]-b[0]).map(v=>v[1]).join("");
 }
 function mesh(quality){
   const b=D.bounds,dynamic=s=>[s.s.x.toFixed(4),+s.s.lit,+s.s.kept,s.s.rag.toFixed(3)].join("/");
   return {layout:[{room:D.room,...b}],floor:(_s,x,z)=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1?D.room:null,
    noBellFixtures:true,sky:[.032,.038,.044],signature:s=>s.s.e.proof+"/"+s.s.kept,
    buildMesh(t){const pos=[],color=[];
      const add=(c,v)=>{for(const n of [0,1,2,0,2,3]){pos.push(...v[n]);color.push(...c);}};
      shell(t,add,quality);
      if(t.s.kept)FlyThresholdArt.native("dock",quality,add);
      return {pos:new Float32Array(pos),color:new Float32Array(color)};},
    dynamicQuads:128,dynamicSignature:dynamic,dynamic(t,quad){
      const draw=(c,v)=>quad(c,...v);light(t,draw,quality);flat(t,draw,quality);Prop.hanging(t,draw);
    },
    practicals:[
      DreamPracticalLight.config({x:-2.09,y:2.38,z:2.94,zone:[-2.89,-1.27,1.32,3.22],axis:[.06,-1,-.29],level:.56,phase:0,steady:true,tint:[.66,.85,1]}),
      DreamPracticalLight.config({x:-1.62,y:2.62,z:-2.12,zone:[-2.90,.24,-3.18,-.31],axis:[.16,-1,.08],level:.59,phase:.6,tint:[1,.79,.61]})
    ]};
 }
 function thresholdStock(tier){
  const faces=[];
  shell(D.fresh(0,{kept:true}),(c,v,k)=>{faces.push([c,v,k]);},tier);
  return faces;
 }
 return Object.freeze({at2,fixed,mesh,thresholdStock});
})(SceneryDock,SceneryDockDressingArt);
