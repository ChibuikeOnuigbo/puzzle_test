/* Geometry and inlaid lettering for the native Carrier Works. */
"use strict";
const NameSidingNativeArt=((M,S)=>{
 const iron=[.33,.375,.331],dark=[.218,.257,.222],brass=[.64,.508,.314],paper=[.72,.641,.489],
       ink=[.256,.209,.157],oak=[.382,.293,.207],wall=[.417,.441,.408],floor=[.314,.30,.273];
 const bright=[.91,.748,.446],rust=[.47,.283,.193],shade=(c,v)=>c.map(n=>n*v);
 const lights=Object.freeze([
   DreamPracticalLight.config({x:.16,y:2.45,z:-.04,zone:[-3,3,-3.45,1.44],tint:[1,.76,.52],level:.73,phase:1.1,steady:true}),
   DreamPracticalLight.config({x:.05,y:2.40,z:5.21,zone:[-3.28,3.28,2.3,6.78],tint:[.82,.92,.79],level:.68,phase:.8,steady:true}),
   DreamPracticalLight.config({x:-.20,y:2.50,z:9.46,zone:[-3,3,7.60,11.05],tint:[1,.67,.42],level:.7,phase:.5,steady:true})
 ]);
 const font={
   A:[2,5,7,5,5],B:[6,5,6,5,6],C:[3,4,4,4,3],D:[6,5,5,5,6],E:[7,4,6,4,7],F:[7,4,6,4,4],
   G:[3,4,5,5,3],H:[5,5,7,5,5],I:[7,2,2,2,7],J:[1,1,1,5,2],K:[5,5,6,5,5],L:[4,4,4,4,7],
   M:[5,7,7,5,5],N:[5,7,7,7,5],O:[2,5,5,5,2],P:[6,5,6,4,4],Q:[2,5,5,7,3],R:[6,5,6,5,5],
   S:[3,4,2,1,6],T:[7,2,2,2,2],U:[5,5,5,5,7],V:[5,5,5,5,2],W:[5,5,7,7,5],X:[5,5,2,5,5],Y:[5,5,2,2,2],Z:[7,1,2,4,7]
 };
 const glyphs=[
   [[-.50,-.12],[.50,-.12],[.50,.43],[-.50,.43],[-.50,-.12],[-.33,-.41],[-.04,-.52],[.27,-.40],[.33,-.12]],
   [[-.54,-.12],[.53,-.12],[.36,-.48],[-.33,-.48],[-.54,-.12],[0,-.12],[0,.44],[-.35,.44],[.36,.44]],
   [[0,.46],[0,-.51],[0,-.18],[.44,-.43],[0,-.18],[0,.12],[-.43,-.09],[0,.12],[0,.38],[.47,.13]],
   [[-.55,0],[-.31,-.27],[0,-.37],[.31,-.27],[.55,0],[.27,.25],[0,.35],[-.28,.27],[-.55,0],[0,0],[.16,-.13],[.16,.14],[0,.16],[0,0]],
   [[-.48,-.39],[.32,-.39],[.29,.17],[.14,.40],[-.24,.40],[-.48,.13],[-.48,-.39],[.32,-.39],[.53,-.17],[.37,.13],[.29,.17]],
   [[.06,-.48],[.06,.02],[.21,.34],[.46,.40],[.58,.16],[.44,-.01],[.06,.02],[-.35,.02],[-.40,.16]]
 ];
 function kit(quad){
   const front=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const flat=(c,x,z,X,Z,y)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   const side=(c,x,y,Y,z,Z)=>quad(c,[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]);
   function box(c,x,y,z,X,Y,Z){
     front(shade(c,.92),x,y,X,Y,z);front(shade(c,.77),x,y,X,Y,Z);
     side(shade(c,.80),x,y,Y,z,Z);side(shade(c,.91),X,y,Y,z,Z);
     flat(shade(c,1.12),x,z,X,Z,Y);flat(shade(c,.71),x,z,X,Z,y);
   }
   function stripe(c,x,z,X,Z,y,width=.012){
     const len=Math.hypot(X-x,Z-z)||1,nx=(Z-z)*width/len,nz=(x-X)*width/len;
     quad(c,[x-nx,y,z-nz],[X-nx,y,Z-nz],[X+nx,y,Z+nz],[x+nx,y,z+nz]);
   }
   function text(w,make,unit,color=ink){
      const letters=w.toUpperCase(),len=letters.length*4-1;
      for(let j=0;j<letters.length;j++){
        const rows=font[letters[j]]||[];
        for(let y=0;y<rows.length;y++)for(let x=0;x<3;x++){
           if(rows[y]&(4>>x)){const u=(j*4+x-len*.5)*unit,v=(y-2.5)*unit;make(color,u,v,u+unit*.8,v+unit*.8);}
        }
      }
   }
   const wordFront=(word,x,y,z,k,c)=>text(word,(cc,u,v,U,V)=>front(cc,x+u,y-V,x+U,y-v,z),k,c);
   const wordSide=(word,x,y,z,k,c,dir=1)=>text(word,(cc,u,v,U,V)=>side(cc,x,y-V,y-v,z+u*dir,z+U*dir),k,c);
   const wordFlat=(word,x,y,z,k,c)=>text(word,(cc,u,v,U,V)=>flat(cc,x+u,z-v,x+U,z-V,y),k,c);
   return {box,front,flat,side,stripe,wordFront,wordSide,wordFlat};
 }
 function icon(id,x,y,z,p,scale=.19,col=paper){
   const path=glyphs[id]||glyphs[0];
   for(let j=1;j<path.length;j++){
     const [u,v]=path[j-1],[U,V]=path[j];
     p.stripe(col,x+u*scale,z-v*scale,x+U*scale,z-V*scale,y,.0068);
   }
 }
 function shoe(id,x,y,z,p,selected=false){
   p.box(selected?[.67,.49,.27]:iron,x-.235,y-.053,z-.102,x+.235,y+.025,z+.102);
   p.box(brass,x-.16,y+.017,z-.075,x+.16,y+.033,z+.075);
   p.flat(selected?bright:ink,x-.136,z-.063,x+.136,z+.063,y+.035);
   icon(id,x,y+.038,z,p,.133,selected?paper:brass);
   p.box(brass,x-.225,y-.024,z-.115,x-.182,y+.012,z-.086);
   p.box(brass,x+.179,y-.024,z-.116,x+.226,y+.012,z-.086);
 }
 function fixture(p,id,x,y,z,w,h,words){
    p.box(dark,x-w*.5,y-h*.5,z,x+w*.5,y+h*.5,z+.039);
    p.front(iron,x-w*.44,y-h*.39,x+w*.44,y+h*.39,z-.003);
    p.front(shade(oak,.84),x-w*.34,y-h*.31,x+w*.34,y+h*.31,z-.005);
    p.wordFront(words,x,y,z-.008,.022,bright);
 }
 const roof=2.90;
 function decorate(t,quad){
   const p=kit(quad),{box,front,flat,stripe}=p,q=Settings.get("quality");
   for(const b of S.layout.filter(a=>["hall","depot","office"].includes(a.room))){
     for(let i=0;i<9;i++){
       const z=b.z0+.24+i*(b.z1-b.z0-.50)/8;
       box(shade(oak,.65+i%3*.07),b.x0+.04,2.49,z,b.x1-.04,2.59,z+.077);
       if(q!=="low")flat(shade(oak,.79),b.x0+.38,z+.08,b.x1-.22,z+.118,2.487);
     }
     for(let i=0;i<9;i++){
       const x=b.x0+.10+i*((b.x1-b.x0)-.20)/8;
       stripe(shade(floor,.62),x,b.z0+.064,x,b.z1-.064,.011,.013);
       if(q==="high"&&i%2===0)stripe(shade(iron,.78),x+.017,b.z0+.07,x+.017,b.z1-.07,.012,.004);
     }
     for(const x of [b.x0+.075,b.x1-.075])
       box(shade(oak,.8),x-.025,.0,b.z0,x+.025,.162,b.z1);
   }
   for(const z of [1.47,2.25,6.81,7.55]){
      for(const x of [-.84,.84])box(dark,x-.065,0,z-.075,x+.065,2.35,z+.075);
      box(shade(brass,.79),-.88,2.28,z-.08,.88,2.39,z+.08);
      box(shade(oak,.62),-.85,.004,z-.13,.85,.032,z+.13);
   }
   for(const src of lights){
      box(dark,src.x-.018,src.y+.163,src.z-.018,src.x+.018,roof,src.z+.018);
      const segments=q==="low"?6:10;
      const dome=(a,y,r)=>[src.x+Math.cos(a)*r,src.y+y,src.z+Math.sin(a)*r];
      for(let j=0;j<segments;j++){
        const a=j*6.28318/segments,b=(j+1)*6.28318/segments;
        quad(shade(iron,.86+j%5*.054),dome(a,.012,.24),dome(b,.012,.24),dome(b,.156,.063),dome(a,.156,.063));
        quad(shade(brass,.64),dome(a,0,.239),dome(b,0,.239),dome(b,.007,.244),dome(a,.007,.244));
        quad([.92,.79,.55],[src.x,src.y+.002,src.z],dome(a,.001,.171),dome(b,.001,.171),dome(b,.001,.171));
      }
   }
   // Painted rust, mica and dirty damp gather below pipes and under the actual
   // furniture, not across the sight lines to badges or across a doorway.
   const stainSeeds=[[-2.52,-.87,.63,.24],[2.29,3.55,.26,.53],[-1.98,4.7,.40,.25],[-2.10,9.51,.43,.44]];
   for(const [i,[x,z,w,h]]of stainSeeds.entries()){
      const band=(q==="high"?16:q==="medium"?9:4);
      for(let j=0;j<band;j++){
        const cx=x+(j*59%23-11)*w*.081,cz=z+(j*31%23-11)*h*.065;
        const dx=w*(.045+(j%5)*.023),dz=h*(.039+(j%3)*.032);
        flat(shade(i%2?iron:rust,.63+j%5*.039),cx-dx,cz-dz,cx+dx,cz+dz,.0106+.0002*(j%3));
      }
   }
   for(const [x,z,Z]of [[-2.96,-3.33,1.25],[3.24,2.42,6.65],[-2.98,7.68,11.02]]){
      box(shade(dark,.81),x-.038,1.94,z,x+.038,2.014,Z);
      box(shade(iron,.92),x-.027,2.013,z+.031,x+.024,2.022,Z-.022);
      for(let k=0;k<5;k++){
        const s=z+.27+k*(Z-z-.46)/4;
        box(shade(brass,.64),x-.047,1.922,s,x+.052,2.036,s+.04);
      }
   }
   for(const b of S.boxes){
     if(b.id.startsWith("stool")){
       const j=+b.id.at(-1),x=(b.x0+b.x1)*.5,z=(b.z0+b.z1)*.5;
       box(oak,b.x0,.52,b.z0,b.x1,.60,b.z1);
       for(const X of [b.x0+.06,b.x1-.13])for(const Z of [b.z0+.04,b.z1-.11])box(dark,X,0,Z,X+.068,.52,Z+.07);
       box(paper,x-.217,.602,z-.186,x+.217,.627,z+.117);
       const place=["WALL","WINDOW","AISLE"][j];
       p.wordFlat(place,x,.632,z-.154,.014,rust);
       p.wordFlat(t.e.stools[j],x,.633,z-.055,.034,ink);
       continue;
     }
     if(b.id==="depot-tray"||b.id==="press"||b.id==="hall-shelf"){
       box(shade(oak,.8),b.x0,b.h-.13,b.z0,b.x1,b.h,b.z1);
       for(const x of [b.x0+.055,b.x1-.125])for(const z of [b.z0+.06,b.z1-.14])box(dark,x,0,z,x+.071,b.h-.13,z+.07);
       for(let i=0;i<3;i++)stripe(shade(oak,.64),b.x0+.035,b.z0+.08+i*(b.z1-b.z0-.10)/3,b.x1-.035,b.z0+.08+i*(b.z1-b.z0-.10)/3,b.h+.003,.006);
     }else box(b.id==="sack"?[.36,.317,.247]:iron,b.x0,0,b.z0,b.x1,b.h,b.z1);
   }
   p.wordSide("WALL AISLE WINDOW",2.505,1.08,-1.66,.020,bright,-1);
   for(let i=0;i<6;i++){
     const z=3.31+(i%3)*.53,y=1.16+Math.floor(i/3)*.42,d=t.e.cues[i];
     box(shade(oak,.66),-3.26,y-.17,z-.22,-2.87,y+.15,z+.22);
     p.side(brass,-2.846,y-.13,y+.112,z-.189,z+.189);
     p.wordSide(d.person,-2.840,y+.019,z,.023,ink);
     const identity=glyphs[i];
     for(let j=1;j<identity.length;j++){
        const [u,v]=identity[j-1],[U,V]=identity[j],X=-2.838,k=.081;
        const a=[X,y-.063-v*k,z+u*k],b=[X,y-.063-V*k,z+U*k],len=Math.hypot(b[1]-a[1],b[2]-a[2])||1;
        const g=.0046*(b[2]-a[2])/len,h=.0046*(a[1]-b[1])/len;
        quad(ink,[X,a[1]-g,a[2]-h],[X,b[1]-g,b[2]-h],[X,b[1]+g,b[2]+h],[X,a[1]+g,a[2]+h]);
     }
   }
   for(let r=0;r<4;r++){
     const z=S.row(r),long=M.capacity[r]===3?.78:.37,start=-1.086;
     for(const n of [-.073,.073])stripe(brass,start,z+n,long,z+n,.982,.012);
     for(let a=0;a<(q==="high"?8:4);a++){
       const x=start+(long-start)*a/(q==="high"?7:3);
       flat(shade(oak,.68),x-.028,z-.112,x+.032,z+.112,.959);
     }
     if(r<3){
       stripe(shade(brass,.8),long-.04,z,1.14,5.58,.982,.015);
       if(M.capacity[r]===2)box(dark,long,.934,z-.151,long+.063,1.06,z+.151);
     }
     const x=S.fan(r).x;
     box(t.pick?.from===r?bright:brass,x-.137,.948,z-.091,x+.139,1.012,z+.09);
     flat(dark,x-.094,z-.047,x+.093,z+.045,1.015);
     stripe(shade(brass,1.16),x-.081,z-.028,x+.074,z+.024,1.018,.01);
     t.s.tracks[r].forEach((id,i)=>{
       if(t.s.carried||t.motion?.some(a=>a.id===id))return;
       const pos=S.slot(r,i);
       shoe(id,pos.x,pos.y,pos.z,p,t.pick?.from===r&&t.pick.count>=t.s.tracks[r].length-i);
     });
   }
   for(const [x,label]of [[-1.21,"RESET"],[1.20,"LIFT"]]){
      box(iron,x-.14,.937,4.734,x+.14,.968,4.894);
      p.wordFlat(label,x,.971,4.813,.014,bright);
   }
   fixture(p,"press",-.04,1.60,10.20,1.14,.57,"PRESS");
   box(iron,-.44,1.055,9.70,.36,1.13,10.14);
   flat(t.s.filed?brass:t.s.carried?paper:ink,-.325,9.73,.26,10.00,1.134);
   if(t.s.carried)p.wordFlat(t.s.filed?"FILED":"NAMES",-.04,1.138,9.85,.019,t.s.filed?ink:dark);
 }
 function dynamic(t,quad){
    const p=kit(quad);
    for(const row of t.motion??[]){
      const f=Math.max(0,Math.min(1,t.time/.33)),toward=1.08,{a,b}=row;
      const blend=(a,b,f)=>a+(b-a)*f;
      const x=f<.33?blend(a.x,toward,f/.33):f<.62?toward:blend(toward,b.x,(f-.62)/.38);
      const z=f<.33?a.z:f<.62?blend(a.z,b.z,(f-.33)/.29):b.z;
      shoe(row.id,x,1.025,z,p,true);
    }
 }
 const mesh=Object.freeze({layout:S.layout,floor:S.floor,wallHeight:()=>roof,ceiling:()=>true,
   palette:{wall,ground:floor,ash:shade(floor,.78),trim:iron,copper:brass},noBellFixtures:true,panels:{},
   sky:[.083,.092,.088],practicals:lights,decorate,dynamic,dynamicQuads:128,
   signature:t=>[t.s.tracks.map(a=>a.join("-")).join("/"),t.s.carried,t.s.filed,t.pick?.from??-1,t.pick?.count??0,t.motion?.length??0,Settings.get("quality")].join("|")});
 return Object.freeze({mesh});
})(NameSiding,NameSidingWalk);
