/* A low-amplitude sampled wood finish on the actual faces of the freight cabinets.
   The CC0 sample is shared with QuietMaskWood; these UVs stay in the cabinet face. */
"use strict";
const FreightPatina=(W=>{
 const budget=q=>q==="high"?[16,10]:q==="medium"?[10,6]:[0,0];
 function paint(o,q,base,emit){
  const [n,k]=budget(q);
  if(!n||!o||!["x","z"].includes(o.axis)||![o.a,o.b,o.lo,o.hi,o.fixed].every(Number.isFinite)||
    !(o.a<o.b&&o.lo<o.hi)||!Array.isArray(base)||base.length!==3||!base.every(Number.isFinite))return 0;
  const g=[],mirror=o.mirror===true;
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/k,across=o.a+(o.b-o.a)*u,h=o.lo+(o.hi-o.lo)*v;
   const a=(mirror?1-v:v)*.94+.03,b=(mirror?1-u:u)*.78+.1;
   const knot=.38*W.grain(a,b)+.19*(W.grain(a-.043,b)+W.grain(a+.043,b))+
     .12*(W.grain(a,b-.068)+W.grain(a,b+.068));
   const frame=Math.max(0,1-11*Math.min(u,1-u,v,1-v));
   const shade=.87+.165*knot+.085*v+.035*frame;
   const p=o.axis==="x"?[o.fixed,h,across]:[across,h,o.fixed];
   g.push({p,color:base.map(n=>Math.max(0,Math.min(1,n*shade)))});
  }
  for(let y=0;y<k;y++)for(let x=0;x<n;x++){
    const p=y*(n+1)+x,q=[g[p],g[p+1],g[p+n+2],g[p+n+1]];
    emit(q.map(v=>v.p),q.map(v=>v.color));
  }
  return n*k;
 }
 return Object.freeze({paint,budget});
})(typeof module==="object"&&module.exports?require("./QuietMaskWood"):QuietMaskWood);
if(typeof module==="object"&&module.exports)module.exports=FreightPatina;
