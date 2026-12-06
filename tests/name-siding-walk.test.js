"use strict";
const a=require("node:assert/strict"),test=require("node:test"),S=require("../src/engine/NameSidingWalk"),M=require("../src/engine/NameSiding");
const e=M.edition(3820),t={e,s:M.restore(null,e)};
test("the player stays inside every stone partition and can reach every linked room",()=>{
 const v=S.fresh("hall");
 const go=(axis,goal,U)=>{
   const dir=Math.sign(goal-v[axis]);for(let i=0;i<260&&(v[axis]-goal)*dir<0;i++)S.move(t,v,U,.03);
 };
 go("z",3.95,{forward:1});
 go("x",1.85,{strafe:1});
 go("z",6.56,{forward:1});
 go("x",.05,{strafe:-1});
 go("z",9.25,{forward:1});
 for(let i=0;i<60;i++)S.move(t,v,{forward:1,sprint:true},.065);
 a.equal(v.room,"office");
 a.ok(v.z<=11.13-S.radius);
 for(const b of S.boxes)a.equal(S.fits((b.x0+b.x1)/2,(b.z0+b.z1)/2),false,b.id);
 for(const room of ["hall","depot","office"])a.equal(S.fits(S.fresh(room).x,S.fresh(room).z),true);
 const start=S.fresh("hall");start.x=1.60;
 for(let i=0;i<90;i++)S.move(t,start,{forward:1},.085);
 a.equal(start.room,"hall");a.ok(start.z<1.47);
});
test("40k sampled player limits do not tunnel an installed bench or leap hall boundaries",()=>{
 let seed=2013;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
 for(const area of ["hall","depot","office"]){
   const v=S.fresh(area);
   for(let i=0;i<14000;i++){
      S.move(t,v,{turn:(roll()-.5)*3,strafe:(roll()-.5)*5,forward:(roll()-.5)*5,sprint:roll()>.5},roll()*.36);
      a.ok(S.fits(v.x,v.z));
   }
 }
});
const looking=(x,z,p)=>{
 const room=S.floor(t,x,z),yaw=Math.atan2(p.x-x,p.z-z),pitch=Math.atan2(p.y-S.eye,Math.hypot(x-p.x,z-p.z));
 return {x,z,room,yaw,pitch};
};
test("reachable knobs are clickable without passing through furniture or seeing from a different room",()=>{
 for(const [x,z,id]of [[-.89,-.22,"seat0"],[-.89,-.22,"seat1"],[1.12,-.16,"seat2"],[1.55,-1.67,"guide"],
    [-1.25,4.21,"shoe0"],[-1.25,4.21,"shoe5"],[0,4.49,"pull-0-1"],[0,4.49,"place-3"],[.02,8.72,"send"]]){
   const p=S.targets(t).find(p=>p.id===id),v=looking(x,z,p);
   a.ok(S.fits(x,z));a.equal(S.pick(t,v)?.name,id);
   a.notEqual(S.pick(t,{...v,room:"steps"})?.name,id);
 }
 const corrupt=S.restore(t,{...S.fresh("depot"),x:0,z:5.6},"depot");
 a.deepEqual(corrupt,S.fresh("depot"));
});
