"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const Traces=require("../js/tide-wall-traces"),S=require("../src/engine/TideCabinetSpatial");
const build=q=>{const quads=[];Traces.build(q,(c,...p)=>quads.push({c,p}));return quads;};
test("the red marks are inside the existing floor and project off the owning wall, not through it",()=>{
  const q=build("high");
  a.ok(q.length>120);
  for(const {p,c} of q){
    a.equal(p.length,4);a.equal(c.length,3);
    a.ok(c.every(t=>t>=0&&t<=1));
    for(const [x,y,z] of p){
      const home=x<4?"tidegallery":"tidecabinet";
      a.equal(S.floor({filed:false},x,z),home);
      a.ok(y>=.019&&y<=1.55,JSON.stringify([x,y,z]));
      if(y>.03)a.ok(Math.abs(z)>=2.185&&Math.abs(z)<=2.218);
    }
  }
  a.ok(build("high").length>build("medium").length);
  a.ok(build("medium").length>2*build("low").length);
});
test("both stains can be examined up close with their facing ray and need no puzzle flags",()=>{
  for(const [i,q] of S.fittings.filter(p=>["grip-mark","runoff"].includes(p.name)).entries()){
    const z=q.z+(i?-1:1),x=q.x,yaw=i?0:Math.PI,pitch=Math.atan2(q.y-1.57,1);
    a.ok(S.fits({},x,z));
    a.equal(S.pick({}, {x,z,yaw,pitch})?.name,q.name);
    a.notEqual(S.pick({}, {x,z,yaw:yaw+Math.PI,pitch})?.name,q.name);
    a.notEqual(S.pick({}, {x,z:z+(i?-1:1),yaw,pitch})?.name,q.name);
  }
});
