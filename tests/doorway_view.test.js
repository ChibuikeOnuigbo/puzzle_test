"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../js/doorway-view");
test("perpendicular projection is uniform and shares the expected aperture center",()=>{
 const view={eye:[620,371],span:580},b={x:80,y:180,width:150,height:300};
 const p=D.project(b,view,640);
 a.equal(p.yaw,0);a.equal(p.xScale,p.scale);a.equal(p.aimX,620);a.equal(p.yMid,330);
 a.equal(p.xMid,155);
});
test("left and right doorways yield opposite looks with a level horizon",()=>{
 const b={x:50,y:160,width:160,height:330},v={eye:[640,363],span:540};
 const left=D.project(b,v,150),right=D.project(b,v,1130);
 a.ok(left.aimX<640&&right.aimX>640);
 a.equal(left.yaw,-right.yaw);a.equal(left.xScale,right.xScale);
 a.ok(left.xScale<left.scale);a.ok(left.transform.startsWith("matrix("));
 a.throws(()=>D.project({...b,height:-1},v,640),/Bad doorway lens/);
});
test("authored openings are passive, explicitly scoped and reject invalid geometry",()=>{
 const b={x:50,y:180,width:160,height:320};
 const html=D.slot("kitchen",b,{cut:"inner-clip"});
 a.match(html,/pointer-events="none"/);
 a.match(html,/clip-path="url\(#inner-clip\)"/);a.doesNotMatch(html,/data-draught/);
 a.match(D.slot("kitchen",b,{draught:true}),/data-draught="outward"/);
 a.throws(()=>D.slot("void",b),/Bad doorway/);
});
