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
function pigment(i,x,y,k){
 const {width:w,height:h}=D.masks[i],xx=x/w,yy=y/h,d=normal(i,x,y),
  light=clamp((d.x*-.44+d.y*.57+d.z*.69)*.76+.28,.21,1.06);
 const pitting=(Math.sin(Math.floor(x*218)*8.74+Math.floor(y*218)*7.9)*.035+
    Math.cos(k*43.27+i*527)*.025)*(1-Math.min(.88,Math.abs(xx)*.45));
 const detail=hill(xx,yy,-.44,.185,.169,.083)+hill(xx,yy,.465,.19,.171,.077);
 const lip=hill(xx,yy,.04,-.456,.394,.047),salt=hill(xx,yy,-.70,-.54,.11,.18);
 const exposed=Math.min(.91,Math.max(detail*.88,lip*.88));
 const stain=1-.35*hill(xx,yy,-.027,-.64,.169,.15);
 return hues[i].map((h,n)=>clamp(stain*(h*(1-exposed)+inks[i][n]*exposed)*light+pitting+salt*.13,.04,.94));
}
function mesh(index,quality="high",origin=V(0,0,0),yaw=0){
 const m=D.masks[index];if(!m)return [];
 const n=quality==="low"?14:quality==="medium"?24:38,parts=[];
 const point=(x,y,offset=0)=>D.posed(origin,yaw,V(x,y,surface(index,x,y)+offset));
 for(let j=0;j<n;j++){
  const a=m.height*(j*2/n-1),b=m.height*((j+1)*2/n-1),A=contour(m,a),B=contour(m,b);
  for(let k=0;k<n;k++){
   const u=k*2/n-1,v=(k+1)*2/n-1,xx=(u+v)*(A+B)*.25,y=(a+b)*.5;
   const shade=pigment(index,xx,y,j*n+k);
   parts.push({kind:"plaster",ink:shade,face:[point(A*u,a),point(A*v,a),point(B*v,b),point(B*u,b)]});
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
 return parts;
}
return {mesh,contour,surface,normal,pigment};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MaskRelief;
