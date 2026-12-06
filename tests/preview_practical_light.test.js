"use strict";
const assert=require("node:assert/strict"),test=require("node:test");
const P=require("../src/preview/practical-light"),E=require("../src/preview/etta-walk");
const W=require("../src/preview/hand-ward"),C=require("../src/preview/cinder-court"),L=require("../src/preview/listening-room");
test("light bodies and bay bounds pack into the same four WebGL slots",()=>{
  for(const [key,path] of [["etta",E],["ward",W],["listening",L],["cinder",C]]){
    const rigs=P.sets[key], packed=P.pack(key);
    assert.equal(packed.rig.length,16);
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5);
    for(const [i,{x,y,z,reach,clip}] of rigs.entries()){
      assert.ok(path.bounds.left<=clip[0]&&clip[0]<x&&x<clip[1]&&clip[1]<=path.bounds.right);
      assert.ok(path.bounds.near<z&&z<path.bounds.far&&reach>y&&y<path.bounds.ceiling);
      [x,y,z,reach].forEach((value,j)=>near(packed.rig[4*i+j],value));
      near(packed.left[i],clip[0]);near(packed.right[i],clip[1]);
    }
    for(let i=rigs.length;i<4;i++)assert.equal(packed.rig[4*i+3],0);
  }
});
test("the center Ward fixture is clear of the actual partition",()=>{
  const lamp=P.sets.ward[1];
  for(const b of W.partitions){
    const overlap=lamp.x+.24>b.x0&&lamp.x-.24<b.x1&&lamp.z+.27>b.z0&&lamp.z-.27<b.z1;
    assert.equal(overlap,false);
  }
});

test("no Cinder lamp shade straddles the physical masonry",()=>{
  for(const lamp of P.sets.cinder)for(const b of C.partition){
    const overlap=lamp.x+.23>b.x0&&lamp.x-.23<b.x1&&lamp.z+.24>b.z0&&lamp.z-.24<b.z1;
    assert.equal(overlap,false);
  }
});
