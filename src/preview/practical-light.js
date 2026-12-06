/* The visible shades and the renderer share the same world coordinates. */
"use strict";
const PreviewPractical=(()=>{
  const make=(x,y,z,reach,clip)=>Object.freeze({x,y,z,reach,clip:Object.freeze(clip)});
  const sets=Object.freeze({
    annex:Object.freeze([make(-2.53,1.465,-3.145,1.84,[-4,0])]),
    etta:Object.freeze([
      make(1.15,2.514,-1.22,3.75,[.10,4.62]),
      make(5.56,2.514,2.27,3.58,[4.62,8.16]),
      make(9.26,2.514,-1.48,3.75,[8.64,14.20]),
      make(12.14,2.514,.69,3.70,[8.64,14.20])
    ]),
    ward:Object.freeze([
      make(2.20,2.457,-.01,3.72,[.13,4.27]),
      make(8.32,2.457,-.01,3.72,[4.56,8.76]),
      make(12.36,2.457,-.01,3.72,[9.05,13.31])
    ]),
    cinder:Object.freeze([
      make(2.32,2.54,-1.92,4.22,[.12,4.21]),
      make(6.73,2.53,-.92,3.82,[4.45,9.60]),
      make(11.13,2.58,-1.86,3.48,[9.84,13.18])
    ]),
    listening:Object.freeze([
      make(2.50,2.507,0,3.62,[.10,4.55]),
      make(11.30,2.507,0,3.62,[9.65,14.65])
    ])
  });
  function pack(name){
    const rig=new Float32Array(16),left=new Float32Array(4),right=new Float32Array(4);
    (sets[name]||[]).forEach((p,i)=>{
      rig.set([p.x,p.y,p.z,p.reach],i*4);[left[i],right[i]]=p.clip;
    });
    return {rig,left,right};
  }
  return {sets,pack};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=PreviewPractical;
