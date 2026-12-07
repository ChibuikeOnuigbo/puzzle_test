/* A hollow copper speaking-horn bell and its anchored visible sound foil.
 * Tube direction is horizontal. The mouth stays open at every detail tier. */
"use strict";
const PromptHorn=(()=>{
const P=(x,y,z)=>({x,y,z}),finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const R=Object.freeze([.046,.055,.061,.072,.090,.123,.158,.162]);
const X=Object.freeze([-.265,-.181,-.121,-.074,-.034,.004,.044,.061]);
const TAU=2*Math.PI;
function frame(o,axis){
 if(!finite(o)||!finite(axis))return null;
 const m=Math.hypot(axis.x,axis.z);if(m<.00001)return null;
 const u=P(axis.x/m,0,axis.z/m),w=P(-u.z,0,u.x);
 const at=(k,r,a)=>P(o.x+u.x*k+w.x*Math.cos(a)*r,o.y+Math.sin(a)*r,o.z+u.z*k+w.z*Math.cos(a)*r);
 return {at,u,w,origin:o};
}
const side=(q,j)=>{
 const lit=.44+.36*(.5+.5*Math.sin(q+1.05));
 return [lit*.87+j*.013,lit*.65+j*.012,lit*.42+j*.010];
};
const ox=(q,j)=>{
 const lit=.27+.22*(.5+.5*Math.sin(q+1.2));
 return [lit*.72+j*.012,lit*.55+j*.010,lit*.38+j*.008];
};
function build(o,axis,tier){
 const f=frame(o,axis);if(!f)return [];
 const s=tier==="high"?24:tier==="medium"?12:8,rings=[];
 const mk=(r,k)=>Array.from({length:s},(_,i)=>f.at(k,r,i/s*TAU));
 const inside=X.map((l,j)=>mk(R[j]-.013,l-.006)),outside=X.map((l,j)=>mk(R[j],l));
 for(let i=0;i<s;i++){
  const j=(i+1)%s,a=i/s*TAU;
  for(let n=0;n<X.length-1;n++){
   rings.push({tag:"outside",color:side(a,n),v:[outside[n][i],outside[n+1][i],outside[n+1][j],outside[n][j]]});
   rings.push({tag:"cavity",color:ox(a,n),v:[inside[n][i],inside[n][j],inside[n+1][j],inside[n+1][i]]});
  }
  rings.push({tag:"lip",color:side(a,9),v:[outside[7][i],outside[7][j],inside[7][j],inside[7][i]]});
  // Very far dark throat, not a yellow/black disk pasted onto the mouth.
  rings.push({tag:"throat",color:[.038,.030,.026],v:[inside[0][j],inside[0][i],f.at(X[0]-.009,0,0)]});
 }
 return rings;
}
function diaphragm(o,axis,phase){
 const f=frame(o,axis);if(!f||!Number.isFinite(phase))return [];
 const g=Math.max(-1,Math.min(1,phase));
 // Two anchors span the opening. The midpoint bows inward/outward in
 // proportion to the same signed impulse used by the audio dispatch.
 const left=f.at(.065,.129,Math.PI),mid=f.at(.071+g*.016,0,0),right=f.at(.065,.129,0);
 const up=v=>P(v.x,v.y+.0074,v.z);
 return [[left,mid,up(mid),up(left)],[mid,right,up(right),up(mid)]];
}
return Object.freeze({frame,build,diaphragm,X,R});
})();
if(typeof module==="object"&&module.exports)module.exports=PromptHorn;
