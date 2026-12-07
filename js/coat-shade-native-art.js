/* Same physical coat coordinates and real sight slits, built in world space. */
"use strict";
const CoatShadeNativeArt=((M,S)=>{
 const brick=[.365,.347,.312],oak=[.357,.276,.216],iron=[.275,.270,.238],
   trim=[.552,.424,.272],light=[.916,.654,.379],dark=[.176,.153,.154],clothes=[[.515,.389,.263],[.452,.420,.355],[.351,.401,.358]];
 const dim=(c,k)=>c.map(n=>Math.max(0,Math.min(1,n*k)));
 const lamps=Object.freeze([
   DreamPracticalLight.config({x:.24,y:2.64,z:1.18,zone:[-3,3,-2.65,2.92],tint:[1,.82,.66],level:.88,phase:1.03,steady:true}),
   DreamPracticalLight.config({x:0,y:2.55,z:-3.19,zone:[-.77,.77,-3.66,-2.60],tint:[.71,.83,.66],level:.53,phase:.80,steady:true})]);
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function triangles(p){
   if(p.length<3)return [];
   const signed=p.reduce((n,v,i)=>{const w=p[(i+1)%p.length];return n+v[0]*w[1]-w[0]*v[1];},0);
   const indices=Array.from({length:p.length},(_,i)=>i),sign=Math.sign(signed),out=[];
   while(indices.length>3){
     let picked=-1;
     for(let i=0;i<indices.length;i++){
       const a=indices[(i+indices.length-1)%indices.length],b=indices[i],c=indices[(i+1)%indices.length];
       if(sign*cross(p[a],p[b],p[c])<1e-8)continue;
       const contains=indices.some(k=>k!==a&&k!==b&&k!==c&&[cross(p[a],p[b],p[k]),cross(p[b],p[c],p[k]),cross(p[c],p[a],p[k])].every(e=>sign*e> -1e-8));
       if(!contains){picked=i;out.push([a,b,c]);break;}
     }
     // Degenerate geometry does not introduce fabricated coverage.
     if(picked<0)return [];
     indices.splice(picked,1);
   }
   out.push(indices);
   return out;
 }
 const TAU=Math.PI*2;
 function mesh(t,qOverride){
   const q=typeof qOverride==="string"?qOverride:Settings.get("quality"),pos=[],colors=[];
   function tri(rgb,a,b,c){for(const v of [a,b,c]){pos.push(...v);colors.push(...rgb);}}
   function quad(rgb,a,b,c,d){tri(rgb,a,b,c);tri(rgb,a,c,d);}
   function box(rgb,x,y,z,X,Y,Z){
    quad(dim(rgb,.78),[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);quad(dim(rgb,.77),[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]);
    quad(dim(rgb,.62),[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]);quad(dim(rgb,.88),[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]);
    quad(rgb,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);quad(dim(rgb,.65),[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   }
   const floor=(c,x,z,X,Z,y)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   const ring=(c,x,y,z,r,n)=>{
     for(let i=0;i<n;i++){
       const p=a=>[x+r*Math.cos(a),y+r*Math.sin(a),z],a=i*TAU/n,b=(i+1)*TAU/n;
       tri(dim(c,.9+.12*Math.cos(a)),[x,y,z],p(a),p(b));
     }
   };
   for(const f of S.floors){
    floor(dim(oak,.79),f.x0,f.z0,f.x1,f.z1,0);floor(dim(brick,.72),f.x0,f.z0,f.x1,f.z1,S.height);
    for(let z=Math.ceil(f.z0/.4)*.4;z<f.z1;z+=.4)floor(dim(oak,.64),f.x0,z,f.x1,z+.011,.006);
   }
   for(const [i,w] of S.walls.entries()){
     const along=w.x0===w.x1,len=along?w.z1-w.z0:w.x1-w.x0;
     const slope=along?(w.x0>0?-1:1):(w.z0>0?-1:1),
       v=(h,y,k=0)=>along?[w.x0+k*slope,y,w.z0+h]:[w.x0+h,y,w.z0+k*slope];
     const p=(c,l,y,r,Y,k=0)=>quad(c,v(l,y,k),v(r,y,k),v(r,Y,k),v(l,Y,k));
     p(dim(brick,i%2?.96:.89),0,0,len,w.h);
     p(oak,0,0,len,.173,.012);
     for(let a=.375;a<2.8;a+=.36)p(dim(brick,.73),0,a,len,a+.014,.008);
     for(let j=0;j<(q==="high"?64:q==="medium"?19:0);j++){
       const x=j*71%103/103*(len-.11),y=.23+(j*29%111)*.022;
       p(dim(brick,j%3?.81:1.11),x,y,x+.021+(j%7)*.008,y+.011,.010);
     }
   }
   for(const [i,lamp] of lamps.entries()){
     CagedPendant.build({...lamp,roof:S.height,q,cool:i>0},quad);
   }
   for(const b of S.boxes){
     box(b.id==="housing"?iron:oak,b.x0,0,b.z0,b.x1,b.h,b.z1);
     if(b.id!=="housing")box(trim,b.x0-.01,b.h-.039,b.z0-.019,b.x1+.01,b.h+.017,b.z1+.009);
   }
   box(trim,-1.64,2.451,2.138,1.64,2.508,2.36);
   box(dark,-1.391,.63,2.214,1.391,2.398,2.25);
   for(const k of S.hooks){
     box(iron,k.x-.057,k.y-.079,k.z+.037,k.x+.057,k.y+.081,k.z+.12);
     ring(k.id==="hang-"+t.s.stop?dim(trim,1.30):trim,k.x,k.y,k.z+.012,.067,q==="low"?8:14);
   }
   const {turn,affidavit}=S;
   box(iron,turn.x-.109,turn.y-.122,turn.z+.036,turn.x+.109,turn.y+.141,turn.z+.13);
   box(trim,turn.x-.043,turn.y-.053,turn.z+.006,turn.x+.047,turn.y+.051,turn.z+.062);
   const state=M.condition(t.e,t.s);
   for(const [i,p] of t.e.beams.entries()){
     const [x,y,z]=S.geometry(p,2.19);
     ring(dim(trim,.85),x,y,z,.076,q==="low"?9:16);
     ring(state.blocked[i]?dark:light,x,y,z-.005,.042,q==="low"?9:16);
     if(!state.blocked[i]){
       ring(dim(light,1.08),x,y,z-.010,.023,9);
       if(q!=="low")quad(dim(light,.55),[x-.015,y+.014,z-.015],[x+.016,y+.01,z-.015],
         [x+.045,y+.021,z-.085],[x-.043,y+.016,z-.085]);
     }
   }
   const c=S.cable(t.e);
   ring(trim,c.x,c.y,c.z+.003,.078,12);ring(dark,c.x,c.y,c.z-.009,.047,11);
   box(iron,c.x-.012,c.y-.182,c.z+.014,c.x+.018,c.y-.055,c.z+.051);
   const coords=S.shape(t.s),cloth=t.s.reverse?dim(clothes[t.s.coat]||oak,1.26):(clothes[t.s.coat]||oak);
   if(coords.length){
     const f=coords.map(p=>S.geometry(p));
     for(const [i,ids] of triangles(coords).entries()){
       const [a,b,c]=ids.map(i=>f[i]);tri(dim(cloth,.74+i%5*.055),a,b,c);
       tri(dim(cloth,.67),c.map((v,j)=>j===2?v+.017:v),b.map((v,j)=>j===2?v+.017:v),a.map((v,j)=>j===2?v+.017:v));
     }
     for(let i=0;i<f.length;i++){
       const a=f[i],b=f[(i+1)%f.length];quad(dim(cloth,.48),a,b,[b[0],b[1],b[2]+.018],[a[0],a[1],a[2]+.018]);
     }
     const cx=M.stops[t.s.stop],dir=t.s.reverse?-1:1,L=(x,y)=>S.geometry([cx+x*dir,y],S.railZ-.006);
     const seam=(c,a,b,w=.025)=>{
       if(M.fillFor(coords,[cx+dir*a[0],a[1]])<3||M.fillFor(coords,[cx+dir*b[0],b[1]])<3)return;
       const f=(p,w)=>L(p[0]+w,p[1]);
       quad(c,f(a,-w),f(a,w),f(b,w),f(b,-w));
     };
     seam(dim(cloth,1.23),[-.55,.25],[0,1.04],.039);
     seam(dim(cloth,1.33),[.55,.25],[0,1.04],.039);
     seam(dim(cloth,.57),[.02,1.13],[.07,3.92],.023);
     if(!t.s.reverse)for(let i=0;i<(q==="low"?3:5);i++){
       const [x,y,z]=L(.205,1.13+i*.56);ring(dim(trim,.88),x,y,z-.003,.018,q==="low"?6:10);
     }
     if(q!=="low"){
       seam(dim(cloth,1.15),[-.72,2.51],[-.62,3.49],.034);
       seam(dim(cloth,.55),[.61,2.27],[.68,3.43],.043);
       seam(dim(cloth,.62),[-.63,3.12],[-.25,3.23],.035);
     }
   }
   box(t.s.latch?dim(oak,.85):dim(iron,.77),1.89,.953,t.s.latch?1.53:1.704,2.70,1.085,2.057);
   if(t.s.latch&&!t.s.filed){
     const {x,y,z}=affidavit;
     quad([.659,.556,.379],[x-.16,y-.035,z-.01],[x+.14,y-.035,z+.02],[x+.14,y-.035,z+.243],[x-.16,y-.035,z+.211]);
     floor([.388,.196,.189],x+.069,z+.14,x+.13,z+.196,y-.034);
   }
   if(t.s.tried&&!t.s.filed){
     quad([.234,.181,.179],[-.26,1.47,2.228],[.23,1.45,2.228],[.21,2.335,2.228],[-.16,2.325,2.228]);
     ring([.468,.245,.186],-.066,2.149,2.223,.025,8);ring([.497,.254,.201],.09,2.144,2.223,.026,8);
   }
   return {pos:new Float32Array(pos),color:new Float32Array(colors)};
 }
 const world={buildMesh:mesh,carriedLamp:true,lampFootprint:S.fits,lampBoxes:S.boxes,signature:({e,s})=>[e.catch.join(","),...e.beams.map(b=>b.join(",")),s.coat,s.stop,s.reverse,s.latch,s.filed,s.tried].join("|"),
  practicals:lamps,moteVolume:{boxes:[{x0:-2.98,x1:2.98,z0:-2.62,z1:2.86}]},wallHeight:()=>S.height};
 return {world,triangles};
})(CoatShade,CoatShadeSpace);
