/* Lathed metal and fluted glass, built around the actual practical-light position. */
"use strict";
const CagedPendant=(()=>{
  const sizes=Object.freeze({low:8,medium:12,high:20}),tau=Math.PI*2;
  const pigment=Object.freeze({
    enamel:[.292,.337,.323],brass:[.545,.445,.278],edge:[.665,.548,.356],
    warm:[.885,.735,.495],cool:[.645,.78,.722],shadow:[.228,.21,.171]
  });
  function build({x,y,z,roof=2.90,q="high",cool=false},quad){
    if(![x,y,z,roof].every(Number.isFinite)||roof-y<.23||typeof quad!=="function")return false;
    const n=sizes[q]||sizes.high,fitted=(r,h,a)=>[x+r*Math.cos(a),h,z+r*Math.sin(a)];
    const color=(base,ratio)=>base.map(v=>Math.min(1,v*ratio));
    const band=(lo,r,hi,R,mat,shade=0,edge=0)=>{
      for(let i=0;i<n;i++){
        const a=i*tau/n,b=(i+1)*tau/n,
         tone=.88+Math.cos(a-.93)*.09+((i%2===0)?edge:-edge)+shade;
        quad(color(mat,tone),fitted(r,lo,a),fitted(r,lo,b),fitted(R,hi,b),fitted(R,hi,a));
      }
    };
    // Layered canopy below the ceiling; the pipe is one continuous support.
    band(roof-.034,.105,roof-.002,.144,pigment.brass);
    band(roof-.057,.072,roof-.034,.105,pigment.edge,-.08);
    band(y+.185,.027,roof-.048,.027,pigment.brass,-.11);
    band(y+.152,.049,y+.185,.044,pigment.brass);
    band(y+.098,.161,y+.156,.053,pigment.enamel,-.044);
    band(y+.057,.212,y+.098,.161,pigment.enamel);
    band(y+.039,.213,y+.057,.212,pigment.edge);
    const glass=cool?pigment.cool:pigment.warm,g=q==="low"?color(glass,1.14):glass,step=q==="high"?.067:q==="medium"?.037:.011;
    band(y-.062,.184,y+.038,.200,g,.10,step);
    band(y-.119,.148,y-.062,.184,g,.13,step);
    band(y-.137,.154,y-.119,.152,pigment.brass,-.01);
    // Closing the curved base avoids a glowing cutout when seen from below.
    band(y-.135,.019,y-.135,.155,g,.12);
    // Paint brass cage strips outside the glass, with shallow individual sides.
    for(let i=0;i<4;i++){
      const a=(i+.5)*tau/4,b=a-.037,c=a+.037;
      for(const [A,B,r,R,h,H]of [[b,c,.186,.204,y-.062,y+.046],[b,c,.158,.186,y-.131,y-.062]]){
        quad(pigment.brass,fitted(r,h,A),fitted(r,h,B),fitted(R,H,B),fitted(R,H,A));
        if(q!=="low"){
          quad(pigment.edge,fitted(r+.001,h,A),fitted(r+.001,h,a-.026),fitted(R+.002,H,a-.026),fitted(R+.002,H,A));
        }
      }
      if(q==="high"){
        const h=y+.053,r=.215;
        quad(pigment.shadow,fitted(r,h-.006,a-.022),fitted(r,h-.006,a+.022),fitted(r,h+.009,a+.022),fitted(r,h+.009,a-.022));
      }
    }
    return true;
  }
  return {build,sizes};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CagedPendant;
