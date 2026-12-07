/* Shared face geometry for the folding theatre seats. Materials may vary
 * with graphics tier; the collision axes and painted ellipse do not. */
"use strict";
const GallerySeatSurface=((H)=>{

const order=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]];
function mesh(transform,b,materials,part){
 const [xs,ys,zs]=b,vertices=[];
 for(const u of xs)for(const v of ys)for(const w of zs)vertices.push(transform(u,v,w));
 return order.map((s,i)=>({part,face:i,material:materials[i],points:s.map(j=>vertices[j])}));
}
const wood=["oak","oak","endgrain","endgrain","oak-dark","oak"],
   pad=["cloth-seam","cloth-seam","cloth-seam","cloth-seam","cloth-shadow","cloth"];
function build(pivot,angle,quality="high"){
 const rig=H.rig(pivot,angle);if(!rig)return [];
 const f=rig.local,front=H.length;
 const panels=[...mesh(f,[[-.255,.255],[0,front],[-.0365,.015]],wood,"seat-shell"),
   ...mesh(f,[[-.239,.239],[.016,front-.013],[.015,.0365]],pad,"seat-cloth")];
 if(quality==="low")return panels;
 // Sparse wear marks are coplanar + 1mm, follow the cushion and never
 // change with movement direction or solver choice.
 const count=quality==="high"?14:5;
 for(let n=0;n<count;n++){
   const v=.045+(.387*((n*13+7)%29)/29),u=-.205+(.389*((n*3+4)%17)/17);
   panels.push({part:"wear",face:n,material:n%3?"cloth-scuff":"cloth-thread",
     points:[f(u,v,.0375), f(u+.018+(n%4)*.006,v+.002,.0375),f(u+.015,v+.006,.0375)]});
 }
 return panels;
}
function anchor(pivot,side){
 if(!pivot||!["left","right"].includes(side))return null;
 const r=H.rig(pivot,0);
 return r?.local(side==="left"?-.242:.242,0,0)||null;
}
return Object.freeze({build,anchor});
})(typeof module==="object"&&module.exports?require("./SeatHinge"):GallerySeatHinge);
if(typeof module==="object"&&module.exports)module.exports=GallerySeatSurface;
