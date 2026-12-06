/* The stain and torn bandage sit in room coordinates, not on the lens. */
"use strict";
const TensionNativeTraces=(()=>{
 const origin=Object.freeze([2.49,.023,2.72]),dry=[.35,.143,.125],dark=[.272,.125,.109],
  fresh=[.48,.207,.167],linen=[.48,.401,.325],thread=[.56,.486,.396];
 const depths=Object.freeze([.022,.026,.031,.048]);
 const point=(x,z,i=0)=>[origin[0]+x,depths[i],origin[2]+z];
 // Adjacent ribbon widths and the highlights share the same scrape line.
 const scrape=[[-.52,-.24,.026],[-.37,-.19,.045],[-.26,-.16,.044],[-.07,-.095,.032],[.08,-.065,.032],[.19,-.018,.055],[.34,.009,.024]];
 function build(q,quad){
   const strip=(c,row,i,mul)=>{for(let j=1;j<row.length;j++){
     const [x,z,w]=row[j-1],[X,Z,W]=row[j];
     quad(c,point(x,z-w*mul,i),point(X,Z-W*mul,i),point(X,Z+W*mul,i),point(x,z+w*mul,i));
   }};
   function dot(c,x,z,rx,rz,layer=1,n=8){
     const at=j=>{
       const k=j%n,a=k*2*Math.PI/n,d=.78+(k*7%n)*.026;
       return point(x+Math.cos(a)*rx*d,z+Math.sin(a)*rz*d,layer);
     };
     for(let k=0;k<n;k++){const p=at(k+1);quad(c,point(x,z,layer),at(k),p,p);}
   }
   strip(dark,scrape,0,1.5);strip(dry,scrape,1,.84);
   dot(dark,.18,-.051,.247,.097,0,12);
   dot(dry,.16,-.048,.206,.071,1,12);
   if(q!=="low") {
     const n=q==="high"?31:11;
     for(let i=0;i<n;i++){
       const x=(-52+(i*83)%100)*.010,z=-.23+((i*13)%49)*.005;
       const r=.006+(i%5)*.0034;
       dot(i%5?dry:fresh,x,z,r,r*.7,2,5);
     }
     strip(fresh,[[-.36,-.186,.006],[-.29,-.173,.004],[-.22,-.152,.005]],2,1);
     strip(fresh,[[.08,-.066,.005],[.14,-.053,.005],[.265,-.047,.007]],2,1);
   }
   const rag=(x,z,height)=>[origin[0]+x,height,origin[2]+z];
   quad([.253,.222,.185],rag(-.15,.005,.031),rag(.07,-.015,.031),rag(.19,.144,.031),rag(-.12,.177,.031));
   quad(linen,rag(-.15,.002,.04),rag(-.044,.009,.092),rag(-.006,.152,.057),rag(-.12,.169,.038));
   quad([.394,.315,.273],rag(-.044,.009,.092),rag(.075,-.014,.041),rag(.177,.141,.037),rag(-.006,.152,.057));
   quad(dry,rag(.068,.033,.048),rag(.10,.049,.048),rag(.14,.104,.042),rag(.096,.099,.047));
   if(q!=="low")for(let i=0;i<(q==="high"?12:5);i++){
     const x=-.119+i*.025,y=.04+(i%2)*.006,z=.167-i*.002;
     quad(thread,rag(x,z-.012,y),rag(x+.004,z-.010,y),rag(x+.022,z+.008,y-.004),rag(x+.017,z+.015,y-.004));
   }
 }
 return {build,origin};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=TensionNativeTraces;
