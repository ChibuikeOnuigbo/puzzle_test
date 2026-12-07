"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/DoorwayFit");
const wall={left:92,top:76,right:1188,floor:530};
test("a front-facing arch needs a full wall pier on both sides and a grounded threshold",()=>{
 a.deepEqual(F.verify({x:134,y:211,width:172,height:318},wall),[]);
 a.deepEqual(F.verify({x:976,y:211,width:172,height:318},wall),[]);
 a.ok(F.verify({x:59,y:216,width:119,height:332},wall).includes("corner-or-insufficient-wall"));
 a.ok(F.verify({x:1094,y:216,width:118,height:333},wall).includes("unusable-frontal-proportion"));
 a.ok(F.verify({x:134,y:193,width:172,height:318},wall).includes("floating-or-buried-sill"));
 a.ok(F.verify({x:978,y:211,width:220,height:318},wall).includes("corner-or-insufficient-wall"));
 a.deepEqual(F.verify({x:NaN,y:211,width:172,height:318},wall),["invalid-dimensions"]);
});
