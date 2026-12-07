/* Original sculpted stage-mask geometry. Mouth, seam and mica are part of
 * the same relief, not stickers placed over the viewer or a portal. */
"use strict";
const MaskRelief=(()=>{
const D=typeof module!=="undefined"&&module.exports?require("./MaskCradle"):MaskCradle,V=(x,y,z)=>({x,y,z}), clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const hues=[[.64,.54,.45],[.46,.36,.27],[.55,.57,.44]],inks=[[.21,.12,.10],[.15,.10,.087],[.25,.17,.087]];
const square=x=>x*x;
function hill(x,y,px,py,w,h){return Math.exp(-square((x-px)/w)-square((y-py)/h));}
function contour(m,y){
 const f=(y+m.height)/m.height/2;
 if(f<0||f>1)return 0;
 const run=Math.sin(f*Math.PI)**.69;
 return run*(m.chin+(m.width-m.chin)*Math.min(1,f*2.04));
}
function surface(i,x,y){
 const m=D.masks[i],ac=contour(m,y),xx=x/m.width,yy=y/m.height;
 const face=(1-square(x/Math.max(.04,ac)))*.041;
 const brow=.044*(hill(xx,yy,-.53,.31,.24,.20)+hill(xx,yy,.53,.31,.24,.20));
 const optics=-.051*(hill(xx,yy,-.43,.19,.205,.115)+hill(xx,yy,.45,.19,.22,.114));
 const nose=.107*hill(xx,yy,.012,-.02,.15,.30)+.113*hill(xx,yy,.024,-.122,.221,.109);
 const cheeks=.051*(hill(xx,yy,-.55,-.074,.30,.235)+hill(xx,yy,.58,-.049,.31,.20));
 const mouth=-.036*hill(xx,yy,.05,-.485,.39,.077)+.034*hill(xx,yy,.12,-.62,.42,.13);
 const dents=-(i===1?.014:.008)*hill(xx,yy,-.55,-.54,.42,.14);
 return .018+face+brow+optics+nose+cheeks+mouth+dents+.006*Math.sin(xx*3.4+yy*3)*Math.sin(yy*4.9);
}
function normal(i,x,y){
 const dx=(surface(i,x+.002,y)-surface(i,x-.002,y))/.004,
       dy=(surface(i,x,y+.002)-surface(i,x,y-.002))/.004,r=Math.hypot(dx,dy,1);
 return V(-dx/r,-dy/r,1/r);
}
function pigment(i,x,y){
 const {width:w,height:h}=D.masks[i],xx=x/w,yy=y/h,d=normal(i,x,y);
 // Color follows the relief without a camera-space or per-cell noise term.
 // Only broad stains and brush slip vary across the glaze.
 const light=clamp((d.x*-.34+d.y*.53+d.z*.78)*.68+.34,.27,1.07);
 const detail=hill(xx,yy,-.44,.185,.176,.100)+hill(xx,yy,.465,.19,.171,.092);
 const lip=hill(xx,yy,.04,-.456,.394,.052),salt=hill(xx,yy,-.68,-.53,.163,.234);
 const exposed=Math.min(.85,Math.max(detail*.77,lip*.81));
 const fired=.026*Math.sin((xx+.25*yy)*3.9+.47*i)*Math.cos(yy*3.45);
 const patina=.075*hill(xx,yy,.65,-.11,.28,.73);
 const stain=1-.36*hill(xx,yy,-.027,-.62,.20,.22);
 const glaze=Math.pow(clamp(d.x*.23+d.y*.24+d.z*.943,0,1),20)*(.09-.006*i);
 return hues[i].map((h,n)=>clamp(stain*(h*(1-exposed)+inks[i][n]*exposed)*light+
   fired+salt*[.117,.108,.083][n]+glaze-patina*[.72,.89,1][n],.035,.98));
}
function reversePaint(i,x,y){
 const {width:w,height:h}=D.masks[i],u=x/w,v=y/h;
 const arch=Math.hypot(u/.87,v/.94);
 const bevel=clamp((arch-.54)/.37,0,1),lip=clamp((arch-.84)/.19,0,1);
 const c=.39+.18*bevel+.10*lip+.08*v-.058*hill(u,v,.14,-.19,.38,.49);
 return hues[i].map((h,n)=>clamp(h*c+[.025,.019,.015][n],.025,.62));
}
const finishes=Object.freeze({low:14,medium:23,high:34,heldLow:14,heldMedium:15,heldHigh:17});
const baked=new Map();
function bake(index,quality){
 const m=D.masks[index];if(!m)return [];
 const n=finishes[quality],parts=[];
 const point=(x,y,offset=0)=>V(x,y,surface(index,x,y)+offset);
 const depth=(x,y)=>.028+.080*hill(x/m.width,y/m.height,.02,-.067,.69,.71);
 function part(kind,vertices,tint,back=false){
  const palette=vertices.map(([x,y])=>tint(index,x,y));
  const ink=palette[0].map((_,c)=>palette.reduce((sum,p)=>sum+p[c],0)/palette.length);
  const face=vertices.map(([x,y])=>point(x,y,back?-depth(x,y):0));
  parts.push({kind,ink,palette,face});
 }
 function sheet(columns,back){
  for(let j=0;j<n;j++){
   const a=m.height*(j*2/n-1),b=m.height*((j+1)*2/n-1),A=contour(m,a),B=contour(m,b);
   for(let k=0;k<columns;k++){
    const u=k*2/columns-1,v=(k+1)*2/columns-1,vertices=[[A*u,a],[A*v,a],[B*v,b],[B*u,b]];
    part(back?"reverse":"plaster",back?vertices.reverse():vertices,back?reversePaint:pigment,back);
   }
  }
 }
 sheet(n,false);
 // The interior is a deliberately lower-density backing, bounded to the
 // same outline. The rim follows all face samples; no forward billboard.
 const rear=quality==="high"?5:quality==="medium"?4:3;
 sheet(rear,true);
 for(let j=0;j<n;j++){
  const y=m.height*(j*2/n-1),Y=m.height*((j+1)*2/n-1);
  for(const sign of [-1,1]){
   const x=sign*contour(m,y),X=sign*contour(m,Y);
   const a=point(x,y),b=point(X,Y),c=point(X,Y,-depth(X,Y)),d=point(x,y,-depth(x,y));
   const fade=j/n,ink=hues[index].map(c=>c*(.49+.24*fade));
   const edge=ink.map(c=>c*1.15);
   parts.push({kind:"rolled edge",ink,palette:[edge,edge,ink,ink],face:[a,b,c,d]});
  }
 }
 if(quality!=="low"&&quality!=="heldLow"){
  const mark=(x,y)=>point(x,y,-depth(x,y)-.006);
  // A cast-maker's impression in the inside, not a new clue.
  for(const [a,b,c,d] of [[-.073,-.035,.064,-.029],[-.052,-.058,.059,-.051],[-.023,-.081,.04,-.074]]){
   parts.push({kind:"back-score",ink:[.28,.212,.164],face:[mark(a,b),mark(c,d),mark(c,d-.003),mark(a,b-.003)]});
  }
 }
 // Two irregular wear marks follow the literal local surface. The witness
 // has two peg cuts which are part of the real molded piece geometry.
 const hits=m.peg.map(p=>({...p,z:surface(index,p.x,p.y)+.005}));
 for(const q of hits){
  const v=[[-.025,-.005],[-.009,-.030],[.027,-.011],[.017,.008],[.000,.014]];
  for(let k=1;k<v.length-1;k++){
   const face=[v[0],v[k],v[k+1]].map(([x,y])=>point(q.x+x,q.y+y,.0052));
   parts.push({kind:"flaked brass",ink:[.276,.155,.104],face});
  }
 }
 const cracks=index%2?[[-.178,.257],[-.154,.20],[-.177,.176],[-.141,.09],[-.146,.025],[-.133,-.044]]:
    [[.168,.262],[.119,.225],[.137,.197],[.10,.137],[.148,.071],[.104,.034]];
 for(let k=0;k<cracks.length-1;k++){
  const [x,y]=cracks[k],[u,v]=cracks[k+1];
  parts.push({kind:"fracture",ink:[.156,.102,.084],face:[point(x,y,.003),point(u,v,.003),point(u-.0035,v,.003),point(x-.0044,y,.003)]});
 }
 return Object.freeze(parts.map(f=>Object.freeze({...f,face:Object.freeze(f.face.map(Object.freeze)),
   ink:Object.freeze(f.ink),palette:f.palette?Object.freeze(f.palette.map(Object.freeze)):undefined})));
}
function mesh(index,quality="high",origin=V(0,0,0),yaw=0){
 if(!D.masks[index])return [];
 if(!Object.hasOwn(finishes,quality))quality="low";
 const key=index+"/"+quality;
 if(!baked.has(key))baked.set(key,bake(index,quality));
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return baked.get(key).map(f=>({...f,face:f.face.map(({x,y,z})=>V(origin.x+x*c+z*s,origin.y+y,origin.z+z*c-x*s))}));
}
return {mesh,contour,surface,normal,pigment};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MaskRelief;
