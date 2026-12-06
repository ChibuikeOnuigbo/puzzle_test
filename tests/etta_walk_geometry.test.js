"use strict";
const test=require("node:test"),a=require("node:assert/strict");
const E=require("../src/preview/etta-walk"),S=require("../src/preview/spatial");
const at=(x,z,y=1.54)=>({x,z,y});
const right={right:[0,0,-1],up:[0,1,0],forward:[1,0,0],focal:[1.05,1.55]};
const left={...right,right:[0,0,1],forward:[-1,0,0]};

test("rail sweeps every bend without crossing its rendered bookshelf or crate",()=>{
 for(let i=0;i<=1000;i++)a.ok(E.railFits(E.finish*i/1000),`sample ${i}`);
 const p=new E.Passage();
 for(const [b,z] of [[E.stone[0],-.56],[E.stone[1],.64]]){
   const c=at(b.x0-.5,z);
   for(let k=0;k<30;k++)S.slide(c,.18,0,(x,z)=>p.walkable(x,z));
   a.ok(c.x<=b.x0-S.actorRadius+.001);
   a.equal(p.visible(at(b.x0-.5,z),at(b.x1+.5,z)),false);
 }
});

test("the motor stops without pushing a player through a solid, then can be reversed safely",()=>{
 for(const fraction of [.023,.08,.21,.42,.61,.90]){
   const p=new E.Passage(),before=E.finish*fraction;
   p.rail=before;p.motor=1;
   const c0=E.locate(before),c1=E.locate(before+.09);
   const dx=c1.x-c0.x,dz=c1.z-c0.z,d=Math.hypot(dx,dz);
   const edge=.359;
   const hits=(s)=>E.cartAt(before).some(b=>S.overlaps(b,c0.x+s*dx/d,c0.z+s*dz/d,S.actorRadius));
   let spacing=edge;
   while(hits(spacing))spacing+=.004;
   Object.assign(p.p,at(c0.x+spacing*dx/d,c0.z+spacing*dz/d));
   a.ok(p.walkable(p.p.x,p.p.z));
   const pos={...p.p};
   for(let i=0;i<10&&!p.held;i++)p.step(.05,right);
   a.ok(p.held,`body stops cart at ${fraction}`);
   a.deepEqual(p.p,pos);
   a.ok(p.walkable(p.p.x,p.p.z));
   // Leave via the clearance we independently flood below, then reverse.
   Object.assign(p.p,E.spawn);
   p.motor=-1;
   const prior=p.rail;
   p.step(.05,left);
   a.ok(p.rail<prior);
 }
});

test("every sampled trolley position preserves the way back around both solid bends",()=>{
 const deltas=[[1,0],[-1,0],[0,1],[0,-1]];
 for(let i=0;i<=25;i++){
   const p=new E.Passage();p.rail=E.finish*i/25;
   const node=(x,z)=>at(.19+x*.21,-3.27+z*.21);
   const key=(x,z)=>x*40+z,start=[4,16],queue=[start],seen=new Set([key(...start)]);
   let far=false;
   for(let j=0;j<queue.length;j++){
     const [x,z]=queue[j];
     if(x>=60&&z>=13&&z<=18){far=true;break;}
     for(const [dx,dz] of deltas){
       const nx=x+dx,nz=z+dz,k=key(nx,nz);
       if(nx<0||nz<0||nx>66||nz>31||seen.has(k))continue;
       const from=node(x,z),to=node(nx,nz);
       if(!p.walkable(to.x,to.z)||!p.walkable((to.x+from.x)/2,(to.z+from.z)/2))continue;
       queue.push([nx,nz]);seen.add(k);
     }
   }
   a.ok(far,`route home from the last bay at position ${i}`);
 }
});

test("no raw answer: collect and load the cloth, follow it around the corner, then return with the impression",()=>{
 const p=new E.Passage();
 a.equal(p.act("sill"),false);
 a.equal(p.act("load"),false);
 Object.assign(p.p,at(.74,1.48));a.ok(p.act("cloth"));
 Object.assign(p.p,at(2.16,-.54));a.ok(p.act("load"));
 Object.assign(p.p,at(1.06,-1.68));a.ok(p.act("haul"));
 // Rotate in place in the final gallery, never insert the plate via a wall.
 Object.assign(p.p,at(11.3,.81));
 for(let i=0;i<700;i++)p.step(.05,right);
 a.equal(p.rail,E.finish);
 a.equal(p.open,false,"none of the wall face may change inside the view");
 p.step(.05,left);
 a.ok(p.open);
 Object.assign(p.p,at(13.04,.63));a.ok(p.act("sill"));
 a.ok(p.impression);
 Object.assign(p.p,at(.85,0));a.ok(p.act("back"));
 a.ok(p.won);
});

test("the visible brake handle and reversing grip are solid pieces of the moving trolley",()=>{
 for(const fraction of [0,.17,.39,.66,.85,1]){
   const p=new E.Passage();p.rail=E.finish*fraction;
   const {x,z}=E.locate(p.rail);
   a.equal(p.walkable(x-.519,z-.151),false,"brake handle stops a shoulder before the tray");
   a.equal(p.visible(at(x-.71,z-.15,.77),at(x-.27,z-.15,.77)),false,"brake handle occludes a ray through its drawn volume");
   a.equal(p.visible(at(x-.71,z+.37,.77),at(x-.27,z+.37,.77)),true,"its neighboring empty air does not create a false wall");
   a.equal(p.visible(at(x-.27,z+.58,.78),at(x-.27,z+.23,.78)),false,"reversing grip also occludes its own volume");
 }
});
